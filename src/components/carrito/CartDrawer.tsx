'use client';
// ./src/components/CartDrawer.tsx
import { useEffect } from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, Zap, Truck } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '../../context/StoreContext';
import { PERSONALIZATION_FEE, URUGUAY_DEPARTMENTS } from '../../services/catalogService';
import {
  calculateInstallment,
  formatUYU,
  FREE_SHIPPING_THRESHOLD,
} from '../../utils/formatters';
import { JerseyVisual } from '../producto/JerseyVisual';

export function CartDrawer() {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    products,
    cartSubtotal,
    cartGrandTotal,
    updateCartQuantity,
    removeFromCart,
    department,
    setDepartment,
    selectedShippingOption,
    openCartPage,
    openProduct,
  } = useStore();

  useEffect(() => {
    if (!isCartOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsCartOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isCartOpen, setIsCartOpen]);

  const detailedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      const customFee = item.customName || item.customNumber ? PERSONALIZATION_FEE : 0;
      return { ...item, product, unitPrice: product.price + customFee };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const missingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);

  return (
    <AnimatePresence>
      {isCartOpen && (
        <motion.div
          key="cart-drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => setIsCartOpen(false)}
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Resumen rápido del carrito"
        >
          <motion.div
            key="cart-drawer-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 340 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] bg-white h-full shadow-2xl flex flex-col"
          >
        {/* Drawer Header */}
        <div className="px-5 py-3.5 bg-[#24B3F0] flex items-center justify-between border-b border-black/10">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/aistudio/Meta_AI_goltex_circular_celeste_blanco_20261201_052548_6e077757.png"
              alt="GOLTEX.uy"
              className="w-7 h-7 rounded-full object-cover bg-white shrink-0"
            />
            <h2 className="text-base font-bold text-[#0B0D10]">Tu carrito en GOLTEX.uy</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Cerrar carrito"
            className="p-1.5 rounded-full hover:bg-black/10 text-[#0B0D10]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {detailedItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-12 h-12 text-[#CBD5E1] mb-3" />
              <h3 className="text-base font-semibold text-[#0B0D10]">Tu carrito está vacío</h3>
              <p className="text-sm text-[#52606D] mt-1 max-w-[280px]">
                Elegí tu camiseta favorita en GOLTEX.uy con cuotas sin recargo y Envío Full.
              </p>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="mt-5 px-5 py-2.5 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold"
              >
                Descubrir camisetas
              </button>
            </div>
          ) : (
            <>
              {/* Quick Department Shipping Calculator inside Drawer */}
              <div className="p-3 rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B0D10]">
                    <Truck className="w-3.5 h-3.5 text-[#0284C7]" />
                    Envío a:
                  </span>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    aria-label="Departamento de entrega"
                    className="bg-white border border-[#CBD5E1] rounded px-2 py-0.5 text-xs font-semibold text-[#0B0D10] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                  >
                    {URUGUAY_DEPARTMENTS.map((dep) => (
                      <option key={dep} value={dep}>
                        {dep}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#00803E]">
                  <Zap className="w-3.5 h-3.5 fill-[#00A650] text-[#00A650] shrink-0" />
                  {missingForFree === 0 || selectedShippingOption.cost === 0 ? (
                    <span>
                      <strong>¡Envío gratis!</strong> {selectedShippingOption.eta}.
                    </span>
                  ) : (
                    <span>
                      Envío desde <strong>{formatUYU(selectedShippingOption.cost)}</strong> · Gratis
                      sumando {formatUYU(missingForFree)} más.
                    </span>
                  )}
                </div>
              </div>

              {detailedItems.map((item) => (
                <div
                  key={item.key}
                  className="flex gap-3.5 pb-4 border-b border-[#EEEEEE] last:border-b-0"
                >
                  <button
                    type="button"
                    onClick={() => openProduct(item.product.id)}
                    className="w-20 h-20 rounded-[6px] border border-[#E2E8F0] overflow-hidden shrink-0 bg-white"
                  >
                    <JerseyVisual product={item.product} />
                  </button>
                  <div className="flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => openProduct(item.product.id)}
                      className="text-left text-sm font-medium text-[#0B0D10] hover:text-[#0284C7] line-clamp-2 leading-snug"
                    >
                      {item.product.title}
                    </button>
                    <p className="text-xs text-[#52606D] mt-1">
                      Talle: <strong className="text-[#0B0D10]">{item.size}</strong>
                      {(item.customName || item.customNumber) && (
                        <span>
                          {' '}
                          · Dorsal: {item.customName || ''} #{item.customNumber || ''}
                        </span>
                      )}
                    </p>

                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center border border-[#CBD5E1] rounded-[4px]">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.key, -1)}
                          aria-label="Restar unidad"
                          className="w-7 h-7 flex items-center justify-center text-[#0284C7] hover:bg-[#F0F9FF]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={item.quantity >= Math.min(10, item.product.sizesStock[item.size] ?? 10)}
                          onClick={() => updateCartQuantity(item.key, 1)}
                          aria-label="Sumar unidad"
                          className="w-7 h-7 flex items-center justify-center text-[#0284C7] hover:bg-[#F0F9FF] disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold text-[#0B0D10] tabular-nums">
                          {formatUYU(item.unitPrice * item.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          aria-label="Eliminar del carrito"
                          className="text-[#94A3B8] hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Footer CTAs */}
        {detailedItems.length > 0 && (
          <div className="p-5 border-t border-[#E2E8F0] bg-[#FAFAFA] space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#52606D]">
                <span>Productos</span>
                <span className="tabular-nums">{formatUYU(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-[#52606D]">
                <span>Envío ({department})</span>
                <span
                  className={
                    selectedShippingOption.cost === 0
                      ? 'text-[#00A650] font-semibold'
                      : 'tabular-nums text-[#0B0D10]'
                  }
                >
                  {selectedShippingOption.cost === 0
                    ? 'Gratis'
                    : formatUYU(selectedShippingOption.cost)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#0B0D10] pt-2 border-t border-[#E2E8F0]">
                <span>Total estimado</span>
                <span className="tabular-nums">{formatUYU(cartGrandTotal)}</span>
              </div>
              <p className="text-xs text-[#00A650] text-right tabular-nums">
                Hasta 12 cuotas de {calculateInstallment(cartGrandTotal, 12)} sin recargo
              </p>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => openCartPage('shipping')}
                className="w-full h-11 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors"
              >
                Iniciar pago paso a paso
              </button>
              <button
                type="button"
                onClick={() => openCartPage('cart')}
                className="w-full h-10 rounded-[6px] bg-[#E0F4FD] hover:bg-[#CBEBFC] text-[#0369A1] text-xs font-semibold transition-colors"
              >
                Ver carrito completo y opciones de envío
              </button>
            </div>
          </div>
        )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
