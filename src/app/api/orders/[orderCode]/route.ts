// ./src/app/api/orders/[orderCode]/route.ts
import { NextResponse } from 'next/server';
import { UserRole } from '@prisma/client';
import { getSessionUser } from '../../../../lib/auth';
import { prisma } from '../../../../lib/prisma';
import { checkRateLimit, verifySameOrigin } from '../../../../lib/rateLimit';
import { sanitizeTextInput } from '../../../../utils/security';

export async function PATCH(
  req: Request,
  context: { params: Promise<{ orderCode: string }> }
) {
  try {
    const originErr = verifySameOrigin(req);
    if (originErr) return originErr;

    const rateErr = checkRateLimit(req, 'orders:patch', 20, 60_000);
    if (rateErr) return rateErr;

    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ ok: false, message: 'Sesión no iniciada.' }, { status: 401 });
    }
    if (user.role !== UserRole.ADMIN) {
      return NextResponse.json(
        { ok: false, message: 'Solo un administrador puede actualizar el seguimiento.' },
        { status: 403 }
      );
    }

    const { orderCode } = await context.params;
    const body = (await req.json()) as {
      trackingStage: number;
      event?: {
        stage: number;
        title: string;
        location: string;
        detail: string;
      };
      reset?: boolean;
    };

    if (
      typeof body.trackingStage !== 'number' ||
      !Number.isInteger(body.trackingStage) ||
      body.trackingStage < 0 ||
      body.trackingStage > 4
    ) {
      return NextResponse.json(
        { ok: false, message: 'Etapa de seguimiento inválida.' },
        { status: 400 }
      );
    }
    const nextStage = body.trackingStage;

    const order = await prisma.order.findUnique({ where: { orderCode } });
    if (!order) {
      return NextResponse.json({ ok: false, message: 'Orden no encontrada.' }, { status: 404 });
    }

    await prisma.$transaction(async (tx) => {
      if (body.reset) {
        await tx.trackingEvent.deleteMany({
          where: { orderId: order.id, stage: { gt: 1 } },
        });
      } else if (body.event) {
        await tx.trackingEvent.create({
          data: {
            orderId: order.id,
            stage: nextStage,
            title: sanitizeTextInput(body.event.title || '', 140),
            location: sanitizeTextInput(body.event.location || '', 120),
            detail: sanitizeTextInput(body.event.detail || '', 300),
          },
        });
      }

      await tx.order.update({
        where: { id: order.id },
        data: { trackingStage: nextStage },
      });
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, message: 'No pudimos actualizar el seguimiento.' },
      { status: 500 }
    );
  }
}
