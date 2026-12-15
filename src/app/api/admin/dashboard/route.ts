// ./src/app/api/admin/dashboard/route.ts
import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { requireAdminUser } from '../../../../lib/auth';
import { prisma } from '../../../../lib/prisma';

type AdminSaleWithItems = Prisma.AdminSaleGetPayload<{ include: { items: true } }>;
type OrderWithItems = Prisma.OrderGetPayload<{
  include: { items: { include: { product: true } } };
}>;
type ProductWithSizes = Prisma.ProductGetPayload<{ include: { sizes: true } }>;

export async function GET() {
  try {
    const authError = await requireAdminUser();
    if (authError) return authError;

    const [rawAdminSales, rawWebOrders, rawProducts, socialMetrics] = await Promise.all([
      prisma.adminSale.findMany({
        include: { items: true },
        orderBy: { saleDate: 'desc' },
      }),
      prisma.order.findMany({
        include: { items: { include: { product: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.product.findMany({
        include: { sizes: true },
      }),
      prisma.socialMetric.findMany({
        orderBy: [{ recordedAt: 'desc' }, { createdAt: 'desc' }],
      }),
    ]);

    const adminSales = rawAdminSales as unknown as AdminSaleWithItems[];
    const webOrders = rawWebOrders as unknown as OrderWithItems[];
    const products = rawProducts as unknown as ProductWithSizes[];

    const activeAdminSales = adminSales.filter((s) => s.status !== 'Cancelada');

    // Normalize both AdminSales and Web Orders into a unified analytics stream
    type UnifiedSale = {
      id: string;
      code: string;
      channel: string;
      paymentMethod: string;
      department: string;
      revenue: number;
      cost: number;
      shipping: number;
      profit: number;
      units: number;
      date: Date;
      items: { title: string; team: string; quantity: number; revenue: number; cost: number }[];
    };

    const unified: UnifiedSale[] = [];

    for (const s of activeAdminSales) {
      const units = s.items.reduce((acc, it) => acc + it.quantity, 0);
      unified.push({
        id: s.id,
        code: s.saleCode,
        channel: s.salesChannel,
        paymentMethod: s.paymentMethod,
        department: s.buyerDepartment || 'Montevideo',
        revenue: s.totalRevenue,
        cost: s.totalCost,
        shipping: s.shippingCost,
        profit: s.netProfit,
        units,
        date: s.saleDate,
        items: s.items.map((it) => ({
          title: it.productTitle,
          team: it.team,
          quantity: it.quantity,
          revenue: it.unitPrice * it.quantity,
          cost: it.unitCost * it.quantity,
        })),
      });
    }

    for (const o of webOrders) {
      const orderCost = o.items.reduce(
        (sum, it) => sum + (it.product?.costPrice ?? 0) * it.quantity,
        0
      );
      const units = o.items.reduce((acc, it) => acc + it.quantity, 0);
      unified.push({
        id: o.id,
        code: o.orderCode,
        channel: 'Web GOLTEX.uy',
        paymentMethod: o.paymentMethod,
        department: o.department || 'Montevideo',
        revenue: o.total,
        cost: orderCost,
        shipping: o.shippingCost,
        profit: o.total - orderCost - o.shippingCost,
        units,
        date: o.createdAt,
        items: o.items.map((it) => ({
          title: it.title,
          team: it.team,
          quantity: it.quantity,
          revenue: it.unitPrice * it.quantity,
          cost: (it.product?.costPrice ?? 0) * it.quantity,
        })),
      });
    }

    const totalRevenue = unified.reduce((s, u) => s + u.revenue, 0);
    const totalCost = unified.reduce((s, u) => s + u.cost, 0);
    const totalShipping = unified.reduce((s, u) => s + u.shipping, 0);
    const totalAdSpend = socialMetrics.reduce((s, m) => s + m.adSpend, 0);
    const grossProfit = totalRevenue - totalCost - totalShipping;
    const netProfitAfterAds = grossProfit - totalAdSpend;
    const profitMarginPercent = totalRevenue > 0 ? Math.round((grossProfit / totalRevenue) * 100) : 0;
    const totalSalesCount = unified.length;
    const totalUnitsSold = unified.reduce((s, u) => s + u.units, 0);
    const averageTicket = totalSalesCount > 0 ? Math.round(totalRevenue / totalSalesCount) : 0;

    // Channel breakdown
    const channelMap = new Map<
      string,
      { channel: string; count: number; units: number; revenue: number; profit: number }
    >();
    for (const u of unified) {
      const cur = channelMap.get(u.channel) ?? {
        channel: u.channel,
        count: 0,
        units: 0,
        revenue: 0,
        profit: 0,
      };
      cur.count += 1;
      cur.units += u.units;
      cur.revenue += u.revenue;
      cur.profit += u.profit;
      channelMap.set(u.channel, cur);
    }
    const byChannel = Array.from(channelMap.values()).sort((a, b) => b.revenue - a.revenue);

    // Top products
    const productMap = new Map<
      string,
      { team: string; title: string; units: number; revenue: number; cost: number; profit: number }
    >();
    for (const u of unified) {
      for (const it of u.items) {
        const key = it.title;
        const cur = productMap.get(key) ?? {
          team: it.team,
          title: it.title,
          units: 0,
          revenue: 0,
          cost: 0,
          profit: 0,
        };
        cur.units += it.quantity;
        cur.revenue += it.revenue;
        cur.cost += it.cost;
        cur.profit += it.revenue - it.cost;
        productMap.set(key, cur);
      }
    }
    const topProducts = Array.from(productMap.values())
      .sort((a, b) => b.units - a.units || b.revenue - a.revenue)
      .slice(0, 8);

    // Department breakdown
    const deptMap = new Map<string, { department: string; count: number; revenue: number }>();
    for (const u of unified) {
      const cur = deptMap.get(u.department) ?? { department: u.department, count: 0, revenue: 0 };
      cur.count += 1;
      cur.revenue += u.revenue;
      deptMap.set(u.department, cur);
    }
    const byDepartment = Array.from(deptMap.values()).sort((a, b) => b.revenue - a.revenue);

    // Inventory valuation
    let inventoryRetailValue = 0;
    let inventoryCostValue = 0;
    let totalStockUnits = 0;
    for (const p of products) {
      const units = p.sizes.reduce((acc, s) => acc + s.stock, 0);
      totalStockUnits += units;
      inventoryRetailValue += units * p.price;
      inventoryCostValue += units * (p.costPrice ?? 0);
    }

    // Social platform summary
    const socialSummaryMap = new Map<
      string,
      {
        platform: string;
        latestFollowers: number;
        totalReach: number;
        totalInteractions: number;
        totalInquiries: number;
        totalAdSpend: number;
        attributedSalesCount: number;
        attributedRevenue: number;
      }
    >();

    for (const m of socialMetrics) {
      const cur = socialSummaryMap.get(m.platform) ?? {
        platform: m.platform,
        latestFollowers: m.followers,
        totalReach: 0,
        totalInteractions: 0,
        totalInquiries: 0,
        totalAdSpend: 0,
        attributedSalesCount: 0,
        attributedRevenue: 0,
      };
      cur.latestFollowers = Math.max(cur.latestFollowers, m.followers);
      cur.totalReach += m.reach;
      cur.totalInteractions += m.interactions;
      cur.totalInquiries += m.inquiries;
      cur.totalAdSpend += m.adSpend;
      socialSummaryMap.set(m.platform, cur);
    }

    for (const ch of byChannel) {
      const existing = socialSummaryMap.get(ch.channel);
      if (existing) {
        existing.attributedSalesCount += ch.count;
        existing.attributedRevenue += ch.revenue;
      } else if (['Instagram', 'TikTok', 'Facebook', 'WhatsApp'].includes(ch.channel)) {
        socialSummaryMap.set(ch.channel, {
          platform: ch.channel,
          latestFollowers: 0,
          totalReach: 0,
          totalInteractions: 0,
          totalInquiries: 0,
          totalAdSpend: 0,
          attributedSalesCount: ch.count,
          attributedRevenue: ch.revenue,
        });
      }
    }

    const socialSummary = Array.from(socialSummaryMap.values()).sort(
      (a, b) => b.attributedRevenue - a.attributedRevenue || b.latestFollowers - a.latestFollowers
    );

    // Simple, non-technical insights for the business owner
    const insights: string[] = [];
    if (byChannel.length > 0) {
      const top = byChannel[0];
      const share = totalRevenue > 0 ? Math.round((top.revenue / totalRevenue) * 100) : 0;
      insights.push(
        `Tu canal que más factura es ${top.channel}, con ${top.count} venta(s) que representan el ${share}% de tus ingresos.`
      );
    }
    if (totalSalesCount > 0) {
      insights.push(
        `Por cada $U 100 que vendés, te quedan aproximadamente $U ${profitMarginPercent} de ganancia bruta antes de publicidad.`
      );
    }
    if (totalAdSpend > 0) {
      const roi = Math.round(((grossProfit - totalAdSpend) / totalAdSpend) * 100);
      insights.push(
        roi >= 0
          ? `Tu inversión en publicidad en redes ($U ${totalAdSpend.toLocaleString('es-UY')}) está dando un retorno positivo estimado de ${roi}%.`
          : `Atención: tu gasto en publicidad ($U ${totalAdSpend.toLocaleString('es-UY')}) supera la ganancia bruta actual; revisá qué red te trae más ventas.`
      );
    }
    if (products.some((p) => (p.costPrice ?? 0) === 0)) {
      insights.push(
        'Tip: hay camisetas en el catálogo con costo en $U 0. Cargarles el costo real hará que tu ganancia neta sea 100% exacta.'
      );
    }

    return NextResponse.json({
      ok: true,
      summary: {
        totalRevenue,
        totalCost,
        totalShipping,
        totalAdSpend,
        grossProfit,
        netProfitAfterAds,
        profitMarginPercent,
        totalSalesCount,
        totalUnitsSold,
        averageTicket,
        totalStockUnits,
        inventoryRetailValue,
        inventoryCostValue,
      },
      byChannel,
      topProducts,
      byDepartment,
      socialSummary,
      socialMetrics,
      insights,
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: 'No pudimos generar el dashboard del dueño.' },
      { status: 500 }
    );
  }
}
