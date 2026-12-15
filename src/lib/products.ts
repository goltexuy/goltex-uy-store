// ./src/lib/products.ts
import {
  JerseyCategory as PrismaCategory,
  JerseySize as PrismaSize,
  JerseyVersion as PrismaVersion,
  Prisma,
} from '@prisma/client';
import { prisma } from './prisma';
import {
  JerseyCategory,
  JerseyProduct,
  JerseySize,
  JerseyVersion,
} from '../services/catalogService';

export function toClientCategory(cat: PrismaCategory): Exclude<JerseyCategory, 'todos'> {
  const map: Record<PrismaCategory, Exclude<JerseyCategory, 'todos'>> = {
    FUTBOL_URUGUAYO: 'futbol-uruguayo',
    SELECCIONES: 'selecciones',
    CLUBES_EUROPEOS: 'clubes-europeos',
    RETRO: 'retro',
  };
  return map[cat];
}

export function toPrismaCategory(cat: Exclude<JerseyCategory, 'todos'>): PrismaCategory {
  const map: Record<Exclude<JerseyCategory, 'todos'>, PrismaCategory> = {
    'futbol-uruguayo': PrismaCategory.FUTBOL_URUGUAYO,
    selecciones: PrismaCategory.SELECCIONES,
    'clubes-europeos': PrismaCategory.CLUBES_EUROPEOS,
    retro: PrismaCategory.RETRO,
  };
  return map[cat];
}

export function toClientVersion(v: PrismaVersion): JerseyVersion {
  return v === PrismaVersion.JUGADOR ? 'Jugador (Authentic)' : 'Hincha (Stadium)';
}

export function toPrismaVersion(v: JerseyVersion): PrismaVersion {
  return v === 'Jugador (Authentic)' ? PrismaVersion.JUGADOR : PrismaVersion.HINCHA;
}

export type ProductWithRelations = Prisma.ProductGetPayload<{
  include: {
    sizes: true;
    gallery: true;
    questions: true;
  };
}>;

export function mapProductToDto(row: ProductWithRelations): JerseyProduct {
  const sizesStock: Record<JerseySize, number> = { S: 0, M: 0, L: 0, XL: 0, XXL: 0 };
  for (const s of row.sizes) {
    sizesStock[s.size as JerseySize] = s.stock;
  }

  const sortedGallery = [...row.gallery].sort((a, b) => a.sortOrder - b.sortOrder);
  const coverFromGallery = sortedGallery.find((g) => g.isCover)?.url;
  const images = sortedGallery.map((g) => g.url);

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    team: row.team,
    league: row.league,
    category: toClientCategory(row.category),
    season: row.season,
    brand: row.brand,
    version: toClientVersion(row.version),
    price: row.price,
    costPrice: row.costPrice ?? 0,
    originalPrice: row.originalPrice ?? undefined,
    installments: row.installments,
    interestFree: row.interestFree,
    freeShipping: row.freeShipping,
    isFull: row.isFull,
    rating: row.rating,
    reviewCount: row.reviewCount,
    soldCount: row.soldCount,
    imageUrl: coverFromGallery ?? row.imageUrl ?? images[0] ?? undefined,
    images,
    visualSpec: row.visualSpec as unknown as JerseyProduct['visualSpec'],
    sizesStock,
    featured: row.featured,
    dealOfDay: row.dealOfDay,
    description: row.description,
    specs: (Array.isArray(row.specs) ? row.specs : []) as JerseyProduct['specs'],
    questions: row.questions.map((q) => ({
      id: q.id,
      question: q.question,
      answer:
        q.answer ||
        'Gracias por tu consulta. Confirmamos stock y medidas reales por WhatsApp o Instagram @goltex.uy.',
      date: q.createdAt.toLocaleDateString('es-UY'),
    })),
  };
}

export async function getCatalogProducts(): Promise<JerseyProduct[]> {
  try {
    const rows = await prisma.product.findMany({
      include: {
        sizes: true,
        gallery: { orderBy: { sortOrder: 'asc' } },
        questions: { orderBy: { createdAt: 'desc' } },
      },
      orderBy: [{ isFull: 'desc' }, { updatedAt: 'desc' }],
    });
    return (rows as unknown as ProductWithRelations[]).map(mapProductToDto);
  } catch (err) {
    console.error('[GOLTEX products] Error cargando catálogo:', err);
    return [];
  }
}

export async function getProductBySlug(slug: string): Promise<JerseyProduct | null> {
  try {
    const row = await prisma.product.findUnique({
      where: { slug },
      include: {
        sizes: true,
        gallery: { orderBy: { sortOrder: 'asc' } },
        questions: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!row) return null;
    return mapProductToDto(row as unknown as ProductWithRelations);
  } catch (err) {
    console.error('[GOLTEX products] Error cargando producto por slug:', err);
    return null;
  }
}

export { PrismaSize };
