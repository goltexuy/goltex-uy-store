'use client';
// ./src/components/StoreModals.tsx
import { useEffect } from 'react';
import { X, MapPin, Heart, CreditCard, ShieldCheck, Check } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useStore } from '../../context/StoreContext';
import { PAYMENT_METHODS_UY, URUGUAY_DEPARTMENTS } from '../../services/catalogService';
import { formatUYU, getDeliveryPromise } from '../../utils/formatters';
import { JerseyVisual } from '../producto/JerseyVisual';

export function StoreModals() {
  const {
    department,
    setDepartment,
    isLocationModalOpen,
    setIsLocationModalOpen,
    isPaymentModalOpen,
    setIsPaymentModalOpen,
    isFavoritesOpen,
    setIsFavoritesOpen,
    favorites,
    toggleFavorite,
    products,
    openProduct,
    toast,
    showToast,
  } = useStore();

  const favoriteProducts = products.filter((p) => favorites.includes(p.id));
  const anyModalOpen = isLocationModalOpen || isPaymentModalOpen || isFavoritesOpen;

  useEffect(() => {
    if (!anyModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsLocationModalOpen(false);
        setIsPaymentModalOpen(false);
        setIsFavoritesOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [anyModalOpen, setIsLocationModalOpen, setIsPaymentModalOpen, setIsFavoritesOpen]);

  return (
    <>
      {/* 1. Department / Shipping Location Modal */}
      {isLocationModalOpen && (
        <div
          onClick={() => setIsLocationModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label="Elegí tu departamento de entrega"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[480px] bg-white rounded-[8px] shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-[#EEEEEE] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#0284C7]" />
                <h2 className="text-base font-semibold text-[#0B0D10]">
                  Elegí dónde recibir tus camisetas
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsLocationModalOpen(false)}
                aria-label="Cerrar selector de departamento"
                className="p-1 text-[#52606D] hover:text-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5">
              <p className="text-xs text-[#52606D] mb-3">
                Seleccioná tu departamento en Uruguay para calcular la fecha de entrega de Envío Full:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[300px] overflow-y-auto pr-1">
                {URUGUAY_DEPARTMENTS.map((dep) => {
                  const isSelected = dep === department;
                  return (
                    <button
                      key={dep}
                      type="button"
                      onClick={() => {
                        setDepartment(dep);
                        setIsLocationModalOpen(false);
                        showToast(`Ubicación de envío actualizada a ${dep}`);
                      }}
                      className={`px-3 py-2 rounded-[6px] text-xs font-medium text-left flex items-center justify-between border transition-colors ${
                        isSelected
                          ? 'border-[#0284C7] bg-[#E0F4FD] text-[#0369A1]'
                          : 'border-[#E2E8F0] text-[#0B0D10] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <span className="truncate">{dep}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 p-3 rounded-[6px] bg-[#F5FBF7] border border-[#D4F0DE] text-xs text-[#00803E]">
                <strong>{department}:</strong> {getDeliveryPromise(department, true).headline} —{' '}
                {getDeliveryPromise(department, true).subtext}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Payment Methods & Compra Protegida Modal */}
      {isPaymentModalOpen && (
        <div
          onClick={() => setIsPaymentModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label="Medios de pago y garantía en Uruguay"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[540px] bg-white rounded-[8px] shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-[#EEEEEE] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#0284C7]" />
                <h2 className="text-base font-semibold text-[#0B0D10]">
                  Medios de pago y Compra Protegida
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsPaymentModalOpen(false)}
                aria-label="Cerrar medios de pago"
                className="p-1 text-[#666666] hover:text-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3.5">
              {PAYMENT_METHODS_UY.map((pm) => (
                <div
                  key={pm.title}
                  className="p-3.5 rounded-[6px] border border-[#EEEEEE] bg-[#FAFAFA]"
                >
                  <p className="text-sm font-semibold text-[#333333]">{pm.title}</p>
                  <p className="text-xs font-medium text-[#00A650] mt-0.5">{pm.subtitle}</p>
                  <p className="text-xs text-[#666666] mt-1">{pm.detail}</p>
                </div>
              ))}

              <div className="flex items-center gap-2.5 pt-2 text-xs text-[#555555]">
                <ShieldCheck className="w-4 h-4 text-[#00A650] shrink-0" />
                <span>Todos los precios están expresados en pesos uruguayos ($U) con IVA incluido.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Favorites Slide-over Panel */}
      {isFavoritesOpen && (
        <div
          onClick={() => setIsFavoritesOpen(false)}
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label="Tus camisetas favoritas"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] bg-white h-full shadow-2xl flex flex-col"
          >
            <div className="px-5 py-3.5 bg-[#24B3F0] flex items-center justify-between border-b border-black/10">
              <div className="flex items-center gap-2.5">
                <img
                  src="/assets/aistudio/Meta_AI_goltex_circular_celeste_blanco_20261201_052548_6e077757.png"
                  alt="GOLTEX.uy"
                  className="w-7 h-7 rounded-full object-cover bg-white shrink-0"
                />
                <h2 className="text-base font-bold text-[#0B0D10]">Favoritos en GOLTEX.uy</h2>
              </div>
              <button
                type="button"
                onClick={() => setIsFavoritesOpen(false)}
                aria-label="Cerrar favoritos"
                className="p-1.5 rounded-full hover:bg-black/10 text-[#0B0D10]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {favoriteProducts.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <Heart className="w-11 h-11 text-[#CBD5E1] mb-3" />
                  <p className="text-sm font-semibold text-[#0B0D10]">Aún no guardaste favoritos</p>
                  <p className="text-xs text-[#52606D] mt-1 max-w-[260px]">
                    Tocá el corazón en cualquier camiseta para tenerla siempre a mano.
                  </p>
                </div>
              ) : (
                favoriteProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex gap-3 p-3 rounded-[6px] border border-[#E2E8F0] hover:border-[#24B3F0] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setIsFavoritesOpen(false);
                        openProduct(product.id);
                      }}
                      className="w-16 h-16 rounded border border-[#F0F0F0] overflow-hidden shrink-0 bg-white"
                    >
                      <JerseyVisual product={product} />
                    </button>
                    <div className="flex-1 min-w-0">
                      <button
                        type="button"
                        onClick={() => {
                          setIsFavoritesOpen(false);
                          openProduct(product.id);
                        }}
                        className="text-left text-xs font-medium text-[#0B0D10] hover:text-[#0284C7] line-clamp-2"
                      >
                        {product.title}
                      </button>
                      <p className="text-sm font-semibold text-[#0B0D10] mt-1 tabular-nums">
                        {formatUYU(product.price)}
                      </p>
                      <div className="mt-1.5 flex items-center gap-3 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            setIsFavoritesOpen(false);
                            openProduct(product.id);
                          }}
                          className="text-[#0284C7] font-semibold hover:underline"
                        >
                          Elegir talle
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleFavorite(product.id)}
                          className="text-[#64748B] hover:text-red-600"
                        >
                          Quitar
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4. Non-intrusive Feedback Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            role="status"
            aria-live="polite"
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-[#0B0D10] text-white text-xs sm:text-sm font-medium px-4 py-2.5 rounded-[8px] border border-white/10 shadow-[var(--shadow-floating)] whitespace-nowrap inline-flex items-center gap-2"
          >
            <span className="w-2 h-2 rounded-full bg-[#24B3F0] shrink-0" aria-hidden="true" />
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
