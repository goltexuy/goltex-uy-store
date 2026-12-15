'use client';
// ./src/components/producto/ProductGallery.tsx
import React from 'react';
import { JerseyProduct } from '../../services/catalogService';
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
  return (
    <div className="flex flex-col-reverse sm:flex-row gap-4">
      {/* Thumbnails */}
      <div className="flex sm:flex-col gap-2.5 shrink-0">
        <button
          type="button"
          onClick={() => onChangeView('front')}
          className={`w-16 h-16 rounded-[6px] overflow-hidden border-2 transition-colors ${
            activeView === 'front' ? 'border-[#24B3F0]' : 'border-[#E2E8F0] hover:border-[#94A3B8]'
          }`}
          aria-label="Ver frente de la camiseta"
        >
          <JerseyVisual product={product} />
        </button>
        <button
          type="button"
          onClick={() => onChangeView('back')}
          className={`w-16 h-16 rounded-[6px] overflow-hidden border-2 transition-colors ${
            activeView === 'back' ? 'border-[#24B3F0]' : 'border-[#E2E8F0] hover:border-[#94A3B8]'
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
        <JerseyVisual
          product={product}
          showBackPreview={activeView === 'back'}
          customName={customName}
          customNumber={customNumber}
        />
        <div className="absolute bottom-3 left-3 text-xs text-[#666666] bg-white/90 px-2.5 py-1 rounded border border-[#EAEAEA]">
          {activeView === 'front' ? 'Vista frontal' : 'Vista previa de espalda y dorsal'}
        </div>
      </div>
    </div>
  );
}
