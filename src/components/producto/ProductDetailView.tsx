'use client';
// ./src/components/producto/ProductDetailView.tsx
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, ShoppingBag } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ALL_SIZES, CATEGORY_LABELS, JerseyProduct, JerseySize } from '../../services/catalogService';
import { ProductCard } from './ProductCard';
import { ProductGallery } from './ProductGallery';
import { ProductSpecsAndQuestions } from './ProductSpecsAndQuestions';
import { ProductPurchaseBox } from './ProductPurchaseBox';

interface ProductDetailViewProps {
  slug: string;
  initialProduct?: JerseyProduct | null;
}

export function ProductDetailView({ slug, initialProduct = null }: ProductDetailViewProps) {
  const {
    products,
    closeProduct,
    markRecentlyViewed,
    department,
    setIsLocationModalOpen,
    setIsPaymentModalOpen,
    favorites,
    toggleFavorite,
    addToCart,
    openCheckoutDirectly,
    customQuestions,
    submitQuestion,
    setActiveCategory,
  } = useStore();

  const selectedProduct = products.find((p) => p.slug === slug) ?? initialProduct;

  const [selectedSize, setSelectedSize] = useState<JerseySize>(() => {
    if (!selectedProduct) return 'L';
    return ALL_SIZES.find((s) => (selectedProduct.sizesStock[s] ?? 0) > 0) ?? 'L';
  });
  const [quantity, setQuantity] = useState(1);
  const [activeView, setActiveView] = useState<'front' | 'back'>('front');
  const [enablePersonalization, setEnablePersonalization] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customNumber, setCustomNumber] = useState('');
  const [sizeError, setSizeError] = useState('');

  useEffect(() => {
    if (!selectedProduct) return;
    const firstAvailable = ALL_SIZES.find((s) => (selectedProduct.sizesStock[s] ?? 0) > 0) ?? 'L';
    setSelectedSize(firstAvailable);
    setQuantity(1);
    setActiveView('front');
    setEnablePersonalization(false);
    setCustomName('');
    setCustomNumber('');
    setSizeError('');
    markRecentlyViewed(selectedProduct.id);
  }, [selectedProduct?.id, markRecentlyViewed]);

  if (!selectedProduct) {
    return (
      <main className="max-w-[720px] mx-auto px-4 py-16">
        <div className="bg-white rounded-[8px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] px-6 py-12 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-[#E0F4FD] text-[#0284C7] flex items-center justify-center mx-auto">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-[#0B0D10]">Camiseta no encontrada</h1>
          <p className="text-sm text-[#52606D] max-w-md mx-auto">
            Este producto fue eliminado o el enlace ya no se encuentra disponible en GOLTEX.uy.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver al catálogo
          </Link>
        </div>
      </main>
    );
  }

  const availableStock = selectedProduct.sizesStock[selectedSize] ?? 0;
  const allQuestions = [
    ...(customQuestions[selectedProduct.id] || []),
    ...selectedProduct.questions,
  ];
  const relatedProducts = products
    .filter((p) => p.id !== selectedProduct.id)
    .sort((a, b) => {
      const sameA = a.category === selectedProduct.category ? 1 : 0;
      const sameB = b.category === selectedProduct.category ? 1 : 0;
      return sameB - sameA;
    })
    .slice(0, 4);

  const validateAndGetPersonalization = () => {
    if (availableStock <= 0) {
      setSizeError('Seleccioná un talle con stock disponible.');
      return null;
    }
    setSizeError('');
    return {
      name: enablePersonalization ? customName.trim() : '',
      num: enablePersonalization ? customNumber.trim() : '',
    };
  };

  return (
    <main className="max-w-[1200px] mx-auto px-4 py-6">
      <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#52606D] mb-4">
        <button
          type="button"
          onClick={closeProduct}
          className="inline-flex items-center gap-1.5 text-[#0284C7] hover:underline font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al listado
        </button>
        <span aria-hidden="true">|</span>
        <button
          type="button"
          onClick={() => {
            setActiveCategory(selectedProduct.category);
            closeProduct();
          }}
          className="hover:text-[#0284C7] hover:underline"
        >
          {CATEGORY_LABELS[selectedProduct.category]}
        </button>
        <span aria-hidden="true">›</span>
        <span className="text-[#0B0D10]">{selectedProduct.team}</span>
      </div>

      <div className="bg-white rounded-[6px] shadow-[0_1px_2px_0_rgba(0,0,0,0.12)] p-4 md:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-8">
            <ProductGallery
              product={selectedProduct}
              activeView={activeView}
              onChangeView={setActiveView}
              customName={customName}
              customNumber={customNumber}
            />
            <ProductSpecsAndQuestions
              product={selectedProduct}
              selectedSize={selectedSize}
              questions={allQuestions}
              onSubmitQuestion={submitQuestion}
            />
          </div>

          <div className="lg:col-span-5 space-y-4">
            <ProductPurchaseBox
              product={selectedProduct}
              department={department}
              isFav={favorites.includes(selectedProduct.id)}
              selectedSize={selectedSize}
              quantity={quantity}
              enablePersonalization={enablePersonalization}
              customName={customName}
              customNumber={customNumber}
              sizeError={sizeError}
              onToggleFavorite={toggleFavorite}
              onOpenPaymentModal={() => setIsPaymentModalOpen(true)}
              onOpenLocationModal={() => setIsLocationModalOpen(true)}
              onSelectSize={(size) => {
                setSelectedSize(size);
                setQuantity(1);
                setSizeError('');
              }}
              onChangeQuantity={setQuantity}
              onTogglePersonalization={(checked) => {
                setEnablePersonalization(checked);
                if (checked) setActiveView('back');
              }}
              onChangeCustomName={(val) => {
                setCustomName(val);
                setActiveView('back');
              }}
              onChangeCustomNumber={(val) => {
                setCustomNumber(val);
                setActiveView('back');
              }}
              onBuyNow={() => {
                const res = validateAndGetPersonalization();
                if (!res) return;
                addToCart(selectedProduct.id, selectedSize, quantity, res.name, res.num, false);
                openCheckoutDirectly();
              }}
              onAddToCart={() => {
                const res = validateAndGetPersonalization();
                if (!res) return;
                addToCart(selectedProduct.id, selectedSize, quantity, res.name, res.num, true);
              }}
            />
          </div>
        </div>
      </div>

      <section className="mt-10" aria-labelledby="relacionados-heading">
        <h2 id="relacionados-heading" className="text-[20px] font-semibold text-[#333333] mb-4">
          Quienes vieron esta camiseta también compraron
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {relatedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </main>
  );
}
