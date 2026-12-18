'use client';

// ./src/components/GoltexLogo.tsx
import React from 'react';

interface GoltexLogoProps {
  variant?: 'circular' | 'wordmark';
  surface?: 'dark' | 'light';
  sizes?: string;
  className?: string;
}

export function GoltexLogo({
  variant = 'circular',
  surface = 'dark',
  sizes,
  className,
}: GoltexLogoProps) {
  const isDark = surface === 'dark';
  const src = isDark
    ? '/assets/aistudio/Meta_AI_goltex_circular_celeste_blanco_20261201_052548_6e077757.png'
    : '/assets/aistudio/Meta_AI_goltex_circular_mejorado_20261201_052553_f239042c.png';

  return (
    <img
      src={src}
      alt="Logo GOLTEX.uy"
      className={`rounded-full object-cover shrink-0 ${className ?? ''}`}
      style={{ width: sizes, height: sizes }}
      loading="lazy"
      decoding="async"
    />
  );
}
