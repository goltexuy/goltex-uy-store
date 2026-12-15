'use client';
// ./src/components/admin/AdminProductTable.tsx
import React, { useState } from 'react';
import Link from 'next/link';
import { Copy, Edit3, ExternalLink, Package, Trash2, Zap } from 'lucide-react';
import { ALL_SIZES, CATEGORY_LABELS, JerseyProduct } from '../../services/catalogService';
import { calculateDiscountPercent, formatUYU } from '../../utils/formatters';
import { JerseyVisual } from '../producto/JerseyVisual';

interface AdminProductTableProps {
  products: JerseyProduct[];
  onCreateNew: () => void;
  onEdit: (product: JerseyProduct) => void;
  onDuplicate: (product: JerseyProduct) => void;
  onDelete: (id: string) => void;
}

export function AdminProductTable({
  products,
  onCreateNew,
  onEdit,
  onDuplicate,
  onDelete,
}: AdminProductTableProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  if (products.length === 0) {
    return (
      <div className="bg-white rounded-[8px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-12 text-center space-y-3">
        <Package className="w-12 h-12 text-[#CBD5E1] mx-auto" />
        <p className="text-base font-semibold text-[#0B0D10]">
          No hay productos que coincidan con la búsqueda
        </p>
        <button
          type="button"
          onClick={onCreateNew}
          className="px-4 py-2 rounded-[6px] bg-[#0284C7] text-white text-xs font-semibold"
        >
          + Crear camiseta nueva
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-[8px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] overflow-hidden">
      <div className="divide-y divide-[#E2E8F0]">
        {products.map((product) => {
          const totalUnits = ALL_SIZES.reduce((acc, sz) => acc + (product.sizesStock[sz] ?? 0), 0);
          const discount = calculateDiscountPercent(product.price, product.originalPrice);

          return (
            <div
              key={product.id}
              className="p-4 md:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors"
            >
              <div className="flex items-start gap-3.5 min-w-0 flex-1">
                <div className="w-16 h-16 rounded-[6px] border border-[#E2E8F0] overflow-hidden shrink-0 bg-white">
                  <JerseyVisual product={product} />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#52606D]">
                    <span className="font-semibold text-[#0284C7]">
                      {CATEGORY_LABELS[product.category]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{product.team}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.brand}</span>
                    {product.isFull && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-0.5 font-extrabold italic text-[#00A650]">
                          <Zap className="w-3 h-3 fill-[#00A650]" />
                          FULL
                        </span>
                      </>
                    )}
                    {product.dealOfDay && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#0B0D10]">Oferta destacada</span>
                      </>
                    )}
                  </div>

                  <p className="text-sm font-semibold text-[#0B0D10] leading-snug line-clamp-1">
                    {product.title}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#52606D] tabular-nums">
                    <span className="font-medium text-[#0B0D10]">Stock total: {totalUnits}</span>
                    {ALL_SIZES.map((sz) => (
                      <span key={sz}>
                        {sz}:{' '}
                        <strong className={(product.sizesStock[sz] ?? 0) === 0 ? 'text-red-500' : 'text-[#334155]'}>
                          {product.sizesStock[sz] ?? 0}
                        </strong>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4 shrink-0">
                <div className="text-left lg:text-right tabular-nums">
                  <div className="flex items-baseline gap-1.5 lg:justify-end">
                    <span className="text-base font-bold text-[#0B0D10]">
                      {formatUYU(product.price)}
                    </span>
                    {discount > 0 && (
                      <span className="text-xs font-semibold text-[#00A650]">{discount}% OFF</span>
                    )}
                  </div>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <p className="text-[11px] text-[#94A3B8] line-through">
                      {formatUYU(product.originalPrice)}
                    </p>
                  )}
                  {(product.costPrice ?? 0) > 0 && (
                    <p className="text-[11px] text-[#52606D] mt-0.5">
                      Costo: {formatUYU(product.costPrice ?? 0)} ·{' '}
                      <span className="font-semibold text-[#166534]">
                        +{formatUYU(product.price - (product.costPrice ?? 0))}
                      </span>
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <Link
                    href={`/producto/${product.slug}`}
                    title="Ver publicación en tienda"
                    className="h-9 px-2.5 rounded-[6px] border border-[#CBD5E1] bg-white hover:border-[#0284C7] text-[#334155] hover:text-[#0284C7] inline-flex items-center gap-1 text-xs font-medium transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Ver</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => onEdit(product)}
                    className="h-9 px-3 rounded-[6px] bg-[#E0F4FD] hover:bg-[#CBEBFC] text-[#0369A1] inline-flex items-center gap-1.5 text-xs font-semibold transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Editar
                  </button>

                  <button
                    type="button"
                    onClick={() => onDuplicate(product)}
                    title="Duplicar camiseta"
                    className="h-9 px-2.5 rounded-[6px] border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] text-[#334155] inline-flex items-center text-xs font-medium transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>

                  {confirmDeleteId === product.id ? (
                    <div className="inline-flex items-center gap-1.5 px-2.5 h-9 rounded-[6px] bg-red-50 border border-red-200 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          onDelete(product.id);
                          setConfirmDeleteId(null);
                        }}
                        className="font-bold text-red-600 hover:underline"
                      >
                        Confirmar
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-[#52606D]"
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(product.id)}
                      title="Eliminar camiseta"
                      className="h-9 px-2.5 rounded-[6px] border border-[#CBD5E1] bg-white hover:border-red-300 text-[#52606D] hover:text-red-600 inline-flex items-center text-xs font-medium transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
