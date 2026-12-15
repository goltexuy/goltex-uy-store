// ./src/app/api/admin/sales/route.ts
import { NextResponse } from 'next/server';
import { JerseySize as PrismaSize } from '@prisma/client';
import { requireAdminUser } from '../../../../lib/auth';
import { prisma } from '../../../../lib/prisma';
import { sanitizeTextInput } from '../../../../utils/security';

interface CreateSaleItemInput {
  productId?: string | null;
  productTitle: string;
  team: string;
  size: 'S' | 'M' | 'L' | 'XL' | 'XXL';
  quantity: number;
  unitPrice: number;
  unitCost: number;
  customLabel?: string;
}

interface CreateSaleInput {
  saleDate?: string;
  salesChannel: string;
  paymentMethod: string;
  status?: string;
  buyerName: string;
  buyerPhone?: string;
  buyerEmail?: string;
  buyerDepartment?: string;
  buyerAddress?: string;
  buyerInstagram?: string;
  buyerFacebook?: string;
  buyerTiktok?: string;
  buyerNotes?: string;
  shippingCost?: number;
  discountAmount?: number;
  decrementStock?: boolean;
  items: CreateSaleItemInput[];
}

export async function GET() {
  try {
    const authError = await requireAdminUser();
    if (authError) return authError;

    const sales = await prisma.adminSale.findMany({
      include: { items: true },
      orderBy: [{ saleDate: 'desc' }, { createdAt: 'desc' }],
      take: 200,
    });

    return NextResponse.json({ ok: true, sales });
  } catch {
    return NextResponse.json(
      { ok: false, sales: [], message: 'No pudimos cargar las ventas registradas.' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const authError = await requireAdminUser();
    if (authError) return authError;

    const body = (await req.json()) as CreateSaleInput;
    const buyerName = sanitizeTextInput(body.buyerName || '', 120);
    const salesChannel = sanitizeTextInput(body.salesChannel || '', 60);
    const paymentMethod = sanitizeTextInput(body.paymentMethod || '', 60);

    if (!buyerName || !salesChannel || !paymentMethod) {
      return NextResponse.json(
        { ok: false, message: 'Completá nombre del comprador, canal de venta y medio de pago.' },
        { status: 400 }
      );
    }

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { ok: false, message: 'Agregá al menos una camiseta o producto a la venta.' },
        { status: 400 }
      );
    }

    const validSizes = new Set(['S', 'M', 'L', 'XL', 'XXL']);
    const normalizedItems = body.items.map((item) => {
      const qty = Math.max(1, Math.min(99, Math.round(Number(item.quantity) || 1)));
      const unitPrice = Math.max(0, Math.round(Number(item.unitPrice) || 0));
      const unitCost = Math.max(0, Math.round(Number(item.unitCost) || 0));
      const size = validSizes.has(item.size) ? item.size : 'L';
      return {
        productId: item.productId || null,
        productTitle: sanitizeTextInput(item.productTitle || 'Camiseta GOLTEX.uy', 160),
        team: sanitizeTextInput(item.team || 'GOLTEX.uy', 80),
        size: size as PrismaSize,
        quantity: qty,
        unitPrice,
        unitCost,
        customLabel: item.customLabel ? sanitizeTextInput(item.customLabel, 80) : null,
      };
    });

    const subtotal = normalizedItems.reduce((sum, it) => sum + it.unitPrice * it.quantity, 0);
    const totalCost = normalizedItems.reduce((sum, it) => sum + it.unitCost * it.quantity, 0);
    const shippingCost = Math.max(0, Math.round(Number(body.shippingCost) || 0));
    const discountAmount = Math.max(0, Math.min(subtotal, Math.round(Number(body.discountAmount) || 0)));
    const totalRevenue = Math.max(0, subtotal - discountAmount + shippingCost);
    const netProfit = totalRevenue - totalCost - shippingCost;

    const saleCode = `VTA-${Math.floor(100000 + Math.random() * 900000)}`;
    const parsedDate = body.saleDate ? new Date(body.saleDate) : new Date();
    const saleDate = Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;

    const created = await prisma.adminSale.create({
      data: {
        saleCode,
        saleDate,
        salesChannel,
        paymentMethod,
        status: sanitizeTextInput(body.status || 'Confirmada', 40) || 'Confirmada',
        buyerName,
        buyerPhone: sanitizeTextInput(body.buyerPhone || '', 40),
        buyerEmail: sanitizeTextInput(body.buyerEmail || '', 120),
        buyerDepartment: sanitizeTextInput(body.buyerDepartment || 'Montevideo', 60) || 'Montevideo',
        buyerAddress: sanitizeTextInput(body.buyerAddress || '', 200),
        buyerInstagram: sanitizeTextInput(body.buyerInstagram || '', 80),
        buyerFacebook: sanitizeTextInput(body.buyerFacebook || '', 80),
        buyerTiktok: sanitizeTextInput(body.buyerTiktok || '', 80),
        buyerNotes: sanitizeTextInput(body.buyerNotes || '', 500),
        shippingCost,
        discountAmount,
        subtotal,
        totalRevenue,
        totalCost,
        netProfit,
        items: {
          create: normalizedItems,
        },
      },
      include: { items: true },
    });

    if (body.decrementStock !== false) {
      for (const item of normalizedItems) {
        if (!item.productId) continue;
        try {
          const existingStock = await prisma.productSizeStock.findUnique({
            where: {
              productId_size: {
                productId: item.productId,
                size: item.size,
              },
            },
          });
          if (existingStock) {
            await prisma.productSizeStock.update({
              where: { id: existingStock.id },
              data: { stock: Math.max(0, existingStock.stock - item.quantity) },
            });
          }
          await prisma.product.update({
            where: { id: item.productId },
            data: { soldCount: { increment: item.quantity } },
          });
        } catch {
          // Product might have been deleted; keep sale recorded
        }
      }
    }

    return NextResponse.json({ ok: true, sale: created });
  } catch {
    return NextResponse.json(
      { ok: false, message: 'No pudimos registrar la venta en la base de datos.' },
      { status: 500 }
    );
  }
}
