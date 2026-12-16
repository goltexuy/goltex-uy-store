'use client';
// ./src/components/carrito/ReviewStep.tsx
import React from 'react';
import { CreditCard, Truck } from 'lucide-react';
import {
  formatFullAddress,
  formatPersonalizationLabel,
  formatUYU,
  resolveShippingAddress,
  ShippingMethodId,
  ShippingOption,
} from '../../utils/formatters';
import { JerseyVisual } from '../producto/JerseyVisual';
import { DetailedCartItem } from './types';

interface ReviewStepProps {
  selectedShippingOption: ShippingOption;
  shippingMethod: ShippingMethodId;
  department: string;
  postalCode: string;
  pickupBranch: string;
  streetAddress: string;
  locality: string;
  customerName: string;
  phone: string;
  paymentSummaryText: string;
  items: DetailedCartItem[];
  cartCount: number;
  onEditShipping: () => void;
  onEditPayment: () => void;
}

export function ReviewStep({
  selectedShippingOption,
  shippingMethod,
  department,
  postalCode,
  pickupBranch,
  streetAddress,
  locality,
  customerName,
  phone,
  paymentSummaryText,
  items,
  cartCount,
  onEditShipping,
  onEditPayment,
}: ReviewStepProps) {
  return (
    <div className="space-y-4">
      <div className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-6 space-y-5">
        <h1 className="text-xl font-semibold text-[#0B0D10]">Revisá y confirmá tu compra</h1>

        <div className="p-4 rounded-[6px] border border-[#E2E8F0] flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <Truck className="w-5 h-5 text-[#0284C7] shrink-0 mt-0.5" />
            <div className="text-sm space-y-0.5">
              <p className="font-semibold text-[#0B0D10]">{selectedShippingOption.title}</p>
              <p className="text-xs text-[#52606D]">
                {shippingMethod === 'retiro-sucursal'
                  ? resolveShippingAddress({
                      shippingMethod,
                      department,
                      pickupBranch,
                      streetAddress,
                      locality,
                    })
                  : formatFullAddress(`${streetAddress}, ${locality}`, department, postalCode)}
              </p>
              <p className="text-xs text-[#52606D]">
                Recibe: {customerName} · Tel: {phone}
              </p>
              <p className="text-xs font-semibold text-[#00A650]">
                {selectedShippingOption.eta} ·{' '}
                {selectedShippingOption.cost === 0
                  ? 'Envío gratis'
                  : formatUYU(selectedShippingOption.cost)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onEditShipping}
            className="text-xs font-semibold text-[#0284C7] hover:underline shrink-0"
          >
            Modificar
          </button>
        </div>

        <div className="p-4 rounded-[6px] border border-[#E2E8F0] flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <CreditCard className="w-5 h-5 text-[#0284C7] shrink-0 mt-0.5" />
            <div className="text-sm space-y-0.5">
              <p className="font-semibold text-[#0B0D10]">Medio de pago seleccionado</p>
              <p className="text-xs text-[#52606D]">{paymentSummaryText}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onEditPayment}
            className="text-xs font-semibold text-[#0284C7] hover:underline shrink-0"
          >
            Modificar
          </button>
        </div>

        <div className="border-t border-[#E2E8F0] pt-4 space-y-3">
          <h2 className="text-sm font-semibold text-[#0B0D10]">
            Detalle de camisetas ({cartCount})
          </h2>
          <div className="divide-y divide-[#F1F5F9]">
            {items.map((item) => (
              <div key={item.key} className="py-2.5 flex items-center gap-3">
                <div className="w-14 h-14 rounded border border-[#E2E8F0] overflow-hidden shrink-0 bg-white">
                  <JerseyVisual product={item.product} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#0B0D10] truncate">{item.product.title}</p>
                  <p className="text-xs text-[#52606D]">
                    Talle {item.size} · Cantidad: {item.quantity}
                    {(() => {
                      const customLabel = formatPersonalizationLabel(
                        item.customName,
                        item.customNumber
                      );
                      return customLabel ? ` · Dorsal ${customLabel}` : '';
                    })()}
                  </p>
                </div>
                <span className="text-sm font-semibold text-[#0B0D10] tabular-nums shrink-0">
                  {formatUYU(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
