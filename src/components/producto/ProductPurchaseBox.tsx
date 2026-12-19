'use client';
// ./src/components/producto/ProductPurchaseBox.tsx
import React from 'react';
import { Heart, Star, Truck, Zap, ShieldCheck, RotateCcw, Award, Check } from 'lucide-react';
import { ALL_SIZES, JerseyProduct, JerseySize, PERSONALIZATION_FEE } from '../../services/catalogService';
import { calculateDiscountPercent, calculateInstallment, formatUYU, getDeliveryPromise } from '../../utils/formatters';

interface ProductPurchaseBoxProps {
  product: JerseyProduct;
  department: string;
  isFav: boolean;
  selectedSize: JerseySize;
  quantity: number;
  enablePersonalization: boolean;
  customName: string;
  customNumber: string;
  sizeError: string;
  onToggleFavorite: (id: string) => void;
  onOpenPaymentModal: () => void;
  onOpenLocationModal: () => void;
  onSelectSize: (size: JerseySize) => void;
  onChangeQuantity: (qty: number) => void;
  onTogglePersonalization: (checked: boolean) => void;
  onChangeCustomName: (val: string) => void;
  onChangeCustomNumber: (val: string) => void;
  onBuyNow: () => void;
  onAddToCart: () => void;
}

export function ProductPurchaseBox({
  product,
  department,
  isFav,
  selectedSize,
  quantity,
  enablePersonalization,
  customName,
  customNumber,
  sizeError,
  onToggleFavorite,
  onOpenPaymentModal,
  onOpenLocationModal,
  onSelectSize,
  onChangeQuantity,
  onTogglePersonalization,
  onChangeCustomName,
  onChangeCustomNumber,
  onBuyNow,
  onAddToCart,
}: ProductPurchaseBoxProps) {
  const discount = calculateDiscountPercent(product.price, product.originalPrice);
  const availableStock = product.sizesStock[selectedSize] ?? 0;
  const totalStock = Object.values(product.sizesStock).reduce((sum, qty) => sum + Math.max(0, qty), 0);
  const isPriceOnRequest = product.price <= 0;
  const isOutOfStock = totalStock <= 0;
  const isUnavailable = isPriceOnRequest || isOutOfStock;
  const delivery = getDeliveryPromise(department, product.isFull);
  const unitPrice =
    product.price +
    (enablePersonalization && (customName.trim() || customNumber.trim()) ? PERSONALIZATION_FEE : 0);

  return (
    <div className="border border-[#E5E5E5] rounded-[8px] p-5 lg:sticky lg:top-20 space-y-5">
      {/* Top Meta & Favorite */}
      <div className="flex items-start justify-between gap-3">
        <div className="text-xs text-[#666666] tabular-nums">
          <span>Nuevo</span>
          <span className="mx-1.5" aria-hidden="true">|</span>
          <span>+{product.soldCount.toLocaleString('es-UY')} vendidos</span>
        </div>
        <button
          type="button"
          onClick={() => onToggleFavorite(product.id)}
          aria-label={isFav ? 'Quitar de favoritos' : 'Guardar en favoritos'}
          className="text-[#0284C7] hover:opacity-80 p-1 -mt-1"
        >
          <Heart className={`w-5 h-5 ${isFav ? 'fill-[#24B3F0]' : ''}`} />
        </button>
      </div>

      {/* Title & Rating */}
      <div>
        <h1 className="text-[21px] font-semibold text-[#0B0D10] leading-snug">{product.title}</h1>
        <div className="mt-2 flex items-center gap-1.5 text-xs text-[#52606D] tabular-nums">
          <span className="font-semibold text-[#0B0D10]">{product.rating.toFixed(1)}</span>
          <span className="flex items-center text-[#24B3F0]" aria-hidden="true">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="w-3.5 h-3.5 fill-[#24B3F0]" />
            ))}
          </span>
          <span>({product.reviewCount} opiniones)</span>
        </div>
      </div>

      {/* Price Block */}
      <div className="pt-1">
        {isPriceOnRequest ? (
          <>
            <span className="text-[28px] font-semibold text-[#0B0D10] leading-tight block">
              Consultar precio
            </span>
            <p className="text-xs text-[#52606D] mt-1">
              Consultanos por Instagram @goltex.uy según versión y talle disponible.
            </p>
          </>
        ) : (
          <>
            {product.originalPrice && discount > 0 && (
              <p className="text-sm text-[#999999] line-through tabular-nums">
                {formatUYU(product.originalPrice)}
              </p>
            )}
            <div className="flex items-baseline gap-2.5">
              <span className="text-[34px] font-light text-[#0B0D10] leading-none tabular-nums">
                {formatUYU(unitPrice)}
              </span>
              {discount > 0 && (
                <span className="text-base font-medium text-[#00A650] tabular-nums">{discount}% OFF</span>
              )}
            </div>
            <p className="text-[15px] text-[#00A650] mt-1 tabular-nums">
              en {product.installments} cuotas de {calculateInstallment(unitPrice, product.installments)} sin recargo
            </p>
            <button
              type="button"
              onClick={onOpenPaymentModal}
              className="mt-1.5 text-xs font-semibold text-[#0284C7] hover:underline"
            >
              Ver los medios de pago
            </button>
          </>
        )}
      </div>

      {/* Shipping Promise */}
      <div className="flex items-start gap-3 pt-2 border-t border-[#F0F0F0]">
        <Truck className="w-5 h-5 text-[#00A650] shrink-0 mt-0.5" />
        <div className="text-sm">
          <p className="font-semibold text-[#00A650] flex items-center gap-1.5 flex-wrap">
            <span>{delivery.headline}</span>
            {product.isFull && (
              <span className="inline-flex items-center font-extrabold italic text-[#00A650]">
                <Zap className="w-3.5 h-3.5 fill-[#00A650]" />
                FULL
              </span>
            )}
          </p>
          <p className="text-xs text-[#52606D] mt-0.5">{delivery.subtext}</p>
          <button
            type="button"
            onClick={onOpenLocationModal}
            className="text-xs font-semibold text-[#0284C7] hover:underline mt-1"
          >
            Cambiar departamento ({department})
          </button>
        </div>
      </div>

      {/* Size Selector */}
      <div className="pt-2 border-t border-[#F0F0F0]">
        <div className="flex items-center justify-between text-sm mb-2.5">
          <span className="text-[#0B0D10]">
            Talle: <strong className="font-semibold">{selectedSize}</strong>
          </span>
          <span className="text-xs text-[#52606D] tabular-nums">
            {availableStock > 0 ? `${availableStock} disponibles` : 'Sin stock'}
          </span>
        </div>
        {product.version === 'Jugador (Authentic)' && (
          <div className="mb-3 p-3 rounded-[6px] bg-[#FFF5E8] border border-[#FDE68A] flex items-start gap-2.5">
            <span className="w-5 h-5 text-[#F59E0B] shrink-0 mt-0.5" aria-hidden="true">⚠</span>
            <p className="text-sm text-[#92400E] leading-snug">
              <strong>¿Versión Jugador?</strong> Recomendamos pedir <strong>1 talle más</strong> porque viene ajustada al cuerpo.
            </p>
          </div>
        )}
        <div className="grid grid-cols-5 gap-2">
          {ALL_SIZES.map((size) => {
            const stock = product.sizesStock[size] ?? 0;
            const isSelected = selectedSize === size;
            return (
              <button
                key={size}
                type="button"
                disabled={stock <= 0}
                onClick={() => onSelectSize(size)}
                className={`h-10 rounded-[6px] text-sm font-semibold border transition-colors ${
                  stock <= 0
                    ? 'border-[#EAEAEA] bg-[#F8F8F8] text-[#BBBBBB] line-through cursor-not-allowed'
                    : isSelected
                    ? 'border-[#0284C7] bg-[#E0F4FD] text-[#0369A1] ring-1 ring-[#0284C7]'
                    : 'border-[#DCDCDC] bg-white text-[#0B0D10] hover:border-[#24B3F0]'
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>
        {sizeError && <p className="text-xs text-red-600 mt-1.5">{sizeError}</p>}
      </div>

      {/* Optional Dorsal Personalization */}
      <div className="p-3.5 rounded-[6px] bg-[#F0F9FF] border border-[#BAE6FD] space-y-3">
        <label className="flex items-center justify-between gap-2 text-xs font-medium text-[#0B0D10] cursor-pointer">
          <span className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={enablePersonalization}
              onChange={(e) => onTogglePersonalization(e.target.checked)}
              className="w-4 h-4 accent-[#0284C7]"
            />
            Estampar nombre y dorsal en espalda
          </span>
          <span className="text-[#00A650] font-semibold tabular-nums">
            +{formatUYU(PERSONALIZATION_FEE)}
          </span>
        </label>

        {enablePersonalization && (
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              maxLength={12}
              value={customName}
              onChange={(e) => onChangeCustomName(e.target.value)}
              placeholder="Ej: VALVERDE"
              aria-label="Nombre en la espalda"
              className="col-span-2 h-9 px-3 rounded bg-white border border-[#CBD5E1] text-xs uppercase text-[#0B0D10] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
            />
            <input
              type="text"
              maxLength={2}
              value={customNumber}
              onChange={(e) => onChangeCustomNumber(e.target.value.replace(/\D/g, ''))}
              placeholder="N° 15"
              aria-label="Número de dorsal"
              className="h-9 px-3 rounded bg-white border border-[#CBD5E1] text-xs tabular-nums text-[#0B0D10] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
            />
          </div>
        )}
      </div>

      {/* Quantity Selector */}
      <div className="flex items-center justify-between text-sm">
        <label htmlFor="pdp-qty" className="text-[#0B0D10]">Cantidad:</label>
        <select
          id="pdp-qty"
          value={quantity}
          onChange={(e) => onChangeQuantity(Number(e.target.value))}
          disabled={availableStock <= 0}
          className="bg-white border border-[#DCDCDC] rounded-[6px] px-3 py-1.5 text-sm font-medium text-[#0B0D10] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
        >
          {Array.from({ length: Math.min(6, Math.max(1, availableStock)) }).map((_, i) => (
            <option key={i + 1} value={i + 1}>
              {i + 1} {i === 0 ? 'unidad' : 'unidades'}
            </option>
          ))}
        </select>
      </div>

      {/* Primary & Secondary CTAs */}
      <div className="space-y-2.5 pt-1">
        {isUnavailable ? (
          <>
            {isOutOfStock && (
              <p className="text-xs font-semibold text-[#92400E] text-center py-2 px-3 rounded-[6px] bg-[#FEF3C7] border border-[#FDE68A]">
                Sin stock · Consultar reposición
              </p>
            )}
            <a
              href="https://instagram.com/goltex.uy"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-12 rounded-[6px] bg-[#0B0D10] hover:bg-[#1E293B] text-white text-[15px] font-semibold transition-colors flex items-center justify-center"
            >
              Consultar por Instagram @goltex.uy
            </a>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={onBuyNow}
              className="w-full h-12 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-[15px] font-semibold transition-colors"
            >
              Comprar ahora
            </button>
            <button
              type="button"
              onClick={onAddToCart}
              className="w-full h-12 rounded-[6px] bg-[#E0F4FD] hover:bg-[#CBEBFC] text-[#0369A1] text-[15px] font-semibold transition-colors"
            >
              Agregar al carrito
            </button>
          </>
        )}
      </div>

      {/* Trust Guarantees */}
      <div className="space-y-2.5 pt-2 text-xs text-[#52606D]">
        <div className="flex items-start gap-2">
          <RotateCcw className="w-4 h-4 text-[#52606D] shrink-0 mt-0.5" />
          <p>
            <span className="text-[#0284C7] font-semibold">Devolución gratis.</span> Tenés 30
            días para cambiar de talle desde que recibís la camiseta.
          </p>
        </div>
        <div className="flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-[#52606D] shrink-0 mt-0.5" />
          <p>
            <span className="text-[#0284C7] font-semibold">Compra Protegida.</span> Recibí el
            producto que esperabas o te devolvemos tu dinero.
          </p>
        </div>
      </div>

      {/* Seller Reputation Box */}
      <div className="pt-4 border-t border-[#EEEEEE] space-y-3">
        <div className="flex items-center gap-3">
          <img
            src="/assets/aistudio/Meta_AI_goltex_circular_mejorado_20261201_052553_f239042c.png"
            alt="Tienda Oficial GOLTEX.uy"
            className="w-11 h-11 rounded-full object-cover shrink-0"
          />
          <div>
            <p className="text-sm font-semibold text-[#0B0D10] flex items-center gap-1.5">
              <span>Tienda Oficial GOLTEX.uy</span>
              <Award className="w-4 h-4 text-[#0284C7] shrink-0" />
            </p>
            <p className="text-xs font-medium text-[#00A650]">MercadoLíder Platinum · Uruguay</p>
          </div>
        </div>
        <div className="grid grid-cols-5 gap-1.5" aria-label="Reputación excelente">
          <span className="h-2 rounded-xs bg-[#FFF0F0]" />
          <span className="h-2 rounded-xs bg-[#FFF5E8]" />
          <span className="h-2 rounded-xs bg-[#FFFCDE]" />
          <span className="h-2 rounded-xs bg-[#F0FAE8]" />
          <span className="h-2.5 rounded-xs bg-[#00A650] -mt-0.5" />
        </div>
        <div className="grid grid-cols-3 gap-2 text-center pt-1">
          <div>
            <p className="text-sm font-semibold text-[#333333] tabular-nums">+10 mil</p>
            <p className="text-[11px] text-[#666666] leading-tight">Ventas en Uruguay</p>
          </div>
          <div className="border-x border-[#EEEEEE] px-1">
            <p className="text-sm font-semibold text-[#00A650] flex justify-center">
              <Check className="w-4 h-4" />
            </p>
            <p className="text-[11px] text-[#666666] leading-tight">Brinda buena atención</p>
          </div>
          <div>
            <p className="text-sm font-semibold text-[#00A650] flex justify-center">
              <Check className="w-4 h-4" />
            </p>
            <p className="text-[11px] text-[#666666] leading-tight">Despacha a tiempo</p>
          </div>
        </div>
      </div>
    </div>
  );
}
