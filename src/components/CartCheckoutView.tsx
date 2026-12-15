'use client';
// ./src/components/CartCheckoutView.tsx
import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Store,
  Tag,
  Trash2,
  Truck,
  Wallet,
  Zap,
} from 'lucide-react';
import { CheckoutStep, CompletedOrder, useStore } from '../context/StoreContext';
import {
  ALL_SIZES,
  JerseySize,
  PERSONALIZATION_FEE,
  URUGUAY_DEPARTMENTS,
} from '../services/catalogService';
import {
  calculateInstallment,
  detectCardBrand,
  formatCardNumber,
  formatUYU,
  FREE_SHIPPING_THRESHOLD,
  generateOrderCode,
} from '../utils/formatters';
import { JerseyVisual } from './JerseyVisual';

type PaymentType = 'credito' | 'debito' | 'mercadopago' | 'redes';

const STEP_ITEMS: { id: Exclude<CheckoutStep, 'success'>; number: number; label: string }[] = [
  { id: 'cart', number: 1, label: 'Tu carrito' },
  { id: 'shipping', number: 2, label: 'Envío' },
  { id: 'payment', number: 3, label: 'Pago' },
  { id: 'review', number: 4, label: 'Confirmación' },
];

export function CartCheckoutView() {
  const {
    cart,
    products,
    cartCount,
    cartSubtotal,
    appliedCoupon,
    couponDiscountAmount,
    cartGrandTotal,
    applyCoupon,
    removeCoupon,
    addToCart,
    updateCartQuantity,
    updateCartItemSize,
    removeFromCart,
    clearCart,
    department,
    setDepartment,
    postalCode,
    setPostalCode,
    shippingMethod,
    setShippingMethod,
    shippingOptions,
    selectedShippingOption,
    checkoutStep,
    setCheckoutStep,
    openOrdersPage,
    openProduct,
    goHome,
    lastOrder,
    orderHistory,
    recordCompletedOrder,
    currentUser,
  } = useStore();

  // Coupon state
  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  // Step 2: Shipping details
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [locality, setLocality] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [pickupBranch, setPickupBranch] = useState('Sucursal GOLTEX.uy — Av. 18 de Julio 1450');
  const [shippingError, setShippingError] = useState('');

  useEffect(() => {
    if (!currentUser) return;
    setCustomerName((prev) => prev || currentUser.name);
    setPhone((prev) => prev || currentUser.phone);
    setLocality((prev) => prev || currentUser.locality);
    setStreetAddress((prev) => prev || currentUser.streetAddress);
  }, [currentUser]);

  // Step 3: Payment details
  const [paymentType, setPaymentType] = useState<PaymentType>('credito');
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [installments, setInstallments] = useState(12);
  const [debitBank, setDebitBank] = useState('BROU');
  const [cashNetwork, setCashNetwork] = useState<'Abitab' | 'RedPagos'>('Abitab');
  const [paymentError, setPaymentError] = useState('');

  // Step 4: Processing state
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  const detailedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      const customFee = item.customName || item.customNumber ? PERSONALIZATION_FEE : 0;
      return { ...item, product, unitPrice: product.price + customFee };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const discountedSubtotal = Math.max(0, cartSubtotal - couponDiscountAmount);
  const missingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - discountedSubtotal);
  const freeShippingProgress = Math.min(
    100,
    Math.round((discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  const activeStepIndex =
    checkoutStep === 'success'
      ? 4
      : STEP_ITEMS.findIndex((s) => s.id === checkoutStep);

  const cardBrand = detectCardBrand(cardNumber);
  const lastFourDigits = cardNumber.replace(/\D/g, '').slice(-4) || '4242';

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const result = applyCoupon(couponInput);
    setCouponFeedback(result);
    if (result.ok) setCouponInput('');
  };

  const handleContinueFromCart = () => {
    if (detailedItems.length === 0) return;
    setCheckoutStep('shipping');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContinueFromShipping = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!customerName.trim() || !phone.trim()) {
      setShippingError('Ingresá tu nombre completo y un celular de contacto en Uruguay.');
      return;
    }
    if (shippingMethod !== 'retiro-sucursal' && (!streetAddress.trim() || !locality.trim())) {
      setShippingError('Completá tu calle, número y barrio o localidad para calcular la entrega.');
      return;
    }
    setShippingError('');
    setCheckoutStep('payment');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const fillDemoCard = () => {
    setCardNumber('4532 8810 2940 7714');
    setCardHolder((customerName.trim() || 'MATIAS PRESTES').toUpperCase());
    setCardExpiry('08/29');
    setCardCvv('418');
    setPaymentError('');
  };

  const handleContinueFromPayment = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (paymentType === 'credito' || paymentType === 'debito') {
      const rawDigits = cardNumber.replace(/\D/g, '');
      if (rawDigits.length < 13 || !cardHolder.trim() || cardExpiry.trim().length < 4 || cardCvv.trim().length < 3) {
        setPaymentError('Completá los datos de tu tarjeta (o usá "Cargar datos de prueba" para simular).');
        return;
      }
    }
    setPaymentError('');
    setCheckoutStep('review');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getPaymentSummaryText = (): string => {
    if (paymentType === 'credito') {
      return `${cardBrand} terminada en ${lastFourDigits} · ${installments}x ${calculateInstallment(
        cartGrandTotal,
        installments
      )} sin recargo`;
    }
    if (paymentType === 'debito') {
      return `Débito ${debitBank} terminada en ${lastFourDigits} · Pago en 1 débito`;
    }
    if (paymentType === 'mercadopago') {
      return 'Mercado Pago · Dinero disponible en cuenta';
    }
    return `Efectivo en ${cashNetwork} · Código de cobranza inmediato`;
  };

  const handleConfirmPurchase = () => {
    if (detailedItems.length === 0 || isProcessingPayment) return;
    setIsProcessingPayment(true);

    window.setTimeout(() => {
      const resolvedAddress =
        shippingMethod === 'retiro-sucursal'
          ? department === 'Montevideo'
            ? pickupBranch
            : `Punto Pickit / Agencia DAC — ${department}`
          : `${streetAddress.trim()}, ${locality.trim()}`;

      const order: CompletedOrder = {
        orderCode: generateOrderCode(),
        customerName: customerName.trim() || 'Cliente GOLTEX.uy',
        department,
        postalCode: postalCode.trim() || undefined,
        address: resolvedAddress,
        shippingTitle: selectedShippingOption.title,
        shippingEta: selectedShippingOption.eta,
        shippingCost: selectedShippingOption.cost,
        isFull: Boolean(selectedShippingOption.isFull),
        paymentMethod: getPaymentSummaryText(),
        installments: paymentType === 'credito' ? installments : 1,
        subtotal: cartSubtotal,
        discountAmount: couponDiscountAmount,
        total: cartGrandTotal,
        itemsCount: cartCount,
        items: detailedItems.map((item) => ({
          productId: item.product.id,
          title: item.product.title,
          team: item.product.team,
          size: item.size,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          customLabel:
            item.customName || item.customNumber
              ? `${item.customName || ''} #${item.customNumber || ''}`.trim()
              : undefined,
        })),
        createdAt: new Date().toLocaleString('es-UY', {
          day: '2-digit',
          month: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      recordCompletedOrder(order);
      clearCart();
      setIsProcessingPayment(false);
      setCheckoutStep('success');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 850);
  };

  const handleExpiryChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length > 2) {
      setCardExpiry(`${digits.slice(0, 2)}/${digits.slice(2)}`);
    } else {
      setCardExpiry(digits);
    }
  };

  const suggestedProducts = products.slice(0, 3);

  return (
    <main className="max-w-[1200px] mx-auto px-4 py-6">
      {/* Top Return & Mercado Libre Stepper Bar */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <button
          type="button"
          onClick={goHome}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0284C7] hover:underline self-start"
        >
          <ArrowLeft className="w-4 h-4" />
          Seguir comprando en GOLTEX.uy
        </button>

        {/* Stepper Indicator */}
        {checkoutStep !== 'success' && (
          <nav aria-label="Pasos de la compra" className="flex items-center gap-2 sm:gap-3 overflow-x-auto">
            {STEP_ITEMS.map((stepItem, index) => {
              const isCurrent = checkoutStep === stepItem.id;
              const isCompleted = index < activeStepIndex;
              const canJumpBack = isCompleted && detailedItems.length > 0;

              return (
                <React.Fragment key={stepItem.id}>
                  <button
                    type="button"
                    disabled={!canJumpBack}
                    onClick={() => canJumpBack && setCheckoutStep(stepItem.id)}
                    className={`flex items-center gap-2 text-xs sm:text-sm whitespace-nowrap transition-colors ${
                      isCurrent
                        ? 'font-bold text-[#0B0D10]'
                        : isCompleted
                        ? 'font-medium text-[#0284C7] hover:underline'
                        : 'text-[#64748B] cursor-default'
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        isCurrent
                          ? 'bg-[#24B3F0] text-[#0B0D10]'
                          : isCompleted
                          ? 'bg-[#00A650] text-white'
                          : 'bg-[#CBD5E1] text-[#475569]'
                      }`}
                    >
                      {isCompleted ? <Check className="w-3.5 h-3.5" /> : stepItem.number}
                    </span>
                    <span>{stepItem.label}</span>
                  </button>
                  {index < STEP_ITEMS.length - 1 && (
                    <span className="w-4 sm:w-8 h-[2px] bg-[#CBD5E1] shrink-0" aria-hidden="true" />
                  )}
                </React.Fragment>
              );
            })}
          </nav>
        )}
      </div>

      {/* STEP 5: ORDER APPROVED / SUCCESS */}
      {checkoutStep === 'success' && lastOrder ? (
        <div className="max-w-[820px] mx-auto space-y-6">
          {/* Iconic Approval Banner */}
          <div className="bg-white rounded-[8px] shadow-[0_1px_3px_rgba(0,0,0,0.12)] overflow-hidden">
            <div className="bg-[#00A650] px-6 py-7 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-white p-1 shrink-0 shadow-sm">
                  <img
                    src="/assets/aistudio/Meta_AI_goltex_circular_mejorado_20261201_052553_f239042c.png"
                    alt="GOLTEX.uy"
                    className="w-full h-full rounded-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-xs font-medium text-white/90 uppercase tracking-wide">
                    Compra aprobada · Orden #{lastOrder.orderCode}
                  </p>
                  <h1 className="text-2xl font-bold leading-tight mt-0.5">
                    ¡Excelente compra, {lastOrder.customerName.split(' ')[0]}!
                  </h1>
                  <p className="text-sm text-white/95 mt-1">{lastOrder.shippingEta}</p>
                </div>
              </div>
              <CheckCircle2 className="w-11 h-11 text-white/90 shrink-0 hidden sm:block" />
            </div>

            {/* Order Progress Track */}
            <div className="p-6 border-b border-[#E2E8F0]">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="flex items-center gap-2.5 text-[#00A650] font-semibold">
                  <span className="w-6 h-6 rounded-full bg-[#00A650] text-white flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span>Pago acreditado</span>
                </div>
                <div className="flex items-center gap-2.5 text-[#0284C7] font-semibold">
                  <span className="w-6 h-6 rounded-full bg-[#E0F4FD] border border-[#0284C7] text-[#0284C7] flex items-center justify-center shrink-0">
                    <Package className="w-3.5 h-3.5" />
                  </span>
                  <span>Preparando en depósito Full</span>
                </div>
                <div className="flex items-center gap-2.5 text-[#64748B]">
                  <span className="w-6 h-6 rounded-full bg-[#F1F5F9] text-[#64748B] flex items-center justify-center shrink-0">
                    <Truck className="w-3.5 h-3.5" />
                  </span>
                  <span>Entrega en {lastOrder.department}</span>
                </div>
              </div>
            </div>

            {/* Delivery & Payment Receipt Details */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 border-b border-[#E2E8F0] text-sm">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[#64748B] uppercase tracking-wide">
                  Envío y entrega
                </p>
                <p className="font-semibold text-[#0B0D10]">{lastOrder.shippingTitle}</p>
                <p className="text-[#52606D]">
                  {lastOrder.address}, {lastOrder.department}
                  {lastOrder.postalCode ? ` (CP ${lastOrder.postalCode})` : ''}
                </p>
                <p className="text-xs font-semibold text-[#00A650]">{lastOrder.shippingEta}</p>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[#64748B] uppercase tracking-wide">
                  Detalle del pago
                </p>
                <p className="font-semibold text-[#0B0D10]">{lastOrder.paymentMethod}</p>
                <p className="text-[#52606D] tabular-nums">
                  Productos: {formatUYU(lastOrder.subtotal)}
                  {lastOrder.discountAmount > 0 ? ` · Descuento: -${formatUYU(lastOrder.discountAmount)}` : ''}
                  {' · '}Envío: {lastOrder.shippingCost === 0 ? 'Gratis' : formatUYU(lastOrder.shippingCost)}
                </p>
                <p className="text-base font-bold text-[#0B0D10] tabular-nums">
                  Total abonado: {formatUYU(lastOrder.total)}
                </p>
              </div>
            </div>

            {/* Items Purchased */}
            <div className="p-6 space-y-3">
              <p className="text-xs font-semibold text-[#64748B] uppercase tracking-wide">
                Camisetas incluidas ({lastOrder.itemsCount})
              </p>
              <div className="divide-y divide-[#F1F5F9]">
                {lastOrder.items.map((item, i) => (
                  <div key={`${item.title}-${i}`} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                    <div className="min-w-0">
                      <p className="font-medium text-[#0B0D10] truncate">{item.title}</p>
                      <p className="text-xs text-[#52606D]">
                        Talle {item.size} · Cantidad: {item.quantity}
                        {item.customLabel ? ` · Estampado: ${item.customLabel}` : ''}
                      </p>
                    </div>
                    <span className="font-semibold text-[#0B0D10] tabular-nums whitespace-nowrap">
                      {formatUYU(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openOrdersPage(lastOrder.orderCode)}
                  className="px-6 py-2.5 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors inline-flex items-center gap-2"
                >
                  <Zap className="w-4 h-4 fill-white" />
                  Seguir mi Envío Full
                </button>
                <button
                  type="button"
                  onClick={goHome}
                  className="px-5 py-2.5 rounded-[6px] bg-[#E0F4FD] hover:bg-[#CBEBFC] text-[#0369A1] text-sm font-semibold transition-colors"
                >
                  Seguir comprando camisetas
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : detailedItems.length === 0 ? (
        /* EMPTY CART VIEW WITH QUICK-ADD SUGGESTIONS */
        <div className="space-y-8">
          <div className="bg-white rounded-[8px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] px-6 py-12 text-center">
            <ShoppingBag className="w-14 h-14 text-[#CBD5E1] mx-auto mb-3" />
            <h1 className="text-xl font-semibold text-[#0B0D10]">Tu carrito está vacío</h1>
            <p className="text-sm text-[#52606D] mt-1.5 max-w-md mx-auto">
              Sumá camisetas oficiales de Uruguay, Peñarol, Nacional o clubes europeos para calcular el costo de envío a tu departamento y pagar hasta en 12 cuotas sin recargo.
            </p>
            <button
              type="button"
              onClick={goHome}
              className="mt-5 px-6 py-2.5 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors"
            >
              Descubrir camisetas en GOLTEX.uy
            </button>
          </div>

          {/* Quick-Add Popular Jerseys */}
          <section>
            <h2 className="text-lg font-semibold text-[#0B0D10] mb-4">
              Agregá rápido las más vendidas
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {suggestedProducts.map((product) => (
                <div
                  key={product.id}
                  className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-4 flex items-center gap-3.5"
                >
                  <button
                    type="button"
                    onClick={() => openProduct(product.id)}
                    className="w-20 h-20 rounded border border-[#E2E8F0] overflow-hidden shrink-0 bg-white"
                  >
                    <JerseyVisual product={product} />
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-[#0B0D10] line-clamp-2">{product.title}</p>
                    <p className="text-base font-semibold text-[#0B0D10] mt-1 tabular-nums">
                      {formatUYU(product.price)}
                    </p>
                    <button
                      type="button"
                      onClick={() => addToCart(product.id, 'L', 1, '', '', false)}
                      className="mt-2 px-3 py-1 rounded-[4px] bg-[#E0F4FD] hover:bg-[#CBEBFC] text-[#0369A1] text-xs font-semibold transition-colors"
                    >
                      + Agregar (Talle L)
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Past Simulated Orders History */}
          {orderHistory.length > 0 && (
            <section className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="text-base font-semibold text-[#0B0D10]">
                  Tus compras recientes en GOLTEX.uy
                </h2>
                <button
                  type="button"
                  onClick={() => openOrdersPage()}
                  className="text-xs font-semibold text-[#0284C7] hover:underline"
                >
                  Ver historial y seguimiento
                </button>
              </div>
              <div className="divide-y divide-[#F1F5F9]">
                {orderHistory.slice(0, 4).map((ord) => (
                  <div key={ord.orderCode} className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <div>
                      <p className="font-semibold text-[#0B0D10]">
                        Orden #{ord.orderCode} · <span className="text-[#00A650]">Aprobada</span>
                      </p>
                      <p className="text-xs text-[#52606D]">
                        {ord.itemsCount} {ord.itemsCount === 1 ? 'camiseta' : 'camisetas'} · {ord.department} · {ord.createdAt}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-semibold text-[#0B0D10] tabular-nums">{formatUYU(ord.total)}</span>
                      <button
                        type="button"
                        onClick={() => openOrdersPage(ord.orderCode)}
                        className="text-xs font-semibold text-[#0284C7] hover:underline"
                      >
                        Seguir envío
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        /* MAIN TWO-COLUMN MERCADO LIBRE CART & STEP-BY-STEP CHECKOUT */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN (8 cols): Active Step Content */}
          <div className="lg:col-span-8 space-y-5">
            {/* ==================== STEP 1: INTERACTIVE CART + SHIPPING CALCULATOR ==================== */}
            {checkoutStep === 'cart' && (
              <>
                {/* Grouped Seller Products Card */}
                <section className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <img
                        src="/assets/aistudio/Meta_AI_goltex_circular_mejorado_20261201_052553_f239042c.png"
                        alt="GOLTEX.uy"
                        className="w-7 h-7 rounded-full object-cover shrink-0"
                      />
                      <span className="text-sm font-semibold text-[#0B0D10]">
                        Productos de Tienda Oficial GOLTEX.uy
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold italic text-[#00A650]">
                      <Zap className="w-3.5 h-3.5 fill-[#00A650]" />
                      FULL
                    </span>
                  </div>

                  {/* Item Rows */}
                  <div className="divide-y divide-[#E2E8F0]">
                    {detailedItems.map((item) => {
                      const availableSizes = ALL_SIZES.filter((s) => (item.product.sizesStock[s] ?? 0) > 0);
                      return (
                        <div key={item.key} className="p-5 flex flex-col sm:flex-row gap-4">
                          <button
                            type="button"
                            onClick={() => openProduct(item.product.id)}
                            className="w-24 h-24 rounded-[6px] border border-[#E2E8F0] overflow-hidden shrink-0 bg-white self-start"
                          >
                            <JerseyVisual product={item.product} />
                          </button>

                          <div className="flex-1 min-w-0 space-y-2">
                            <div className="flex items-start justify-between gap-3">
                              <button
                                type="button"
                                onClick={() => openProduct(item.product.id)}
                                className="text-left text-[15px] font-medium text-[#0B0D10] hover:text-[#0284C7] leading-snug"
                              >
                                {item.product.title}
                              </button>
                              <div className="text-right shrink-0">
                                <p className="text-lg font-semibold text-[#0B0D10] tabular-nums">
                                  {formatUYU(item.unitPrice * item.quantity)}
                                </p>
                                {item.quantity > 1 && (
                                  <p className="text-[11px] text-[#64748B] tabular-nums">
                                    {formatUYU(item.unitPrice)} c/u
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Inline Size Selector & Custom Dorsal Info */}
                            <div className="flex flex-wrap items-center gap-4 text-xs text-[#52606D]">
                              <label className="inline-flex items-center gap-1.5">
                                <span>Talle:</span>
                                <select
                                  value={item.size}
                                  onChange={(e) =>
                                    updateCartItemSize(item.key, e.target.value as JerseySize)
                                  }
                                  aria-label={`Cambiar talle de ${item.product.title}`}
                                  className="bg-[#F8FAFC] border border-[#CBD5E1] rounded px-2 py-0.5 font-semibold text-[#0B0D10] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                                >
                                  {availableSizes.map((sz) => (
                                    <option key={sz} value={sz}>
                                      {sz}
                                    </option>
                                  ))}
                                </select>
                              </label>

                              {(item.customName || item.customNumber) && (
                                <span className="text-[#0284C7] font-medium">
                                  Dorsal estampado: {item.customName || ''} #{item.customNumber || ''} (+
                                  {formatUYU(PERSONALIZATION_FEE)})
                                </span>
                              )}
                            </div>

                            {/* Quantity Stepper + Remove */}
                            <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <div className="inline-flex items-center border border-[#CBD5E1] rounded-[6px] bg-white">
                                  <button
                                    type="button"
                                    onClick={() => updateCartQuantity(item.key, -1)}
                                    aria-label="Restar unidad"
                                    className="w-8 h-8 flex items-center justify-center text-[#0284C7] hover:bg-[#F0F9FF]"
                                  >
                                    <Minus className="w-3.5 h-3.5" />
                                  </button>
                                  <span className="w-8 text-center text-sm font-semibold tabular-nums">
                                    {item.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => updateCartQuantity(item.key, 1)}
                                    aria-label="Sumar unidad"
                                    className="w-8 h-8 flex items-center justify-center text-[#0284C7] hover:bg-[#F0F9FF]"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                                <span className="text-xs text-[#64748B] tabular-nums">
                                  {item.product.sizesStock[item.size] ?? 5} disponibles
                                </span>
                              </div>

                              <button
                                type="button"
                                onClick={() => removeFromCart(item.key)}
                                className="inline-flex items-center gap-1 text-xs font-medium text-[#0284C7] hover:text-red-600 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Eliminar
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Free Shipping Progress Bar inside Seller Card */}
                  <div className="px-5 py-4 bg-[#F8FAFC] border-t border-[#E2E8F0] space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#0B0D10]">
                        {missingForFreeShipping === 0 ? (
                          <span className="text-[#00A650] font-semibold">
                            ¡Beneficio desbloqueado! Tenés Envío Full gratis a domicilio en {department}.
                          </span>
                        ) : (
                          <>
                            Te faltan{' '}
                            <strong className="text-[#0284C7] tabular-nums">
                              {formatUYU(missingForFreeShipping)}
                            </strong>{' '}
                            para Envío Full gratis a domicilio (o retirás gratis en sucursal).
                          </>
                        )}
                      </span>
                      <span className="font-semibold text-[#00A650] tabular-nums">
                        {freeShippingProgress}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
                      <div
                        className="h-full bg-[#00A650] transition-all duration-300"
                        style={{ width: `${freeShippingProgress}%` }}
                      />
                    </div>
                  </div>
                </section>

                {/* Interactive Shipping Calculator Card */}
                <section className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Truck className="w-5 h-5 text-[#0284C7]" />
                      <h2 className="text-base font-semibold text-[#0B0D10]">
                        Calculá el costo y plazo de envío en Uruguay
                      </h2>
                    </div>
                    <span className="text-xs text-[#52606D]">
                      Gratis desde {formatUYU(FREE_SHIPPING_THRESHOLD)}
                    </span>
                  </div>

                  {/* Department + Postal Code Controls */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label htmlFor="calc-dept" className="block text-xs font-medium text-[#52606D] mb-1">
                        Departamento de entrega
                      </label>
                      <select
                        id="calc-dept"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] bg-white text-sm font-medium text-[#0B0D10] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                      >
                        {URUGUAY_DEPARTMENTS.map((dep) => (
                          <option key={dep} value={dep}>
                            {dep}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="calc-cp" className="block text-xs font-medium text-[#52606D] mb-1">
                        Código Postal (opcional)
                      </label>
                      <input
                        id="calc-cp"
                        type="text"
                        maxLength={5}
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value.replace(/\D/g, ''))}
                        placeholder="Ej: 11100"
                        className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm tabular-nums text-[#0B0D10] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                      />
                    </div>
                  </div>

                  {/* Live Calculated Shipping Options */}
                  <div className="space-y-2.5">
                    {shippingOptions.map((opt) => {
                      const isSelected = shippingMethod === opt.id;
                      return (
                        <label
                          key={opt.id}
                          className={`flex items-start justify-between gap-3 p-3.5 rounded-[6px] border cursor-pointer transition-colors ${
                            isSelected
                              ? 'border-[#0284C7] bg-[#F0F9FF]'
                              : 'border-[#E2E8F0] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          <span className="flex items-start gap-3">
                            <input
                              type="radio"
                              name="cartShippingMethod"
                              checked={isSelected}
                              onChange={() => setShippingMethod(opt.id)}
                              className="mt-1 accent-[#0284C7]"
                            />
                            <span>
                              <span className="flex items-center gap-1.5 text-sm font-semibold text-[#0B0D10]">
                                <span>{opt.title}</span>
                                {opt.isFull && (
                                  <span className="inline-flex items-center text-xs font-extrabold italic text-[#00A650]">
                                    <Zap className="w-3 h-3 fill-[#00A650]" />
                                    FULL
                                  </span>
                                )}
                              </span>
                              <span className="block text-xs text-[#52606D] mt-0.5">{opt.subtitle}</span>
                              <span className="block text-xs font-semibold text-[#00A650] mt-1">
                                {opt.eta}
                              </span>
                            </span>
                          </span>
                          <span className="text-right shrink-0 tabular-nums">
                            {opt.cost === 0 ? (
                              <>
                                <span className="block text-sm font-bold text-[#00A650]">Gratis</span>
                                {opt.baseCost > 0 && (
                                  <span className="block text-[11px] text-[#94A3B8] line-through">
                                    {formatUYU(opt.baseCost)}
                                  </span>
                                )}
                              </>
                            ) : (
                              <span className="text-sm font-semibold text-[#0B0D10]">
                                {formatUYU(opt.cost)}
                              </span>
                            )}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </section>

                {/* Promo Coupon Card */}
                <section className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Tag className="w-4 h-4 text-[#0284C7]" />
                    <h2 className="text-sm font-semibold text-[#0B0D10]">
                      ¿Tenés un cupón de descuento?
                    </h2>
                    <span className="text-xs text-[#64748B]">(Probá GOLTEX10 o CELESTE15)</span>
                  </div>

                  {appliedCoupon ? (
                    <div className="flex items-center justify-between p-3 rounded-[6px] bg-[#F0FDF4] border border-[#BBF7D0] text-xs">
                      <span className="font-semibold text-[#15803D]">
                        Cupón {appliedCoupon} aplicado (-{formatUYU(couponDiscountAmount)})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          removeCoupon();
                          setCouponFeedback(null);
                        }}
                        className="font-semibold text-[#0284C7] hover:underline"
                      >
                        Quitar
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyCoupon} className="flex flex-col sm:flex-row gap-2.5">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Ingresá tu cupón (ej: GOLTEX10)"
                        className="flex-1 h-10 px-3.5 rounded-[6px] border border-[#CBD5E1] text-sm uppercase text-[#0B0D10] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                      />
                      <button
                        type="submit"
                        className="h-10 px-5 rounded-[6px] bg-[#E0F4FD] hover:bg-[#CBEBFC] text-[#0369A1] text-sm font-semibold transition-colors whitespace-nowrap"
                      >
                        Aplicar cupón
                      </button>
                    </form>
                  )}

                  {couponFeedback && !appliedCoupon && (
                    <p
                      className={`text-xs mt-2 ${
                        couponFeedback.ok ? 'text-[#00A650]' : 'text-red-600'
                      }`}
                    >
                      {couponFeedback.message}
                    </p>
                  )}
                </section>
              </>
            )}

            {/* ==================== STEP 2: SHIPPING & DELIVERY FORM ==================== */}
            {checkoutStep === 'shipping' && (
              <form
                id="checkout-shipping-form"
                onSubmit={handleContinueFromShipping}
                className="space-y-5"
              >
                <section className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-6 space-y-4">
                  <h1 className="text-xl font-semibold text-[#0B0D10]">Elegí la forma de entrega</h1>

                  <div className="space-y-3">
                    {shippingOptions.map((opt) => {
                      const isSelected = shippingMethod === opt.id;
                      return (
                        <label
                          key={opt.id}
                          className={`flex items-start justify-between gap-3 p-4 rounded-[6px] border cursor-pointer transition-colors ${
                            isSelected
                              ? 'border-[#0284C7] bg-[#F0F9FF] ring-1 ring-[#0284C7]'
                              : 'border-[#E2E8F0] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          <span className="flex items-start gap-3">
                            <input
                              type="radio"
                              name="checkoutShippingMethod"
                              checked={isSelected}
                              onChange={() => setShippingMethod(opt.id)}
                              className="mt-1 accent-[#0284C7]"
                            />
                            <span>
                              <span className="flex items-center gap-1.5 text-sm font-semibold text-[#0B0D10]">
                                <span>{opt.title}</span>
                                {opt.isFull && (
                                  <span className="inline-flex items-center text-xs font-extrabold italic text-[#00A650]">
                                    <Zap className="w-3 h-3 fill-[#00A650]" />
                                    FULL
                                  </span>
                                )}
                              </span>
                              <span className="block text-xs text-[#52606D] mt-0.5">{opt.subtitle}</span>
                              <span className="block text-xs font-semibold text-[#00A650] mt-1">
                                {opt.eta}
                              </span>
                            </span>
                          </span>
                          <span className="text-sm font-bold tabular-nums shrink-0">
                            {opt.cost === 0 ? (
                              <span className="text-[#00A650]">Gratis</span>
                            ) : (
                              <span className="text-[#0B0D10]">{formatUYU(opt.cost)}</span>
                            )}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </section>

                <section className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-6 space-y-4">
                  <div className="flex items-center gap-2">
                    {shippingMethod === 'retiro-sucursal' ? (
                      <Store className="w-5 h-5 text-[#0284C7]" />
                    ) : (
                      <MapPin className="w-5 h-5 text-[#0284C7]" />
                    )}
                    <h2 className="text-base font-semibold text-[#0B0D10]">
                      {shippingMethod === 'retiro-sucursal'
                        ? 'Datos de quien retira'
                        : 'Dirección de envío en Uruguay'}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="ship-name" className="block text-xs font-medium text-[#52606D] mb-1">
                        Nombre y apellido
                      </label>
                      <input
                        id="ship-name"
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Ej: Matías Prestes"
                        className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                      />
                    </div>
                    <div>
                      <label htmlFor="ship-phone" className="block text-xs font-medium text-[#52606D] mb-1">
                        Celular de contacto (Uruguay)
                      </label>
                      <input
                        id="ship-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="099 123 456"
                        className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                      />
                    </div>

                    <div>
                      <label htmlFor="ship-dept" className="block text-xs font-medium text-[#52606D] mb-1">
                        Departamento
                      </label>
                      <select
                        id="ship-dept"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                      >
                        {URUGUAY_DEPARTMENTS.map((dep) => (
                          <option key={dep} value={dep}>
                            {dep}
                          </option>
                        ))}
                      </select>
                    </div>

                    {shippingMethod === 'retiro-sucursal' ? (
                      <div>
                        <label htmlFor="ship-branch" className="block text-xs font-medium text-[#52606D] mb-1">
                          Punto de retiro
                        </label>
                        <select
                          id="ship-branch"
                          value={pickupBranch}
                          onChange={(e) => setPickupBranch(e.target.value)}
                          className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                        >
                          <option value="Sucursal GOLTEX.uy — Av. 18 de Julio 1450">
                            Sucursal GOLTEX.uy — Av. 18 de Julio 1450
                          </option>
                          <option value="Punto Pickit Pocitos — 21 de Setiembre 2840">
                            Punto Pickit Pocitos — 21 de Setiembre 2840
                          </option>
                          <option value={`Agencia DAC Central — ${department}`}>
                            Agencia DAC Central — {department}
                          </option>
                        </select>
                      </div>
                    ) : (
                      <>
                        <div>
                          <label htmlFor="ship-cp" className="block text-xs font-medium text-[#52606D] mb-1">
                            Código Postal
                          </label>
                          <input
                            id="ship-cp"
                            type="text"
                            maxLength={5}
                            value={postalCode}
                            onChange={(e) => setPostalCode(e.target.value.replace(/\D/g, ''))}
                            placeholder="11100"
                            className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                          />
                        </div>

                        <div>
                          <label htmlFor="ship-loc" className="block text-xs font-medium text-[#52606D] mb-1">
                            Barrio o localidad
                          </label>
                          <input
                            id="ship-loc"
                            type="text"
                            required
                            value={locality}
                            onChange={(e) => setLocality(e.target.value)}
                            placeholder="Ej: Pocitos / Centro / Punta del Este"
                            className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                          />
                        </div>

                        <div>
                          <label htmlFor="ship-street" className="block text-xs font-medium text-[#52606D] mb-1">
                            Calle, número y apartamento
                          </label>
                          <input
                            id="ship-street"
                            type="text"
                            required
                            value={streetAddress}
                            onChange={(e) => setStreetAddress(e.target.value)}
                            placeholder="Ej: Av. Brasil 2560, Apto 401"
                            className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label htmlFor="ship-notes" className="block text-xs font-medium text-[#52606D] mb-1">
                            Referencias adicionales (opcional)
                          </label>
                          <input
                            id="ship-notes"
                            type="text"
                            value={deliveryNotes}
                            onChange={(e) => setDeliveryNotes(e.target.value)}
                            placeholder="Ej: Portón negro, tocar timbre 401 o dejar en portería"
                            className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                          />
                        </div>
                      </>
                    )}
                  </div>

                  {shippingError && <p className="text-xs font-medium text-red-600">{shippingError}</p>}

                  <div className="pt-2 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setCheckoutStep('cart')}
                      className="text-sm font-semibold text-[#0284C7] hover:underline"
                    >
                      Volver al carrito
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors"
                    >
                      Continuar al pago
                    </button>
                  </div>
                </section>
              </form>
            )}

            {/* ==================== STEP 3: PAYMENT METHOD & INSTALLMENTS ==================== */}
            {checkoutStep === 'payment' && (
              <form
                id="checkout-payment-form"
                onSubmit={handleContinueFromPayment}
                className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-6 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h1 className="text-xl font-semibold text-[#0B0D10]">¿Cómo querés pagar?</h1>
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#00A650] font-semibold">
                    <Lock className="w-3.5 h-3.5" />
                    Pago simulado 100% seguro
                  </span>
                </div>

                {/* Payment Radio Options */}
                <div className="space-y-3">
                  {[
                    {
                      id: 'credito' as PaymentType,
                      icon: CreditCard,
                      title: 'Tarjeta de crédito (OCA, Visa, Mastercard, Itaú, Santander)',
                      subtitle: 'Hasta 12 cuotas sin recargo en pesos uruguayos ($U)',
                    },
                    {
                      id: 'debito' as PaymentType,
                      icon: CreditCard,
                      title: 'Tarjeta de débito (BROU, Itaú, Santander, Prex)',
                      subtitle: 'Acreditación instantánea en un pago',
                    },
                    {
                      id: 'mercadopago' as PaymentType,
                      icon: Wallet,
                      title: 'Dinero en cuenta Mercado Pago',
                      subtitle: 'Pago inmediato sin ingresar tarjetas',
                    },
                    {
                      id: 'redes' as PaymentType,
                      icon: Store,
                      title: 'Efectivo en Abitab o RedPagos',
                      subtitle: 'Generamos tu código de pago al confirmar la compra',
                    },
                  ].map((option) => {
                    const Icon = option.icon;
                    const isSelected = paymentType === option.id;
                    return (
                      <label
                        key={option.id}
                        className={`flex items-start gap-3 p-4 rounded-[6px] border cursor-pointer transition-colors ${
                          isSelected
                            ? 'border-[#0284C7] bg-[#F0F9FF] ring-1 ring-[#0284C7]'
                            : 'border-[#E2E8F0] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentOption"
                          checked={isSelected}
                          onChange={() => {
                            setPaymentType(option.id);
                            setPaymentError('');
                          }}
                          className="mt-1 accent-[#0284C7]"
                        />
                        <span className="w-9 h-9 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center text-[#0284C7] shrink-0">
                          <Icon className="w-4 h-4" />
                        </span>
                        <span>
                          <span className="block text-sm font-semibold text-[#0B0D10]">
                            {option.title}
                          </span>
                          <span className="block text-xs text-[#52606D] mt-0.5">{option.subtitle}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>

                {/* Credit or Debit Card Interactive Form + Visual Preview */}
                {(paymentType === 'credito' || paymentType === 'debito') && (
                  <div className="p-5 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#0B0D10]">
                        Datos de tu tarjeta de {paymentType === 'credito' ? 'crédito' : 'débito'}
                      </p>
                      <button
                        type="button"
                        onClick={fillDemoCard}
                        className="text-xs font-semibold text-[#0284C7] hover:underline"
                      >
                        Cargar datos de prueba
                      </button>
                    </div>

                    {/* Visual Card Mockup */}
                    <div className="max-w-[340px] rounded-[10px] p-5 bg-gradient-to-br from-[#0B0D10] via-[#172536] to-[#0284C7] text-white shadow-md space-y-5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold tracking-wider uppercase text-[#24B3F0]">
                          {paymentType === 'credito' ? cardBrand : `${debitBank} Débito`}
                        </span>
                        <span className="w-8 h-5 rounded-xs bg-[#E2E8F0]/30 border border-white/30" />
                      </div>
                      <p className="font-mono text-base tracking-[0.16em] tabular-nums">
                        {cardNumber || '•••• •••• •••• ••••'}
                      </p>
                      <div className="flex items-end justify-between text-[11px] uppercase tracking-wider text-white/80">
                        <span className="truncate max-w-[190px]">
                          {cardHolder || 'TITULAR DE LA TARJETA'}
                        </span>
                        <span className="tabular-nums">{cardExpiry || 'MM/AA'}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="sm:col-span-2">
                        <label htmlFor="card-num" className="block text-xs font-medium text-[#52606D] mb-1">
                          Número de tarjeta
                        </label>
                        <input
                          id="card-num"
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                          placeholder="4532 8810 2940 7714"
                          className="w-full h-10 px-3 rounded-[6px] bg-white border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="card-holder" className="block text-xs font-medium text-[#52606D] mb-1">
                          Nombre y apellido como figura en la tarjeta
                        </label>
                        <input
                          id="card-holder"
                          type="text"
                          value={cardHolder}
                          onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                          placeholder="MATIAS PRESTES"
                          className="w-full h-10 px-3 rounded-[6px] bg-white border border-[#CBD5E1] text-sm uppercase focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                        />
                      </div>

                      <div>
                        <label htmlFor="card-exp" className="block text-xs font-medium text-[#52606D] mb-1">
                          Fecha de vencimiento
                        </label>
                        <input
                          id="card-exp"
                          type="text"
                          value={cardExpiry}
                          onChange={(e) => handleExpiryChange(e.target.value)}
                          placeholder="08/29"
                          className="w-full h-10 px-3 rounded-[6px] bg-white border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                        />
                      </div>

                      <div>
                        <label htmlFor="card-cvv" className="block text-xs font-medium text-[#52606D] mb-1">
                          Código de seguridad (CVV)
                        </label>
                        <input
                          id="card-cvv"
                          type="text"
                          maxLength={4}
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                          placeholder="418"
                          className="w-full h-10 px-3 rounded-[6px] bg-white border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                        />
                      </div>

                      {paymentType === 'credito' ? (
                        <div className="sm:col-span-2">
                          <label htmlFor="pay-inst" className="block text-xs font-medium text-[#52606D] mb-1">
                            Cantidad de cuotas sin recargo
                          </label>
                          <select
                            id="pay-inst"
                            value={installments}
                            onChange={(e) => setInstallments(Number(e.target.value))}
                            className="w-full h-10 px-3 rounded-[6px] bg-white border border-[#CBD5E1] text-sm font-medium text-[#0B0D10] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                          >
                            {[1, 3, 6, 10, 12].map((n) => (
                              <option key={n} value={n}>
                                {n} {n === 1 ? 'cuota' : 'cuotas'} de {calculateInstallment(cartGrandTotal, n)} sin recargo ({formatUYU(cartGrandTotal)})
                              </option>
                            ))}
                          </select>
                        </div>
                      ) : (
                        <div className="sm:col-span-2">
                          <label htmlFor="pay-bank" className="block text-xs font-medium text-[#52606D] mb-1">
                            Banco emisor en Uruguay
                          </label>
                          <select
                            id="pay-bank"
                            value={debitBank}
                            onChange={(e) => setDebitBank(e.target.value)}
                            className="w-full h-10 px-3 rounded-[6px] bg-white border border-[#CBD5E1] text-sm font-medium text-[#0B0D10] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                          >
                            <option value="BROU">Banco República (BROU)</option>
                            <option value="Itaú">Banco Itaú Uruguay</option>
                            <option value="Santander">Banco Santander</option>
                            <option value="BBVA">BBVA Uruguay</option>
                            <option value="Prex">Prex Uruguay</option>
                          </select>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Cash Networks Sub-selector */}
                {paymentType === 'redes' && (
                  <div className="p-4 rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
                    <p className="text-xs font-semibold text-[#0B0D10]">Elegí tu red de cobranza:</p>
                    <div className="grid grid-cols-2 gap-3">
                      {(['Abitab', 'RedPagos'] as const).map((net) => (
                        <button
                          key={net}
                          type="button"
                          onClick={() => setCashNetwork(net)}
                          className={`h-11 rounded-[6px] border text-sm font-semibold transition-colors ${
                            cashNetwork === net
                              ? 'border-[#0284C7] bg-[#E0F4FD] text-[#0369A1]'
                              : 'border-[#CBD5E1] bg-white text-[#0B0D10] hover:bg-[#F1F5F9]'
                          }`}
                        >
                          {net}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {paymentError && <p className="text-xs font-medium text-red-600">{paymentError}</p>}

                <div className="pt-2 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('shipping')}
                    className="text-sm font-semibold text-[#0284C7] hover:underline"
                  >
                    Volver a envío
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors"
                  >
                    Revisar compra
                  </button>
                </div>
              </form>
            )}

            {/* ==================== STEP 4: REVIEW & CONFIRM ==================== */}
            {checkoutStep === 'review' && (
              <div className="space-y-4">
                <div className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-6 space-y-5">
                  <h1 className="text-xl font-semibold text-[#0B0D10]">Revisá y confirmá tu compra</h1>

                  {/* Delivery Review */}
                  <div className="p-4 rounded-[6px] border border-[#E2E8F0] flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <Truck className="w-5 h-5 text-[#0284C7] shrink-0 mt-0.5" />
                      <div className="text-sm space-y-0.5">
                        <p className="font-semibold text-[#0B0D10]">{selectedShippingOption.title}</p>
                        <p className="text-xs text-[#52606D]">
                          {shippingMethod === 'retiro-sucursal'
                            ? department === 'Montevideo'
                              ? pickupBranch
                              : `Punto Pickit / Agencia DAC — ${department}`
                            : `${streetAddress}, ${locality}, ${department}${
                                postalCode ? ` (CP ${postalCode})` : ''
                              }`}
                        </p>
                        <p className="text-xs text-[#52606D]">
                          Recibe: {customerName} · Tel: {phone}
                        </p>
                        <p className="text-xs font-semibold text-[#00A650]">
                          {selectedShippingOption.eta} ·{' '}
                          {selectedShippingOption.cost === 0
                            ? 'Envío gratis'
                            : formatUYU(selectedShippingOption.cost)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCheckoutStep('shipping')}
                      className="text-xs font-semibold text-[#0284C7] hover:underline shrink-0"
                    >
                      Modificar
                    </button>
                  </div>

                  {/* Payment Review */}
                  <div className="p-4 rounded-[6px] border border-[#E2E8F0] flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <CreditCard className="w-5 h-5 text-[#0284C7] shrink-0 mt-0.5" />
                      <div className="text-sm space-y-0.5">
                        <p className="font-semibold text-[#0B0D10]">Medio de pago seleccionado</p>
                        <p className="text-xs text-[#52606D]">{getPaymentSummaryText()}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCheckoutStep('payment')}
                      className="text-xs font-semibold text-[#0284C7] hover:underline shrink-0"
                    >
                      Modificar
                    </button>
                  </div>

                  {/* Products Compact Review */}
                  <div className="border-t border-[#E2E8F0] pt-4 space-y-3">
                    <h2 className="text-sm font-semibold text-[#0B0D10]">
                      Detalle de camisetas ({cartCount})
                    </h2>
                    <div className="divide-y divide-[#F1F5F9]">
                      {detailedItems.map((item) => (
                        <div key={item.key} className="py-2.5 flex items-center gap-3">
                          <div className="w-14 h-14 rounded border border-[#E2E8F0] overflow-hidden shrink-0 bg-white">
                            <JerseyVisual product={item.product} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-[#0B0D10] truncate">
                              {item.product.title}
                            </p>
                            <p className="text-xs text-[#52606D]">
                              Talle {item.size} · Cantidad: {item.quantity}
                              {(item.customName || item.customNumber) &&
                                ` · Dorsal ${item.customName || ''} #${item.customNumber || ''}`}
                            </p>
                          </div>
                          <span className="text-sm font-semibold text-[#0B0D10] tabular-nums shrink-0">
                            {formatUYU(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN (4 cols): STICKY MERCADO LIBRE ORDER SUMMARY */}
          <aside className="lg:col-span-4 lg:sticky lg:top-6 space-y-4">
            <div className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-5 space-y-4">
              <h2 className="text-base font-semibold text-[#0B0D10] pb-3 border-b border-[#E2E8F0]">
                Resumen de compra
              </h2>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-[#52606D]">
                  <span>
                    Productos ({cartCount})
                  </span>
                  <span className="tabular-nums text-[#0B0D10]">{formatUYU(cartSubtotal)}</span>
                </div>

                {couponDiscountAmount > 0 && (
                  <div className="flex justify-between text-[#00A650]">
                    <span>Cupón ({appliedCoupon})</span>
                    <span className="tabular-nums font-medium">
                      -{formatUYU(couponDiscountAmount)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-[#52606D]">
                  <span className="truncate pr-2">Envío ({department})</span>
                  <span
                    className={`tabular-nums shrink-0 ${
                      selectedShippingOption.cost === 0
                        ? 'text-[#00A650] font-semibold'
                        : 'text-[#0B0D10]'
                    }`}
                  >
                    {selectedShippingOption.cost === 0
                      ? 'Gratis'
                      : formatUYU(selectedShippingOption.cost)}
                  </span>
                </div>

                <div className="pt-3 border-t border-[#E2E8F0] flex justify-between items-baseline">
                  <span className="text-base font-semibold text-[#0B0D10]">Pagás</span>
                  <span className="text-xl font-bold text-[#0B0D10] tabular-nums">
                    {formatUYU(cartGrandTotal)}
                  </span>
                </div>

                <p className="text-xs text-[#00A650] text-right tabular-nums">
                  {paymentType === 'credito' && checkoutStep !== 'cart'
                    ? `${installments}x ${calculateInstallment(cartGrandTotal, installments)} sin recargo`
                    : `Hasta 12x ${calculateInstallment(cartGrandTotal, 12)} sin recargo`}
                </p>
              </div>

              {/* Contextual Primary Action */}
              {checkoutStep === 'cart' && (
                <button
                  type="button"
                  onClick={handleContinueFromCart}
                  className="w-full h-12 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-[15px] font-semibold transition-colors"
                >
                  Continuar compra
                </button>
              )}

              {checkoutStep === 'shipping' && (
                <button
                  type="submit"
                  form="checkout-shipping-form"
                  className="w-full h-12 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-[15px] font-semibold transition-colors"
                >
                  Continuar al pago
                </button>
              )}

              {checkoutStep === 'payment' && (
                <button
                  type="submit"
                  form="checkout-payment-form"
                  className="w-full h-12 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-[15px] font-semibold transition-colors"
                >
                  Revisar compra
                </button>
              )}

              {checkoutStep === 'review' && (
                <button
                  type="button"
                  disabled={isProcessingPayment}
                  onClick={handleConfirmPurchase}
                  className="w-full h-12 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-75 text-white text-[15px] font-semibold transition-colors inline-flex items-center justify-center gap-2"
                >
                  {isProcessingPayment ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Procesando pago...
                    </>
                  ) : (
                    'Confirmar compra'
                  )}
                </button>
              )}

              <div className="pt-2 flex items-start gap-2 text-xs text-[#52606D]">
                <ShieldCheck className="w-4 h-4 text-[#00A650] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0B0D10]">Compra Protegida GOLTEX.uy:</strong> cambio de
                  talle gratis durante 30 días en todo Uruguay.
                </span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}
