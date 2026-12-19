'use client';
// ./src/components/carrito/PaymentStep.tsx
import React from 'react';
import { CreditCard, Lock, Store, Wallet } from 'lucide-react';
import { calculateInstallment, formatUYU, sanitizeDigits } from '../../utils/formatters';
import { PaymentType } from './types';

interface PaymentStepProps {
  paymentType: PaymentType;
  cardNumber: string;
  cardHolder: string;
  cardExpiry: string;
  cardCvv: string;
  installments: number;
  debitBank: string;
  cashNetwork: 'Abitab' | 'RedPagos';
  cardBrand: string;
  cartGrandTotal: number;
  paymentError: string;
  onSelectPaymentType: (type: PaymentType) => void;
  onFillDemoCard: () => void;
  onChangeCardNumber: (raw: string) => void;
  onChangeCardHolder: (val: string) => void;
  onChangeCardExpiry: (val: string) => void;
  onChangeCardCvv: (val: string) => void;
  onChangeInstallments: (n: number) => void;
  onChangeDebitBank: (bank: string) => void;
  onChangeCashNetwork: (net: 'Abitab' | 'RedPagos') => void;
  onBackToShipping: () => void;
  onSubmit: (e?: React.FormEvent) => void;
}

const PAYMENT_OPTIONS = [
  {
    id: 'mercadopago' as PaymentType,
    icon: Wallet,
    title: 'Mercado Pago',
    subtitle: 'Tarjeta de crédito/débito o dinero en cuenta · Hasta 12 cuotas sin recargo',
  },
  {
    id: 'transferencia' as PaymentType,
    icon: CreditCard,
    title: 'Transferencia bancaria',
    subtitle: 'BROU, Itaú, Santander, BBVA, Prex · Acreditación inmediata',
  },
  {
    id: 'redes' as PaymentType,
    icon: Store,
    title: 'Efectivo en Abitab o RedPagos (solo Montevideo)',
    subtitle: 'Generamos tu código al confirmar · Retiro en sucursal',
  },
];

export function PaymentStep({
  paymentType,
  cardNumber,
  cardHolder,
  cardExpiry,
  cardCvv,
  installments,
  debitBank,
  cashNetwork,
  cardBrand,
  cartGrandTotal,
  paymentError,
  onSelectPaymentType,
  onFillDemoCard,
  onChangeCardNumber,
  onChangeCardHolder,
  onChangeCardExpiry,
  onChangeCardCvv,
  onChangeInstallments,
  onChangeDebitBank,
  onChangeCashNetwork,
  onBackToShipping,
  onSubmit,
}: PaymentStepProps) {
  return (
    <form
      id="checkout-payment-form"
      onSubmit={onSubmit}
      className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-6 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold text-[#0B0D10]">¿Cómo querés pagar?</h1>
        <span className="inline-flex items-center gap-1.5 text-xs text-[#00A650] font-semibold">
          <Lock className="w-3.5 h-3.5" />
          Pago simulado 100% seguro
        </span>
      </div>

      <div className="space-y-3">
        {PAYMENT_OPTIONS.map((option) => {
          const Icon = option.icon;
          const isSelected = paymentType === option.id;
          return (
            <label
              key={option.id}
              className={`flex items-start gap-3 p-4 rounded-[6px] border cursor-pointer transition-colors ${
                isSelected
                  ? 'border-[#0284C7] bg-[#F0F9FF] ring-1 ring-[#0284C7]'
                  : 'border-[#E2E8F0] hover:bg-[#F8FAFC]'
              }`}
            >
              <input
                type="radio"
                name="paymentOption"
                checked={isSelected}
                onChange={() => onSelectPaymentType(option.id)}
                className="mt-1 accent-[#0284C7]"
              />
              <span className="w-9 h-9 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center text-[#0284C7] shrink-0">
                <Icon className="w-4 h-4" />
              </span>
              <span>
                <span className="block text-sm font-semibold text-[#0B0D10]">{option.title}</span>
                <span className="block text-xs text-[#52606D] mt-0.5">{option.subtitle}</span>
              </span>
            </label>
          );
        })}
      </div>

      {paymentType === 'mercadopago' && (
        <div className="p-5 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-[#0B0D10]">
              Tarjeta de crédito o débito (OCA, Visa, Mastercard, Itaú, Santander)
            </p>
            <button
              type="button"
              onClick={onFillDemoCard}
              className="text-xs font-semibold text-[#0284C7] hover:underline"
            >
              Cargar datos de prueba
            </button>
          </div>
          <div className="max-w-[340px] rounded-[10px] p-5 bg-gradient-to-br from-[#0B0D10] via-[#172536] to-[#0284C7] text-white shadow-md space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold tracking-wider uppercase text-[#24B3F0]">
                {cardBrand || 'Tarjeta'}
              </span>
              <span className="w-8 h-5 rounded-xs bg-[#E2E8F0]/30 border border-white/30" />
            </div>
            <p className="font-mono text-base tracking-[0.16em] tabular-nums">
              {cardNumber || '•••• •••• •••• ••••'}
            </p>
            <div className="flex items-end justify-between text-[11px] uppercase tracking-wider text-white/80">
              <span className="truncate max-w-[190px]">
                {cardHolder || 'TITULAR DE LA TARJETA'}
              </span>
              <span className="tabular-nums">{cardExpiry || 'MM/AA'}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label htmlFor="card-num" className="block text-xs font-medium text-[#52606D] mb-1">
                Número de tarjeta
              </label>
              <input
                id="card-num"
                type="text"
                inputMode="numeric"
                autoComplete="cc-number"
                maxLength={19}
                value={cardNumber}
                onChange={(e) => onChangeCardNumber(e.target.value)}
                placeholder="4532 8810 2940 7714"
                className="w-full h-10 px-3 rounded-[6px] bg-white border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="card-holder" className="block text-xs font-medium text-[#52606D] mb-1">
                Nombre y apellido como figura en la tarjeta
              </label>
              <input
                id="card-holder"
                type="text"
                autoComplete="cc-name"
                maxLength={60}
                value={cardHolder}
                onChange={(e) => onChangeCardHolder(e.target.value.toUpperCase())}
                placeholder="MATIAS PRESTES"
                className="w-full h-10 px-3 rounded-[6px] bg-white border border-[#CBD5E1] text-sm uppercase focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
              />
            </div>

            <div>
              <label htmlFor="card-exp" className="block text-xs font-medium text-[#52606D] mb-1">
                Fecha de vencimiento
              </label>
              <input
                id="card-exp"
                type="text"
                inputMode="numeric"
                autoComplete="cc-exp"
                maxLength={5}
                value={cardExpiry}
                onChange={(e) => onChangeCardExpiry(e.target.value)}
                placeholder="08/29"
                className="w-full h-10 px-3 rounded-[6px] bg-white border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
              />
            </div>

            <div>
              <label htmlFor="card-cvv" className="block text-xs font-medium text-[#52606D] mb-1">
                Código de seguridad (CVV)
              </label>
              <input
                id="card-cvv"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                maxLength={4}
                value={cardCvv}
                onChange={(e) => onChangeCardCvv(sanitizeDigits(e.target.value))}
                placeholder="•••"
                className="w-full h-10 px-3 rounded-[6px] bg-white border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="pay-inst" className="block text-xs font-medium text-[#52606D] mb-1">
                Cantidad de cuotas sin recargo
              </label>
              <select
                id="pay-inst"
                value={installments}
                onChange={(e) => onChangeInstallments(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-[6px] bg-white border border-[#CBD5E1] text-sm font-medium text-[#0B0D10] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
              >
                {[1, 3, 6, 10, 12].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? 'cuota' : 'cuotas'} de {calculateInstallment(cartGrandTotal, n)} sin recargo ({formatUYU(cartGrandTotal)})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {paymentType === 'transferencia' && (
        <div className="p-5 rounded-[8px] bg-[#F0F9FF] border border-[#BAE6FD] space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-celeste-soft border border-celeste/30 flex items-center justify-center text-celeste-deep shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-[#0B0D10]">Transferencia bancaria</p>
              <p className="text-xs text-[#52606D] mt-0.5">
                Te enviamos los datos de la cuenta (BROU / Itaú / Santander) por WhatsApp tras confirmar tu pedido.
              </p>
            </div>
          </div>
          <div className="bg-white rounded-[6px] p-4 border border-[#E2E8F0] space-y-2">
            <p className="text-xs font-semibold text-[#0B0D10]">Pasos:</p>
            <ol className="text-xs text-[#52606D] list-decimal list-inside space-y-1">
              <li>Confirmás el pedido y te contactamos por WhatsApp con los datos de la cuenta.</li>
              <li>Realizás la transferencia desde tu app bancaria.</li>
              <li>Nos avisás cuando hiciste el pago (captura de pantalla o comprobante).</li>
              <li>Verificamos el ingreso y despachamos tu camiseta.</li>
            </ol>
          </div>
          <p className="text-xs font-medium text-celeste-deep">
            Despachamos una vez confirmado el pago · Sin costo adicional
          </p>
        </div>
      )}

      {paymentType === 'redes' && (
        <div className="p-4 rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
          <p className="text-xs font-semibold text-[#0B0D10]">Elegí tu red de cobranza:</p>
          <div className="grid grid-cols-2 gap-3">
            {(['Abitab', 'RedPagos'] as const).map((net) => (
              <button
                key={net}
                type="button"
                onClick={() => onChangeCashNetwork(net)}
                className={`h-11 rounded-[6px] border text-sm font-semibold transition-colors ${
                  cashNetwork === net
                    ? 'border-[#0284C7] bg-[#E0F4FD] text-[#0369A1]'
                    : 'border-[#CBD5E1] bg-white text-[#0B0D10] hover:bg-[#F1F5F9]'
                }`}
              >
                {net}
              </button>
            ))}
          </div>
        </div>
      )}

      {paymentError && <p className="text-xs font-medium text-red-600">{paymentError}</p>}

      <div className="pt-2 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToShipping}
          className="text-sm font-semibold text-[#0284C7] hover:underline"
        >
          Volver a envío
        </button>
        <button
          type="submit"
          className="px-6 py-2.5 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors"
        >
          Revisar compra
        </button>
      </div>
    </form>
  );
}
