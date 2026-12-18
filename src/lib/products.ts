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
  ProductQuestion,
} from '../services/catalogService';

export const DEFAULT_PRODUCT_QUESTION_ANSWER =
  '¡Hola! Gracias por tu consulta. Confirmamos stock, medidas reales y fotos por WhatsApp o Instagram @goltex.uy.';

export const PRODUCT_WITH_RELATIONS_INCLUDE = {
  sizes: true,
  gallery: { orderBy: { sortOrder: 'asc' } },
  questions: { orderBy: { createdAt: 'desc' } },
} satisfies Prisma.ProductInclude;

export const PRODUCT_CATALOG_ORDER_BY: Prisma.ProductOrderByWithRelationInput[] = [
  { isFull: 'desc' },
  { updatedAt: 'desc' },
];

const CLIENT_CATEGORY_MAP: Record<PrismaCategory, Exclude<JerseyCategory, 'todos'>> = {
  FUTBOL_URUGUAYO: 'futbol-uruguayo',
  SELECCIONES: 'selecciones',
  CLUBES_EUROPEOS: 'clubes-europeos',
  RETRO: 'retro',
};

const PRISMA_CATEGORY_MAP: Record<Exclude<JerseyCategory, 'todos'>, PrismaCategory> = {
  'futbol-uruguayo': PrismaCategory.FUTBOL_URUGUAYO,
  selecciones: PrismaCategory.SELECCIONES,
  'clubes-europeos': PrismaCategory.CLUBES_EUROPEOS,
  retro: PrismaCategory.RETRO,
};

export function toClientCategory(cat: PrismaCategory): Exclude<JerseyCategory, 'todos'> {
  return CLIENT_CATEGORY_MAP[cat];
}

export function toPrismaCategory(cat: Exclude<JerseyCategory, 'todos'>): PrismaCategory {
  return PRISMA_CATEGORY_MAP[cat];
}

export function toClientVersion(v: PrismaVersion): JerseyVersion {
  return v === PrismaVersion.JUGADOR ? 'Jugador (Authentic)' : 'Hincha (Stadium)';
}

export function toPrismaVersion(v: JerseyVersion): PrismaVersion {
  return v === 'Jugador (Authentic)' ? PrismaVersion.JUGADOR : PrismaVersion.HINCHA;
}

export type ProductWithRelations = Prisma.ProductGetPayload<{
  include: typeof PRODUCT_WITH_RELATIONS_INCLUDE;
}>;

export function mapProductQuestionToDto(q: {
  id: string;
  question: string;
  answer: string | null;
  createdAt: Date;
}): ProductQuestion {
  return {
    id: q.id,
    question: q.question,
    answer: q.answer || DEFAULT_PRODUCT_QUESTION_ANSWER,
    date: q.createdAt.toLocaleDateString('es-UY'),
  };
}

export function mapProductToDto(row: ProductWithRelations): JerseyProduct {
  const sizesStock: Record<JerseySize, number> = { S: 0, M: 0, L: 0, XL: 0, XXL: 0 };
  for (const s of row.sizes) {
    if (s.size in sizesStock) {
      sizesStock[s.size as JerseySize] = s.stock;
    }
  }

  const sortedGallery =
    row.gallery.length > 1
      ? [...row.gallery].sort((a, b) => a.sortOrder - b.sortOrder)
      : row.gallery;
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
    questions: row.questions.map(mapProductQuestionToDto),
  };
}

export async function loadCatalogProducts(): Promise<JerseyProduct[]> {
  const rows = await prisma.product.findMany({
    include: PRODUCT_WITH_RELATIONS_INCLUDE,
    orderBy: PRODUCT_CATALOG_ORDER_BY,
  });
  return (rows as unknown as ProductWithRelations[]).map(mapProductToDto);
}

export async function getActiveProducts(): Promise<JerseyProduct[]> {
  return getCatalogProducts();
}

export async function getCatalogProducts(): Promise<JerseyProduct[]> {
  try {
    return await loadCatalogProducts();
  } catch (err) {
    console.error('[GOLTEX products] Error cargando catálogo:', err);
    return [];
  }
}

export async function getProductBySlug(slug: string): Promise<JerseyProduct | null> {
  const cleanSlug = slug.trim();
  if (!cleanSlug) return null;

  try {
    const row = await prisma.product.findUnique({
      where: { slug: cleanSlug },
      include: PRODUCT_WITH_RELATIONS_INCLUDE,
    });
    if (!row) return null;
    return mapProductToDto(row as unknown as ProductWithRelations);
  } catch (err) {
    console.error('[GOLTEX products] Error cargando producto por slug:', err);
    return null;
  }
}

export { PrismaSize };
