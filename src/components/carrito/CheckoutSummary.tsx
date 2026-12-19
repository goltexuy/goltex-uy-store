'use client';
// ./src/components/carrito/CheckoutSummary.tsx
import React from 'react';
import { Loader2, ShieldCheck } from 'lucide-react';
import { CheckoutStep } from '../../context/StoreContext';
import { calculateInstallment, formatUYU, ShippingOption } from '../../utils/formatters';
import { PaymentType } from './types';

interface CheckoutSummaryProps {
  checkoutStep: Exclude<CheckoutStep, 'success'>;
  cartCount: number;
  cartSubtotal: number;
  appliedCoupon: string | null;
  couponDiscountAmount: number;
  department: string;
  selectedShippingOption: ShippingOption;
  cartGrandTotal: number;
  paymentType: PaymentType;
  installments: number;
  isProcessingPayment: boolean;
  onContinueFromCart: () => void;
  onConfirmPurchase: () => void;
}

export function CheckoutSummary({
  checkoutStep,
  cartCount,
  cartSubtotal,
  appliedCoupon,
  couponDiscountAmount,
  department,
  selectedShippingOption,
  cartGrandTotal,
  paymentType,
  installments,
  isProcessingPayment,
  onContinueFromCart,
  onConfirmPurchase,
}: CheckoutSummaryProps) {
  return (
    <aside className="lg:col-span-4 lg:sticky lg:top-20 space-y-4">
      <div className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-5 space-y-4">
        <h2 className="text-base font-semibold text-[#0B0D10] pb-3 border-b border-[#E2E8F0]">
          Resumen de compra
        </h2>

        <div className="space-y-2.5 text-sm">
          <div className="flex justify-between text-[#52606D]">
            <span>Productos ({cartCount})</span>
            <span className="tabular-nums text-[#0B0D10]">{formatUYU(cartSubtotal)}</span>
          </div>

          {couponDiscountAmount > 0 && (
            <div className="flex justify-between text-[#00A650]">
              <span>Cupón ({appliedCoupon})</span>
              <span className="tabular-nums font-medium">-{formatUYU(couponDiscountAmount)}</span>
            </div>
          )}

          <div className="flex justify-between text-[#52606D]">
            <span className="truncate pr-2">Envío ({department})</span>
            <span
              className={`tabular-nums shrink-0 ${
                selectedShippingOption.cost === 0 ? 'text-[#00A650] font-semibold' : 'text-[#0B0D10]'
              }`}
            >
              {selectedShippingOption.cost === 0 ? 'Gratis' : formatUYU(selectedShippingOption.cost)}
            </span>
          </div>

          <div className="pt-3 border-t border-[#E2E8F0] flex justify-between items-baseline">
            <span className="text-base font-semibold text-[#0B0D10]">Pagás</span>
            <span className="text-xl font-bold text-[#0B0D10] tabular-nums">
              {formatUYU(cartGrandTotal)}
            </span>
          </div>

          <p className="text-xs text-[#00A650] text-right tabular-nums">
            {paymentType === 'mercadopago' && checkoutStep !== 'cart'
              ? `${installments}x ${calculateInstallment(cartGrandTotal, installments)} sin recargo`
              : `Hasta 12x ${calculateInstallment(cartGrandTotal, 12)} sin recargo`}
          </p>
        </div>

        {checkoutStep === 'cart' && (
          <button
            type="button"
            onClick={onContinueFromCart}
            className="w-full h-12 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-[15px] font-semibold transition-colors"
          >
            Continuar compra
          </button>
        )}

        {checkoutStep === 'shipping' && (
          <button
            type="submit"
            form="checkout-shipping-form"
            className="w-full h-12 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-[15px] font-semibold transition-colors"
          >
            Continuar al pago
          </button>
        )}

        {checkoutStep === 'payment' && (
          <button
            type="submit"
            form="checkout-payment-form"
            className="w-full h-12 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-[15px] font-semibold transition-colors"
          >
            Revisar compra
          </button>
        )}

        {checkoutStep === 'review' && (
          <button
            type="button"
            disabled={isProcessingPayment}
            onClick={onConfirmPurchase}
            className="w-full h-12 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-75 text-white text-[15px] font-semibold transition-colors inline-flex items-center justify-center gap-2"
          >
            {isProcessingPayment ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Procesando pago...
              </>
            ) : (
              'Confirmar compra'
            )}
          </button>
        )}

        <div className="pt-2 flex items-start gap-2 text-xs text-[#52606D]">
          <ShieldCheck className="w-4 h-4 text-[#00A650] shrink-0 mt-0.5" />
          <span>
            <strong className="text-[#0B0D10]">Compra Protegida GOLTEX.uy:</strong> cambio de
            talle gratis durante 30 días en todo Uruguay.
          </span>
        </div>
      </div>
    </aside>
  );
}
