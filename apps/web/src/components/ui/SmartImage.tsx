import { useState, type ImgHTMLAttributes } from 'react';

interface SmartImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
  alt: string;
}

/**
 * Image that degrades gracefully: if the URL fails to load (e.g. an Unsplash id that
 * no longer resolves), it shows a tasteful gradient placeholder instead of a broken icon.
 */
export function SmartImage({ src, alt, className = '', ...rest }: SmartImageProps) {
  const [failed, setFailed] = useState(!src);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-gradient-to-br from-surface-raised to-surface ${className}`}
      >
        <span className="font-display text-2xl text-fg-subtle">Artevo</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
}
