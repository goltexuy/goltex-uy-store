// ./src/app/api/orders/[orderCode]/route.ts
import { NextResponse } from 'next/server';
import { UserRole } from '@prisma/client';
import { getSessionUser } from '../../../../lib/auth';
import { prisma } from '../../../../lib/prisma';

export async function PATCH(
  req: Request,
  context: { params: Promise<{ orderCode: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ ok: false, message: 'Sesión no iniciada.' }, { status: 401 });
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

    const nextStage = Math.round(Number(body.trackingStage));
    if (Number.isNaN(nextStage) || nextStage < 0 || nextStage > 4) {
      return NextResponse.json(
        { ok: false, message: 'Etapa de seguimiento inválida.' },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({ where: { orderCode } });
    if (!order) {
      return NextResponse.json({ ok: false, message: 'Orden no encontrada.' }, { status: 404 });
    }

    if (user.role !== UserRole.ADMIN && order.userId !== user.id) {
      return NextResponse.json(
        { ok: false, message: 'No tenés permiso para modificar este pedido.' },
        { status: 403 }
      );
    }

    if (body.reset) {
      await prisma.trackingEvent.deleteMany({
        where: { orderId: order.id, stage: { gt: 1 } },
      });
    } else if (body.event) {
      await prisma.trackingEvent.create({
        data: {
          orderId: order.id,
          stage: nextStage,
          title: body.event.title,
          location: body.event.location,
          detail: body.event.detail,
        },
      });
    }

    await prisma.order.update({
      where: { id: order.id },
      data: { trackingStage: nextStage },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, message: 'No pudimos actualizar el seguimiento.' },
      { status: 500 }
    );
  }
}
