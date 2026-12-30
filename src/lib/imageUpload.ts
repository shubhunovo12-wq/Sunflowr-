import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from './firebase';

export type MediaUploadFolder = 'communities' | 'programs' | 'events' | 'partners' | 'media';

const MAX_RAW_BYTES = 15 * 1024 * 1024; // 15 MB raw limit before client-side compression
const ALLOWED_MIME_PREFIX = 'image/';

export interface UploadedImageResult {
  url: string;
  suggestedTitle: string;
  sizeBytes: number;
}

function cleanFileTitle(name: string): string {
  const withoutExt = name.replace(/\.[^/.]+$/, '');
  const cleaned = withoutExt.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (cleaned.length < 2) return 'Uploaded image';
  return cleaned.slice(0, 80);
}

async function compressImage(
  file: File,
  maxDim: number,
  quality = 0.82
): Promise<{ blob: Blob; ext: string; contentType: string }> {
  // Keep small SVG/GIF untouched so vectors and animations stay intact
  if (file.type === 'image/gif' || file.type === 'image/svg+xml') {
    const ext = file.type === 'image/gif' ? 'gif' : 'svg';
    return { blob: file, ext, contentType: file.type };
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const { naturalWidth, naturalHeight } = img;
      if (!naturalWidth || !naturalHeight) {
        resolve({ blob: file, ext: 'jpg', contentType: file.type || 'image/jpeg' });
        return;
      }

      const longest = Math.max(naturalWidth, naturalHeight);
      const scale = longest > maxDim ? maxDim / longest : 1;
      const targetW = Math.max(1, Math.round(naturalWidth * scale));
      const targetH = Math.max(1, Math.round(naturalHeight * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve({ blob: file, ext: 'jpg', contentType: file.type || 'image/jpeg' });
        return;
      }

      ctx.drawImage(img, 0, 0, targetW, targetH);

      // Prefer WebP for smaller uploads; preserve PNG transparency for logos when PNG input is small
      const wantPng = file.type === 'image/png' && maxDim <= 800;
      const targetType = wantPng ? 'image/png' : 'image/webp';
      const fallbackExt = wantPng ? 'png' : 'webp';

      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve({ blob, ext: fallbackExt, contentType: targetType });
          } else {
            canvas.toBlob(
              (jpegBlob) => {
                if (jpegBlob) {
                  resolve({ blob: jpegBlob, ext: 'jpg', contentType: 'image/jpeg' });
                } else {
                  resolve({ blob: file, ext: 'jpg', contentType: file.type || 'image/jpeg' });
                }
              },
              'image/jpeg',
              quality
            );
          }
        },
        targetType,
        quality
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ blob: file, ext: 'jpg', contentType: file.type || 'image/jpeg' });
    };
    img.src = objectUrl;
  });
}

function mapStorageError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
  const consoleLink = 'https://console.firebase.google.com/project/swift-catcher-m6t0w/storage';

  if (code === 'storage/unauthorized') {
    return `Upload blocked by Firebase Storage rules. Open ${consoleLink} → Rules, allow public read and authenticated admin write, then try again.`;
  }
  if (code === 'storage/bucket-not-found' || code === 'storage/project-not-found') {
    return `Firebase Storage is not enabled yet. Click "Get started" at ${consoleLink} to activate direct device uploads.`;
  }
  if (code === 'storage/retry-limit-exceeded') {
    return 'Upload timed out. Check your connection or try a smaller image.';
  }
  if (code === 'storage/canceled') {
    return 'Upload was cancelled.';
  }
  if (code === 'storage/quota-exceeded') {
    return 'Storage quota reached in Firebase.';
  }
  const msg = err instanceof Error ? err.message : '';
  if (msg.toLowerCase().includes('cors') || msg.toLowerCase().includes('network')) {
    return `Could not reach Firebase Storage. Verify Storage is enabled at ${consoleLink}.`;
  }
  return `Image upload failed. Make sure Firebase Storage is enabled at ${consoleLink} and your account is signed in.`;
}

export async function uploadImageToStorage(
  file: File,
  folder: MediaUploadFolder,
  options?: { maxDim?: number; quality?: number }
): Promise<UploadedImageResult> {
  if (!file.type || !file.type.startsWith(ALLOWED_MIME_PREFIX)) {
    throw new Error('Please choose a valid image file (JPG, PNG, WebP, or GIF).');
  }
  if (file.size > MAX_RAW_BYTES) {
    throw new Error('Image is too large (max 15 MB). Please choose a smaller photo.');
  }

  const maxDim = options?.maxDim ?? (folder === 'partners' ? 600 : 1400);
  const quality = options?.quality ?? 0.82;
  const { blob, ext, contentType } = await compressImage(file, maxDim, quality);
  const randomPart = Math.random().toString(36).slice(2, 8);
  const filePath = `sunflowr-media/${folder}/${Date.now()}-${randomPart}.${ext}`;

  try {
    const storageRef = ref(storage, filePath);
    const snapshot = await uploadBytes(storageRef, blob, {
      contentType,
      cacheControl: 'public,max-age=31536000',
    });
    const url = await getDownloadURL(snapshot.ref);
    return {
      url,
      suggestedTitle: cleanFileTitle(file.name),
      sizeBytes: blob.size,
    };
  } catch (err) {
    throw new Error(mapStorageError(err));
  }
}
