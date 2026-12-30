interface BrandMarkProps {
  size?: number;
  variant?: 'light' | 'dark';
}

export function BrandMark({ size = 26, variant = 'dark' }: BrandMarkProps) {
  const coreColor = variant === 'light' ? '#30245D' : '#30245D';
  const rayColor = '#F4C542';
  const ringColor = variant === 'light' ? '#FFFFFF' : '#30245D';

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
