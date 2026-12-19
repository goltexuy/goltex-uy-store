// ./src/app/api/admin/banners/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { requireAdminUser } from '../../../../lib/auth';
import { verifySameOrigin } from '../../../../lib/rateLimit';
import { sanitizeImageUrl, sanitizeTextInput } from '../../../../utils/security';

const ALLOWED_CATEGORIES = new Set([
  'todos',
  'futbol-uruguayo',
  'selecciones',
  'clubes-europeos',
  'retro',
]);

export async function GET() {
  const authError = await requireAdminUser();
  if (authError) return authError;

  const banners = await prisma.heroBanner.findMany({
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
  });

  return NextResponse.json({ ok: true, banners });
}

export async function POST(req: Request) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const authError = await requireAdminUser();
  if (authError) return authError;

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const headline = sanitizeTextInput(String(body.headline ?? ''), 120);
    const imageUrl = sanitizeImageUrl(String(body.imageUrl ?? ''));

    if (!headline || !imageUrl) {
      return NextResponse.json(
        { ok: false, message: 'El título principal y la imagen del banner son obligatorios.' },
        { status: 400 }
      );
    }

    const filterCategoryRaw = String(body.filterCategory ?? 'todos');
    const filterCategory = ALLOWED_CATEGORIES.has(filterCategoryRaw) ? filterCategoryRaw : 'todos';

    const banner = await prisma.heroBanner.create({
      data: {
        kicker: sanitizeTextInput(String(body.kicker ?? 'GOLTEX.uy — Tienda online de camisetas de fútbol en Uruguay'), 80) || 'GOLTEX.uy — Tienda online de camisetas de fútbol en Uruguay',
        headline,
        subheadline: sanitizeTextInput(String(body.subheadline ?? ''), 220),
        ctaLabel: sanitizeTextInput(String(body.ctaLabel ?? 'Ver ofertas'), 50) || 'Ver ofertas',
        filterCategory,
        targetUrl: sanitizeTextInput(String(body.targetUrl ?? ''), 200),
        imageUrl,
        accentColor: sanitizeTextInput(String(body.accentColor ?? '#24B3F0'), 20) || '#24B3F0',
        sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : 0,
        isActive: body.isActive !== false,
        startsAt: body.startsAt ? new Date(String(body.startsAt)) : null,
        endsAt: body.endsAt ? new Date(String(body.endsAt)) : null,
      },
    });

    return NextResponse.json({ ok: true, banner }, { status: 201 });
  } catch (error) {
    console.error('[GOLTEX admin banners POST]', error);
    return NextResponse.json({ ok: false, message: 'No se pudo guardar el banner.' }, { status: 500 });
  }
}
