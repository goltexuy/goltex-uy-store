// ./src/app/api/admin/products/route.ts
import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '../../../../lib/prisma';
import {
  getCatalogProducts,
  mapProductToDto,
  PrismaSize,
  ProductWithRelations,
  toPrismaCategory,
  toPrismaVersion,
} from '../../../../lib/products';
import { ALL_SIZES, JerseyProduct } from '../../../../services/catalogService';

export async function GET() {
  const products = await getCatalogProducts();
  return NextResponse.json({ ok: true, products });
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
      include: {
        sizes: true,
        gallery: { orderBy: { sortOrder: 'asc' } },
        questions: { orderBy: { createdAt: 'desc' } },
      },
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
