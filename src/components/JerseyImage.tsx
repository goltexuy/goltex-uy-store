'use client';

// ./src/components/JerseyImage.tsx
import Image from 'next/image';

interface JerseyImageProps {
  src: string;
  alt: string;
  sizes?: string;
  className?: string;
  width?: number;
  height?: number;
}

export function JerseyImage({
  src,
  alt,
  sizes,
  className,
  width,
  height,
}: JerseyImageProps) {
  const useFill = width === undefined || height === undefined;
  return (
    <Image
      src={src}
      alt={alt}
      sizes={sizes}
      className={className}
      loading="lazy"
      decoding="async"
      priority={false}
      {...(useFill ? { fill: true } : { width, height })}
    />
  );
}
