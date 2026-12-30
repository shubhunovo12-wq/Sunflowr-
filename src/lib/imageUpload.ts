import { deleteDoc, doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { MEDIA_DOC_PREFIX, isValidMediaDocRef } from '../types/sunflowr';
import { db } from './firebase';

export type MediaUploadFolder = 'communities' | 'programs' | 'events' | 'partners' | 'media';

const MAX_RAW_BYTES = 20 * 1024 * 1024; // 20 MB raw limit before client-side compression
const MAX_BASE64_CHARS = 380_000; // ~280 KB binary, well under Firestore's 1 MB doc limit & 480k rule cap
const ALLOWED_OUTPUT_MIMES = new Set(['image/webp', 'image/jpeg', 'image/png']);

export interface UploadedImageResult {
  url: string;
  suggestedTitle: string;
  sizeBytes: number;
}

// Session-level cache so each uploaded image is fetched at most once per browser tab
const resolvedCache = new Map<string, string>();
const inFlightCache = new Map<string, Promise<string | null>>();

function cleanFileTitle(name: string): string {
  const withoutExt = name.replace(/\.[^/.]+$/, '');
  const cleaned = withoutExt.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (cleaned.length < 2) return 'Uploaded image';
  return cleaned.slice(0, 80);
}

function makeMediaBlobId(): string {
  const rand = Math.random().toString(36).slice(2, 9);
  return `img-${Date.now().toString(36)}-${rand}`;
}

function blobToBase64Parts(blob: Blob): Promise<{ mimeType: string; base64: string; dataUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = dataUrl.indexOf(',');
      if (commaIdx === -1) {
        reject(new Error('Could not read compressed image data.'));
        return;
      }
      const header = dataUrl.slice(0, commaIdx);
      const mimeMatch = header.match(/^data:([^;]+);base64$/);
      const mimeType = mimeMatch ? mimeMatch[1] : blob.type || 'image/jpeg';
      const base64 = dataUrl.slice(commaIdx + 1);
      resolve({ mimeType, base64, dataUrl });
    };
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.readAsDataURL(blob);
  });
}

function loadHtmlImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not open this image format. Please try a JPG, PNG, or WebP photo.'));
    };
    img.src = objectUrl;
  });
}

function renderToBlob(
  img: HTMLImageElement,
  maxDim: number,
  mimeType: 'image/webp' | 'image/jpeg' | 'image/png',
  quality: number
): Promise<Blob | null> {
  const { naturalWidth, naturalHeight } = img;
  const longest = Math.max(naturalWidth || 1, naturalHeight || 1);
  const scale = longest > maxDim ? maxDim / longest : 1;
  const targetW = Math.max(1, Math.round(naturalWidth * scale));
  const targetH = Math.max(1, Math.round(naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.resolve(null);

  if (mimeType === 'image/jpeg') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
  }
  ctx.drawImage(img, 0, 0, targetW, targetH);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

async function compressForFirestore(
  file: File,
  initialMaxDim: number
): Promise<{ mimeType: 'image/webp' | 'image/jpeg' | 'image/png'; base64: string; dataUrl: string; sizeBytes: number }> {
  const img = await loadHtmlImage(file);

  // For small partner logos uploaded as PNG, try keeping transparency first
  if (file.type === 'image/png' && initialMaxDim <= 640) {
    for (const dim of [480, 360, 260]) {
      const pngBlob = await renderToBlob(img, dim, 'image/png', 1);
      if (pngBlob && pngBlob.size > 0) {
        const parts = await blobToBase64Parts(pngBlob);
        if (parts.mimeType === 'image/png' && parts.base64.length <= MAX_BASE64_CHARS) {
          return {
            mimeType: 'image/png',
            base64: parts.base64,
            dataUrl: parts.dataUrl,
            sizeBytes: pngBlob.size,
          };
        }
      }
    }
  }

  // Step down dimensions and quality until the image is crisp AND compact enough for instant loading
  const steps: { dim: number; quality: number }[] = [
    { dim: Math.min(initialMaxDim, 1200), quality: 0.8 },
    { dim: Math.min(initialMaxDim, 1000), quality: 0.72 },
    { dim: Math.min(initialMaxDim, 840), quality: 0.66 },
    { dim: Math.min(initialMaxDim, 680), quality: 0.6 },
    { dim: Math.min(initialMaxDim, 520), quality: 0.52 },
  ];

  for (const preferredMime of ['image/webp', 'image/jpeg'] as const) {
    for (const step of steps) {
      const blob = await renderToBlob(img, step.dim, preferredMime, step.quality);
      if (!blob || blob.size === 0) continue;
      // Some older browsers silently fall back from WebP to PNG; skip oversized PNG fallbacks
      if (!ALLOWED_OUTPUT_MIMES.has(blob.type)) continue;
      const parts = await blobToBase64Parts(blob);
      if (parts.base64.length <= MAX_BASE64_CHARS && ALLOWED_OUTPUT_MIMES.has(parts.mimeType)) {
        return {
          mimeType: parts.mimeType as 'image/webp' | 'image/jpeg' | 'image/png',
          base64: parts.base64,
          dataUrl: parts.dataUrl,
          sizeBytes: blob.size,
        };
      }
    }
  }

  throw new Error('This image is too complex to compress cleanly. Please try a simpler JPG or screenshot.');
}

export async function uploadImageToStorage(
  file: File,
  folder: MediaUploadFolder,
  options?: { maxDim?: number }
): Promise<UploadedImageResult> {
  if (!file.type || !file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, WebP, or GIF).');
  }
  if (file.size > MAX_RAW_BYTES) {
    throw new Error('Image is too large (max 20 MB). Please choose a smaller photo.');
  }

  const maxDim = options?.maxDim ?? (folder === 'partners' ? 520 : 1200);
  const compressed = await compressForFirestore(file, maxDim);
  const mediaId = makeMediaBlobId();
  const docUrl = `${MEDIA_DOC_PREFIX}${mediaId}`;

  try {
    await setDoc(doc(db, 'uploadedMedia', mediaId), {
      mimeType: compressed.mimeType,
      data: compressed.base64,
      folder,
      sizeBytes: compressed.sizeBytes,
      createdAt: serverTimestamp(),
    });
    resolvedCache.set(docUrl, compressed.dataUrl);
    return {
      url: docUrl,
      suggestedTitle: cleanFileTitle(file.name),
      sizeBytes: compressed.sizeBytes,
    };
  } catch (err) {
    console.error('Could not save uploaded image:', err);
    const msg = err instanceof Error ? err.message : '';
    if (msg.toLowerCase().includes('permission')) {
      throw new Error('Upload denied. Make sure you are signed in with an authorized admin Google account.');
    }
    throw new Error('Could not save your image right now. Please try again.');
  }
}

export function getCachedMediaDocUrl(url: string): string | null {
  return resolvedCache.get(url) ?? null;
}

export async function resolveMediaDocUrl(url: string): Promise<string | null> {
  if (!isValidMediaDocRef(url)) return null;
  const cached = resolvedCache.get(url);
  if (cached) return cached;

  const existingPromise = inFlightCache.get(url);
  if (existingPromise) return existingPromise;

  const mediaId = url.slice(MEDIA_DOC_PREFIX.length);
  const promise = (async () => {
    try {
      const snap = await getDoc(doc(db, 'uploadedMedia', mediaId));
      if (!snap.exists()) return null;
      const d = snap.data() as { mimeType?: unknown; data?: unknown };
      if (
        typeof d.mimeType === 'string' &&
        ALLOWED_OUTPUT_MIMES.has(d.mimeType) &&
        typeof d.data === 'string' &&
        d.data.length > 0
      ) {
        const dataUrl = `data:${d.mimeType};base64,${d.data}`;
        resolvedCache.set(url, dataUrl);
        return dataUrl;
      }
      return null;
    } catch (err) {
      console.error('Could not load image:', mediaId, err);
      return null;
    } finally {
      inFlightCache.delete(url);
    }
  })();

  inFlightCache.set(url, promise);
  return promise;
}

export async function deleteUploadedMediaDocIfOwned(url?: string): Promise<void> {
  if (!url || !isValidMediaDocRef(url)) return;
  const mediaId = url.slice(MEDIA_DOC_PREFIX.length);
  resolvedCache.delete(url);
  try {
    await deleteDoc(doc(db, 'uploadedMedia', mediaId));
  } catch (err) {
    console.warn('Could not delete uploadedMedia blob:', mediaId, err);
  }
}
