'use client';
// ./src/components/PromoBanners.tsx
import { useState } from 'react';
import { ArrowRight, Check, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { useStore } from '../../context/StoreContext';
import { JerseyCategory } from '../../services/catalogService';

function BannerImage({
  src,
  alt,
  className = '',
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        aria-hidden="true"
        className={`w-full h-full bg-gradient-to-br from-[#0B0D10] via-[#10253A] to-[#0284C7] ${className}`}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}

export function PromoWideBanner() {
  const {
    appliedCoupon,
    applyCoupon,
    cartCount,
    openCartPage,
    setActiveCategory,
    setOnlyDeals,
    setOnlyFullShipping,
  } = useStore();

  const isGoltexCouponActive = appliedCoupon === 'GOLTEX10';

  const handleCouponAction = () => {
    if (!isGoltexCouponActive) {
      applyCoupon('GOLTEX10');
    }
    if (cartCount > 0) {
      openCartPage('cart');
    } else {
      setActiveCategory('todos');
      setOnlyDeals(false);
      setOnlyFullShipping(true);
      document.getElementById('catalogo-camisetas')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleFilterFull = () => {
    setActiveCategory('todos');
    setOnlyDeals(false);
    setOnlyFullShipping(true);
    document.getElementById('catalogo-camisetas')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      aria-label="Promoción destacada Envío Full y cupón GOLTEX10"
      className="relative w-full rounded-[6px] overflow-hidden bg-[#0B0D10] shadow-[0_1px_2px_0_rgba(0,0,0,0.12)]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[196px]">
        {/* Left Editorial HTML Offer Column */}
        <div className="lg:col-span-7 relative z-10 px-6 py-6 md:px-8 md:py-7 flex flex-col justify-center bg-gradient-to-r from-[#0B0D10] via-[#0F2030] to-[#0F2030]/95">
          <div className="flex items-center gap-2.5 mb-2.5">
            <img
              src="/assets/aistudio/Meta_AI_goltex_circular_celeste_blanco_20261201_052548_6e077757.png"
              alt="GOLTEX.uy"
              className="w-7 h-7 rounded-full object-cover shrink-0"
            />
            <p className="text-[12px] font-semibold text-[#24B3F0] tracking-wide flex items-center gap-1.5 flex-wrap">
              <span>GOLTEX.uy · Campaña Oficial</span>
              <span aria-hidden="true" className="text-white/40">
                ·
              </span>
              <span className="inline-flex items-center gap-0.5 font-extrabold italic text-[#00A650]">
                <Zap className="w-3.5 h-3.5 fill-[#00A650]" />
                ENVÍO FULL
              </span>
            </p>
          </div>

          <h2
            className="font-display text-white font-bold tracking-tight leading-[1.04] text-[clamp(1.75rem,3vw,2.5rem)]"
            style={{ textWrap: 'balance' }}
          >
            10% OFF CON CUPÓN GOLTEX10 + ENVÍO FULL GRATIS
          </h2>

          <p className="mt-2 text-[14px] text-white/85 leading-relaxed max-w-[52ch]">
            Recibí tus camisetas oficiales mañana en Montevideo o en 24 a 48 hs en los 19 departamentos y pagá hasta en 12 cuotas sin recargo.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleCouponAction}
              className="px-5 py-2.5 rounded-[6px] bg-[#24B3F0] hover:bg-[#199FD8] text-[#0B0D10] text-sm font-bold shadow-sm transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              {isGoltexCouponActive ? (
                <>
                  <Check className="w-4 h-4" />
                  {cartCount > 0 ? 'Cupón activo · Ir al carrito' : 'Cupón GOLTEX10 aplicado'}
                </>
              ) : (
                <>
                  <span>Activar cupón GOLTEX10</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleFilterFull}
              className="text-sm font-semibold text-white/90 hover:text-[#24B3F0] hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              Ver camisetas con Envío Full
            </button>
          </div>
        </div>

        {/* Right Full-Bleed Campaign Photo */}
        <div className="lg:col-span-5 relative min-h-[180px] lg:min-h-full bg-[#10253A]">
          <BannerImage
            src="/images/banner_envio_full_promo_1797294649612.jpg"
            alt="Camisetas oficiales dobladas junto a caja de Envío Full GOLTEX.uy"
            className="object-center"
          />
          <div
            className="hidden lg:block absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#0F2030] to-transparent pointer-events-none"
            aria-hidden="true"
          />
        </div>
      </div>
    </section>
  );
}

interface DualBannerConfig {
  id: string;
  kicker: string;
  headline: string;
  description: string;
  ctaLabel: string;
  category: JerseyCategory;
  imageUrl: string;
  imageAlt: string;
}

const DUAL_BANNERS: DualBannerConfig[] = [
  {
    id: 'promo-futbol-uruguayo',
    kicker: 'Fútbol Uruguayo · Stock en Montevideo',
    headline: 'LA CELESTE, PEÑAROL Y NACIONAL',
    description: 'Ediciones oficiales de la temporada en todos los talles y 12 cuotas sin recargo.',
    ctaLabel: 'Ver Fútbol Uruguayo',
    category: 'futbol-uruguayo',
    imageUrl: '/images/banner_futbol_uruguayo_1797294648396.jpg',
    imageAlt: 'Camisetas del fútbol uruguayo: Selección Uruguay, Peñarol y Nacional',
  },
  {
    id: 'promo-clubes-europeos',
    kicker: 'Clubes Europeos · Estampado de Dorsal',
    headline: 'GIGANTES DE EUROPA 25/26',
    description: 'Real Madrid, Barcelona, Liverpool y Manchester City con nombre y número a elección.',
    ctaLabel: 'Ver Clubes Europeos',
    category: 'clubes-europeos',
    imageUrl: '/images/banner_clubes_europeos_1797294649514.jpg',
    imageAlt: 'Camisetas oficiales de clubes europeos de Champions League y Premier League',
  },
];

export function PromoDualBanners() {
  const { setActiveCategory, setOnlyDeals, setOnlyFullShipping } = useStore();

  const handleSelectCategory = (category: JerseyCategory) => {
    setOnlyDeals(false);
    setOnlyFullShipping(false);
    setActiveCategory(category);
    document.getElementById('catalogo-camisetas')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section aria-label="Campañas destacadas por liga" className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {DUAL_BANNERS.map((banner) => (
        <motion.article
          key={banner.id}
          whileHover={{ y: -2 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative min-h-[216px] rounded-[8px] overflow-hidden bg-[#0B0D10] ring-1 ring-white/10 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] group"
        >
          {/* Full-bleed Horizontal Photography */}
          <div className="absolute inset-0">
            <BannerImage
              src={banner.imageUrl}
              alt={banner.imageAlt}
              className="object-right transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
          </div>

          {/* Measured Left Contrast Scrim matching HeroCarousel HTML style */}
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#0B0D10]/96 via-[#0B0D10]/82 to-[#0B0D10]/15"
            aria-hidden="true"
          />

          {/* Foreground HTML Copy & CTA */}
          <div className="relative z-10 h-full p-6 flex flex-col justify-between max-w-[330px]">
            <div>
              <p className="text-[12px] font-semibold text-[#24B3F0] tracking-wide mb-1.5">
                {banner.kicker}
              </p>
              <h3
                className="font-display text-white font-bold tracking-tight leading-[1.05] text-[clamp(1.5rem,2.4vw,2rem)]"
                style={{ textWrap: 'balance' }}
              >
                {banner.headline}
              </h3>
              <p className="mt-2 text-[13px] text-white/85 leading-relaxed">
                {banner.description}
              </p>
            </div>

            <div className="mt-4">
              <button
                type="button"
                onClick={() => handleSelectCategory(banner.category)}
                className="px-4 py-2 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold shadow-sm transition-all duration-150 active:scale-95 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <span>{banner.ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </motion.article>
      ))}
    </section>
  );
}
