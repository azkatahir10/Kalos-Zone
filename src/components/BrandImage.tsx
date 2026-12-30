import { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface BrandImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function BrandImage({ src, alt, className = '', fallbackLabel }: BrandImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F5E9EC] via-[#FCF8F8] to-[#EAD7DD] text-[#6E5159] p-6 text-center ${className}`}
      >
        <Sparkles className="w-6 h-6 text-[#B83858]/60 mb-2" aria-hidden="true" />
        <span className="font-display text-sm font-medium text-[#2C181E]">
          {fallbackLabel ?? alt}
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
