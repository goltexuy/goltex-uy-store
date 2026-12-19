'use client';
// ./src/components/home/HeroCarousel.tsx
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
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
  const reduceMotion = useReducedMotion();

  // Strong ease-out (emil-design-eng): starts fast, feels responsive
  const easeOut: [number, number, number, number] = [0.23, 1, 0.32, 1];
  const reveal = (delay: number) =>
    reduceMotion
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.2 } }
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.45, delay, ease: easeOut },
        };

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
      className="relative w-full min-h-[430px] h-[440px] md:h-[470px] lg:h-[520px] overflow-hidden bg-pitch group"
    >
      {/* Embla Swipeable Viewport */}
      <div ref={emblaRef} className="overflow-hidden h-full w-full cursor-grab active:cursor-grabbing">
        <div className="flex h-full">
          {slides.map((slide, idx) => (
            <div key={slide.id} className="relative flex-[0_0_100%] min-w-0 h-full overflow-hidden">
              <img
                src={slide.imageUrl}
                alt={slide.headline}
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover object-center select-none ${
                  idx === currentIndex && !reduceMotion ? 'hero-kenburns' : ''
                } ${isPaused ? 'hero-kenburns-paused' : ''}`}
                draggable={false}
              />
              {/* Subtle vignette for depth */}
              <div className="absolute inset-0 bg-gradient-to-r from-pitch/90 via-pitch/40 to-transparent pointer-events-none" aria-hidden="true" />
            </div>
          ))}
        </div>
      </div>

      {/* Bottom fade into canvas */}
      <div className="absolute inset-x-0 bottom-0 h-32 hero-fade-bottom pointer-events-none" aria-hidden="true" />

      {/* Content Container */}
      <div className="absolute inset-0 flex items-end z-10 pointer-events-none pb-16 md:pb-20 lg:pb-24">
        <div className="w-full max-w-[1200px] mx-auto px-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.id}
              exit={{
                opacity: 0,
                y: -10,
                transition: { duration: reduceMotion ? 0 : 0.18, ease: 'easeOut' },
              }}
              className="max-w-[600px] pointer-events-auto"
            >
              <motion.p
                {...reveal(0.05)}
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-celeste mb-3"
              >
                <span className="w-2 h-2 rounded-full bg-celeste" aria-hidden="true" />
                {activeSlide.kicker}
              </motion.p>
              <motion.h1
                {...reveal(0.11)}
                className="font-display text-white font-extrabold tracking-tight leading-[1.0] text-[clamp(2.5rem,5vw,4rem)] drop-shadow-[0_4px_20px_rgba(0,0,0,0.4)]"
                style={{ textWrap: 'balance' }}
              >
                {activeSlide.headline}
              </motion.h1>
              <motion.p
                {...reveal(0.17)}
                className="mt-4 text-base md:text-lg text-white/90 leading-relaxed max-w-[50ch]"
              >
                {activeSlide.subheadline}
              </motion.p>
              <motion.div
                {...reveal(0.23)}
                className="mt-6 flex flex-wrap items-center gap-4"
              >
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={handleCtaClick}
                  className="btn-primary px-7 py-3 text-base shadow-[var(--shadow-celeste-glow)] whitespace-nowrap"
                >
                  {activeSlide.ctaLabel}
                </motion.button>
                <span className="text-sm font-medium text-white/75 whitespace-nowrap hidden sm:inline">
                  Precios en pesos uruguayos ($U)
                </span>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Carousel Controls - refined */}
      <button
        type="button"
        onClick={handlePrev}
        aria-label="Banner anterior"
        className="absolute left-0 top-1/2 -translate-y-1/2 z-20 w-10 h-16 md:w-11 md:h-20 bg-white/90 hover:bg-white text-celeste-deep rounded-r-full shadow-lg flex items-center justify-center opacity-0 md:opacity-65 group-hover:opacity-100 focus-visible:opacity-100 transition-all duration-200 md:hover:w-13 active:scale-95"
      >
        <ChevronLeft className="w-6 h-6 md:w-7 md:h-7" />
      </button>
      <button
        type="button"
        onClick={handleNext}
        aria-label="Siguiente banner"
        className="absolute right-0 top-1/2 -translate-y-1/2 z-20 w-10 h-16 md:w-11 md:h-20 bg-white/90 hover:bg-white text-celeste-deep rounded-l-full shadow-lg flex items-center justify-center opacity-0 md:opacity-65 group-hover:opacity-100 focus-visible:opacity-100 transition-all duration-200 md:hover:w-13 active:scale-95"
      >
        <ChevronRight className="w-6 h-6 md:w-7 md:h-7" />
      </button>

      {/* Pagination Dots with Live Autoplay Progress */}
      <div className="absolute bottom-11 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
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
                isActive ? 'w-10 bg-white/40' : 'w-2.5 bg-white/50 hover:bg-white/80'
              }`}
            >
              {isActive && (
                <span
                  key={`${slide.id}-${isPaused ? 'paused' : 'play'}`}
                  className={`absolute inset-0 rounded-full bg-celeste ${isPaused ? '' : 'hero-dot-progress'}`}
                />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
