'use client';
// ./src/components/mi-cuenta/AccountActivityCards.tsx
import React from 'react';
import Link from 'next/link';
import { Heart, Package, ShoppingCart } from 'lucide-react';

interface AccountActivityCardsProps {
  orderCount: number;
  favoritesCount: number;
  cartCount: number;
  onOpenFavorites: () => void;
}

export function AccountActivityCards({
  orderCount,
  favoritesCount,
  cartCount,
  onOpenFavorites,
}: AccountActivityCardsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <Link
        href="/mis-compras"
        className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-4 flex items-center gap-3.5 hover:border-[#0284C7] border border-transparent transition-colors"
      >
        <span className="w-10 h-10 rounded-full bg-[#E0F4FD] text-[#0284C7] flex items-center justify-center shrink-0">
          <Package className="w-5 h-5" />
        </span>
        <div>
          <p className="text-sm font-semibold text-[#0B0D10]">Mis compras</p>
          <p className="text-xs text-[#52606D] tabular-nums">
            {orderCount} {orderCount === 1 ? 'pedido registrado' : 'pedidos registrados'}
          </p>
        </div>
      </Link>

      <button
        type="button"
        onClick={onOpenFavorites}
        className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-4 flex items-center gap-3.5 text-left hover:border-[#0284C7] border border-transparent transition-colors"
      >
        <span className="w-10 h-10 rounded-full bg-[#E0F4FD] text-[#0284C7] flex items-center justify-center shrink-0">
          <Heart className="w-5 h-5" />
        </span>
        <div>
          <p className="text-sm font-semibold text-[#0B0D10]">Favoritos guardados</p>
          <p className="text-xs text-[#52606D] tabular-nums">
            {favoritesCount} {favoritesCount === 1 ? 'camiseta favorita' : 'camisetas favoritas'}
          </p>
        </div>
      </button>

      <Link
        href="/carrito"
        className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-4 flex items-center gap-3.5 hover:border-[#0284C7] border border-transparent transition-colors"
      >
        <span className="w-10 h-10 rounded-full bg-[#E0F4FD] text-[#0284C7] flex items-center justify-center shrink-0">
          <ShoppingCart className="w-5 h-5" />
        </span>
        <div>
          <p className="text-sm font-semibold text-[#0B0D10]">Tu carrito actual</p>
          <p className="text-xs text-[#52606D] tabular-nums">
            {cartCount} {cartCount === 1 ? 'unidad seleccionada' : 'unidades seleccionadas'}
          </p>
        </div>
      </Link>
    </div>
  );
}
