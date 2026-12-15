'use client';
// ./src/components/carrito/OrderSuccessView.tsx
import React from 'react';
import { Check, CheckCircle2, Package, Truck, Zap } from 'lucide-react';
import { CompletedOrder } from '../../context/StoreContext';
import { formatUYU } from '../../utils/formatters';

interface OrderSuccessViewProps {
  order: CompletedOrder;
  onTrackOrder: (orderCode: string) => void;
  onGoHome: () => void;
}

export function OrderSuccessView({ order, onTrackOrder, onGoHome }: OrderSuccessViewProps) {
  return (
    <div className="max-w-[820px] mx-auto space-y-6">
      <div className="bg-white rounded-[8px] shadow-[0_1px_3px_rgba(0,0,0,0.12)] overflow-hidden">
        <div className="bg-[#00A650] px-6 py-7 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-white p-1 shrink-0 shadow-sm">
              <img
                src="/assets/aistudio/Meta_AI_goltex_circular_mejorado_20261201_052553_f239042c.png"
                alt="GOLTEX.uy"
                className="w-full h-full rounded-full object-cover"
              />
            </div>
            <div>
              <p className="text-xs font-medium text-white/90 uppercase tracking-wide">
                Compra aprobada · Orden #{order.orderCode}
              </p>
              <h1 className="text-2xl font-bold leading-tight mt-0.5">
                ¡Excelente compra, {order.customerName.split(' ')[0]}!
              </h1>
              <p className="text-sm text-white/95 mt-1">{order.shippingEta}</p>
            </div>
          </div>
          <CheckCircle2 className="w-11 h-11 text-white/90 shrink-0 hidden sm:block" />
        </div>

        <div className="p-6 border-b border-[#E2E8F0]">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="flex items-center gap-2.5 text-[#00A650] font-semibold">
              <span className="w-6 h-6 rounded-full bg-[#00A650] text-white flex items-center justify-center shrink-0">
                <Check className="w-3.5 h-3.5" />
              </span>
              <span>Pago acreditado</span>
            </div>
            <div className="flex items-center gap-2.5 text-[#0284C7] font-semibold">
              <span className="w-6 h-6 rounded-full bg-[#E0F4FD] border border-[#0284C7] text-[#0284C7] flex items-center justify-center shrink-0">
                <Package className="w-3.5 h-3.5" />
              </span>
              <span>Preparando en depósito Full</span>
            </div>
            <div className="flex items-center gap-2.5 text-[#64748B]">
              <span className="w-6 h-6 rounded-full bg-[#F1F5F9] text-[#64748B] flex items-center justify-center shrink-0">
                <Truck className="w-3.5 h-3.5" />
              </span>
              <span>Entrega en {order.department}</span>
            </div>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 border-b border-[#E2E8F0] text-sm">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#64748B] uppercase tracking-wide">
              Envío y entrega
            </p>
            <p className="font-semibold text-[#0B0D10]">{order.shippingTitle}</p>
            <p className="text-[#52606D]">
              {order.address}, {order.department}
              {order.postalCode ? ` (CP ${order.postalCode})` : ''}
            </p>
            <p className="text-xs font-semibold text-[#00A650]">{order.shippingEta}</p>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#64748B] uppercase tracking-wide">
              Detalle del pago
            </p>
            <p className="font-semibold text-[#0B0D10]">{order.paymentMethod}</p>
            <p className="text-[#52606D] tabular-nums">
              Productos: {formatUYU(order.subtotal)}
              {order.discountAmount > 0 ? ` · Descuento: -${formatUYU(order.discountAmount)}` : ''}
              {' · '}Envío: {order.shippingCost === 0 ? 'Gratis' : formatUYU(order.shippingCost)}
            </p>
            <p className="text-base font-bold text-[#0B0D10] tabular-nums">
              Total abonado: {formatUYU(order.total)}
            </p>
          </div>
        </div>

        <div className="p-6 space-y-3">
          <p className="text-xs font-semibold text-[#64748B] uppercase tracking-wide">
            Camisetas incluidas ({order.itemsCount})
          </p>
          <div className="divide-y divide-[#F1F5F9]">
            {order.items.map((item, i) => (
              <div key={`${item.title}-${i}`} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-[#0B0D10] truncate">{item.title}</p>
                  <p className="text-xs text-[#52606D]">
                    Talle {item.size} · Cantidad: {item.quantity}
                    {item.customLabel ? ` · Estampado: ${item.customLabel}` : ''}
                  </p>
                </div>
                <span className="font-semibold text-[#0B0D10] tabular-nums whitespace-nowrap">
                  {formatUYU(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onTrackOrder(order.orderCode)}
              className="px-6 py-2.5 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors inline-flex items-center gap-2"
            >
              <Zap className="w-4 h-4 fill-white" />
              Seguir mi Envío Full
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="px-5 py-2.5 rounded-[6px] bg-[#E0F4FD] hover:bg-[#CBEBFC] text-[#0369A1] text-sm font-semibold transition-colors"
            >
              Seguir comprando camisetas
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
