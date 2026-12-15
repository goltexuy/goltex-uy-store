'use client';
// ./src/components/admin/AdminStatsBar.tsx
import React from 'react';

interface AdminStatsBarProps {
  totalProducts: number;
  totalStock: number;
  fullCount: number;
  dealsCount: number;
}

export function AdminStatsBar({
  totalProducts,
  totalStock,
  fullCount,
  dealsCount,
}: AdminStatsBarProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-4">
        <p className="text-xs text-[#52606D]">Camisetas publicadas</p>
        <p className="text-2xl font-bold text-[#0B0D10] mt-1 tabular-nums">{totalProducts}</p>
      </div>
      <div className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-4">
        <p className="text-xs text-[#52606D]">Unidades totales en stock</p>
        <p className="text-2xl font-bold text-[#0B0D10] mt-1 tabular-nums">
          {totalStock.toLocaleString('es-UY')}
        </p>
      </div>
      <div className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-4">
        <p className="text-xs text-[#52606D]">Con Envío Full activo</p>
        <p className="text-2xl font-bold text-[#00A650] mt-1 tabular-nums">{fullCount}</p>
      </div>
      <div className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-4">
        <p className="text-xs text-[#52606D]">Publicaciones en oferta</p>
        <p className="text-2xl font-bold text-[#0284C7] mt-1 tabular-nums">{dealsCount}</p>
      </div>
    </div>
  );
}
