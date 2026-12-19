// ./src/app/api/orders/route.ts
import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { JerseySize, Prisma, ShippingMethod } from '@prisma/client';
import { prisma } from '../../../lib/prisma';
import { getSessionUserId } from '../../../lib/auth';
import { checkRateLimit, verifySameOrigin } from '../../../lib/rateLimit';
import { ALL_SIZES, PERSONALIZATION_FEE, URUGUAY_DEPARTMENTS } from '../../../services/catalogService';
import { calculateShippingOptions } from '../../../utils/formatters';
import { sanitizeTextInput } from '../../../utils/security';

class OutOfStockError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OutOfStockError';
  }
}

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
    const originErr = verifySameOrigin(req);
    if (originErr) return originErr;

    const rateErr = checkRateLimit(req, 'orders:create', 15, 60_000);
    if (rateErr) return rateErr;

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

    const customerName = sanitizeTextInput(body.customerName || '', 120);
    const address = sanitizeTextInput(body.address || '', 220);
    const department =
      body.department && URUGUAY_DEPARTMENTS.includes(body.department)
        ? body.department
        : 'Montevideo';
    const rawItems = Array.isArray(body.items) ? body.items.slice(0, 30) : [];

    if (!customerName || !address || rawItems.length === 0) {
      return NextResponse.json(
        { ok: false, message: 'Faltan datos obligatorios del pedido o camisetas.' },
        { status: 400 }
      );
    }

    const validSizes = new Set<string>(ALL_SIZES);
    const requestedProductIds = Array.from(
      new Set(
        rawItems
          .map((item) => (typeof item.productId === 'string' ? item.productId.trim() : ''))
          .filter(Boolean)
      )
    );
    if (requestedProductIds.length === 0) {
      return NextResponse.json(
        { ok: false, message: 'Cada artículo del pedido debe referenciar un producto válido.' },
        { status: 400 }
      );
    }

    const dbProducts = await prisma.product.findMany({
      where: { id: { in: requestedProductIds } },
      include: { sizes: true },
    });
    const productById = new Map(dbProducts.map((p) => [p.id, p]));

    const normalizedItems: {
      productId: string;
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

      const productId = typeof item.productId === 'string' ? item.productId.trim() : '';
      const dbProduct = productId ? productById.get(productId) : undefined;
      if (!dbProduct || dbProduct.price <= 0) {
        return NextResponse.json(
          { ok: false, message: 'Uno de los productos del pedido no está disponible.' },
          { status: 400 }
        );
      }

      const safeCustomLabel = item.customLabel
        ? sanitizeTextInput(item.customLabel, 60) || null
        : null;
      const customFee = safeCustomLabel ? PERSONALIZATION_FEE : 0;

      normalizedItems.push({
        productId: dbProduct.id,
        title: dbProduct.title,
        team: dbProduct.team,
        size: item.size as JerseySize,
        quantity: qty,
        unitPrice: dbProduct.price + customFee,
        customLabel: safeCustomLabel,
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

    const shippingTitle =
      sanitizeTextInput(body.shippingTitle || 'Envío estándar', 100) || 'Envío estándar';
    const isPickup = shippingTitle.toLowerCase().includes('retirar');
    const isExpress = Boolean(body.isFull);
    const resolvedShippingMethod = isPickup
      ? ShippingMethod.RETIRO_SUCURSAL
      : isExpress
      ? ShippingMethod.DOMICILIO_EXPRESS
      : ShippingMethod.DOMICILIO_ESTANDAR;

    const shippingOptions = calculateShippingOptions(
      department,
      Math.max(0, computedSubtotal - safeDiscount)
    );
    const chosenOption =
      shippingOptions.find((opt) =>
        isPickup
          ? opt.id === 'retiro-sucursal'
          : isExpress
          ? opt.id === 'domicilio-express'
          : opt.id === 'domicilio-estandar'
      ) ?? shippingOptions[0];
    const safeShippingCost = chosenOption ? chosenOption.cost : 0;
    const computedTotal = Math.max(0, computedSubtotal - safeDiscount + safeShippingCost);

    const orderCode = `UY-${crypto.randomInt(100000, 1_000_000)}`;

    const created = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          orderCode,
          trackingCode: null,
          trackingStage: 1,
          userId: userId ?? null,
          isFull: isExpress,
          courierName: isPickup ? 'Retiro en punto GOLTEX.uy' : 'Agencia / Envío Full GOLTEX.uy',
          customerName,
          department,
          postalCode: body.postalCode ? sanitizeTextInput(body.postalCode, 12) : null,
          address,
          shippingMethod: resolvedShippingMethod,
          shippingTitle: chosenOption?.title || shippingTitle,
          shippingEta: chosenOption?.eta || '24 a 48 hs hábiles',
          shippingCost: safeShippingCost,
          paymentMethod: sanitizeTextInput(body.paymentMethod || 'Tarjeta', 120) || 'Tarjeta',
          installments: Math.max(1, Math.min(12, Math.round(Number(body.installments) || 1))),
          couponCode: normalizedCoupon || null,
          subtotal: computedSubtotal,
          discountAmount: safeDiscount,
          total: computedTotal,
          itemsCount: computedItemsCount,
          items: {
            create: normalizedItems,
          },
          trackingEvents: {
            create: [
              {
                stage: 1,
                title: 'Pedido recibido en GOLTEX.uy',
                location: department,
                detail: isPickup
                  ? 'Confirmamos tu compra y estamos preparando tu pedido para retiro.'
                  : 'Confirmamos tu compra y estamos preparando tu paquete para despacho.',
              },
            ],
          },
        },
        include: {
          items: true,
          trackingEvents: { orderBy: { stage: 'asc' } },
        },
      });

      for (const item of normalizedItems) {
        const stockUpdate = await tx.productSizeStock.updateMany({
          where: {
            productId: item.productId,
            size: item.size,
            stock: { gte: item.quantity },
          },
          data: { stock: { decrement: item.quantity } },
        });
        if (stockUpdate.count !== 1) {
          throw new OutOfStockError(
            `Sin stock suficiente para "${item.title}" en talle ${item.size}.`
          );
        }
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
  } catch (err) {
    if (err instanceof OutOfStockError) {
      return NextResponse.json({ ok: false, message: err.message }, { status: 409 });
    }
    return NextResponse.json(
      { ok: false, message: 'No pudimos guardar el pedido en este momento.' },
      { status: 500 }
    );
  }
}
