'use client';
// ./src/components/NavMenuOverlay.tsx
import React, { useEffect } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { X, ShoppingCart, Package, User, ShieldCheck, MapPin, Gift, MessageCircle } from 'lucide-react';
import { CATEGORY_LABELS, JerseyCategory } from '../../services/catalogService';
import { SplitTextHover, NavCurveUnderline } from './SplitTextHover';
import { StoreUser } from '../../context/StoreContext';

interface NavMenuOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  activeCategory: JerseyCategory;
  onlyDeals: boolean;
  onlyFullShipping: boolean;
  department: string;
  cartCount: number;
  orderCount: number;
  currentUser: StoreUser | null;
  onSelectHome: () => void;
  onSelectCategory: (category: JerseyCategory) => void;
  onSelectDeals: () => void;
  onSelectFull: () => void;
  onOpenCart: () => void;
  onOpenOrders: () => void;
  onOpenLocation: () => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

const MENU_IMAGES_COL_1 = [
  {
    src: '/images/jersey_uruguay_celeste_1797284934686.jpg',
    alt: 'Camiseta Selección Uruguay Celeste',
    label: 'Selecciones',
  },
  {
    src: '/images/jersey_nacional_tricolor_1797284933708.jpg',
    alt: 'Camiseta Nacional Tricolor',
    label: 'Fútbol Uruguayo',
  },
];

const MENU_IMAGES_COL_2 = [
  {
    src: '/images/jersey_penarol_aurinegra_1797284933440.jpg',
    alt: 'Camiseta Peñarol Aurinegra',
    label: 'Edición Oficial',
  },
  {
    src: '/images/jersey_real_madrid_blanca_1797284935429.jpg',
    alt: 'Camiseta Real Madrid Blanca',
    label: 'Clubes Europeos',
  },
];

export function NavMenuOverlay({
  isOpen,
  onClose,
  activeCategory,
  onlyDeals,
  onlyFullShipping,
  department,
  cartCount,
  orderCount,
  currentUser,
  onSelectHome,
  onSelectCategory,
  onSelectDeals,
  onSelectFull,
  onOpenCart,
  onOpenOrders,
  onOpenLocation,
}: NavMenuOverlayProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const primaryItems: {
    id: string;
    label: string;
    isActive: boolean;
    onClick: () => void;
  }[] = [
    {
      id: 'home',
      label: 'Inicio',
      isActive: activeCategory === 'todos' && !onlyDeals && !onlyFullShipping,
      onClick: () => {
        onClose();
        onSelectHome();
      },
    },
    ...(
      ['futbol-uruguayo', 'selecciones', 'clubes-europeos', 'retro'] as JerseyCategory[]
    ).map((cat) => ({
      id: cat,
      label: CATEGORY_LABELS[cat],
      isActive: activeCategory === cat && !onlyDeals && !onlyFullShipping,
      onClick: () => {
        onClose();
        onSelectCategory(cat);
      },
    })),
    {
      id: 'ofertas',
      label: 'Ofertas',
      isActive: onlyDeals,
      onClick: () => {
        onClose();
        onSelectDeals();
      },
    },
    {
      id: 'full',
      label: 'Envío Full',
      isActive: onlyFullShipping,
      onClick: () => {
        onClose();
        onSelectFull();
      },
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50"
          role="dialog"
          aria-modal="true"
          aria-label="Menú principal de GOLTEX.uy"
        >
          {/* Dimmed backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.25 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.35, ease: EASE_OUT_EXPO }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0B0D10]"
          />

          {/* Elliptical clip-path reveal container */}
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { clipPath: 'ellipse(95% 0% at 50% 0%)', opacity: 1 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { clipPath: 'ellipse(140% 120% at 50% 20%)', opacity: 1 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { clipPath: 'ellipse(95% 0% at 50% 0%)', opacity: 0.98 }
            }
            transition={{ duration: prefersReducedMotion ? 0 : 0.52, ease: EASE_OUT_EXPO }}
            className="relative z-10 w-full h-full bg-[#0B0D10] text-white overflow-y-auto"
          >
            {/* Top Bar inside Overlay */}
            <div className="max-w-[1200px] mx-auto px-4 pt-3 pb-3 flex items-center justify-between border-b border-white/10">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSelectHome();
                }}
                className="flex items-center gap-2.5 text-left"
              >
                <img
                  src="/assets/aistudio/Meta_AI_goltex_circular_celeste_blanco_20261201_052548_6e077757.png"
                  alt="Logo GOLTEX.uy"
                  className="w-10 h-10 rounded-full object-cover bg-white"
                />
                <span className="font-bold italic text-[20px] tracking-tight text-white leading-none">
                  GOLTEX<span className="text-[#24B3F0] not-italic font-extrabold">.uy</span>
                </span>
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCart();
                  }}
                  className="nav-split-trigger inline-flex items-center gap-2 bg-[#24B3F0] text-[#0B0D10] font-bold text-xs px-3.5 py-2 rounded-[4px] hover:bg-[#49C2F4] transition-colors"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <SplitTextHover text={`Carrito (${cartCount})`} />
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar menú"
                  className="w-10 h-10 rounded-[4px] border border-white/20 flex items-center justify-center text-white hover:border-[#24B3F0] hover:text-[#24B3F0] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Main Grid: Staggered 2-col image gallery (left) + Kinetic links (right) */}
            <div className="max-w-[1200px] mx-auto px-4 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left: Counter-moving 2-column gallery */}
              <div className="hidden lg:grid lg:col-span-5 grid-cols-2 gap-4">
                <motion.div
                  initial={prefersReducedMotion ? false : { y: 28, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={prefersReducedMotion ? undefined : { y: 20, opacity: 0 }}
                  transition={{ duration: 0.6, delay: 0.1, ease: EASE_OUT_EXPO }}
                  className="space-y-4 pt-6"
                >
                  {MENU_IMAGES_COL_1.map((img, i) => (
                    <motion.div
                      key={img.src}
                      initial={
                        prefersReducedMotion
                          ? false
                          : { clipPath: 'ellipse(110% 0% at 50% 0%)' }
                      }
                      animate={{ clipPath: 'ellipse(130% 110% at 50% 35%)' }}
                      transition={{ duration: 0.55, delay: 0.14 + i * 0.08, ease: EASE_OUT_EXPO }}
                      className="group relative aspect-[4/5] rounded-lg overflow-hidden bg-white/5 border border-white/10"
                    >
                      <img
                        src={img.src}
                        alt={img.alt}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 via-black/30 to-transparent">
                        <span className="text-xs font-semibold text-white/90">{img.label}</span>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>

                <motion.div
                  initial={prefersReducedMotion ? false : { y: -28, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={prefersReducedMotion ? undefined : { y: -20, opacity: 0 }}
                  transition={{ duration: 0.6, delay: 0.15, ease: EASE_OUT_EXPO }}
                  className="space-y-4 -mt-4"
                >
                  {MENU_IMAGES_COL_2.map((img, i) => (
                    <motion.div
                      key={img.src}
                      initial={
                        prefersReducedMotion
                          ? false
                          : { clipPath: 'ellipse(110% 0% at 50% 100%)' }
                      }
                      animate={{ clipPath: 'ellipse(130% 110% at 50% 65%)' }}
                      transition={{ duration: 0.55, delay: 0.18 + i * 0.08, ease: EASE_OUT_EXPO }}
                      className="group relative aspect-[4/5] rounded-lg overflow-hidden bg-white/5 border border-white/10"
                    >
                      <img
                        src={img.src}
                        alt={img.alt}
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 via-black/30 to-transparent">
                        <span className="text-xs font-semibold text-white/90">{img.label}</span>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              </div>

              {/* Right: Display Links + Highlight-Reveal Utilities */}
              <div className="lg:col-span-7 flex flex-col justify-between gap-8">
                <nav aria-label="Navegación principal del menú" className="flex flex-col gap-2">
                  {primaryItems.map((item, idx) => (
                    <motion.div
                      key={item.id}
                      initial={prefersReducedMotion ? false : { y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={prefersReducedMotion ? undefined : { y: 12, opacity: 0 }}
                      transition={{
                        duration: 0.42,
                        delay: prefersReducedMotion ? 0 : 0.08 + idx * 0.045,
                        ease: EASE_OUT_EXPO,
                      }}
                    >
                      <button
                        type="button"
                        onClick={item.onClick}
                        data-active={item.isActive ? 'true' : 'false'}
                        className={`nav-link-item nav-split-trigger group relative inline-flex flex-col items-start text-left py-1.5 font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight transition-colors ${
                          item.isActive ? 'text-[#24B3F0]' : 'text-white hover:text-[#24B3F0]'
                        }`}
                      >
                        <SplitTextHover text={item.label} staggerMs={14} />
                        <NavCurveUnderline
                          className="w-full max-w-[260px] h-3 mt-0.5 text-[#24B3F0]"
                          strokeWidth={5}
                        />
                      </button>
                    </motion.div>
                  ))}
                </nav>

                {/* Highlight-line reveal utility row */}
                <div className="pt-6 border-t border-white/15 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenLocation();
                    }}
                    className="nav-split-trigger relative overflow-hidden inline-flex items-center gap-1.5 text-white/85 hover:text-[#24B3F0] transition-colors py-1"
                  >
                    <MapPin className="w-4 h-4 text-[#24B3F0]" />
                    <SplitTextHover text={`Enviar a ${department}`} />
                    {!prefersReducedMotion && (
                      <motion.span
                        initial={{ scaleX: 1 }}
                        animate={{ scaleX: 0 }}
                        transition={{ duration: 0.45, delay: 0.25, ease: EASE_OUT_EXPO }}
                        style={{ transformOrigin: 'right center' }}
                        className="absolute inset-0 bg-[#24B3F0] pointer-events-none"
                      />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenOrders();
                    }}
                    className="nav-split-trigger relative overflow-hidden inline-flex items-center gap-1.5 text-white/85 hover:text-[#24B3F0] transition-colors py-1"
                  >
                    <Package className="w-4 h-4 text-[#24B3F0]" />
                    <SplitTextHover
                      text={orderCount > 0 ? `Mis compras (${orderCount})` : 'Mis compras'}
                    />
                    {!prefersReducedMotion && (
                      <motion.span
                        initial={{ scaleX: 1 }}
                        animate={{ scaleX: 0 }}
                        transition={{ duration: 0.45, delay: 0.3, ease: EASE_OUT_EXPO }}
                        style={{ transformOrigin: 'right center' }}
                        className="absolute inset-0 bg-[#24B3F0] pointer-events-none"
                      />
                    )}
                  </button>

                  <Link
                    href="/sorteo"
                    onClick={onClose}
                    className="nav-split-trigger relative overflow-hidden inline-flex items-center gap-1.5 text-white/85 hover:text-[#24B3F0] transition-colors py-1"
                  >
                    <Gift className="w-4 h-4 text-[#24B3F0]" />
                    <SplitTextHover text="Sorteo Reyes" />
                    {!prefersReducedMotion && (
                      <motion.span
                        initial={{ scaleX: 1 }}
                        animate={{ scaleX: 0 }}
                        transition={{ duration: 0.45, delay: 0.45, ease: EASE_OUT_EXPO }}
                        style={{ transformOrigin: 'right center' }}
                        className="absolute inset-0 bg-[#24B3F0] pointer-events-none"
                      />
                    )}
                  </Link>

                  <Link
                    href="/contacto"
                    onClick={onClose}
                    className="nav-split-trigger relative overflow-hidden inline-flex items-center gap-1.5 text-white/85 hover:text-[#24B3F0] transition-colors py-1"
                  >
                    <MessageCircle className="w-4 h-4 text-[#24B3F0]" />
                    <SplitTextHover text="Contacto" />
                    {!prefersReducedMotion && (
                      <motion.span
                        initial={{ scaleX: 1 }}
                        animate={{ scaleX: 0 }}
                        transition={{ duration: 0.45, delay: 0.5, ease: EASE_OUT_EXPO }}
                        style={{ transformOrigin: 'right center' }}
                        className="absolute inset-0 bg-[#24B3F0] pointer-events-none"
                      />
                    )}
                  </Link>

                  {currentUser ? (
                    <>
                      <Link
                        href="/mi-cuenta"
                        onClick={onClose}
                        className="nav-split-trigger relative overflow-hidden inline-flex items-center gap-1.5 text-white/85 hover:text-[#24B3F0] transition-colors py-1"
                      >
                        <User className="w-4 h-4 text-[#24B3F0]" />
                        <SplitTextHover text={currentUser.name.split(' ')[0]} />
                        {!prefersReducedMotion && (
                          <motion.span
                            initial={{ scaleX: 1 }}
                            animate={{ scaleX: 0 }}
                            transition={{ duration: 0.45, delay: 0.35, ease: EASE_OUT_EXPO }}
                            style={{ transformOrigin: 'right center' }}
                            className="absolute inset-0 bg-[#24B3F0] pointer-events-none"
                          />
                        )}
                      </Link>
                      {currentUser.role === 'admin' && (
                        <Link
                          href="/admin"
                          onClick={onClose}
                          className="nav-split-trigger relative overflow-hidden inline-flex items-center gap-1.5 text-white/85 hover:text-[#24B3F0] transition-colors py-1"
                        >
                          <ShieldCheck className="w-4 h-4 text-[#24B3F0]" />
                          <SplitTextHover text="Admin" />
                          {!prefersReducedMotion && (
                            <motion.span
                              initial={{ scaleX: 1 }}
                              animate={{ scaleX: 0 }}
                              transition={{ duration: 0.45, delay: 0.4, ease: EASE_OUT_EXPO }}
                              style={{ transformOrigin: 'right center' }}
                              className="absolute inset-0 bg-[#24B3F0] pointer-events-none"
                            />
                          )}
                        </Link>
                      )}
                    </>
                  ) : (
                    <Link
                      href="/ingresar"
                      onClick={onClose}
                      className="nav-split-trigger relative overflow-hidden inline-flex items-center gap-1.5 text-white/85 hover:text-[#24B3F0] transition-colors py-1"
                    >
                      <User className="w-4 h-4 text-[#24B3F0]" />
                      <SplitTextHover text="Ingresá o creá tu cuenta" />
                      {!prefersReducedMotion && (
                        <motion.span
                          initial={{ scaleX: 1 }}
                          animate={{ scaleX: 0 }}
                          transition={{ duration: 0.45, delay: 0.35, ease: EASE_OUT_EXPO }}
                          style={{ transformOrigin: 'right center' }}
                          className="absolute inset-0 bg-[#24B3F0] pointer-events-none"
                        />
                      )}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
