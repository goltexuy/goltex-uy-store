'use client';
// ./src/components/carrito/CartItemsStep.tsx
import React, { useState } from 'react';
import { Minus, Plus, Tag, Trash2, Truck, Zap } from 'lucide-react';
import {
  ALL_SIZES,
  JerseySize,
  PERSONALIZATION_FEE,
  URUGUAY_DEPARTMENTS,
} from '../../services/catalogService';
import {
  formatUYU,
  FREE_SHIPPING_THRESHOLD,
  ShippingMethodId,
  ShippingOption,
} from '../../utils/formatters';
import { JerseyVisual } from '../producto/JerseyVisual';
import { DetailedCartItem } from './types';

interface CartItemsStepProps {
  items: DetailedCartItem[];
  department: string;
  postalCode: string;
  shippingMethod: ShippingMethodId;
  shippingOptions: ShippingOption[];
  appliedCoupon: string | null;
  couponDiscountAmount: number;
  missingForFreeShipping: number;
  freeShippingProgress: number;
  onOpenProduct: (id: string) => void;
  onUpdateSize: (key: string, size: JerseySize) => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onChangeDepartment: (dept: string) => void;
  onChangePostalCode: (cp: string) => void;
  onSelectShippingMethod: (method: ShippingMethodId) => void;
  onApplyCoupon: (code: string) => { ok: boolean; message: string };
  onRemoveCoupon: () => void;
}

export function CartItemsStep({
  items,
  department,
  postalCode,
  shippingMethod,
  shippingOptions,
  appliedCoupon,
  couponDiscountAmount,
  missingForFreeShipping,
  freeShippingProgress,
  onOpenProduct,
  onUpdateSize,
  onUpdateQuantity,
  onRemoveItem,
  onChangeDepartment,
  onChangePostalCode,
  onSelectShippingMethod,
  onApplyCoupon,
  onRemoveCoupon,
}: CartItemsStepProps) {
  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onApplyCoupon(couponInput);
    setCouponFeedback(res);
    if (res.ok) setCouponInput('');
  };

  return (
    <>
      {/* Grouped Seller Products Card */}
      <section className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/aistudio/Meta_AI_goltex_circular_mejorado_20261201_052553_f239042c.png"
              alt="GOLTEX.uy"
              className="w-7 h-7 rounded-full object-cover shrink-0"
            />
            <span className="text-sm font-semibold text-[#0B0D10]">
              Productos de Tienda Oficial GOLTEX.uy
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-extrabold italic text-[#00A650]">
            <Zap className="w-3.5 h-3.5 fill-[#00A650]" />
            FULL
          </span>
        </div>

        <div className="divide-y divide-[#E2E8F0]">
          {items.map((item) => {
            const availableSizes = ALL_SIZES.filter((s) => (item.product.sizesStock[s] ?? 0) > 0);
            return (
              <div key={item.key} className="p-5 flex flex-col sm:flex-row gap-4">
                <button
                  type="button"
                  onClick={() => onOpenProduct(item.product.id)}
                  className="w-24 h-24 rounded-[6px] border border-[#E2E8F0] overflow-hidden shrink-0 bg-white self-start"
                >
                  <JerseyVisual product={item.product} />
                </button>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenProduct(item.product.id)}
                      className="text-left text-[15px] font-medium text-[#0B0D10] hover:text-[#0284C7] leading-snug"
                    >
                      {item.product.title}
                    </button>
                    <div className="text-right shrink-0">
                      <p className="text-lg font-semibold text-[#0B0D10] tabular-nums">
                        {formatUYU(item.unitPrice * item.quantity)}
                      </p>
                      {item.quantity > 1 && (
                        <p className="text-[11px] text-[#64748B] tabular-nums">
                          {formatUYU(item.unitPrice)} c/u
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#52606D]">
                    <label className="inline-flex items-center gap-1.5">
                      <span>Talle:</span>
                      <select
                        value={item.size}
                        onChange={(e) => onUpdateSize(item.key, e.target.value as JerseySize)}
                        aria-label={`Cambiar talle de ${item.product.title}`}
                        className="bg-[#F8FAFC] border border-[#CBD5E1] rounded px-2 py-0.5 font-semibold text-[#0B0D10] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                      >
                        {availableSizes.map((sz) => (
                          <option key={sz} value={sz}>
                            {sz}
                          </option>
                        ))}
                      </select>
                    </label>

                    {(item.customName || item.customNumber) && (
                      <span className="text-[#0284C7] font-medium">
                        Dorsal estampado: {item.customName || ''} #{item.customNumber || ''} (+
                        {formatUYU(PERSONALIZATION_FEE)})
                      </span>
                    )}
                  </div>

                  <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="inline-flex items-center border border-[#CBD5E1] rounded-[6px] bg-white">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, -1)}
                          aria-label="Restar unidad"
                          className="w-8 h-8 flex items-center justify-center text-[#0284C7] hover:bg-[#F0F9FF]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={item.quantity >= Math.min(10, item.product.sizesStock[item.size] ?? 0)}
                          onClick={() => onUpdateQuantity(item.key, 1)}
                          aria-label="Sumar unidad"
                          className="w-8 h-8 flex items-center justify-center text-[#0284C7] hover:bg-[#F0F9FF] disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-xs text-[#64748B] tabular-nums">
                        {item.product.sizesStock[item.size] ?? 0} disponibles
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.key)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#0284C7] hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="px-5 py-4 bg-[#F8FAFC] border-t border-[#E2E8F0] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#0B0D10]">
              {missingForFreeShipping === 0 ? (
                <span className="text-[#00A650] font-semibold">
                  ¡Beneficio desbloqueado! Tenés Envío Full gratis a domicilio en {department}.
                </span>
              ) : (
                <>
                  Te faltan{' '}
                  <strong className="text-[#0284C7] tabular-nums">
                    {formatUYU(missingForFreeShipping)}
                  </strong>{' '}
                  para Envío Full gratis a domicilio (o retirás gratis en sucursal).
                </>
              )}
            </span>
            <span className="font-semibold text-[#00A650] tabular-nums">{freeShippingProgress}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
            <div
              className="h-full bg-[#00A650] transition-[width] duration-300"
              style={{ width: `${freeShippingProgress}%` }}
            />
          </div>
        </div>
      </section>

      {/* Interactive Shipping Calculator Card */}
      <section className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-[#0284C7]" />
            <h2 className="text-base font-semibold text-[#0B0D10]">
              Calculá el costo y plazo de envío en Uruguay
            </h2>
          </div>
          <span className="text-xs text-[#52606D]">
            Gratis desde {formatUYU(FREE_SHIPPING_THRESHOLD)}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label htmlFor="calc-dept" className="block text-xs font-medium text-[#52606D] mb-1">
              Departamento de entrega
            </label>
            <select
              id="calc-dept"
              value={department}
              onChange={(e) => onChangeDepartment(e.target.value)}
              className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] bg-white text-sm font-medium text-[#0B0D10] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
            >
              {URUGUAY_DEPARTMENTS.map((dep) => (
                <option key={dep} value={dep}>
                  {dep}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="calc-cp" className="block text-xs font-medium text-[#52606D] mb-1">
              Código Postal (opcional)
            </label>
            <input
              id="calc-cp"
              type="text"
              maxLength={5}
              value={postalCode}
              onChange={(e) => onChangePostalCode(e.target.value.replace(/\D/g, ''))}
              placeholder="Ej: 11100"
              className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm tabular-nums text-[#0B0D10] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
            />
          </div>
        </div>

        <div className="space-y-2.5">
          {shippingOptions.map((opt) => {
            const isSelected = shippingMethod === opt.id;
            return (
              <label
                key={opt.id}
                className={`flex items-start justify-between gap-3 p-3.5 rounded-[6px] border cursor-pointer transition-colors ${
                  isSelected ? 'border-[#0284C7] bg-[#F0F9FF]' : 'border-[#E2E8F0] hover:bg-[#F8FAFC]'
                }`}
              >
                <span className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="cartShippingMethod"
                    checked={isSelected}
                    onChange={() => onSelectShippingMethod(opt.id)}
                    className="mt-1 accent-[#0284C7]"
                  />
                  <span>
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-[#0B0D10]">
                      <span>{opt.title}</span>
                      {opt.isFull && (
                        <span className="inline-flex items-center text-xs font-extrabold italic text-[#00A650]">
                          <Zap className="w-3 h-3 fill-[#00A650]" />
                          FULL
                        </span>
                      )}
                    </span>
                    <span className="block text-xs text-[#52606D] mt-0.5">{opt.subtitle}</span>
                    <span className="block text-xs font-semibold text-[#00A650] mt-1">{opt.eta}</span>
                  </span>
                </span>
                <span className="text-right shrink-0 tabular-nums">
                  {opt.cost === 0 ? (
                    <>
                      <span className="block text-sm font-bold text-[#00A650]">Gratis</span>
                      {opt.baseCost > 0 && (
                        <span className="block text-[11px] text-[#94A3B8] line-through">
                          {formatUYU(opt.baseCost)}
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="text-sm font-semibold text-[#0B0D10]">{formatUYU(opt.cost)}</span>
                  )}
                </span>
              </label>
            );
          })}
        </div>
      </section>

      {/* Promo Coupon Card */}
      <section className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-5">
        <div className="flex items-center gap-2 mb-3">
          <Tag className="w-4 h-4 text-[#0284C7]" />
          <h2 className="text-sm font-semibold text-[#0B0D10]">¿Tenés un cupón de descuento?</h2>
          <span className="text-xs text-[#64748B]">(Probá GOLTEX10 o CELESTE15)</span>
        </div>

        {appliedCoupon ? (
          <div className="flex items-center justify-between p-3 rounded-[6px] bg-[#F0FDF4] border border-[#BBF7D0] text-xs">
            <span className="font-semibold text-[#15803D]">
              Cupón {appliedCoupon} aplicado (-{formatUYU(couponDiscountAmount)})
            </span>
            <button
              type="button"
              onClick={() => {
                onRemoveCoupon();
                setCouponFeedback(null);
              }}
              className="font-semibold text-[#0284C7] hover:underline"
            >
              Quitar
            </button>
          </div>
        ) : (
          <form onSubmit={handleApply} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="Ingresá tu cupón (ej: GOLTEX10)"
              className="flex-1 h-10 px-3.5 rounded-[6px] border border-[#CBD5E1] text-sm uppercase text-[#0B0D10] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
            />
            <button
              type="submit"
              className="h-10 px-5 rounded-[6px] bg-[#E0F4FD] hover:bg-[#CBEBFC] text-[#0369A1] text-sm font-semibold transition-colors whitespace-nowrap"
            >
              Aplicar cupón
            </button>
          </form>
        )}

        {couponFeedback && !appliedCoupon && (
          <p className={`text-xs mt-2 ${couponFeedback.ok ? 'text-[#00A650]' : 'text-red-600'}`}>
            {couponFeedback.message}
          </p>
        )}
      </section>
    </>
  );
}
