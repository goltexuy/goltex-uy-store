'use client';
// ./src/components/PromoBanners.tsx
import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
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
    description: 'Ediciones de la temporada en todos los talles.',
    ctaLabel: 'Ver Fútbol Uruguayo',
    category: 'futbol-uruguayo',
    imageUrl: '/images/banner_futbol_uruguayo_1797294648396.jpg',
    imageAlt: 'Camisetas del fútbol uruguayo: Selección Uruguay, Peñarol y Nacional',
  },
  {
    id: 'promo-clubes-europeos',
    kicker: 'Clubes Europeos · Champions League y Ligas Top',
    headline: 'GIGANTES DE EUROPA 25/26',
    description: 'Real Madrid, Barcelona, Liverpool y Manchester City. Stock en Montevideo.',
    ctaLabel: 'Ver Clubes Europeos',
    category: 'clubes-europeos',
    imageUrl: '/images/banner_clubes_europeos_1797294649514.jpg',
    imageAlt: 'Camisetas de clubes europeos de Champions League y Premier League',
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

interface WideBannerConfig {
  id: string;
  kicker: string;
  headline: string;
  subheadline: string;
  ctaLabel: string;
  category: JerseyCategory;
  imageUrl: string;
  imageAlt: string;
  accentColor: string;
}

const WIDE_BANNER: WideBannerConfig = {
  id: 'promo-wide-celeste',
  kicker: 'GOLTEX.uy · Envío gratis desde $U 4.000',
  headline: 'CAMISETAS DE FÚTBOL CON ENTREGA A TODO EL URUGUAY',
  subheadline: 'Versión Jugador, Hincha y Retro. Stock en Montevideo · Cambio de talle gratis 30 días · Pago con Mercado Pago o transferencia.',
  ctaLabel: 'Ver todo el catálogo',
  category: 'todos',
  imageUrl: '/images/banner_wide_celeste_1797294649514.jpg',
  imageAlt: 'Camisetas de fútbol GOLTEX.uy - Selección, Peñarol, Nacional y clubes europeos',
  accentColor: '#24B3F0',
};

export function PromoWideBanner() {
  const { setActiveCategory, setOnlyDeals, setOnlyFullShipping } = useStore();

  const handleClick = () => {
    setOnlyDeals(false);
    setOnlyFullShipping(false);
    setActiveCategory('todos');
    document.getElementById('catalogo-camisetas')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section aria-label="Campaña principal de temporada" className="relative min-h-[280px] md:min-h-[340px] rounded-[10px] overflow-hidden bg-[#0B0D10] ring-1 ring-white/10 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] group">
      <div className="absolute inset-0">
        <BannerImage
          src={WIDE_BANNER.imageUrl}
          alt={WIDE_BANNER.imageAlt}
          className="object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </div>

      <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D10]/98 via-[#0B0D10]/90 to-[#0B0D10]/20" aria-hidden="true" />

      <div className="relative z-10 h-full max-w-[1200px] mx-auto px-6 py-12 md:py-16 flex items-end">
        <div className="max-w-[600px]">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#24B3F0] mb-3">
            <span className="w-2 h-2 rounded-full bg-[#24B3F0]" aria-hidden="true" />
            {WIDE_BANNER.kicker}
          </p>
          <h2 className="font-display text-white font-extrabold tracking-tight leading-[1.05] text-[clamp(2rem,4vw,3rem)] mb-4" style={{ textWrap: 'balance' }}>
            {WIDE_BANNER.headline}
          </h2>
          <p className="text-base md:text-lg text-white/90 leading-relaxed max-w-[50ch] mb-6">
            {WIDE_BANNER.subheadline}
          </p>
          <button
            type="button"
            onClick={handleClick}
            className="px-7 py-3 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-base font-semibold shadow-[0_4px_16px_-4px_rgba(2,132,199,0.4)] transition-all duration-200 active:scale-[0.98] inline-flex items-center gap-2 whitespace-nowrap"
          >
            <span>{WIDE_BANNER.ctaLabel}</span>
            <ArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </section>
  );
}