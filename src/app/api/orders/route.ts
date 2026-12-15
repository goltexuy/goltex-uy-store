// ./src/app/api/orders/route.ts
import { NextResponse } from 'next/server';
import { JerseySize, Prisma, ShippingMethod } from '@prisma/client';
import { prisma } from '../../../lib/prisma';
import { getSessionUserId } from '../../../lib/auth';
import { ALL_SIZES, PERSONALIZATION_FEE, URUGUAY_DEPARTMENTS } from '../../../services/catalogService';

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
    if (!userId) {
      return NextResponse.json({ ok: true, orders: [] });
    }
    const rows = await prisma.order.findMany({
      where: { userId },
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
    return NextResponse.json({ ok: false, orders: [] }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const userId = await getSessionUserId();
    const body = (await req.json()) as {
      orderCode?: string;
      trackingCode?: string;
      trackingStage?: number;
      isFull?: boolean;
      courierName?: string;
      customerName?: string;
      department?: string;
      postalCode?: string;
      address?: string;
      shippingTitle?: string;
      shippingEta?: string;
      shippingCost?: number;
      paymentMethod?: string;
      installments?: number;
      couponCode?: string;
      subtotal?: number;
      discountAmount?: number;
      total?: number;
      itemsCount?: number;
      items?: {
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

    const customerName = (body.customerName || '').trim();
    const address = (body.address || '').trim();
    const department =
      body.department && URUGUAY_DEPARTMENTS.includes(body.department)
        ? body.department
        : 'Montevideo';
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (!customerName || !address || rawItems.length === 0) {
      return NextResponse.json(
        { ok: false, message: 'Faltan datos obligatorios del pedido o camisetas.' },
        { status: 400 }
      );
    }

    const validSizes = new Set<string>(ALL_SIZES);
    const normalizedItems: {
      productId: string | null;
      title: string;
      team: string;
      size: JerseySize;
      quantity: number;
      unitPrice: number;
      customLabel: string | null;
    }[] = [];

    for (const item of rawItems) {
      const qty = Math.max(1, Math.min(10, Math.round(Number(item.quantity) || 0)));
      if (!validSizes.has(item.size)) {
        return NextResponse.json(
          { ok: false, message: `Talle inválido en el pedido: ${item.size}` },
          { status: 400 }
        );
      }

      let resolvedPrice = Math.max(0, Math.round(Number(item.unitPrice) || 0));
      let resolvedTitle = (item.title || '').trim() || 'Camiseta GOLTEX.uy';
      let resolvedTeam = (item.team || '').trim() || 'GOLTEX.uy';
      let verifiedProductId: string | null = null;

      if (item.productId) {
        const dbProduct = await prisma.product.findUnique({
          where: { id: item.productId },
          include: { sizes: true },
        });
        if (dbProduct) {
          verifiedProductId = dbProduct.id;
          resolvedTitle = dbProduct.title;
          resolvedTeam = dbProduct.team;
          const customFee = item.customLabel?.trim() ? PERSONALIZATION_FEE : 0;
          resolvedPrice = dbProduct.price + customFee;
        }
      }

      normalizedItems.push({
        productId: verifiedProductId,
        title: resolvedTitle,
        team: resolvedTeam,
        size: item.size as JerseySize,
        quantity: qty,
        unitPrice: resolvedPrice,
        customLabel: item.customLabel?.trim() || null,
      });
    }

    const computedSubtotal = normalizedItems.reduce(
      (sum, it) => sum + it.unitPrice * it.quantity,
      0
    );
    const computedItemsCount = normalizedItems.reduce((sum, it) => sum + it.quantity, 0);
    const COUPON_RATES: Record<string, number> = { GOLTEX10: 10, CELESTE15: 15 };
    const normalizedCoupon = (body.couponCode || '').trim().toUpperCase();
    const couponPercent = COUPON_RATES[normalizedCoupon] ?? 0;
    const safeDiscount =
      couponPercent > 0 ? Math.round((computedSubtotal * couponPercent) / 100) : 0;
    const safeShippingCost = Math.max(0, Math.round(Number(body.shippingCost) || 0));
    const computedTotal = Math.max(0, computedSubtotal - safeDiscount + safeShippingCost);

    const shippingTitle = (body.shippingTitle || 'Envío estándar').trim();
    const isPickup = shippingTitle.toLowerCase().includes('retirar');
    const resolvedShippingMethod = isPickup
      ? ShippingMethod.RETIRO_SUCURSAL
      : body.isFull
      ? ShippingMethod.DOMICILIO_EXPRESS
      : ShippingMethod.DOMICILIO_ESTANDAR;

    const orderCode =
      (body.orderCode || '').trim() ||
      `UY-${Math.floor(100000 + Math.random() * 900000)}`;

    const created = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          orderCode,
          trackingCode: body.trackingCode ?? null,
          trackingStage: Math.max(0, Math.min(4, Math.round(body.trackingStage ?? 1))),
          userId: userId ?? null,
          isFull: Boolean(body.isFull),
          courierName: body.courierName ?? null,
          customerName,
          department,
          postalCode: body.postalCode?.trim() || null,
          address,
          shippingMethod: resolvedShippingMethod,
          shippingTitle,
          shippingEta: (body.shippingEta || '24 a 48 hs hábiles').trim(),
          shippingCost: safeShippingCost,
          paymentMethod: (body.paymentMethod || 'Tarjeta').trim(),
          installments: Math.max(1, Math.min(12, Math.round(body.installments ?? 1))),
          couponCode: body.couponCode?.trim() || null,
          subtotal: computedSubtotal,
          discountAmount: safeDiscount,
          total: computedTotal,
          itemsCount: computedItemsCount,
          items: {
            create: normalizedItems,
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

      for (const item of normalizedItems) {
        if (!item.productId) continue;
        await tx.productSizeStock.updateMany({
          where: {
            productId: item.productId,
            size: item.size,
            stock: { gte: item.quantity },
          },
          data: { stock: { decrement: item.quantity } },
        });
        await tx.product.update({
          where: { id: item.productId },
          data: { soldCount: { increment: item.quantity } },
        });
      }

      return order;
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
