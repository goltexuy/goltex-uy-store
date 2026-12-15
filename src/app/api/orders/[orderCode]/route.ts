// ./src/app/api/orders/[orderCode]/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';

export async function PATCH(
  req: Request,
  context: { params: Promise<{ orderCode: string }> }
) {
  try {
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

    const order = await prisma.order.findUnique({ where: { orderCode } });
    if (!order) {
      return NextResponse.json({ ok: false, message: 'Orden no encontrada.' }, { status: 404 });
    }

    if (body.reset) {
      await prisma.trackingEvent.deleteMany({
        where: { orderId: order.id, stage: { gt: 1 } },
      });
    } else if (body.event) {
      await prisma.trackingEvent.create({
        data: {
          orderId: order.id,
          stage: body.event.stage,
          title: body.event.title,
          location: body.event.location,
          detail: body.event.detail,
        },
      });
    }

    await prisma.order.update({
      where: { id: order.id },
      data: { trackingStage: body.trackingStage },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, message: 'No pudimos actualizar el seguimiento.' },
      { status: 500 }
    );
  }
}
