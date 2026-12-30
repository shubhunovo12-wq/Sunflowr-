import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { isValidSafeUrl } from '../types/sunflowr';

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

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const usable = Boolean(src && isValidSafeUrl(src) && !failed);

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
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
