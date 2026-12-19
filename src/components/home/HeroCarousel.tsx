'use client';
// ./src/components/home/HeroCarousel.tsx
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { HERO_SLIDES, JerseyCategory } from '../../services/catalogService';
import { HeroBannerDto } from '../../lib/campaigns';
import { useStore } from '../../context/StoreContext';
import { sanitizeInternalRedirect } from '../../utils/security';

interface HeroCarouselProps {
  initialBanners?: HeroBannerDto[];
}

export function HeroCarousel({ initialBanners = [] }: HeroCarouselProps) {
  const router = useRouter();
  const { setActiveCategory, setOnlyDeals, setOnlyFullShipping } = useStore();

  const slides = useMemo(() => {
    if (initialBanners.length > 0) {
      return initialBanners.map((b) => ({
        id: b.id,
        kicker: b.kicker,
        headline: b.headline,
        subheadline: b.subheadline,
        ctaLabel: b.ctaLabel,
        filterCategory: (b.filterCategory || 'todos') as JerseyCategory | 'todos',
        targetUrl: b.targetUrl,
        imageUrl: b.imageUrl,
        accentColor: b.accentColor || '#24B3F0',
      }));
    }
    return HERO_SLIDES.map((s) => ({ ...s, targetUrl: '' }));
  }, [initialBanners]);

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, duration: 28 });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setCurrentIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onSelect);
    };
  }, [emblaApi, onSelect]);

  useEffect(() => {
    if (isPaused || !emblaApi || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      emblaApi.scrollNext();
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isPaused, emblaApi, slides.length]);

  const activeSlide = slides[currentIndex] ?? slides[0];

  const handlePrev = () => emblaApi?.scrollPrev();
  const handleNext = () => emblaApi?.scrollNext();
  const handleDotClick = (idx: number) => emblaApi?.scrollTo(idx);

  const handleCtaClick = () => {
    if (activeSlide.targetUrl) {
      router.push(sanitizeInternalRedirect(activeSlide.targetUrl));
      return;
    }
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
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
      className="relative w-full h-[350px] md:h-[416px] overflow-hidden bg-[#0B0D10] group"
    >
      {/* Embla Swipeable Viewport */}
      <div ref={emblaRef} className="overflow-hidden h-full w-full cursor-grab active:cursor-grabbing">
        <div className="flex h-full">
          {slides.map((slide) => (
            <div key={slide.id} className="relative flex-[0_0_100%] min-w-0 h-full">
              <img
                src={slide.imageUrl}
                alt={slide.headline}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center select-none"
                draggable={false}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Contrast Scrim for 4.5:1+ Legibility */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#0B0D10]/95 via-[#0B0D10]/78 to-[#0B0D10]/20 pointer-events-none"
        aria-hidden="true"
      />

      {/* Classic Mercado Libre bottom fade into #EEF2F6 canvas */}
      <div className="absolute inset-x-0 bottom-0 h-28 ml-hero-fade pointer-events-none" aria-hidden="true" />

      {/* Content Container */}
      <div className="absolute inset-0 flex items-center z-10 pointer-events-none">
        <div className="w-full max-w-[1200px] mx-auto px-6 pb-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-[540px] pointer-events-auto"
            >
              <p className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-wider text-[#24B3F0] mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#24B3F0]" aria-hidden="true" />
                {activeSlide.kicker}
              </p>
              <h1
                className="font-display text-white font-bold tracking-tight leading-[1.02] text-[clamp(2.25rem,4.5vw,3.5rem)] drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)]"
                style={{ textWrap: 'balance' }}
              >
                {activeSlide.headline}
              </h1>
              <p className="mt-3 text-[15px] md:text-[16px] text-white/90 leading-relaxed max-w-[46ch]">
                {activeSlide.subheadline}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-4">
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleCtaClick}
                  className="px-6 py-2.5 rounded-[6px] bg-[#24B3F0] hover:bg-[#199FD8] text-[#0B0D10] text-sm font-bold shadow-[0_6px_18px_-4px_rgba(36,179,240,0.55)] transition-colors whitespace-nowrap"
                >
                  {activeSlide.ctaLabel}
                </motion.button>
                <span className="text-xs font-medium text-white/80 whitespace-nowrap">
                  GOLTEX.uy · Pesos uruguayos ($U)
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Left / Right Mercado Libre Carousel Controls */}
      <button
        type="button"
        onClick={handlePrev}
        aria-label="Banner anterior"
        className="absolute left-0 top-1/2 -translate-y-1/2 z-20 w-10 h-16 bg-white/95 hover:bg-white text-[#0284C7] rounded-r-full shadow-md flex items-center justify-center opacity-85 md:opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-all duration-200 hover:w-11 active:scale-95"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button
        type="button"
        onClick={handleNext}
        aria-label="Siguiente banner"
        className="absolute right-0 top-1/2 -translate-y-1/2 z-20 w-10 h-16 bg-white/95 hover:bg-white text-[#0284C7] rounded-l-full shadow-md flex items-center justify-center opacity-85 md:opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-all duration-200 hover:w-11 active:scale-95"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Pagination Dots with Live Autoplay Progress */}
      <div className="absolute bottom-14 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
        {slides.map((slide, idx) => {
          const isActive = idx === currentIndex;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => handleDotClick(idx)}
              aria-label={`Ir a campaña ${idx + 1}`}
              aria-current={isActive ? 'true' : undefined}
              className={`relative h-2 rounded-full overflow-hidden transition-all duration-300 ${
                isActive ? 'w-8 bg-white/30' : 'w-2 bg-white/50 hover:bg-white/80'
              }`}
            >
              {isActive && (
                <span
                  key={`${slide.id}-${isPaused ? 'paused' : 'play'}`}
                  className={`absolute inset-0 rounded-full bg-[#24B3F0] ${
                    isPaused ? '' : 'hero-dot-progress'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
