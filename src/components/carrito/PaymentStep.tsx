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
    id: 'credito' as PaymentType,
    icon: CreditCard,
    title: 'Tarjeta de crédito (OCA, Visa, Mastercard, Itaú, Santander)',
    subtitle: 'Hasta 12 cuotas sin recargo en pesos uruguayos ($U)',
  },
  {
    id: 'debito' as PaymentType,
    icon: CreditCard,
    title: 'Tarjeta de débito (BROU, Itaú, Santander, Prex)',
    subtitle: 'Acreditación instantánea en un pago',
  },
  {
    id: 'mercadopago' as PaymentType,
    icon: Wallet,
    title: 'Dinero en cuenta Mercado Pago',
    subtitle: 'Pago inmediato sin ingresar tarjetas',
  },
  {
    id: 'redes' as PaymentType,
    icon: Store,
    title: 'Efectivo en Abitab o RedPagos',
    subtitle: 'Generamos tu código de pago al confirmar la compra',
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

      {(paymentType === 'credito' || paymentType === 'debito') && (
        <div className="p-5 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-[#0B0D10]">
              Datos de tu tarjeta de {paymentType === 'credito' ? 'crédito' : 'débito'}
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
                {paymentType === 'credito' ? cardBrand : `${debitBank} Débito`}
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

            {paymentType === 'credito' ? (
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
            ) : (
              <div className="sm:col-span-2">
                <label htmlFor="pay-bank" className="block text-xs font-medium text-[#52606D] mb-1">
                  Banco emisor en Uruguay
                </label>
                <select
                  id="pay-bank"
                  value={debitBank}
                  onChange={(e) => onChangeDebitBank(e.target.value)}
                  className="w-full h-10 px-3 rounded-[6px] bg-white border border-[#CBD5E1] text-sm font-medium text-[#0B0D10] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                >
                  <option value="BROU">Banco República (BROU)</option>
                  <option value="Itaú">Banco Itaú Uruguay</option>
                  <option value="Santander">Banco Santander</option>
                  <option value="BBVA">BBVA Uruguay</option>
                  <option value="Prex">Prex Uruguay</option>
                </select>
              </div>
            )}
          </div>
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
