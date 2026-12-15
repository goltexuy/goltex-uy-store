'use client';
// ./src/components/ProductCard.tsx
import React from 'react';
import { Heart, ShoppingCart, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { ALL_SIZES, JerseyProduct } from '../../services/catalogService';
import { useStore } from '../../context/StoreContext';
import {
  calculateDiscountPercent,
  calculateInstallment,
  formatUYU,
} from '../../utils/formatters';
import { JerseyVisual } from './JerseyVisual';

interface ProductCardProps {
  product: JerseyProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  const { openProduct, favorites, toggleFavorite, addToCart } = useStore();
  const isFav = favorites.includes(product.id);
  const discount = calculateDiscountPercent(product.price, product.originalPrice);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(product.id);
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    const preferredSize =
      product.sizesStock.L > 0
        ? 'L'
        : ALL_SIZES.find((s) => (product.sizesStock[s] ?? 0) > 0) ?? 'L';
    addToCart(product.id, preferredSize, 1, '', '', true);
  };

  const totalStock = ALL_SIZES.reduce((sum, sz) => sum + (product.sizesStock[sz] ?? 0), 0);
  const isOutOfStock = totalStock <= 0;
  const isPriceOnRequest = product.price <= 0;

  return (
    <motion.article
      onClick={() => openProduct(product.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openProduct(product.id);
        }
      }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      tabIndex={0}
      role="button"
      aria-label={`Ver detalles de ${product.title}`}
      className="group bg-white rounded-[8px] border border-[#E2E8F0]/80 hover:border-[#24B3F0]/50 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] transition-colors duration-200 flex flex-col overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0284C7]"
    >
      {/* Product Photo Container */}
      <div className="relative aspect-[4/3] w-full bg-white border-b border-[#F1F5F9] overflow-hidden">
        <JerseyVisual product={product} />

        <motion.button
          type="button"
          whileTap={{ scale: 0.82 }}
          onClick={handleFavoriteClick}
          aria-label={isFav ? 'Quitar de favoritos' : 'Agregar a favoritos'}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 hover:bg-white shadow-sm border border-[#E2E8F0]/70 flex items-center justify-center transition-colors ${
            isFav ? 'text-[#0284C7]' : 'text-[#52606D] hover:text-[#0284C7]'
          }`}
        >
          <Heart className={`w-4 h-4 transition-transform duration-200 ${isFav ? 'fill-[#24B3F0] scale-110' : ''}`} />
        </motion.button>
      </div>

      {/* Product Info — Strict Uniform Field Order */}
      <div className="p-4 flex-1 flex flex-col">
        <p className="text-[11px] text-[#52606D] tracking-wide mb-1 truncate">
          {product.team} <span aria-hidden="true">·</span> {product.season}
        </p>

        <h3 className="text-[14px] font-normal text-[#0B0D10] leading-[1.35] line-clamp-2 min-h-[38px] group-hover:text-[#0284C7] transition-colors">
          {product.title}
        </h3>

        {/* Pricing Block */}
        <div className="mt-3">
          <div className="min-h-[16px]">
            {!isPriceOnRequest && product.originalPrice && discount > 0 && (
              <span className="text-[12px] text-[#999999] line-through tabular-nums">
                {formatUYU(product.originalPrice)}
              </span>
            )}
          </div>

          {isPriceOnRequest ? (
            <p className="text-[18px] font-semibold text-[#0284C7] leading-tight">
              Consultar precio
            </p>
          ) : (
            <>
              <div className="flex items-baseline gap-2">
                <span className="text-[22px] font-medium text-[#333333] leading-tight tabular-nums">
                  {formatUYU(product.price)}
                </span>
                {discount > 0 && (
                  <span className="text-[13px] font-medium text-[#00A650] tabular-nums">
                    {discount}% OFF
                  </span>
                )}
              </div>

              <p className="text-[12px] text-[#00A650] mt-0.5 tabular-nums">
                en {product.installments}x {calculateInstallment(product.price, product.installments)}{' '}
                {product.interestFree ? 'sin recargo' : ''}
              </p>
            </>
          )}
        </div>

        {/* Shipping Footer + Quick Add */}
        <div className="mt-auto pt-3 flex items-center justify-between gap-2 text-[12px]">
          <div className="flex items-center gap-1.5 min-w-0">
            {isOutOfStock ? (
              <span className="font-semibold text-[#B45309] truncate">
                Sin stock · Consultar reposición
              </span>
            ) : (
              <>
                {product.freeShipping && (
                  <span className="font-semibold text-[#00A650] whitespace-nowrap">Envío gratis</span>
                )}
                {product.isFull && (
                  <span className="inline-flex items-center gap-0.5 font-extrabold italic tracking-tight text-[#00A650] whitespace-nowrap">
                    <Zap className="w-3.5 h-3.5 fill-[#00A650]" />
                    FULL
                  </span>
                )}
              </>
            )}
          </div>

          {!isOutOfStock && !isPriceOnRequest && (
            <button
              type="button"
              onClick={handleQuickAdd}
              aria-label={`Agregar ${product.team} al carrito`}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[5px] bg-[#E0F4FD] hover:bg-[#0284C7] text-[#0369A1] hover:text-white text-[11px] font-semibold transition-all duration-150 active:scale-95 whitespace-nowrap shrink-0"
            >
              <ShoppingCart className="w-3 h-3" />
              <span>Agregar</span>
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
