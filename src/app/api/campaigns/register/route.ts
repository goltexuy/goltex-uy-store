// ./src/app/api/campaigns/register/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { checkRateLimit, verifySameOrigin } from '../../../../lib/rateLimit';
import { sanitizeTextInput } from '../../../../utils/security';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const rateLimited = checkRateLimit(req, 'campaigns-register', 10, 60_000);
  if (rateLimited) return rateLimited;

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const campaignId = String(body.campaignId ?? '').trim();
    const name = sanitizeTextInput(String(body.name ?? ''), 100);
    const email = sanitizeTextInput(String(body.email ?? ''), 120).toLowerCase();
    const phone = sanitizeTextInput(String(body.phone ?? ''), 40);
    const instagram = sanitizeTextInput(String(body.instagram ?? ''), 60);
    const department = sanitizeTextInput(String(body.department ?? 'Montevideo'), 40) || 'Montevideo';
    const notes = sanitizeTextInput(String(body.notes ?? ''), 250);

    if (!campaignId || !name || !email || !EMAIL_RE.test(email)) {
      return NextResponse.json(
        { ok: false, message: 'Completá tu nombre y un email válido para participar.' },
        { status: 400 }
      );
    }

    const campaign = await prisma.siteCampaign.findUnique({
      where: { id: campaignId },
    });

    const now = new Date();
    if (
      !campaign ||
      !campaign.isActive ||
      !campaign.allowRegistration ||
      (campaign.startsAt && campaign.startsAt > now) ||
      (campaign.endsAt && campaign.endsAt < now)
    ) {
      return NextResponse.json(
        { ok: false, message: 'Esta campaña o sorteo ya no se encuentra disponible.' },
        { status: 404 }
      );
    }

    if (campaign.requirePhone && !phone) {
      return NextResponse.json(
        { ok: false, message: 'Ingresá tu celular / WhatsApp para poder contactarte si ganás.' },
        { status: 400 }
      );
    }

    if (campaign.requireInstagram && !instagram) {
      return NextResponse.json(
        { ok: false, message: 'Ingresá tu usuario de Instagram (@usuario).' },
        { status: 400 }
      );
    }

    // Generar referral code único
    const generateReferralCode = () => {
      const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
      let code = '';
      for (let i = 0; i < 8; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return code;
    };

    const registration = await prisma.campaignRegistration.create({
      data: {
        campaignId,
        name,
        email,
        phone,
        instagram,
        department,
        notes,
        referralCode: generateReferralCode(),
        referredByCode: null,
        favorito: null,
        consentimiento: true,
        consentAt: new Date(),
        mayor18: true,
        ipHash: null,
        uaHash: null,
        utmCampaign: null,
        utmMedium: null,
        utmSource: null,
        utmContent: null,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        registration: {
          id: registration.id,
          name: registration.name,
        },
        message: '¡Registro confirmado! Ya estás participando.',
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const code = (error as { code?: string })?.code;
    if (code === 'P2002') {
      return NextResponse.json(
        { ok: false, message: 'Ya estás registrado con ese email en este sorteo.' },
        { status: 409 }
      );
    }
    console.error('[GOLTEX public campaign register POST]', error);
    return NextResponse.json(
      { ok: false, message: 'No pudimos completar tu registro. Probá nuevamente.' },
      { status: 500 }
    );
  }
}
