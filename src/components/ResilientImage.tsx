import { useState } from 'react';
import { FlaskConical } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function ResilientImage({ src, alt, className = '', fallbackLabel }: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-mist via-surface-variant to-outline-variant/40 text-deep px-6 text-center ${className}`}
      >
        <span className="w-12 h-12 rounded-full bg-surface border border-outline-variant flex items-center justify-center text-primary">
          <FlaskConical className="w-6 h-6" aria-hidden="true" />
        </span>
        <span className="font-caption text-sm font-semibold text-deep">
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
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
