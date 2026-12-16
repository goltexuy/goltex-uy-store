// ./src/app/api/admin/campaigns/[id]/route.ts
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

    if (body.type !== undefined) data.type = String(body.type);
    if (body.badge !== undefined) data.badge = sanitizeTextInput(String(body.badge), 40);
    if (body.title !== undefined) data.title = sanitizeTextInput(String(body.title), 120);
    if (body.subtitle !== undefined) data.subtitle = sanitizeTextInput(String(body.subtitle), 180);
    if (body.bodyText !== undefined) data.bodyText = sanitizeTextInput(String(body.bodyText), 800);
    if (body.imageUrl !== undefined) {
      data.imageUrl = body.imageUrl ? sanitizeImageUrl(String(body.imageUrl)) : '';
    }
    if (body.ctaLabel !== undefined) data.ctaLabel = sanitizeTextInput(String(body.ctaLabel), 60);
    if (body.ctaUrl !== undefined) data.ctaUrl = sanitizeTextInput(String(body.ctaUrl), 200);
    if (body.accentColor !== undefined) data.accentColor = sanitizeTextInput(String(body.accentColor), 20);
    if (body.isActive !== undefined) data.isActive = Boolean(body.isActive);
    if (body.showOnce !== undefined) data.showOnce = Boolean(body.showOnce);
    if (body.allowRegistration !== undefined) data.allowRegistration = Boolean(body.allowRegistration);
    if (body.requireInstagram !== undefined) data.requireInstagram = Boolean(body.requireInstagram);
    if (body.requirePhone !== undefined) data.requirePhone = Boolean(body.requirePhone);
    if (body.prizeSummary !== undefined) data.prizeSummary = sanitizeTextInput(String(body.prizeSummary), 180);
    if (body.startsAt !== undefined) data.startsAt = body.startsAt ? new Date(String(body.startsAt)) : null;
    if (body.endsAt !== undefined) data.endsAt = body.endsAt ? new Date(String(body.endsAt)) : null;

    const campaign = await prisma.siteCampaign.update({
      where: { id },
      data,
    });

    return NextResponse.json({ ok: true, campaign });
  } catch (error) {
    console.error('[GOLTEX admin campaigns PATCH]', error);
    return NextResponse.json({ ok: false, message: 'No se pudo actualizar la campaña.' }, { status: 500 });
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
    await prisma.siteCampaign.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[GOLTEX admin campaigns DELETE]', error);
    return NextResponse.json({ ok: false, message: 'No se pudo eliminar la campaña.' }, { status: 500 });
  }
}
