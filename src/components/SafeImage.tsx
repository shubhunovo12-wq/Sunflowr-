import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { getCachedMediaDocUrl, resolveMediaDocUrl } from '../lib/imageUpload';
import { isValidMediaDocRef, isValidSafeUrl, normalizeImageUrl } from '../types/sunflowr';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  priority?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  priority = false,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const [resolvedSrc, setResolvedSrc] = useState<string>(() => {
    if (!src) return '';
    if (isValidMediaDocRef(src)) return getCachedMediaDocUrl(src) || '';
    return normalizeImageUrl(src);
  });
  const [loadingDoc, setLoadingDoc] = useState<boolean>(() => {
    return Boolean(src && isValidMediaDocRef(src) && !getCachedMediaDocUrl(src));
  });

  useEffect(() => {
    setFailed(false);
    if (!src) {
      setResolvedSrc('');
      setLoadingDoc(false);
      return;
    }

    if (isValidMediaDocRef(src)) {
      const cached = getCachedMediaDocUrl(src);
      if (cached) {
        setResolvedSrc(cached);
        setLoadingDoc(false);
        return;
      }

      let cancelled = false;
      setLoadingDoc(true);
      setResolvedSrc('');
      void resolveMediaDocUrl(src).then((dataUrl) => {
        if (cancelled) return;
        if (dataUrl) {
          setResolvedSrc(dataUrl);
        } else {
          setFailed(true);
        }
        setLoadingDoc(false);
      });
      return () => {
        cancelled = true;
      };
    }

    setLoadingDoc(false);
    setResolvedSrc(normalizeImageUrl(src));
  }, [src]);

  if (loadingDoc) {
    return (
      <div
        className={`bg-[#F5F3FA] animate-pulse ${className}`}
        role="img"
        aria-label={alt}
      />
    );
  }

  const isDataImage =
    resolvedSrc.startsWith('data:image/webp;base64,') ||
    resolvedSrc.startsWith('data:image/jpeg;base64,') ||
    resolvedSrc.startsWith('data:image/png;base64,');

  const usable = Boolean(
    resolvedSrc && !failed && (isDataImage || isValidSafeUrl(resolvedSrc))
  );

  if (!usable) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F5F3FA] text-[#30245D] border border-[#E6E1F0] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <BookOpen className="w-6 h-6 text-[#30245D]/70 mb-2" strokeWidth={1.5} />
        <span className="text-sm font-medium text-[#30245D]/80 max-w-[22ch] leading-snug">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
