// ./src/app/api/orders/route.ts
import { NextResponse } from 'next/server';
import { JerseySize, Prisma, ShippingMethod } from '@prisma/client';
import { prisma } from '../../../lib/prisma';
import { getSessionUserId } from '../../../lib/auth';

type OrderWithRelations = Prisma.OrderGetPayload<{
  include: {
    items: true;
    trackingEvents: true;
  };
}>;

function mapOrderToDto(ord: OrderWithRelations) {
  return {
    orderCode: ord.orderCode,
    trackingCode: ord.trackingCode ?? undefined,
    trackingStage: ord.trackingStage,
    isFull: ord.isFull,
    courierName: ord.courierName ?? undefined,
    customerName: ord.customerName,
    department: ord.department,
    postalCode: ord.postalCode ?? undefined,
    address: ord.address,
    shippingTitle: ord.shippingTitle,
    shippingEta: ord.shippingEta,
    shippingCost: ord.shippingCost,
    paymentMethod: ord.paymentMethod,
    installments: ord.installments,
    subtotal: ord.subtotal,
    discountAmount: ord.discountAmount,
    total: ord.total,
    itemsCount: ord.itemsCount,
    createdAt: ord.createdAt.toLocaleString('es-UY', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }),
    items: ord.items.map((item) => ({
      productId: item.productId ?? undefined,
      title: item.title,
      team: item.team,
      size: item.size,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      customLabel: item.customLabel ?? undefined,
    })),
    trackingEvents: ord.trackingEvents
      .sort((a, b) => a.stage - b.stage)
      .map((ev) => ({
        stage: ev.stage,
        title: ev.title,
        location: ev.location,
        timestamp: ev.occurredAt.toLocaleString('es-UY', {
          day: '2-digit',
          month: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        }),
        detail: ev.detail,
      })),
  };
}

export async function GET() {
  try {
    const userId = await getSessionUserId();
    const rows = await prisma.order.findMany({
      where: userId ? { userId } : undefined,
      include: {
        items: true,
        trackingEvents: { orderBy: { stage: 'asc' } },
      },
      orderBy: { createdAt: 'desc' },
      take: 25,
    });

    return NextResponse.json({
      ok: true,
      orders: (rows as unknown as OrderWithRelations[]).map(mapOrderToDto),
    });
  } catch {
    return NextResponse.json({ ok: false, orders: [] });
  }
}

export async function POST(req: Request) {
  try {
    const userId = await getSessionUserId();
    const body = (await req.json()) as {
      orderCode: string;
      trackingCode?: string;
      trackingStage?: number;
      isFull?: boolean;
      courierName?: string;
      customerName: string;
      department: string;
      postalCode?: string;
      address: string;
      shippingTitle: string;
      shippingEta: string;
      shippingCost: number;
      paymentMethod: string;
      installments?: number;
      subtotal: number;
      discountAmount?: number;
      total: number;
      itemsCount: number;
      items: {
        productId?: string;
        title: string;
        team: string;
        size: string;
        quantity: number;
        unitPrice: number;
        customLabel?: string;
      }[];
      trackingEvents?: {
        stage: number;
        title: string;
        location: string;
        detail: string;
      }[];
    };

    const created = await prisma.order.create({
      data: {
        orderCode: body.orderCode,
        trackingCode: body.trackingCode ?? null,
        trackingStage: body.trackingStage ?? 1,
        userId: userId ?? null,
        isFull: Boolean(body.isFull),
        courierName: body.courierName ?? null,
        customerName: body.customerName,
        department: body.department,
        postalCode: body.postalCode ?? null,
        address: body.address,
        shippingMethod: body.isFull
          ? ShippingMethod.DOMICILIO_EXPRESS
          : ShippingMethod.DOMICILIO_ESTANDAR,
        shippingTitle: body.shippingTitle,
        shippingEta: body.shippingEta,
        shippingCost: body.shippingCost,
        paymentMethod: body.paymentMethod,
        installments: body.installments ?? 1,
        subtotal: body.subtotal,
        discountAmount: body.discountAmount ?? 0,
        total: body.total,
        itemsCount: body.itemsCount,
        items: {
          create: body.items.map((item) => ({
            productId: item.productId ?? null,
            title: item.title,
            team: item.team,
            size: item.size as JerseySize,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            customLabel: item.customLabel ?? null,
          })),
        },
        trackingEvents: {
          create: (body.trackingEvents || []).map((ev) => ({
            stage: ev.stage,
            title: ev.title,
            location: ev.location,
            detail: ev.detail,
          })),
        },
      },
      include: {
        items: true,
        trackingEvents: { orderBy: { stage: 'asc' } },
      },
    });

    return NextResponse.json({
      ok: true,
      order: mapOrderToDto(created as unknown as OrderWithRelations),
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: 'No pudimos guardar el pedido en Prisma Postgres.' },
      { status: 500 }
    );
  }
}
