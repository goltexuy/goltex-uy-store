'use client';
// ./src/components/producto/ProductGallery.tsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { JerseyProduct } from '../../services/catalogService';
import { sanitizeImageUrl } from '../../utils/security';
import { JerseyVisual } from './JerseyVisual';
import { Dialog, DialogContent, DialogTitle } from '../ui/dialog';

interface ProductGalleryProps {
  product: JerseyProduct;
  activeView: 'front' | 'back';
  onChangeView: (view: 'front' | 'back') => void;
  customName: string;
  customNumber: string;
}

export function ProductGallery({
  product,
  activeView,
  onChangeView,
  customName,
  customNumber,
}: ProductGalleryProps) {
  const photos = useMemo(
    () =>
      Array.from(
        new Set(
          [...(product.imageUrl ? [product.imageUrl] : []), ...(product.images || [])]
            .map((url) => sanitizeImageUrl(url))
            .filter(Boolean)
        )
      ),
    [product.imageUrl, product.images]
  );

  const slides = useMemo(() => {
    const items: ({ type: 'photo'; url: string } | { type: 'front-fallback' } | { type: 'back' })[] =
      photos.length > 0
        ? photos.map((url) => ({ type: 'photo', url }))
        : [{ type: 'front-fallback' }];
    items.push({ type: 'back' });
    return items;
  }, [photos]);

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const backSlideIndex = slides.length - 1;

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    const idx = emblaApi.selectedScrollSnap();
    setSelectedIndex(idx);
    onChangeView(idx === backSlideIndex ? 'back' : 'front');
  }, [emblaApi, backSlideIndex, onChangeView]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onSelect);
    };
  }, [emblaApi, onSelect]);

  // Sync external activeView changes (e.g. clicking "Personalizar dorsal")
  useEffect(() => {
    if (!emblaApi) return;
    if (activeView === 'back' && selectedIndex !== backSlideIndex) {
      emblaApi.scrollTo(backSlideIndex);
    } else if (activeView === 'front' && selectedIndex === backSlideIndex) {
      emblaApi.scrollTo(0);
    }
  }, [activeView, backSlideIndex, emblaApi, selectedIndex]);

  useEffect(() => {
    setSelectedIndex(0);
    emblaApi?.scrollTo(0, true);
  }, [product.id, emblaApi]);

  const activeSlide = slides[selectedIndex] ?? slides[0];

  return (
    <div className="flex flex-col-reverse sm:flex-row gap-4">
      {/* Thumbnails */}
      <div className="flex sm:flex-col gap-2.5 shrink-0 overflow-x-auto sm:overflow-visible">
        {slides.map((slide, idx) => {
          const isSelected = selectedIndex === idx;
          return (
            <button
              key={slide.type === 'photo' ? slide.url : slide.type}
              type="button"
              onClick={() => emblaApi?.scrollTo(idx)}
              className={`w-16 h-16 rounded-[8px] overflow-hidden border-2 transition-all duration-150 shrink-0 bg-white ${
                isSelected
                  ? 'border-[#0284C7] shadow-xs ring-2 ring-[#24B3F0]/25'
                  : 'border-[#E2E8F0] hover:border-[#94A3B8]'
              }`}
              aria-label={
                slide.type === 'back'
                  ? 'Ver espalda y dorsal de la camiseta'
                  : `Ver imagen ${idx + 1} de ${product.title}`
              }
            >
              {slide.type === 'photo' ? (
                <img src={slide.url} alt={`${product.title} ${idx + 1}`} className="w-full h-full object-cover" />
              ) : slide.type === 'front-fallback' ? (
                <JerseyVisual product={product} />
              ) : (
                <JerseyVisual
                  product={product}
                  showBackPreview
                  customName={customName}
                  customNumber={customNumber}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Embla Main Gallery */}
      <div className="flex-1 aspect-[4/3] rounded-[10px] border border-[#E2E8F0] bg-white overflow-hidden relative group">
        <div ref={emblaRef} className="overflow-hidden h-full w-full cursor-grab active:cursor-grabbing">
          <div className="flex h-full">
            {slides.map((slide, idx) => (
              <div
                key={slide.type === 'photo' ? `main-${slide.url}` : `main-${slide.type}-${idx}`}
                className="flex-[0_0_100%] min-w-0 h-full relative"
              >
                {slide.type === 'photo' ? (
                  <img
                    src={slide.url}
                    alt={product.title}
                    className="w-full h-full object-cover select-none"
                    draggable={false}
                  />
                ) : (
                  <JerseyVisual
                    product={product}
                    showBackPreview={slide.type === 'back'}
                    customName={customName}
                    customNumber={customNumber}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Prev / Next arrows when multiple slides */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => emblaApi?.scrollPrev()}
              disabled={selectedIndex === 0}
              aria-label="Imagen anterior"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#0B0D10] shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 focus-visible:opacity-100 disabled:opacity-0 transition-opacity"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => emblaApi?.scrollNext()}
              disabled={selectedIndex === slides.length - 1}
              aria-label="Siguiente imagen"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#0B0D10] shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 focus-visible:opacity-100 disabled:opacity-0 transition-opacity"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Zoom / Lightbox Trigger */}
        <button
          type="button"
          onClick={() => setIsLightboxOpen(true)}
          aria-label="Ampliar imagen"
          className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[6px] bg-white/90 hover:bg-white text-[#0B0D10] text-[11px] font-semibold border border-[#E2E8F0] shadow-xs transition-all active:scale-95"
        >
          <Maximize2 className="w-3.5 h-3.5 text-[#0284C7]" />
          <span className="hidden sm:inline">Ampliar</span>
        </button>

        {/* Bottom Caption */}
        <div className="absolute bottom-3 left-3 text-xs text-[#52606D] bg-white/92 backdrop-blur-xs px-2.5 py-1 rounded-[6px] border border-[#E2E8F0] font-medium">
          {selectedIndex === backSlideIndex
            ? 'Vista previa de espalda y dorsal'
            : `Vista frontal · ${selectedIndex + 1}/${slides.length}`}
        </div>
      </div>

      {/* Lightbox Dialog */}
      <Dialog open={isLightboxOpen} onOpenChange={setIsLightboxOpen}>
        <DialogContent className="max-w-4xl p-4 sm:p-6">
          <DialogTitle className="pr-8 mb-3 text-sm sm:text-base">
            {product.title} — {selectedIndex === backSlideIndex ? 'Espalda y dorsal' : 'Vista ampliada'}
          </DialogTitle>
          <div className="aspect-[4/3] w-full rounded-[8px] overflow-hidden bg-[#F8FAFC] border border-[#E2E8F0]">
            {activeSlide?.type === 'photo' ? (
              <img
                src={activeSlide.url}
                alt={product.title}
                className="w-full h-full object-contain bg-white"
              />
            ) : (
              <JerseyVisual
                product={product}
                showBackPreview={activeSlide?.type === 'back'}
                customName={customName}
                customNumber={customNumber}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
