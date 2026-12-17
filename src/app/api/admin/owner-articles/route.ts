// ./src/app/api/admin/owner-articles/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { requireAdminUser } from '../../../../lib/auth';
import { verifySameOrigin } from '../../../../lib/rateLimit';
import { sanitizeTextInput } from '../../../../utils/security';

function normalizeLabel(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isNameMatch(articleName: string, productTitle: string, productTeam: string): boolean {
  const a = normalizeLabel(articleName);
  if (!a) return false;
  const t = normalizeLabel(productTitle);
  const tm = normalizeLabel(productTeam);
  return t === a || tm === a || t.includes(a) || a.includes(t);
}

export async function GET() {
  const authError = await requireAdminUser();
  if (authError) return authError;

  const [articles, storeProducts] = await Promise.all([
    prisma.ownerArticle.findMany({
      orderBy: [{ isActive: 'desc' }, { createdAt: 'desc' }],
    }),
    prisma.product.findMany({
      select: {
        id: true,
        slug: true,
        title: true,
        team: true,
        price: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const enriched = articles.map((art) => {
    const matched = storeProducts.find((p) => isNameMatch(art.name, p.title, p.team));
    return {
      id: art.id,
      name: art.name,
      price: art.price,
      costPrice: art.costPrice,
      isActive: art.isActive,
      createdAt: art.createdAt.toISOString(),
      updatedAt: art.updatedAt.toISOString(),
      inStore: Boolean(matched),
      matchedProduct: matched
        ? {
            id: matched.id,
            title: matched.title,
            price: matched.price,
            slug: matched.slug,
          }
        : null,
    };
  });

  const missingInOwnerList = storeProducts
    .filter((p) => !articles.some((art) => isNameMatch(art.name, p.title, p.team)))
    .map((p) => ({
      id: p.id,
      title: p.title,
      team: p.team,
      price: p.price,
    }));

  return NextResponse.json({
    ok: true,
    articles: enriched,
    storeProductsCount: storeProducts.length,
    missingInOwnerList,
  });
}

export async function POST(req: Request) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const authError = await requireAdminUser();
  if (authError) return authError;

  try {
    const body = (await req.json()) as Record<string, unknown>;

    if (body.action === 'import-from-store') {
      const [existingArticles, storeProducts] = await Promise.all([
        prisma.ownerArticle.findMany({ select: { name: true } }),
        prisma.product.findMany({ select: { title: true, team: true, price: true, costPrice: true } }),
      ]);

      const toInsert = storeProducts.filter(
        (p) => !existingArticles.some((art) => isNameMatch(art.name, p.title, p.team))
      );

      if (toInsert.length > 0) {
        await prisma.ownerArticle.createMany({
          data: toInsert.map((p) => ({
            name: p.title,
            price: Math.max(0, Math.round(p.price)),
            costPrice: Math.max(0, Math.round(p.costPrice)),
            isActive: true,
          })),
        });
      }

      return NextResponse.json({
        ok: true,
        importedCount: toInsert.length,
        message:
          toInsert.length > 0
            ? `Se copiaron ${toInsert.length} artículos desde la tienda.`
            : 'Todos los artículos de la tienda ya estaban en tu lista.',
      });
    }

    if (body.action === 'bulk-status') {
      const ids = Array.isArray(body.ids)
        ? body.ids.map((id) => String(id)).filter(Boolean)
        : [];
      const isActive = Boolean(body.isActive);
      if (ids.length === 0) {
        return NextResponse.json(
          { ok: false, message: 'Seleccioná al menos un artículo.' },
          { status: 400 }
        );
      }
      await prisma.ownerArticle.updateMany({
        where: { id: { in: ids } },
        data: { isActive },
      });
      return NextResponse.json({
        ok: true,
        updatedCount: ids.length,
        message: `${ids.length} artículos marcados como ${isActive ? 'Activos' : 'Inactivos'}.`,
      });
    }

    const name = sanitizeTextInput(String(body.name ?? ''), 120);
    const rawPrice = Number(body.price);
    const price = Number.isFinite(rawPrice) ? Math.max(0, Math.round(rawPrice)) : 0;
    const rawCost = Number(body.costPrice);
    const costPrice = Number.isFinite(rawCost) ? Math.max(0, Math.round(rawCost)) : 0;
    const isActive = body.isActive !== false;

    if (!name) {
      return NextResponse.json(
        { ok: false, message: 'Escribí el nombre del artículo.' },
        { status: 400 }
      );
    }

    const article = await prisma.ownerArticle.create({
      data: {
        name,
        price,
        costPrice,
        isActive,
      },
    });

    return NextResponse.json({ ok: true, article }, { status: 201 });
  } catch (error) {
    console.error('[GOLTEX admin owner-articles POST]', error);
    return NextResponse.json(
      { ok: false, message: 'No se pudo guardar el artículo.' },
      { status: 500 }
    );
  }
}
