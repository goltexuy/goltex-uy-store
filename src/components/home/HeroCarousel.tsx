'use client';
// ./src/components/HeroCarousel.tsx
import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { HERO_SLIDES } from '../../services/catalogService';
import { useStore } from '../../context/StoreContext';

export function HeroCarousel() {
  const { setActiveCategory, setOnlyDeals, setOnlyFullShipping } = useStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const activeSlide = HERO_SLIDES[currentIndex];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const handleCtaClick = () => {
    setOnlyFullShipping(false);
    if (activeSlide.id === 'slide-celeste') {
      setActiveCategory('todos');
      setOnlyDeals(true);
    } else {
      setOnlyDeals(false);
      setActiveCategory(activeSlide.filterCategory);
    }
    document.getElementById('catalogo-camisetas')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      aria-label="Campañas destacadas de camisetas"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative w-full h-[340px] md:h-[400px] overflow-hidden bg-[#0B0D10] group"
    >
      {/* Background Campaign Photography */}
      <img
        src={activeSlide.imageUrl}
        alt={activeSlide.headline}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover object-center transition-opacity duration-300"
      />

      {/* Contrast Scrim for 4.5:1+ Legibility */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#0B0D10]/95 via-[#0B0D10]/78 to-[#0B0D10]/25"
        aria-hidden="true"
      />

      {/* Classic Mercado Libre bottom fade into #EEF2F6 canvas */}
      <div className="absolute inset-x-0 bottom-0 h-28 ml-hero-fade pointer-events-none" aria-hidden="true" />

      {/* Content Container */}
      <div className="absolute inset-0 flex items-center">
        <div className="w-full max-w-[1200px] mx-auto px-6 pb-10">
          <div className="max-w-[540px]">
            <p className="text-[13px] font-semibold text-[#24B3F0] tracking-wide mb-2">
              {activeSlide.kicker}
            </p>
            <h1
              className="font-display text-white font-bold tracking-tight leading-[1.02] text-[clamp(2.25rem,4.5vw,3.5rem)]"
              style={{ textWrap: 'balance' }}
            >
              {activeSlide.headline}
            </h1>
            <p className="mt-3 text-[15px] md:text-[16px] text-white/90 leading-relaxed max-w-[46ch]">
              {activeSlide.subheadline}
            </p>
            <div className="mt-5 flex items-center gap-4">
              <button
                type="button"
                onClick={handleCtaClick}
                className="px-6 py-2.5 rounded-[6px] bg-[#24B3F0] hover:bg-[#199FD8] text-[#0B0D10] text-sm font-bold shadow-sm transition-colors whitespace-nowrap"
              >
                {activeSlide.ctaLabel}
              </button>
              <span className="text-xs text-white/80 whitespace-nowrap">
                GOLTEX.uy · Pesos uruguayos ($U)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Left / Right Mercado Libre Carousel Controls */}
      <button
        type="button"
        onClick={handlePrev}
        aria-label="Banner anterior"
        className="absolute left-0 top-1/2 -translate-y-1/2 w-10 h-16 bg-white/95 hover:bg-white text-[#0284C7] rounded-r-full shadow-md flex items-center justify-center opacity-80 md:opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button
        type="button"
        onClick={handleNext}
        aria-label="Siguiente banner"
        className="absolute right-0 top-1/2 -translate-y-1/2 w-10 h-16 bg-white/95 hover:bg-white text-[#0284C7] rounded-l-full shadow-md flex items-center justify-center opacity-80 md:opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Pagination Dots */}
      <div className="absolute bottom-14 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10">
        {HERO_SLIDES.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => setCurrentIndex(idx)}
            aria-label={`Ir a campaña ${idx + 1}`}
            className={`h-2 rounded-full transition-all ${
              idx === currentIndex ? 'w-6 bg-[#24B3F0]' : 'w-2 bg-white/50 hover:bg-white/80'
            }`}
          />
        ))}
      </div>
    </section>
  );
}
