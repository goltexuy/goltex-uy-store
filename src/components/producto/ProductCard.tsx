'use client';
// ./src/components/producto/ProductCard.tsx
import React from 'react';
import { Heart, ShoppingCart, Zap, Tag } from 'lucide-react';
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
  const isDeal = product.originalPrice && discount > 0;
  const isFeatured = product.featured || product.dealOfDay;

  return (
    <motion.article
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.99 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="relative group card-base card-hover overflow-hidden"
    >
      {/* Badge row - top left */}
      <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10 pointer-events-none">
        {isDeal && (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-sand text-white text-xs font-bold whitespace-nowrap">
            <Tag className="w-2.5 h-2.5" aria-hidden="true" />
            {discount}% OFF
          </span>
        )}
        {product.dealOfDay && (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-clay text-white text-xs font-bold whitespace-nowrap animate-pulse">
            Oferta del día
          </span>
        )}
        {product.isFull && (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-grass text-white text-xs font-extrabold italic whitespace-nowrap">
            <Zap className="w-3 h-3 fill-current" aria-hidden="true" />
            FULL
          </span>
        )}
      </div>

      {/* Favorite button - top right */}
      <motion.button
        type="button"
        whileTap={{ scale: 0.8 }}
        onClick={handleFavoriteClick}
        aria-label={isFav ? 'Quitar de favoritos' : 'Agregar a favoritos'}
        className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/95 hover:bg-white shadow-sm border border-border-subtle/70 flex items-center justify-center transition-all duration-200 pointer-events-auto group-hover:scale-100"
      >
        <Heart className={`w-4 h-4 transition-all duration-200 ${isFav ? 'fill-celeste text-celeste scale-110' : 'text-text-tertiary hover:text-celeste'}`} />
      </motion.button>

      {/* Product Photo Container - with subtle pattern hint */}
      <div className="relative aspect-[4/3] w-full bg-surface overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--color-celeste-soft)_0%,_transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity duration-300" aria-hidden="true" />
        <JerseyVisual product={product} className="transition-transform duration-300 group-hover:scale-[1.02]" />
      </div>

      {/* Product Info */}
      <div className="p-4 flex-1 flex flex-col">
        {/* Category/Team line */}
        <p className="text-xs text-text-tertiary tracking-wider mb-1.5 truncate font-medium">
          {product.team} <span className="text-border-default mx-1" aria-hidden="true">·</span> {product.season}
        </p>

        {/* Title */}
        <h3 className="text-sm font-normal text-text-primary leading-[1.35] line-clamp-2 min-h-[40px] group-hover:text-celeste-deep transition-colors">
          <button
            type="button"
            onClick={() => openProduct(product.id)}
            className="text-left focus-visible:outline-none after:absolute after:inset-0 cursor-pointer"
          >
            {product.title}
          </button>
        </h3>

        {/* Version badge if exists */}
        {product.version && (
          <p className="mt-1.5 text-xs text-text-secondary font-medium">
            {product.version}
          </p>
        )}

        {/* Pricing Block */}
        <div className="mt-3">
          {isPriceOnRequest ? (
            <p className="text-lg font-semibold text-celeste-deep leading-tight">
              Consultar precio
            </p>
          ) : (
            <>
              <div className="flex items-baseline gap-2 flex-wrap">
                {product.originalPrice && discount > 0 && (
                  <span className="text-sm text-text-tertiary line-through tabular-nums">
                    {formatUYU(product.originalPrice)}
                  </span>
                )}
                <span className="text-xl font-medium text-text-primary leading-tight tabular-nums">
                  {formatUYU(product.price)}
                </span>
                {discount > 0 && (
                  <span className="text-xs font-bold text-grass tabular-nums bg-grass-soft px-1.5 py-0.5 rounded-sm">
                    {discount}% OFF
                  </span>
                )}
              </div>

              <p className="text-xs text-grass mt-1 tabular-nums font-medium">
                en {product.installments}x {calculateInstallment(product.price, product.installments)}
                {product.interestFree ? ' sin recargo' : ''}
              </p>
            </>
          )}
        </div>

        {/* Shipping Footer + Quick Add */}
        <div className="mt-auto pt-3 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 min-w-0">
            {isOutOfStock ? (
              <span className="font-semibold text-sand truncate">
                Sin stock · Consultar reposición
              </span>
            ) : (
              <>
                {product.freeShipping && !product.isFull && (
                  <span className="font-semibold text-grass whitespace-nowrap">Envío gratis</span>
                )}
                {product.isFull && (
                  <span className="inline-flex items-center gap-0.5 font-extrabold italic tracking-tight text-grass whitespace-nowrap">
                    <Zap className="w-3.5 h-3.5 fill-current" />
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
              className="relative z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-sm)] bg-celeste-soft hover:bg-celeste text-celeste-ink hover:text-white text-xs font-semibold transition-all duration-150 active:scale-95 whitespace-nowrap shrink-0"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>Agregar</span>
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
