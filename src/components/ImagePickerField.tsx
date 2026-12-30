import { useRef, useState, type DragEvent } from 'react';
import {
  Check,
  CheckCircle2,
  Images,
  Link2,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import { uploadImageToStorage, type MediaUploadFolder } from '../lib/imageUpload';
import { isValidMediaDocRef, normalizeImageUrl, type MediaAsset } from '../types/sunflowr';
import { SafeImage } from './SafeImage';

interface ImagePickerFieldProps {
  label: string;
  description?: string;
  value: string;
  onChange: (nextUrl: string) => void;
  mediaOptions: MediaAsset[];
  folder: MediaUploadFolder;
  maxDim?: number;
  squarePreview?: boolean;
  optional?: boolean;
  onApplyImage?: (nextUrl: string) => Promise<void> | void;
  onUploadedToLibrary?: (asset: {
    title: string;
    url: string;
    altText: string;
    category: MediaAsset['category'];
  }) => Promise<void> | void;
}

const FOLDER_TO_CATEGORY: Record<MediaUploadFolder, MediaAsset['category']> = {
  communities: 'community',
  programs: 'program',
  events: 'event',
  partners: 'general',
  media: 'general',
};

export function ImagePickerField({
  label,
  description,
  value,
  onChange,
  mediaOptions,
  folder,
  maxDim,
  squarePreview = false,
  optional = false,
  onApplyImage,
  onUploadedToLibrary,
}: ImagePickerFieldProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedSizeKb, setUploadedSizeKb] = useState<number | null>(null);
  const [urlDraft, setUrlDraft] = useState('');
  const [error, setError] = useState('');
  const [showGallery, setShowGallery] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleFile = async (file?: File | null) => {
    if (!file) return;
    setError('');
    setUploadedSizeKb(null);
    setUploading(true);
    try {
      const result = await uploadImageToStorage(file, folder, { maxDim });
      onChange(result.url);
      if (onApplyImage) {
        await onApplyImage(result.url);
      }
      setUploadedSizeKb(Math.max(1, Math.round(result.sizeBytes / 1024)));
      if (onUploadedToLibrary) {
        try {
          await onUploadedToLibrary({
            title: result.suggestedTitle,
            url: result.url,
            altText: result.suggestedTitle,
            category: FOLDER_TO_CATEGORY[folder],
          });
        } catch (libErr) {
          console.error('Could not save uploaded image to Media Library:', libErr);
        }
      }
      setShowGallery(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not upload image.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <label className="block text-xs font-semibold text-[#30245D]">
            {label}
            {optional ? <span className="font-normal text-[#5C5470]/80"> (optional)</span> : null}
          </label>
          {description ? (
            <p className="text-[11px] text-[#5C5470] mt-0.5 leading-snug">{description}</p>
          ) : null}
        </div>
        {value ? (
          <button
            type="button"
            onClick={() => {
              setUploadedSizeKb(null);
              setError('');
              onChange('');
              if (onApplyImage) void onApplyImage('');
            }}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-700 hover:underline shrink-0 cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
            Clear
          </button>
        ) : null}
      </div>

      {/* Dropzone + Preview */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={`rounded-xl border border-dashed p-3 transition-colors ${
          dragActive
            ? 'border-[#30245D] bg-[#F5F3FA]'
            : 'border-[#D7CFE8] bg-[#F5F3FA]/45'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-3.5">
          {/* Thumbnail preview */}
          <div
            className={`relative shrink-0 overflow-hidden rounded-lg border border-[#E6E1F0] bg-white ${
              squarePreview ? 'w-20 h-20' : 'w-full sm:w-36 aspect-[16/10]'
            }`}
          >
            {value ? (
              <SafeImage
                src={value}
                alt={label}
                className="w-full h-full"
                fallbackLabel="No preview"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-[#5C5470]/70 p-2 text-center">
                <Images className="w-5 h-5 mb-1" />
                <span className="text-[10px] font-medium leading-tight">No image yet</span>
              </div>
            )}
            {uploading ? (
              <div className="absolute inset-0 bg-[#201B2B]/60 text-white flex flex-col items-center justify-center gap-1">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="text-[10px] font-semibold">Uploading...</span>
              </div>
            ) : null}
          </div>

          {/* Action buttons */}
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#30245D] text-white rounded-lg hover:bg-[#241A47] disabled:opacity-60 cursor-pointer"
              >
                {uploading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                {uploading ? 'Uploading...' : 'Upload from Device / Gallery'}
              </button>
              <button
                type="button"
                onClick={() => setShowGallery((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  showGallery
                    ? 'bg-[#F4C542]/25 border-[#F4C542] text-[#30245D]'
                    : 'bg-white border-[#E6E1F0] text-[#30245D] hover:bg-[#F5F3FA]'
                }`}
              >
                <Images className="w-3.5 h-3.5" />
                {showGallery ? 'Hide Library' : `Choose from Library (${mediaOptions.length})`}
              </button>
              <button
                type="button"
                onClick={() => setShowUrlInput((prev) => !prev)}
                className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-[#5C5470] hover:text-[#30245D] cursor-pointer"
              >
                <Link2 className="w-3.5 h-3.5" />
                Paste URL
              </button>
            </div>
            <p className="text-[11px] text-[#5C5470]">
              Pick a photo directly from your phone gallery or computer (JPG, PNG, WebP — resized automatically). You can also drag & drop here.
            </p>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />

        {/* Optional HTTPS URL paste box */}
        {showUrlInput ? (
          <div className="mt-3 pt-3 border-t border-[#E6E1F0] space-y-1.5">
            <div className="flex gap-2">
              <input
                type="text"
                value={urlDraft || (isValidMediaDocRef(value) ? '' : value)}
                onChange={(e) => {
                  const next = normalizeImageUrl(e.target.value);
                  setUrlDraft(e.target.value);
                  setUploadedSizeKb(null);
                  setError('');
                  onChange(next);
                }}
                placeholder="Paste an https:// image link or Google Drive share link..."
                className="flex-1 px-3 py-2 text-xs bg-white border border-[#E6E1F0] rounded-lg text-[#201B2B] focus:border-[#30245D] outline-none"
              />
              {onApplyImage ? (
                <button
                  type="button"
                  onClick={async () => {
                    const normalized = normalizeImageUrl(urlDraft || (isValidMediaDocRef(value) ? '' : value));
                    setError('');
                    onChange(normalized);
                    try {
                      await onApplyImage(normalized);
                      setUrlDraft('');
                      setShowUrlInput(false);
                    } catch (err) {
                      setError(err instanceof Error ? err.message : 'Could not apply image link.');
                    }
                  }}
                  className="px-3.5 py-2 text-xs font-semibold bg-[#30245D] text-white rounded-lg hover:bg-[#241A47] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Apply
                </button>
              ) : null}
            </div>
            <p className="text-[11px] text-[#5C5470]">
              Google Drive share links (set to “Anyone with the link”) are converted automatically.
            </p>
          </div>
        ) : null}

        {/* Visual Media Library thumbnail picker */}
        {showGallery ? (
          <div className="mt-3 pt-3 border-t border-[#E6E1F0]">
            {mediaOptions.length === 0 ? (
              <p className="text-xs text-[#5C5470]">
                No saved images in your library yet. Upload one from your device above.
              </p>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2 max-h-48 overflow-y-auto pr-1">
                {mediaOptions.map((asset) => {
                  const selected = value === asset.url;
                  return (
                    <button
                      key={asset.id}
                      type="button"
                      onClick={() => {
                        setUploadedSizeKb(null);
                        setError('');
                        onChange(asset.url);
                        if (onApplyImage) void onApplyImage(asset.url);
                        setShowGallery(false);
                      }}
                      title={asset.title}
                      className={`group relative aspect-[16/10] rounded-lg overflow-hidden border-2 transition-colors cursor-pointer bg-white ${
                        selected
                          ? 'border-[#30245D] ring-2 ring-[#F4C542]/70'
                          : 'border-[#E6E1F0] hover:border-[#30245D]/50'
                      }`}
                    >
                      <SafeImage
                        src={asset.url}
                        alt={asset.altText || asset.title}
                        className="w-full h-full"
                      />
                      {selected ? (
                        <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#30245D] text-white flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </span>
                      ) : null}
                      <span className="sr-only">{asset.title}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : null}
      </div>

      {uploadedSizeKb !== null && value ? (
        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          Photo uploaded and saved ({uploadedSizeKb} KB).
        </p>
      ) : null}

      {error ? (
        <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2 break-words">
          {error}
        </p>
      ) : null}
    </div>
  );
}
