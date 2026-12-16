'use client';
// ./src/components/mis-compras/OrderCard.tsx
import React from 'react';
import { ShoppingBag, Zap } from 'lucide-react';
import { normalizeOrderTracking, TrackingStage } from '../../context/StoreContext';
import { JerseyProduct } from '../../services/catalogService';
import { formatUYU } from '../../utils/formatters';
import { JerseyVisual } from '../producto/JerseyVisual';

export type NormalizedOrder = ReturnType<typeof normalizeOrderTracking>;

export const STAGE_LABELS: { stage: TrackingStage; shortLabel: string; badge: string }[] = [
  { stage: 0, shortLabel: 'Confirmado', badge: 'Pago aprobado' },
  { stage: 1, shortLabel: 'Depósito Full', badge: 'En preparación Full' },
  { stage: 2, shortLabel: 'Despachado', badge: 'En tránsito' },
  { stage: 3, shortLabel: 'En reparto', badge: 'En camino a tu puerta' },
  { stage: 4, shortLabel: 'Entregado', badge: 'Entregado' },
];

interface OrderCardProps {
  order: NormalizedOrder;
  isSelected: boolean;
  matchedProduct?: JerseyProduct;
  onSelect: () => void;
  onReorder: () => void;
}

export function OrderCard({
  order,
  isSelected,
  matchedProduct,
  onSelect,
  onReorder,
}: OrderCardProps) {
  const isDelivered = order.trackingStage >= 4;
  const stageMeta = STAGE_LABELS[order.trackingStage] ?? STAGE_LABELS[1];
  const firstItem = order.items[0];

  return (
    <article
      onClick={onSelect}
      className={`bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] overflow-hidden cursor-pointer border transition-colors ${
        isSelected ? 'border-[#0284C7] ring-1 ring-[#0284C7]' : 'border-transparent hover:border-[#94A3B8]'
      }`}
    >
      <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between gap-2 text-xs text-[#52606D]">
        <span className="tabular-nums">{order.createdAt}</span>
        <span className="font-semibold text-[#0B0D10] tabular-nums">Orden #{order.orderCode}</span>
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className={`text-sm font-bold ${isDelivered ? 'text-[#00A650]' : 'text-[#0284C7]'}`}>
            {stageMeta.badge}
          </span>
          {order.isFull && (
            <span className="inline-flex items-center gap-0.5 text-xs font-extrabold italic text-[#00A650]">
              <Zap className="w-3.5 h-3.5 fill-[#00A650]" />
              FULL
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="w-16 h-16 rounded-[6px] border border-[#E2E8F0] overflow-hidden shrink-0 bg-white flex items-center justify-center">
            {matchedProduct ? (
              <JerseyVisual product={matchedProduct} />
            ) : (
              <ShoppingBag className="w-6 h-6 text-[#94A3B8]" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-[#0B0D10] line-clamp-2 leading-snug">
              {firstItem?.title || 'Camiseta GOLTEX.uy'}
            </p>
            <p className="text-xs text-[#52606D] mt-0.5">
              {order.itemsCount > 1
                ? `${order.itemsCount} camisetas en este envío`
                : `Talle ${firstItem?.size || 'L'} · 1 unidad`}
            </p>
            <p className="text-sm font-bold text-[#0B0D10] mt-1 tabular-nums">
              {formatUYU(order.total)}
            </p>
          </div>
        </div>

        <div className="pt-2 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect();
            }}
            className="text-xs font-semibold text-[#0284C7] hover:underline"
          >
            {isSelected ? 'Viendo seguimiento' : 'Seguir envío'}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onReorder();
            }}
            className="px-3 py-1.5 rounded-[4px] bg-[#E0F4FD] hover:bg-[#CBEBFC] text-[#0369A1] text-xs font-semibold transition-colors"
          >
            Volver a comprar
          </button>
        </div>
      </div>
    </article>
  );
}
