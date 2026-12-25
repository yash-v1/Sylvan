import { useState } from 'react';
import { Sprout } from 'lucide-react';

interface SpeciesAvatarProps {
  src: string | null;
  alt: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'w-9 h-9 rounded-full',
  md: 'w-12 h-12 rounded-xl',
  lg: 'w-20 h-20 rounded-2xl',
  xl: 'w-28 h-28 rounded-2xl',
};

export function SpeciesAvatar({
  src,
  alt,
  size = 'md',
  className = '',
}: SpeciesAvatarProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${SIZE_CLASSES[size]} bg-[#EEF3EE] text-[#1B3B2B] flex items-center justify-center shrink-0 border border-[#DCE5DC] ${className}`}
        aria-label={alt}
      >
        <Sprout className={size === 'sm' ? 'w-4 h-4' : 'w-6 h-6'} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={`${SIZE_CLASSES[size]} object-cover shrink-0 border border-[#DCE5DC] bg-[#EEF3EE] ${className}`}
      loading="lazy"
    />
  );
}
