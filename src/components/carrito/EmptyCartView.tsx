'use client';
// ./src/components/carrito/EmptyCartView.tsx
import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { CompletedOrder } from '../../context/StoreContext';
import { JerseyProduct } from '../../services/catalogService';
import { formatUYU, getFirstAvailableSize } from '../../utils/formatters';
import { JerseyVisual } from '../producto/JerseyVisual';

interface EmptyCartViewProps {
  suggestedProducts: JerseyProduct[];
  orderHistory: CompletedOrder[];
  onGoHome: () => void;
  onOpenProduct: (id: string) => void;
  onQuickAdd: (id: string) => void;
  onOpenOrders: (orderCode?: string) => void;
}

export function EmptyCartView({
  suggestedProducts,
  orderHistory,
  onGoHome,
  onOpenProduct,
  onQuickAdd,
  onOpenOrders,
}: EmptyCartViewProps) {
  return (
    <div className="space-y-8">
      <div className="bg-white rounded-[8px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] px-6 py-12 text-center">
        <ShoppingBag className="w-14 h-14 text-[#CBD5E1] mx-auto mb-3" />
        <h1 className="text-xl font-semibold text-[#0B0D10]">Tu carrito está vacío</h1>
        <p className="text-sm text-[#52606D] mt-1.5 max-w-md mx-auto">
          Sumá camisetas de Uruguay, Peñarol, Nacional o clubes europeos para calcular el costo de envío a tu departamento. Pagá con Mercado Pago o transferencia bancaria.
        </p>
        <button
          type="button"
          onClick={onGoHome}
          className="mt-5 px-6 py-2.5 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors"
        >
          Descubrir camisetas en GOLTEX.uy
        </button>
      </div>

      <section>
        <h2 className="text-lg font-semibold text-[#0B0D10] mb-4">
          Agregá rápido las más vendidas
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {suggestedProducts.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-4 flex items-center gap-3.5"
            >
              <button
                type="button"
                onClick={() => onOpenProduct(product.id)}
                aria-label={`Ver ${product.title}`}
                className="w-20 h-20 rounded border border-[#E2E8F0] overflow-hidden shrink-0 bg-white"
              >
                <JerseyVisual product={product} />
              </button>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-[#0B0D10] line-clamp-2">{product.title}</p>
                <p className="text-base font-semibold text-[#0B0D10] mt-1 tabular-nums">
                  {formatUYU(product.price)}
                </p>
                <button
                  type="button"
                  onClick={() => onQuickAdd(product.id)}
                  className="mt-2 px-3 py-1 rounded-[4px] bg-[#E0F4FD] hover:bg-[#CBEBFC] text-[#0369A1] text-xs font-semibold transition-colors"
                >
                  + Agregar (Talle {getFirstAvailableSize(product)})
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {orderHistory.length > 0 && (
        <section className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-base font-semibold text-[#0B0D10]">
              Tus compras recientes en GOLTEX.uy
            </h2>
            <button
              type="button"
              onClick={() => onOpenOrders()}
              className="text-xs font-semibold text-[#0284C7] hover:underline"
            >
              Ver historial y seguimiento
            </button>
          </div>
          <div className="divide-y divide-[#F1F5F9]">
            {orderHistory.slice(0, 4).map((ord) => (
              <div key={ord.orderCode} className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                <div>
                  <p className="font-semibold text-[#0B0D10]">
                    Orden #{ord.orderCode} · <span className="text-[#00A650]">Aprobada</span>
                  </p>
                  <p className="text-xs text-[#52606D]">
                    {ord.itemsCount} {ord.itemsCount === 1 ? 'camiseta' : 'camisetas'} · {ord.department} · {ord.createdAt}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-semibold text-[#0B0D10] tabular-nums">{formatUYU(ord.total)}</span>
                  <button
                    type="button"
                    onClick={() => onOpenOrders(ord.orderCode)}
                    className="text-xs font-semibold text-[#0284C7] hover:underline"
                  >
                    Seguir envío
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
