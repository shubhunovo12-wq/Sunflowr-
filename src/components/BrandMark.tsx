interface BrandMarkProps {
  size?: number;
  variant?: 'light' | 'dark' | 'prashna' | 'prashna-light';
}

export function BrandMark({ size = 26, variant = 'dark' }: BrandMarkProps) {
  const isPrashna = variant === 'prashna' || variant === 'prashna-light';
  const rayColor = isPrashna ? '#D94E28' : '#F4C542';
  const ringColor =
    variant === 'light'
      ? '#FFFFFF'
      : variant === 'prashna-light'
        ? '#F4F1EA'
        : variant === 'prashna'
          ? '#111111'
          : '#30245D';
  const coreColor =
    variant === 'prashna'
      ? '#111111'
      : variant === 'prashna-light'
        ? '#F4F1EA'
        : '#30245D';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="16" cy="5.5" r="2.6" fill={rayColor} />
      <circle cx="23.4" cy="8.6" r="2.3" fill={rayColor} />
      <circle cx="26.5" cy="16" r="2.6" fill={rayColor} />
      <circle cx="23.4" cy="23.4" r="2.3" fill={rayColor} />
      <circle cx="16" cy="26.5" r="2.6" fill={rayColor} />
      <circle cx="8.6" cy="23.4" r="2.3" fill={rayColor} />
      <circle cx="5.5" cy="16" r="2.6" fill={rayColor} />
      <circle cx="8.6" cy="8.6" r="2.3" fill={rayColor} />
      <circle cx="16" cy="16" r="6" fill={ringColor} />
      <circle cx="16" cy="16" r="3" fill={coreColor === ringColor ? rayColor : coreColor} />
    </svg>
  );
}
