'use client';
// ./src/components/carrito/ShippingMethodSelector.tsx
import React from 'react';
import { Zap } from 'lucide-react';
import { formatUYU, ShippingMethodId, ShippingOption } from '../../utils/formatters';

interface ShippingMethodSelectorProps {
  shippingOptions: ShippingOption[];
  selectedMethod: ShippingMethodId;
  radioName: string;
  onSelect: (method: ShippingMethodId) => void;
  showBaseCostStrike?: boolean;
  variant?: 'compact' | 'comfortable';
}

export function ShippingMethodSelector({
  shippingOptions,
  selectedMethod,
  radioName,
  onSelect,
  showBaseCostStrike = false,
  variant = 'compact',
}: ShippingMethodSelectorProps) {
  const isComfortable = variant === 'comfortable';

  return (
    <div className={isComfortable ? 'space-y-3' : 'space-y-2.5'}>
      {shippingOptions.map((opt) => {
        const isSelected = selectedMethod === opt.id;
        return (
          <label
            key={opt.id}
            className={`flex items-start justify-between gap-3 ${
              isComfortable ? 'p-4' : 'p-3.5'
            } rounded-[6px] border cursor-pointer transition-colors ${
              isSelected
                ? isComfortable
                  ? 'border-[#0284C7] bg-[#F0F9FF] ring-1 ring-[#0284C7]'
                  : 'border-[#0284C7] bg-[#F0F9FF]'
                : 'border-[#E2E8F0] hover:bg-[#F8FAFC]'
            }`}
          >
            <span className="flex items-start gap-3">
              <input
                type="radio"
                name={radioName}
                checked={isSelected}
                onChange={() => onSelect(opt.id)}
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
                  {showBaseCostStrike && opt.baseCost > 0 && (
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
  );
}
