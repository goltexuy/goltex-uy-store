'use client';

// ./src/components/JerseyImage.tsx
import Image from 'next/image';

interface JerseyImageProps {
  src: string;
  alt: string;
  sizes?: string;
  className?: string;
}

export function JerseyImage({
  src,
  alt,
  sizes,
  className,
}: JerseyImageProps) {
  return (
    <Image
      src={src}
      alt={alt}
      sizes={sizes}
      className={className}
      loading="lazy"
      decoding="async"
      priority={false}
    />
  );
}
