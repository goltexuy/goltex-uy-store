'use client';
// ./src/components/mis-compras/OrderTrackingPanel.tsx
import React from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Zap,
} from 'lucide-react';
import { NormalizedOrder, STAGE_LABELS } from './OrderCard';
import { JerseyProduct } from '../../services/catalogService';
import { formatUYU } from '../../utils/formatters';
import { JerseyVisual } from '../producto/JerseyVisual';

interface OrderTrackingPanelProps {
  order: NormalizedOrder;
  isAutoSimulating: boolean;
  getProductByOrderItem: (productId?: string, title?: string) => JerseyProduct | undefined;
  onCopyTracking: (code: string) => void;
  onAdvanceTracking: (orderCode: string) => void;
  onToggleAutoSimulate: () => void;
  onResetTracking: (orderCode: string) => void;
  onOpenProduct: (id: string) => void;
  onReorder: (order: NormalizedOrder) => void;
}

export function OrderTrackingPanel({
  order,
  isAutoSimulating,
  getProductByOrderItem,
  onCopyTracking,
  onAdvanceTracking,
  onToggleAutoSimulate,
  onResetTracking,
  onOpenProduct,
  onReorder,
}: OrderTrackingPanelProps) {
  return (
    <section
      aria-label="Detalle y seguimiento de Envío Full"
      className="lg:col-span-7 bg-white rounded-[8px] shadow-[0_1px_3px_rgba(0,0,0,0.12)] overflow-hidden"
    >
      <div
        className={`px-6 py-5 text-white ${
          order.trackingStage >= 4
            ? 'bg-[#00A650]'
            : 'bg-gradient-to-r from-[#0B0D10] via-[#10253A] to-[#0284C7]'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-white/90">
              {order.isFull && (
                <span className="inline-flex items-center gap-1 font-extrabold italic text-[#24B3F0]">
                  <Zap className="w-3.5 h-3.5 fill-[#24B3F0]" />
                  ENVÍO FULL
                </span>
              )}
              <span>·</span>
              <span className="tabular-nums">Orden #{order.orderCode}</span>
            </div>
            <h2 className="text-xl font-bold mt-1">{STAGE_LABELS[order.trackingStage].badge}</h2>
            <p className="text-sm text-white/90 mt-0.5">
              {order.trackingStage >= 4
                ? `Entregado en ${order.address}, ${order.department}`
                : `${order.shippingEta} · Destino: ${order.department}`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onCopyTracking(order.trackingCode)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-white/15 hover:bg-white/25 text-xs font-semibold text-white transition-colors tabular-nums"
          >
            <span>{order.trackingCode}</span>
            <Copy className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="p-6 space-y-6">
        <div className="p-4 rounded-[6px] bg-[#F0F9FF] border border-[#BAE6FD] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-[#0B0D10]">
            <p className="font-semibold">Simulador de logística Envío Full Uruguay</p>
            <p className="text-[#52606D] mt-0.5">
              Avanzá el recorrido del paquete desde Depósito Full Montevideo hasta {order.department}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {order.trackingStage < 4 ? (
              <>
                <button
                  type="button"
                  onClick={() => onAdvanceTracking(order.orderCode)}
                  className="px-3.5 py-2 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  Avanzar etapa
                </button>
                <button
                  type="button"
                  onClick={onToggleAutoSimulate}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] bg-white border border-[#0284C7] text-[#0284C7] hover:bg-[#E0F4FD] text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  {isAutoSimulating ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      Pausar
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      Auto-simular
                    </>
                  )}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => onResetTracking(order.orderCode)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] bg-white border border-[#CBD5E1] hover:border-[#0284C7] text-[#0B0D10] text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reiniciar simulación
              </button>
            )}
          </div>
        </div>

        <div>
          <div className="relative flex items-center justify-between">
            <div className="absolute left-4 right-4 top-3.5 h-1 bg-[#E2E8F0] rounded-full" />
            <div
              className="absolute left-4 top-3.5 h-1 bg-[#00A650] rounded-full transition-[width] duration-300"
              style={{
                width: `calc(${(order.trackingStage / 4) * 100}% - ${
                  order.trackingStage === 4 ? 32 : 16
                }px)`,
              }}
            />

            {STAGE_LABELS.map((step) => {
              const done = order.trackingStage >= step.stage;
              const isCurrent = order.trackingStage === step.stage;
              return (
                <div key={step.stage} className="relative z-10 flex flex-col items-center text-center w-1/5">
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors ${
                      done
                        ? 'bg-[#00A650] border-[#00A650] text-white'
                        : 'bg-white border-[#CBD5E1] text-[#94A3B8]'
                    } ${isCurrent ? 'ring-4 ring-[#00A650]/20' : ''}`}
                  >
                    {done ? (
                      step.stage === 3 && isCurrent ? (
                        <Truck className="w-3.5 h-3.5" />
                      ) : (
                        <Check className="w-3.5 h-3.5" />
                      )
                    ) : (
                      step.stage + 1
                    )}
                  </span>
                  <span
                    className={`mt-2 text-[11px] leading-tight ${
                      done ? 'font-semibold text-[#0B0D10]' : 'text-[#64748B]'
                    }`}
                  >
                    {step.shortLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-[#E2E8F0]">
          <h3 className="text-sm font-semibold text-[#0B0D10] mb-4">
            Historial de movimientos · {order.courierName}
          </h3>
          <ol className="space-y-4">
            {[...order.trackingEvents].reverse().map((ev, idx) => {
              const isLatest = idx === 0;
              return (
                <li key={`${ev.stage}-${idx}`} className="flex items-start gap-3.5">
                  <span
                    className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                      isLatest ? 'bg-[#00A650] text-white' : 'bg-[#E2E8F0] text-[#475569]'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </span>
                  <div className="flex-1 min-w-0 pb-3 border-b border-[#F1F5F9] last:border-b-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className={`text-sm ${isLatest ? 'font-semibold text-[#0B0D10]' : 'font-medium text-[#334155]'}`}>
                        {ev.title}
                      </p>
                      <span className="text-xs text-[#64748B] tabular-nums">{ev.timestamp}</span>
                    </div>
                    <p className="text-xs text-[#52606D] mt-0.5">{ev.detail}</p>
                    <p className="text-[11px] text-[#0284C7] font-medium mt-1 inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {ev.location}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="pt-4 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
            <p className="font-semibold text-[#0B0D10]">Datos de entrega</p>
            <p className="text-[#334155]">{order.customerName}</p>
            <p className="text-[#52606D]">
              {order.address}, {order.department}
              {order.postalCode ? ` (CP ${order.postalCode})` : ''}
            </p>
            <p className="text-[#00A650] font-semibold">
              {order.shippingCost === 0 ? 'Envío gratis' : `Costo de envío: ${formatUYU(order.shippingCost)}`}
            </p>
          </div>

          <div className="p-3.5 rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
            <p className="font-semibold text-[#0B0D10]">Resumen de pago</p>
            <p className="text-[#334155]">{order.paymentMethod}</p>
            <p className="text-sm font-bold text-[#0B0D10] pt-1 tabular-nums">
              Total: {formatUYU(order.total)}
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-[#E2E8F0] space-y-2.5">
          <h3 className="text-sm font-semibold text-[#0B0D10]">
            Productos en este pedido ({order.itemsCount})
          </h3>
          <div className="divide-y divide-[#F1F5F9]">
            {order.items.map((item, idx) => {
              const matched = getProductByOrderItem(item.productId, item.title);
              return (
                <div key={`${item.title}-${idx}`} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      disabled={!matched}
                      onClick={() => matched && onOpenProduct(matched.id)}
                      className="w-12 h-12 rounded border border-[#E2E8F0] overflow-hidden shrink-0 bg-white"
                    >
                      {matched ? (
                        <JerseyVisual product={matched} />
                      ) : (
                        <ShoppingBag className="w-5 h-5 text-[#94A3B8] mx-auto" />
                      )}
                    </button>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#0B0D10] truncate">{item.title}</p>
                      <p className="text-xs text-[#52606D]">
                        Talle {item.size} · Cantidad: {item.quantity}
                        {item.customLabel ? ` · Dorsal: ${item.customLabel}` : ''}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-[#0B0D10] tabular-nums shrink-0">
                    {formatUYU(item.unitPrice * item.quantity)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-4 flex-wrap">
          <span className="inline-flex items-center gap-2 text-xs text-[#52606D]">
            <ShieldCheck className="w-4 h-4 text-[#00A650] shrink-0" />
            Compra Protegida GOLTEX.uy · Cambio de talle gratis por 30 días
          </span>
          <button
            type="button"
            onClick={() => onReorder(order)}
            className="px-4 py-2 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold transition-colors"
          >
            Volver a comprar
          </button>
        </div>
      </div>
    </section>
  );
}
