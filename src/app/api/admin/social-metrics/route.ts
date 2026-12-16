// ./src/app/api/admin/social-metrics/route.ts
import { NextResponse } from 'next/server';
import { withAdminRoute } from '../../../../lib/adminRoute';
import { prisma } from '../../../../lib/prisma';
import { sanitizeTextInput } from '../../../../utils/security';

interface SocialMetricInput {
  platform: string;
  periodLabel: string;
  recordedAt?: string;
  followers?: number;
  reach?: number;
  interactions?: number;
  inquiries?: number;
  adSpend?: number;
  notes?: string;
}

export const GET = withAdminRoute(
  async () => {
    const metrics = await prisma.socialMetric.findMany({
      orderBy: [{ recordedAt: 'desc' }, { createdAt: 'desc' }],
      take: 100,
    });

    return NextResponse.json({ ok: true, metrics });
  },
  {
    errorMessage: 'No pudimos cargar las métricas de redes sociales.',
    errorPayload: { metrics: [] },
  }
);

export const POST = withAdminRoute(
  async (req: Request) => {

    const body = (await req.json()) as SocialMetricInput;
    const platform = sanitizeTextInput(body.platform || '', 40);
    const periodLabel = sanitizeTextInput(body.periodLabel || '', 60);

    if (!platform || !periodLabel) {
      return NextResponse.json(
        { ok: false, message: 'Seleccioná la red social y el período (ej: Diciembre 2026).' },
        { status: 400 }
      );
    }

    const parsedDate = body.recordedAt ? new Date(body.recordedAt) : new Date();
    const recordedAt = Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;

    const created = await prisma.socialMetric.create({
      data: {
        platform,
        periodLabel,
        recordedAt,
        followers: Math.max(0, Math.round(Number(body.followers) || 0)),
        reach: Math.max(0, Math.round(Number(body.reach) || 0)),
        interactions: Math.max(0, Math.round(Number(body.interactions) || 0)),
        inquiries: Math.max(0, Math.round(Number(body.inquiries) || 0)),
        adSpend: Math.max(0, Math.round(Number(body.adSpend) || 0)),
        notes: sanitizeTextInput(body.notes || '', 300),
      },
    });

    return NextResponse.json({ ok: true, metric: created });
  },
  { errorMessage: 'No pudimos guardar el registro de redes sociales.' }
);
