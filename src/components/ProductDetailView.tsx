'use client';
// ./src/components/ProductDetailView.tsx
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Heart,
  Star,
  Truck,
  Zap,
  ShieldCheck,
  RotateCcw,
  Award,
  Check,
  Send,
  ShoppingBag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  ALL_SIZES,
  CATEGORY_LABELS,
  JerseyProduct,
  JerseySize,
  PERSONALIZATION_FEE,
  SIZE_GUIDE_ROWS,
} from '../services/catalogService';
import {
  calculateDiscountPercent,
  calculateInstallment,
  formatUYU,
  getDeliveryPromise,
} from '../utils/formatters';
import { JerseyVisual } from './JerseyVisual';
import { ProductCard } from './ProductCard';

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
  const [questionInput, setQuestionInput] = useState('');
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

  const isFav = favorites.includes(selectedProduct.id);
  const discount = calculateDiscountPercent(selectedProduct.price, selectedProduct.originalPrice);
  const availableStock = selectedProduct.sizesStock[selectedSize] ?? 0;
  const delivery = getDeliveryPromise(department, selectedProduct.isFull);
  const unitPrice =
    selectedProduct.price +
    (enablePersonalization && (customName.trim() || customNumber.trim()) ? PERSONALIZATION_FEE : 0);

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
    const name = enablePersonalization ? customName.trim() : '';
    const num = enablePersonalization ? customNumber.trim() : '';
    return { name, num };
  };

  const handleAddToCart = () => {
    const res = validateAndGetPersonalization();
    if (!res) return;
    addToCart(selectedProduct.id, selectedSize, quantity, res.name, res.num, true);
  };

  const handleBuyNow = () => {
    const res = validateAndGetPersonalization();
    if (!res) return;
    addToCart(selectedProduct.id, selectedSize, quantity, res.name, res.num, false);
    openCheckoutDirectly();
  };

  const handleQuestionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionInput.trim()) return;
    submitQuestion(selectedProduct.id, questionInput);
    setQuestionInput('');
  };

  return (
    <main className="max-w-[1200px] mx-auto px-4 py-6">
      {/* Breadcrumb Bar */}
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

      {/* Main White Mercado Libre PDP Card */}
      <div className="bg-white rounded-[6px] shadow-[0_1px_2px_0_rgba(0,0,0,0.12)] p-4 md:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Gallery, Specs, Size Guide, Description, Q&A */}
          <div className="lg:col-span-7 space-y-8">
            {/* Gallery Area */}
            <div className="flex flex-col-reverse sm:flex-row gap-4">
              {/* Thumbnails */}
              <div className="flex sm:flex-col gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveView('front')}
                  className={`w-16 h-16 rounded-[6px] overflow-hidden border-2 transition-colors ${
                    activeView === 'front' ? 'border-[#24B3F0]' : 'border-[#E2E8F0] hover:border-[#94A3B8]'
                  }`}
                  aria-label="Ver frente de la camiseta"
                >
                  <JerseyVisual product={selectedProduct} />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('back')}
                  className={`w-16 h-16 rounded-[6px] overflow-hidden border-2 transition-colors ${
                    activeView === 'back' ? 'border-[#24B3F0]' : 'border-[#E2E8F0] hover:border-[#94A3B8]'
                  }`}
                  aria-label="Ver espalda y dorsal de la camiseta"
                >
                  <JerseyVisual
                    product={selectedProduct}
                    showBackPreview
                    customName={customName}
                    customNumber={customNumber}
                  />
                </button>
              </div>

              {/* Active Main Visual */}
              <div className="flex-1 aspect-[4/3] rounded-[6px] border border-[#F0F0F0] bg-white overflow-hidden relative">
                <JerseyVisual
                  product={selectedProduct}
                  showBackPreview={activeView === 'back'}
                  customName={customName}
                  customNumber={customNumber}
                />
                <div className="absolute bottom-3 left-3 text-xs text-[#666666] bg-white/90 px-2.5 py-1 rounded border border-[#EAEAEA]">
                  {activeView === 'front' ? 'Vista frontal' : 'Vista previa de espalda y dorsal'}
                </div>
              </div>
            </div>

            {/* Technical Specs */}
            <section className="pt-6 border-t border-[#EEEEEE]">
              <h2 className="text-[20px] font-medium text-[#333333] mb-4">
                Características principales
              </h2>
              <div className="border border-[#EEEEEE] rounded-[6px] overflow-hidden text-sm">
                {selectedProduct.specs.map((spec, idx) => (
                  <div
                    key={spec.label}
                    className={`grid grid-cols-1 sm:grid-cols-3 px-4 py-3 ${
                      idx % 2 === 0 ? 'bg-[#F7F7F7]' : 'bg-white'
                    }`}
                  >
                    <span className="font-medium text-[#333333]">{spec.label}</span>
                    <span className="sm:col-span-2 text-[#555555]">{spec.value}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Description */}
            <section className="pt-6 border-t border-[#EEEEEE]">
              <h2 className="text-[20px] font-medium text-[#333333] mb-3">Descripción</h2>
              <p className="text-[15px] text-[#555555] leading-relaxed max-w-[68ch]">
                {selectedProduct.description}
              </p>
            </section>

            {/* Size Guide Table */}
            <section className="pt-6 border-t border-[#EEEEEE]">
              <h2 className="text-[20px] font-medium text-[#333333] mb-3">
                Guía de talles (medidas aproximadas)
              </h2>
              <div className="overflow-x-auto border border-[#EEEEEE] rounded-[6px]">
                <table className="w-full text-left text-sm tabular-nums">
                  <thead className="bg-[#F7F7F7] text-[#333333] border-b border-[#EEEEEE]">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold">Talle</th>
                      <th className="px-4 py-2.5 font-semibold">Ancho pecho</th>
                      <th className="px-4 py-2.5 font-semibold">Largo total</th>
                      <th className="px-4 py-2.5 font-semibold">Estatura sugerida</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F0F0] text-[#555555]">
                    {SIZE_GUIDE_ROWS.map((row) => (
                      <tr
                        key={row.size}
                        className={selectedSize === row.size ? 'bg-[#E0F4FD] font-semibold text-[#0B0D10]' : ''}
                      >
                        <td className="px-4 py-2.5">{row.size}</td>
                        <td className="px-4 py-2.5">{row.chest}</td>
                        <td className="px-4 py-2.5">{row.length}</td>
                        <td className="px-4 py-2.5">{row.height}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Preguntas y Respuestas */}
            <section className="pt-6 border-t border-[#EEEEEE]">
              <h2 className="text-[20px] font-medium text-[#0B0D10] mb-4">
                Preguntas y respuestas
              </h2>
              <form onSubmit={handleQuestionSubmit} className="flex flex-col sm:flex-row gap-2.5 mb-6">
                <input
                  type="text"
                  value={questionInput}
                  onChange={(e) => setQuestionInput(e.target.value)}
                  placeholder="Escribí tu pregunta sobre talles, estampado o envío..."
                  className="flex-1 h-11 px-4 rounded-[6px] border border-[#CBD5E1] text-sm text-[#0B0D10] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                />
                <button
                  type="submit"
                  className="h-11 px-5 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <Send className="w-4 h-4" />
                  Preguntar
                </button>
              </form>

              {allQuestions.length > 0 ? (
                <div className="space-y-4">
                  {allQuestions.map((q) => (
                    <div key={q.id} className="text-sm space-y-1.5 pb-4 border-b border-[#F2F2F2] last:border-b-0">
                      <p className="text-[#333333] font-medium">{q.question}</p>
                      <p className="text-[#666666] pl-4 border-l border-[#DCDCDC]">
                        {q.answer}{' '}
                        <span className="text-xs text-[#999999] ml-1">{q.date}</span>
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#666666]">
                  Todavía no hay preguntas sobre esta camiseta. ¡Sé el primero en consultar!
                </p>
              )}
            </section>
          </div>

          {/* Right Column: Contiguous Purchase Box & Seller Info */}
          <div className="lg:col-span-5 space-y-4">
            <div className="border border-[#E5E5E5] rounded-[8px] p-5 lg:sticky lg:top-6 space-y-5">
              {/* Top Meta & Favorite */}
              <div className="flex items-start justify-between gap-3">
                <div className="text-xs text-[#666666] tabular-nums">
                  <span>Nuevo</span>
                  <span className="mx-1.5" aria-hidden="true">|</span>
                  <span>+{selectedProduct.soldCount.toLocaleString('es-UY')} vendidos</span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleFavorite(selectedProduct.id)}
                  aria-label={isFav ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                  className="text-[#0284C7] hover:opacity-80 p-1 -mt-1"
                >
                  <Heart className={`w-5 h-5 ${isFav ? 'fill-[#24B3F0]' : ''}`} />
                </button>
              </div>

              {/* Title & Rating */}
              <div>
                <h1 className="text-[21px] font-semibold text-[#0B0D10] leading-snug">
                  {selectedProduct.title}
                </h1>
                <div className="mt-2 flex items-center gap-1.5 text-xs text-[#52606D] tabular-nums">
                  <span className="font-semibold text-[#0B0D10]">{selectedProduct.rating.toFixed(1)}</span>
                  <span className="flex items-center text-[#24B3F0]" aria-hidden="true">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#24B3F0]" />
                    ))}
                  </span>
                  <span>({selectedProduct.reviewCount} opiniones)</span>
                </div>
              </div>

              {/* Price Block */}
              <div className="pt-1">
                {selectedProduct.originalPrice && discount > 0 && (
                  <p className="text-sm text-[#999999] line-through tabular-nums">
                    {formatUYU(selectedProduct.originalPrice)}
                  </p>
                )}
                <div className="flex items-baseline gap-2.5">
                  <span className="text-[34px] font-light text-[#0B0D10] leading-none tabular-nums">
                    {formatUYU(unitPrice)}
                  </span>
                  {discount > 0 && (
                    <span className="text-base font-medium text-[#00A650] tabular-nums">
                      {discount}% OFF
                    </span>
                  )}
                </div>
                <p className="text-[15px] text-[#00A650] mt-1 tabular-nums">
                  en {selectedProduct.installments} cuotas de{' '}
                  {calculateInstallment(unitPrice, selectedProduct.installments)} sin recargo
                </p>
                <button
                  type="button"
                  onClick={() => setIsPaymentModalOpen(true)}
                  className="mt-1.5 text-xs font-semibold text-[#0284C7] hover:underline"
                >
                  Ver los medios de pago
                </button>
              </div>

              {/* Shipping Promise */}
              <div className="flex items-start gap-3 pt-2 border-t border-[#F0F0F0]">
                <Truck className="w-5 h-5 text-[#00A650] shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-semibold text-[#00A650] flex items-center gap-1.5 flex-wrap">
                    <span>{delivery.headline}</span>
                    {selectedProduct.isFull && (
                      <span className="inline-flex items-center font-extrabold italic text-[#00A650]">
                        <Zap className="w-3.5 h-3.5 fill-[#00A650]" />
                        FULL
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-[#52606D] mt-0.5">{delivery.subtext}</p>
                  <button
                    type="button"
                    onClick={() => setIsLocationModalOpen(true)}
                    className="text-xs font-semibold text-[#0284C7] hover:underline mt-1"
                  >
                    Cambiar departamento ({department})
                  </button>
                </div>
              </div>

              {/* Size Selector */}
              <div className="pt-2 border-t border-[#F0F0F0]">
                <div className="flex items-center justify-between text-sm mb-2.5">
                  <span className="text-[#0B0D10]">
                    Talle: <strong className="font-semibold">{selectedSize}</strong>
                  </span>
                  <span className="text-xs text-[#52606D] tabular-nums">
                    {availableStock > 0 ? `${availableStock} disponibles` : 'Sin stock'}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {ALL_SIZES.map((size) => {
                    const stock = selectedProduct.sizesStock[size] ?? 0;
                    const isSelected = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        disabled={stock <= 0}
                        onClick={() => {
                          setSelectedSize(size);
                          setQuantity(1);
                          setSizeError('');
                        }}
                        className={`h-10 rounded-[6px] text-sm font-semibold border transition-colors ${
                          stock <= 0
                            ? 'border-[#EAEAEA] bg-[#F8F8F8] text-[#BBBBBB] line-through cursor-not-allowed'
                            : isSelected
                            ? 'border-[#0284C7] bg-[#E0F4FD] text-[#0369A1] ring-1 ring-[#0284C7]'
                            : 'border-[#DCDCDC] bg-white text-[#0B0D10] hover:border-[#24B3F0]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
                {sizeError && <p className="text-xs text-red-600 mt-1.5">{sizeError}</p>}
              </div>

              {/* Optional Dorsal Personalization */}
              <div className="p-3.5 rounded-[6px] bg-[#F0F9FF] border border-[#BAE6FD] space-y-3">
                <label className="flex items-center justify-between gap-2 text-xs font-medium text-[#0B0D10] cursor-pointer">
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={enablePersonalization}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setEnablePersonalization(checked);
                        if (checked) setActiveView('back');
                      }}
                      className="w-4 h-4 accent-[#0284C7]"
                    />
                    Estampar nombre y dorsal en espalda
                  </span>
                  <span className="text-[#00A650] font-semibold tabular-nums">
                    +{formatUYU(PERSONALIZATION_FEE)}
                  </span>
                </label>

                {enablePersonalization && (
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      maxLength={12}
                      value={customName}
                      onChange={(e) => {
                        setCustomName(e.target.value);
                        setActiveView('back');
                      }}
                      placeholder="Ej: VALVERDE"
                      aria-label="Nombre en la espalda"
                      className="col-span-2 h-9 px-3 rounded bg-white border border-[#CBD5E1] text-xs uppercase text-[#0B0D10] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                    />
                    <input
                      type="text"
                      maxLength={2}
                      value={customNumber}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, '');
                        setCustomNumber(digits);
                        setActiveView('back');
                      }}
                      placeholder="N° 15"
                      aria-label="Número de dorsal"
                      className="h-9 px-3 rounded bg-white border border-[#CBD5E1] text-xs tabular-nums text-[#0B0D10] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                    />
                  </div>
                )}
              </div>

              {/* Quantity Selector */}
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="pdp-qty" className="text-[#0B0D10]">
                  Cantidad:
                </label>
                <select
                  id="pdp-qty"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  disabled={availableStock <= 0}
                  className="bg-white border border-[#DCDCDC] rounded-[6px] px-3 py-1.5 text-sm font-medium text-[#0B0D10] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                >
                  {Array.from({ length: Math.min(6, Math.max(1, availableStock)) }).map((_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {i + 1} {i === 0 ? 'unidad' : 'unidades'}
                    </option>
                  ))}
                </select>
              </div>

              {/* Primary & Secondary CTAs */}
              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="w-full h-12 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-[15px] font-semibold transition-colors"
                >
                  Comprar ahora
                </button>
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="w-full h-12 rounded-[6px] bg-[#E0F4FD] hover:bg-[#CBEBFC] text-[#0369A1] text-[15px] font-semibold transition-colors"
                >
                  Agregar al carrito
                </button>
              </div>

              {/* Trust Guarantees */}
              <div className="space-y-2.5 pt-2 text-xs text-[#52606D]">
                <div className="flex items-start gap-2">
                  <RotateCcw className="w-4 h-4 text-[#52606D] shrink-0 mt-0.5" />
                  <p>
                    <span className="text-[#0284C7] font-semibold">Devolución gratis.</span> Tenés 30
                    días para cambiar de talle desde que recibís la camiseta.
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#52606D] shrink-0 mt-0.5" />
                  <p>
                    <span className="text-[#0284C7] font-semibold">Compra Protegida.</span> Recibí el
                    producto que esperabas o te devolvemos tu dinero.
                  </p>
                </div>
              </div>

              {/* Seller Reputation Box — Official GOLTEX.uy Store */}
              <div className="pt-4 border-t border-[#EEEEEE] space-y-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/assets/aistudio/Meta_AI_goltex_circular_mejorado_20261201_052553_f239042c.png"
                    alt="Tienda Oficial GOLTEX.uy"
                    className="w-11 h-11 rounded-full object-cover shrink-0"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#0B0D10] flex items-center gap-1.5">
                      <span>Tienda Oficial GOLTEX.uy</span>
                      <Award className="w-4 h-4 text-[#0284C7] shrink-0" />
                    </p>
                    <p className="text-xs font-medium text-[#00A650]">MercadoLíder Platinum · Uruguay</p>
                  </div>
                </div>

                {/* 5-segment reputation thermograph */}
                <div className="grid grid-cols-5 gap-1.5" aria-label="Reputación excelente">
                  <span className="h-2 rounded-xs bg-[#FFF0F0]" />
                  <span className="h-2 rounded-xs bg-[#FFF5E8]" />
                  <span className="h-2 rounded-xs bg-[#FFFCDE]" />
                  <span className="h-2 rounded-xs bg-[#F0FAE8]" />
                  <span className="h-2.5 rounded-xs bg-[#00A650] -mt-0.5" />
                </div>

                <div className="grid grid-cols-3 gap-2 text-center pt-1">
                  <div>
                    <p className="text-sm font-semibold text-[#333333] tabular-nums">+10 mil</p>
                    <p className="text-[11px] text-[#666666] leading-tight">Ventas en Uruguay</p>
                  </div>
                  <div className="border-x border-[#EEEEEE] px-1">
                    <p className="text-sm font-semibold text-[#00A650] flex justify-center">
                      <Check className="w-4 h-4" />
                    </p>
                    <p className="text-[11px] text-[#666666] leading-tight">Brinda buena atención</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#00A650] flex justify-center">
                      <Check className="w-4 h-4" />
                    </p>
                    <p className="text-[11px] text-[#666666] leading-tight">Despacha a tiempo</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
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
