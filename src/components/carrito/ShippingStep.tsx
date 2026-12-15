'use client';
// ./src/components/carrito/ShippingStep.tsx
import React from 'react';
import { MapPin, Store, Zap } from 'lucide-react';
import { URUGUAY_DEPARTMENTS } from '../../services/catalogService';
import { formatUYU, ShippingMethodId, ShippingOption } from '../../utils/formatters';

interface ShippingStepProps {
  shippingOptions: ShippingOption[];
  shippingMethod: ShippingMethodId;
  department: string;
  postalCode: string;
  customerName: string;
  phone: string;
  locality: string;
  streetAddress: string;
  deliveryNotes: string;
  pickupBranch: string;
  shippingError: string;
  onSelectShippingMethod: (id: ShippingMethodId) => void;
  onChangeDepartment: (dept: string) => void;
  onChangePostalCode: (cp: string) => void;
  onChangeCustomerName: (val: string) => void;
  onChangePhone: (val: string) => void;
  onChangeLocality: (val: string) => void;
  onChangeStreetAddress: (val: string) => void;
  onChangeDeliveryNotes: (val: string) => void;
  onChangePickupBranch: (val: string) => void;
  onBackToCart: () => void;
  onSubmit: (e?: React.FormEvent) => void;
}

export function ShippingStep({
  shippingOptions,
  shippingMethod,
  department,
  postalCode,
  customerName,
  phone,
  locality,
  streetAddress,
  deliveryNotes,
  pickupBranch,
  shippingError,
  onSelectShippingMethod,
  onChangeDepartment,
  onChangePostalCode,
  onChangeCustomerName,
  onChangePhone,
  onChangeLocality,
  onChangeStreetAddress,
  onChangeDeliveryNotes,
  onChangePickupBranch,
  onBackToCart,
  onSubmit,
}: ShippingStepProps) {
  return (
    <form id="checkout-shipping-form" onSubmit={onSubmit} className="space-y-5">
      <section className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-6 space-y-4">
        <h1 className="text-xl font-semibold text-[#0B0D10]">Elegí la forma de entrega</h1>

        <div className="space-y-3">
          {shippingOptions.map((opt) => {
            const isSelected = shippingMethod === opt.id;
            return (
              <label
                key={opt.id}
                className={`flex items-start justify-between gap-3 p-4 rounded-[6px] border cursor-pointer transition-colors ${
                  isSelected
                    ? 'border-[#0284C7] bg-[#F0F9FF] ring-1 ring-[#0284C7]'
                    : 'border-[#E2E8F0] hover:bg-[#F8FAFC]'
                }`}
              >
                <span className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="checkoutShippingMethod"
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
                <span className="text-sm font-bold tabular-nums shrink-0">
                  {opt.cost === 0 ? (
                    <span className="text-[#00A650]">Gratis</span>
                  ) : (
                    <span className="text-[#0B0D10]">{formatUYU(opt.cost)}</span>
                  )}
                </span>
              </label>
            );
          })}
        </div>
      </section>

      <section className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-6 space-y-4">
        <div className="flex items-center gap-2">
          {shippingMethod === 'retiro-sucursal' ? (
            <Store className="w-5 h-5 text-[#0284C7]" />
          ) : (
            <MapPin className="w-5 h-5 text-[#0284C7]" />
          )}
          <h2 className="text-base font-semibold text-[#0B0D10]">
            {shippingMethod === 'retiro-sucursal'
              ? 'Datos de quien retira'
              : 'Dirección de envío en Uruguay'}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ship-name" className="block text-xs font-medium text-[#52606D] mb-1">
              Nombre y apellido
            </label>
            <input
              id="ship-name"
              type="text"
              required
              value={customerName}
              onChange={(e) => onChangeCustomerName(e.target.value)}
              placeholder="Ej: Matías Prestes"
              className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
            />
          </div>
          <div>
            <label htmlFor="ship-phone" className="block text-xs font-medium text-[#52606D] mb-1">
              Celular de contacto (Uruguay)
            </label>
            <input
              id="ship-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => onChangePhone(e.target.value)}
              placeholder="099 123 456"
              className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
            />
          </div>

          <div>
            <label htmlFor="ship-dept" className="block text-xs font-medium text-[#52606D] mb-1">
              Departamento
            </label>
            <select
              id="ship-dept"
              value={department}
              onChange={(e) => onChangeDepartment(e.target.value)}
              className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
            >
              {URUGUAY_DEPARTMENTS.map((dep) => (
                <option key={dep} value={dep}>
                  {dep}
                </option>
              ))}
            </select>
          </div>

          {shippingMethod === 'retiro-sucursal' ? (
            <div>
              <label htmlFor="ship-branch" className="block text-xs font-medium text-[#52606D] mb-1">
                Punto de retiro
              </label>
              <select
                id="ship-branch"
                value={pickupBranch}
                onChange={(e) => onChangePickupBranch(e.target.value)}
                className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
              >
                <option value="Sucursal GOLTEX.uy — Av. 18 de Julio 1450">
                  Sucursal GOLTEX.uy — Av. 18 de Julio 1450
                </option>
                <option value="Punto Pickit Pocitos — 21 de Setiembre 2840">
                  Punto Pickit Pocitos — 21 de Setiembre 2840
                </option>
                <option value={`Agencia DAC Central — ${department}`}>
                  Agencia DAC Central — {department}
                </option>
              </select>
            </div>
          ) : (
            <>
              <div>
                <label htmlFor="ship-cp" className="block text-xs font-medium text-[#52606D] mb-1">
                  Código Postal
                </label>
                <input
                  id="ship-cp"
                  type="text"
                  maxLength={5}
                  value={postalCode}
                  onChange={(e) => onChangePostalCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="11100"
                  className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                />
              </div>

              <div>
                <label htmlFor="ship-loc" className="block text-xs font-medium text-[#52606D] mb-1">
                  Barrio o localidad
                </label>
                <input
                  id="ship-loc"
                  type="text"
                  required
                  value={locality}
                  onChange={(e) => onChangeLocality(e.target.value)}
                  placeholder="Ej: Pocitos / Centro / Punta del Este"
                  className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                />
              </div>

              <div>
                <label htmlFor="ship-street" className="block text-xs font-medium text-[#52606D] mb-1">
                  Calle, número y apartamento
                </label>
                <input
                  id="ship-street"
                  type="text"
                  required
                  value={streetAddress}
                  onChange={(e) => onChangeStreetAddress(e.target.value)}
                  placeholder="Ej: Av. Brasil 2560, Apto 401"
                  className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="ship-notes" className="block text-xs font-medium text-[#52606D] mb-1">
                  Referencias adicionales (opcional)
                </label>
                <input
                  id="ship-notes"
                  type="text"
                  value={deliveryNotes}
                  onChange={(e) => onChangeDeliveryNotes(e.target.value)}
                  placeholder="Ej: Portón negro, tocar timbre 401 o dejar en portería"
                  className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                />
              </div>
            </>
          )}
        </div>

        {shippingError && <p className="text-xs font-medium text-red-600">{shippingError}</p>}

        <div className="pt-2 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToCart}
            className="text-sm font-semibold text-[#0284C7] hover:underline"
          >
            Volver al carrito
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors"
          >
            Continuar al pago
          </button>
        </div>
      </section>
    </form>
  );
}
