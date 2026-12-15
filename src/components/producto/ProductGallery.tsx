'use client';
// ./src/components/producto/ProductGallery.tsx
import React, { useEffect, useState } from 'react';
import { JerseyProduct } from '../../services/catalogService';
import { sanitizeImageUrl } from '../../utils/security';
import { JerseyVisual } from './JerseyVisual';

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
  const photos = Array.from(
    new Set(
      [...(product.imageUrl ? [product.imageUrl] : []), ...(product.images || [])]
        .map((url) => sanitizeImageUrl(url))
        .filter(Boolean)
    )
  );
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(photos[0] ?? null);

  useEffect(() => {
    setSelectedPhoto(photos[0] ?? null);
  }, [product.id, product.imageUrl]);

  const showingBack = activeView === 'back';

  return (
    <div className="flex flex-col-reverse sm:flex-row gap-4">
      {/* Thumbnails */}
      <div className="flex sm:flex-col gap-2.5 shrink-0 overflow-x-auto sm:overflow-visible">
        {photos.map((photoUrl, idx) => {
          const isSelected = !showingBack && selectedPhoto === photoUrl;
          return (
            <button
              key={photoUrl}
              type="button"
              onClick={() => {
                setSelectedPhoto(photoUrl);
                onChangeView('front');
              }}
              className={`w-16 h-16 rounded-[6px] overflow-hidden border-2 transition-colors shrink-0 bg-white ${
                isSelected ? 'border-[#24B3F0]' : 'border-[#E2E8F0] hover:border-[#94A3B8]'
              }`}
              aria-label={`Ver imagen ${idx + 1} de ${product.title}`}
            >
              <img src={photoUrl} alt={`${product.title} ${idx + 1}`} className="w-full h-full object-cover" />
            </button>
          );
        })}

        {photos.length === 0 && (
          <button
            type="button"
            onClick={() => onChangeView('front')}
            className={`w-16 h-16 rounded-[6px] overflow-hidden border-2 transition-colors shrink-0 ${
              activeView === 'front' ? 'border-[#24B3F0]' : 'border-[#E2E8F0] hover:border-[#94A3B8]'
            }`}
            aria-label="Ver frente de la camiseta"
          >
            <JerseyVisual product={product} />
          </button>
        )}

        <button
          type="button"
          onClick={() => onChangeView('back')}
          className={`w-16 h-16 rounded-[6px] overflow-hidden border-2 transition-colors shrink-0 ${
            showingBack ? 'border-[#24B3F0]' : 'border-[#E2E8F0] hover:border-[#94A3B8]'
          }`}
          aria-label="Ver espalda y dorsal de la camiseta"
        >
          <JerseyVisual
            product={product}
            showBackPreview
            customName={customName}
            customNumber={customNumber}
          />
        </button>
      </div>

      {/* Active Main Visual */}
      <div className="flex-1 aspect-[4/3] rounded-[6px] border border-[#F0F0F0] bg-white overflow-hidden relative">
        {!showingBack && selectedPhoto ? (
          <img
            src={selectedPhoto}
            alt={product.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <JerseyVisual
            product={product}
            showBackPreview={showingBack}
            customName={customName}
            customNumber={customNumber}
          />
        )}
        <div className="absolute bottom-3 left-3 text-xs text-[#666666] bg-white/90 px-2.5 py-1 rounded border border-[#EAEAEA]">
          {showingBack ? 'Vista previa de espalda y dorsal' : 'Vista frontal'}
        </div>
      </div>
    </div>
  );
}
