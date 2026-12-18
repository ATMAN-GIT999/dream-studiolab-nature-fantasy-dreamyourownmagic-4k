import { useState, type CSSProperties } from 'react';
import { Mountain } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
  loading?: 'eager' | 'lazy';
  draggable?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = '',
  style,
  loading = 'eager',
  draggable = false,
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        style={style}
        className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#0b1020] via-[#090c14] to-[#050505] text-zinc-500 ${className}`}
      >
        <Mountain className="h-8 w-8 stroke-[1.5]" aria-hidden="true" />
        <span className="max-w-[80%] text-center text-xs text-zinc-400">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      draggable={draggable}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      style={style}
    />
  );
}
