import type { Metadata } from 'next';
import React, { Suspense } from 'react';
import { prisma } from '@/lib/prisma';
import { getActiveProducts } from '@/lib/products';
import { SORTEO_CONFIG, isSorteoClosed } from '@/lib/sorteo';
import {
  SorteoView,
  type SorteoFeaturedProduct,
} from '@/components/sorteo/SorteoView';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Sorteo: ganate una camiseta a elección | Goltex.uy',
  description:
    'Participá gratis por una camiseta deportiva a elección de Goltex.uy con envío sin costo a todo Uruguay. Anotate en 30 segundos y sumá chances compartiendo.',
  alternates: {
    canonical: '/sorteo',
  },
  openGraph: {
    title: 'Sorteo Goltex.uy: ganate una camiseta a elección',
    description:
      'Participá gratis por una camiseta deportiva a elección con envío gratis a los 19 departamentos de Uruguay.',
    url: 'https://goltexuy.vercel.app/sorteo',
    siteName: 'Goltex.uy',
    locale: 'es_UY',
    type: 'website',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Sorteo Goltex.uy: ganate una camiseta a elección',
      },
    ],
  },
};

export default async function SorteoPage() {
  let initialCount: number = SORTEO_CONFIG.baseParticipantsCount;
  let featuredProducts: SorteoFeaturedProduct[] = [];

  try {
    const [count, products] = await Promise.all([
      prisma.campaignRegistration.count({
        where: { campaignId: SORTEO_CONFIG.campaignSlug },
      }),
      getActiveProducts(),
    ]);
    initialCount = SORTEO_CONFIG.baseParticipantsCount + count;
    featuredProducts = products.slice(0, 3).map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      team: p.team,
      priceUYU: p.price,
      image: p.imageUrl ?? p.images?.[0] ?? '',
    }));
  } catch {
    initialCount = SORTEO_CONFIG.baseParticipantsCount;
    featuredProducts = [];
  }

  const initialClosed = isSorteoClosed();

  return (
    <Suspense fallback={<div className="min-h-screen bg-background pt-28" />}>
      <SorteoView
        initialCount={initialCount}
        initialClosed={initialClosed}
        featuredProducts={featuredProducts}
      />
    </Suspense>
  );
}
