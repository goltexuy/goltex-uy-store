'use client';
// ./src/components/catalogo/CatalogProductRow.tsx
import React from 'react';
import { Heart, ShoppingCart, Tag } from 'lucide-react';
import { ALL_SIZES, JerseyProduct } from '../../services/catalogService';
import { useStore } from '../../context/StoreContext';
import { calculateDiscountPercent, formatUYU } from '../../utils/formatters';
import { JerseyVisual } from '../producto/JerseyVisual';

interface CatalogProductRowProps {
  product: JerseyProduct;
}

export function CatalogProductRow({ product }: CatalogProductRowProps) {
  const { openProduct, favorites, toggleFavorite, addToCart } = useStore();
  const isFav = favorites.includes(product.id);
  const discount = calculateDiscountPercent(product.price, product.originalPrice);

  const availableSizes = ALL_SIZES.filter((s) => (product.sizesStock[s] ?? 0) > 0);
  const isOutOfStock = availableSizes.length === 0;
  const isPriceOnRequest = product.price <= 0;
  const isDeal = Boolean(product.originalPrice && discount > 0);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    const preferredSize =
      product.sizesStock.L > 0 ? 'L' : availableSizes[0] ?? 'L';
    addToCart(product.id, preferredSize, 1, '', '', true);
  };

  return (
    <article className="relative group card-base card-hover p-3.5 sm:p-4 flex flex-col sm:flex-row gap-4 items-stretch">
      {/* Thumbnail */}
      <div className="relative w-full sm:w-44 aspect-[4/3] sm:aspect-square shrink-0 rounded-[var(--radius-md)] bg-surface-elevated border border-border-subtle overflow-hidden">
        <JerseyVisual
          product={product}
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {isDeal && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sand text-white text-[11px] font-bold">
            <Tag className="w-2.5 h-2.5" aria-hidden="true" />
            {discount}% OFF
          </span>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
        <div>
          <div className="flex items-start justify-between gap-3">
            <p className="text-xs font-medium text-text-tertiary truncate">
              {product.team} · {product.season} · {product.brand}
            </p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite(product.id);
              }}
              aria-label={isFav ? 'Quitar de favoritos' : 'Agregar a favoritos'}
              className="relative z-10 p-1.5 rounded-full hover:bg-surface-subtle text-text-tertiary hover:text-celeste transition-colors shrink-0"
            >
              <Heart
                className={`w-4 h-4 ${
                  isFav ? 'fill-celeste text-celeste' : ''
                }`}
              />
            </button>
          </div>

          <h3 className="mt-1 text-base font-semibold text-text-primary leading-snug group-hover:text-celeste-deep transition-colors">
            <button
              type="button"
              onClick={() => openProduct(product.id)}
              className="text-left focus-visible:outline-none after:absolute after:inset-0 cursor-pointer"
            >
              {product.title}
            </button>
          </h3>

          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-text-secondary">
            <span className="px-2 py-0.5 rounded-[var(--radius-sm)] bg-surface-subtle border border-border-subtle font-medium">
              {product.version}
            </span>
            {availableSizes.length > 0 && (
              <span className="text-text-tertiary tabular-nums">
                Talles: {availableSizes.join(', ')}
              </span>
            )}
          </div>
        </div>

        {/* Bottom Price + Action */}
        <div className="pt-2 border-t border-border-subtle flex flex-wrap items-center justify-between gap-3">
          <div>
            {isPriceOnRequest ? (
              <span className="text-base font-semibold text-celeste-deep">
                Consultar precio
              </span>
            ) : (
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="text-xl font-bold text-text-primary tabular-nums">
                  {formatUYU(product.price)}
                </span>
                {product.originalPrice && discount > 0 && (
                  <span className="text-xs text-text-tertiary line-through tabular-nums">
                    {formatUYU(product.originalPrice)}
                  </span>
                )}
                <span className="text-xs font-semibold text-grass">
                  {isOutOfStock ? (
                    <span className="text-sand">Sin stock · Consultar</span>
                  ) : (
                    'Envío gratis desde $U 4.000'
                  )}
                </span>
              </div>
            )}
          </div>

          {!isOutOfStock && !isPriceOnRequest && (
            <button
              type="button"
              onClick={handleQuickAdd}
              aria-label={`Agregar ${product.team} al carrito`}
              className="relative z-10 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[var(--radius-sm)] bg-celeste-soft hover:bg-celeste text-celeste-ink hover:text-white text-xs font-semibold transition-all duration-150 active:scale-95 whitespace-nowrap"
            >
              <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Agregar</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
