// ./src/app/api/admin/banners/[id]/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '../../../../../lib/prisma';
import { requireAdminUser } from '../../../../../lib/auth';
import { verifySameOrigin } from '../../../../../lib/rateLimit';
import { sanitizeImageUrl, sanitizeTextInput } from '../../../../../utils/security';

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const authError = await requireAdminUser();
  if (authError) return authError;

  const { id } = await context.params;
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const data: Record<string, unknown> = {};

    if (body.kicker !== undefined) data.kicker = sanitizeTextInput(String(body.kicker), 80);
    if (body.headline !== undefined) data.headline = sanitizeTextInput(String(body.headline), 120);
    if (body.subheadline !== undefined) data.subheadline = sanitizeTextInput(String(body.subheadline), 220);
    if (body.ctaLabel !== undefined) data.ctaLabel = sanitizeTextInput(String(body.ctaLabel), 50);
    if (body.filterCategory !== undefined) data.filterCategory = String(body.filterCategory);
    if (body.targetUrl !== undefined) data.targetUrl = sanitizeTextInput(String(body.targetUrl), 200);
    if (body.imageUrl !== undefined) {
      const cleanUrl = sanitizeImageUrl(String(body.imageUrl));
      if (!cleanUrl) {
        return NextResponse.json({ ok: false, message: 'URL de imagen inválida.' }, { status: 400 });
      }
      data.imageUrl = cleanUrl;
    }
    if (body.accentColor !== undefined) data.accentColor = sanitizeTextInput(String(body.accentColor), 20);
    if (body.sortOrder !== undefined) data.sortOrder = Number(body.sortOrder) || 0;
    if (body.isActive !== undefined) data.isActive = Boolean(body.isActive);
    if (body.startsAt !== undefined) data.startsAt = body.startsAt ? new Date(String(body.startsAt)) : null;
    if (body.endsAt !== undefined) data.endsAt = body.endsAt ? new Date(String(body.endsAt)) : null;

    const banner = await prisma.heroBanner.update({
      where: { id },
      data,
    });

    return NextResponse.json({ ok: true, banner });
  } catch (error) {
    console.error('[GOLTEX admin banners PATCH]', error);
    return NextResponse.json({ ok: false, message: 'No se pudo actualizar el banner.' }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const authError = await requireAdminUser();
  if (authError) return authError;

  const { id } = await context.params;
  try {
    await prisma.heroBanner.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[GOLTEX admin banners DELETE]', error);
    return NextResponse.json({ ok: false, message: 'No se pudo eliminar el banner.' }, { status: 500 });
  }
}
