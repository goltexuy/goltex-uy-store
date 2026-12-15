// ./src/app/api/admin/products/route.ts
import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { requireAdminUser } from '../../../../lib/auth';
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
  const authError = await requireAdminUser();
  if (authError) return authError;

  const products = await getCatalogProducts();
  return NextResponse.json({ ok: true, products });
}

export async function POST(req: Request) {
  try {
    const authError = await requireAdminUser();
    if (authError) return authError;

    const body = (await req.json()) as JerseyProduct;

    if (!body.title?.trim() || !body.team?.trim() || !body.slug?.trim()) {
      return NextResponse.json(
        { ok: false, message: 'Faltan título, equipo o slug del producto.' },
        { status: 400 }
      );
    }

    if (typeof body.price !== 'number' || Number.isNaN(body.price) || body.price < 0) {
      return NextResponse.json(
        { ok: false, message: 'El precio en $U debe ser un número válido mayor o igual a 0.' },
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
        costPrice: Math.max(0, Math.round(Number(body.costPrice) || 0)),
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
        costPrice: Math.max(0, Math.round(Number(body.costPrice) || 0)),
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
        const safeStock = Math.max(0, Math.round(Number(body.sizesStock?.[sz] ?? 0)) || 0);
        return prisma.productSizeStock.upsert({
          where: {
            productId_size: {
              productId: saved.id,
              size: sizeEnum,
            },
          },
          update: { stock: safeStock },
          create: {
            productId: saved.id,
            size: sizeEnum,
            stock: safeStock,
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
