// ./src/app/api/admin/campaigns/[id]/registrations/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '../../../../../../lib/prisma';
import { requireAdminUser } from '../../../../../../lib/auth';
import { verifySameOrigin } from '../../../../../../lib/rateLimit';

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdminUser();
  if (authError) return authError;

  const { id } = await context.params;
  const registrations = await prisma.campaignRegistration.findMany({
    where: { campaignId: id },
    orderBy: [{ isWinner: 'desc' }, { createdAt: 'desc' }],
  });

  return NextResponse.json({ ok: true, registrations });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const authError = await requireAdminUser();
  if (authError) return authError;

  const { id } = await context.params;
  try {
    const body = (await req.json()) as { action?: string; registrationId?: string };

    if (body.action === 'pick-winner') {
      const candidates = await prisma.campaignRegistration.findMany({
        where: { campaignId: id, isWinner: false },
      });
      if (candidates.length === 0) {
        return NextResponse.json(
          { ok: false, message: 'No hay participantes elegibles sin premio.' },
          { status: 400 }
        );
      }
      const winnerIndex = Math.floor(Math.random() * candidates.length);
      const chosen = candidates[winnerIndex];
      const updated = await prisma.campaignRegistration.update({
        where: { id: chosen.id },
        data: { isWinner: true },
      });
      return NextResponse.json({ ok: true, winner: updated });
    }

    if (body.action === 'toggle-winner' && body.registrationId) {
      const existing = await prisma.campaignRegistration.findUnique({
        where: { id: body.registrationId },
      });
      if (!existing || existing.campaignId !== id) {
        return NextResponse.json({ ok: false, message: 'Participante no encontrado.' }, { status: 404 });
      }
      const updated = await prisma.campaignRegistration.update({
        where: { id: existing.id },
        data: { isWinner: !existing.isWinner },
      });
      return NextResponse.json({ ok: true, registration: updated });
    }

    return NextResponse.json({ ok: false, message: 'Acción inválida.' }, { status: 400 });
  } catch (error) {
    console.error('[GOLTEX admin registrations POST]', error);
    return NextResponse.json({ ok: false, message: 'Error procesando participantes.' }, { status: 500 });
  }
}
