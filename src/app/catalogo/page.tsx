// ./src/app/catalogo/page.tsx
import type { Metadata } from 'next';
import React, { Suspense } from 'react';
import { CatalogPageView } from '@/components/catalogo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Catálogo de Camisetas | GOLTEX.uy',
  description:
    'Explorá el catálogo completo de camisetas deportivas en Uruguay: fútbol uruguayo, selecciones, clubes europeos y ediciones retro. Filtrá por talle, marca y versión.',
  alternates: {
    canonical: '/catalogo',
  },
};

export default function CatalogoPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <CatalogPageView />
    </Suspense>
  );
}
