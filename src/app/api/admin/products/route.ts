// ./src/app/api/admin/products/route.ts
import { NextResponse } from 'next/server';
import {
  JerseyCategory as PrismaCategory,
  JerseySize as PrismaSize,
  JerseyVersion as PrismaVersion,
  Prisma,
} from '@prisma/client';
import { prisma } from '../../../../lib/prisma';
import {
  ALL_SIZES,
  JerseyCategory,
  JerseyProduct,
  JerseySize,
  JerseyVersion,
} from '../../../../services/catalogService';

function toClientCategory(cat: PrismaCategory): Exclude<JerseyCategory, 'todos'> {
  const map: Record<PrismaCategory, Exclude<JerseyCategory, 'todos'>> = {
    FUTBOL_URUGUAYO: 'futbol-uruguayo',
    SELECCIONES: 'selecciones',
    CLUBES_EUROPEOS: 'clubes-europeos',
    RETRO: 'retro',
  };
  return map[cat];
}

function toPrismaCategory(cat: Exclude<JerseyCategory, 'todos'>): PrismaCategory {
  const map: Record<Exclude<JerseyCategory, 'todos'>, PrismaCategory> = {
    'futbol-uruguayo': PrismaCategory.FUTBOL_URUGUAYO,
    selecciones: PrismaCategory.SELECCIONES,
    'clubes-europeos': PrismaCategory.CLUBES_EUROPEOS,
    retro: PrismaCategory.RETRO,
  };
  return map[cat];
}

function toClientVersion(v: PrismaVersion): JerseyVersion {
  return v === PrismaVersion.JUGADOR ? 'Jugador (Authentic)' : 'Hincha (Stadium)';
}

function toPrismaVersion(v: JerseyVersion): PrismaVersion {
  return v === 'Jugador (Authentic)' ? PrismaVersion.JUGADOR : PrismaVersion.HINCHA;
}

type ProductWithRelations = Prisma.ProductGetPayload<{
  include: {
    sizes: true;
    gallery: true;
  };
}>;

function mapProductToDto(row: ProductWithRelations): JerseyProduct {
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
    questions: [],
  };
}

export async function GET() {
  try {
    const rows = await prisma.product.findMany({
      include: {
        sizes: true,
        gallery: { orderBy: { sortOrder: 'asc' } },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json({
      ok: true,
      products: rows.map(mapProductToDto),
    });
  } catch {
    return NextResponse.json(
      { ok: false, products: [], message: 'No pudimos cargar los productos desde la base de datos.' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as JerseyProduct;

    if (!body.title?.trim() || !body.team?.trim() || !body.slug?.trim()) {
      return NextResponse.json(
        { ok: false, message: 'Faltan título, equipo o slug del producto.' },
        { status: 400 }
      );
    }

    const galleryUrls = Array.from(
      new Set([...(body.images || []), ...(body.imageUrl ? [body.imageUrl] : [])].filter(Boolean))
    );
    const coverUrl = body.imageUrl || galleryUrls[0] || null;

    const saved = await prisma.product.upsert({
      where: { slug: body.slug },
      update: {
        title: body.title.trim(),
        team: body.team.trim(),
        league: body.league || 'Edición Oficial',
        category: toPrismaCategory(body.category),
        season: body.season || '2026',
        brand: body.brand || 'GOLTEX',
        version: toPrismaVersion(body.version),
        price: Math.max(0, Math.round(body.price)),
        originalPrice: body.originalPrice ? Math.round(body.originalPrice) : null,
        installments: body.installments || 12,
        interestFree: Boolean(body.interestFree),
        freeShipping: Boolean(body.freeShipping),
        isFull: Boolean(body.isFull),
        imageUrl: coverUrl,
        visualSpec: body.visualSpec as unknown as Prisma.InputJsonValue,
        specs: (body.specs || []) as unknown as Prisma.InputJsonValue,
        featured: Boolean(body.featured),
        dealOfDay: Boolean(body.dealOfDay),
        description: body.description || '',
      },
      create: {
        id: body.id || undefined,
        slug: body.slug,
        title: body.title.trim(),
        team: body.team.trim(),
        league: body.league || 'Edición Oficial',
        category: toPrismaCategory(body.category),
        season: body.season || '2026',
        brand: body.brand || 'GOLTEX',
        version: toPrismaVersion(body.version),
        price: Math.max(0, Math.round(body.price)),
        originalPrice: body.originalPrice ? Math.round(body.originalPrice) : null,
        installments: body.installments || 12,
        interestFree: Boolean(body.interestFree),
        freeShipping: Boolean(body.freeShipping),
        isFull: Boolean(body.isFull),
        imageUrl: coverUrl,
        visualSpec: body.visualSpec as unknown as Prisma.InputJsonValue,
        specs: (body.specs || []) as unknown as Prisma.InputJsonValue,
        featured: Boolean(body.featured),
        dealOfDay: Boolean(body.dealOfDay),
        description: body.description || '',
      },
    });

    await prisma.productImage.deleteMany({ where: { productId: saved.id } });
    if (galleryUrls.length > 0) {
      await prisma.productImage.createMany({
        data: galleryUrls.map((url, idx) => ({
          productId: saved.id,
          url,
          isCover: url === coverUrl || (idx === 0 && !coverUrl),
          sortOrder: idx,
          source: url.startsWith('/nuevas/') || url.startsWith('/images/') ? 'local' : 's3',
        })),
      });
    }

    await Promise.all(
      ALL_SIZES.map((sz) => {
        const sizeEnum = sz as PrismaSize;
        return prisma.productSizeStock.upsert({
          where: {
            productId_size: {
              productId: saved.id,
              size: sizeEnum,
            },
          },
          update: { stock: body.sizesStock?.[sz] ?? 0 },
          create: {
            productId: saved.id,
            size: sizeEnum,
            stock: body.sizesStock?.[sz] ?? 0,
          },
        });
      })
    );

    const hydrated = await prisma.product.findUniqueOrThrow({
      where: { id: saved.id },
      include: { sizes: true, gallery: { orderBy: { sortOrder: 'asc' } } },
    });

    return NextResponse.json({
      ok: true,
      product: mapProductToDto(hydrated as unknown as ProductWithRelations),
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: 'No pudimos guardar el producto en Prisma Postgres.' },
      { status: 500 }
    );
  }
}
