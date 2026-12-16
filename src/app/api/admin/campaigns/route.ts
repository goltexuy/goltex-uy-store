// ./src/app/api/admin/campaigns/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { requireAdminUser } from '../../../../lib/auth';
import { verifySameOrigin } from '../../../../lib/rateLimit';
import { sanitizeImageUrl, sanitizeTextInput } from '../../../../utils/security';

const ALLOWED_TYPES = new Set(['modal', 'alert', 'raffle']);

export async function GET() {
  const authError = await requireAdminUser();
  if (authError) return authError;

  const [campaigns, regs] = await Promise.all([
    prisma.siteCampaign.findMany({
      orderBy: { createdAt: 'desc' },
    }),
    prisma.campaignRegistration.findMany({
      select: { campaignId: true },
    }),
  ]);

  const countMap = new Map<string, number>();
  for (const r of regs) {
    countMap.set(r.campaignId, (countMap.get(r.campaignId) ?? 0) + 1);
  }

  return NextResponse.json({
    ok: true,
    campaigns: campaigns.map((c) => ({
      id: c.id,
      type: c.type,
      badge: c.badge,
      title: c.title,
      subtitle: c.subtitle,
      bodyText: c.bodyText,
      imageUrl: c.imageUrl,
      ctaLabel: c.ctaLabel,
      ctaUrl: c.ctaUrl,
      accentColor: c.accentColor,
      isActive: c.isActive,
      showOnce: c.showOnce,
      allowRegistration: c.allowRegistration,
      requireInstagram: c.requireInstagram,
      requirePhone: c.requirePhone,
      prizeSummary: c.prizeSummary,
      startsAt: c.startsAt ? c.startsAt.toISOString() : null,
      endsAt: c.endsAt ? c.endsAt.toISOString() : null,
      registrationsCount: countMap.get(c.id) ?? 0,
    })),
  });
}

export async function POST(req: Request) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const authError = await requireAdminUser();
  if (authError) return authError;

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const title = sanitizeTextInput(String(body.title ?? ''), 120);
    if (!title) {
      return NextResponse.json(
        { ok: false, message: 'El título de la alerta, ventana o sorteo es obligatorio.' },
        { status: 400 }
      );
    }

    const typeRaw = String(body.type ?? 'modal');
    const type = ALLOWED_TYPES.has(typeRaw) ? typeRaw : 'modal';
    const imageUrl = body.imageUrl ? sanitizeImageUrl(String(body.imageUrl)) : '';

    const campaign = await prisma.siteCampaign.create({
      data: {
        type,
        badge: sanitizeTextInput(String(body.badge ?? 'NOVEDAD'), 40) || 'NOVEDAD',
        title,
        subtitle: sanitizeTextInput(String(body.subtitle ?? ''), 180),
        bodyText: sanitizeTextInput(String(body.bodyText ?? ''), 800),
        imageUrl,
        ctaLabel: sanitizeTextInput(String(body.ctaLabel ?? 'Participar ahora'), 60) || 'Participar ahora',
        ctaUrl: sanitizeTextInput(String(body.ctaUrl ?? ''), 200),
        accentColor: sanitizeTextInput(String(body.accentColor ?? '#24B3F0'), 20) || '#24B3F0',
        isActive: body.isActive !== false,
        showOnce: body.showOnce !== false,
        allowRegistration: type === 'raffle' ? true : Boolean(body.allowRegistration),
        requireInstagram: Boolean(body.requireInstagram),
        requirePhone: body.requirePhone !== false,
        prizeSummary: sanitizeTextInput(String(body.prizeSummary ?? ''), 180),
        startsAt: body.startsAt ? new Date(String(body.startsAt)) : null,
        endsAt: body.endsAt ? new Date(String(body.endsAt)) : null,
      },
    });

    return NextResponse.json({ ok: true, campaign }, { status: 201 });
  } catch (error) {
    console.error('[GOLTEX admin campaigns POST]', error);
    return NextResponse.json({ ok: false, message: 'No se pudo crear la campaña.' }, { status: 500 });
  }
}
