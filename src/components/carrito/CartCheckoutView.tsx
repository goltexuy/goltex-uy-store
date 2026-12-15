'use client';
// ./src/components/carrito/CartCheckoutView.tsx
import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { CompletedOrder, useStore } from '../../context/StoreContext';
import { ALL_SIZES, PERSONALIZATION_FEE } from '../../services/catalogService';
import {
  calculateInstallment,
  detectCardBrand,
  formatCardNumber,
  FREE_SHIPPING_THRESHOLD,
  generateOrderCode,
} from '../../utils/formatters';
import { PaymentType, STEP_ITEMS } from './types';
import { OrderSuccessView } from './OrderSuccessView';
import { EmptyCartView } from './EmptyCartView';
import { CartItemsStep } from './CartItemsStep';
import { ShippingStep } from './ShippingStep';
import { PaymentStep } from './PaymentStep';
import { ReviewStep } from './ReviewStep';
import { CheckoutSummary } from './CheckoutSummary';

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

  const [paymentType, setPaymentType] = useState<PaymentType>('credito');
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [installments, setInstallments] = useState(12);
  const [debitBank, setDebitBank] = useState('BROU');
  const [cashNetwork, setCashNetwork] = useState<'Abitab' | 'RedPagos'>('Abitab');
  const [paymentError, setPaymentError] = useState('');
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
    checkoutStep === 'success' ? 4 : STEP_ITEMS.findIndex((s) => s.id === checkoutStep);

  const cardBrand = detectCardBrand(cardNumber);
  const lastFourDigits = cardNumber.replace(/\D/g, '').slice(-4) || '4242';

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
        couponCode: appliedCoupon ?? undefined,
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

  return (
    <main className="max-w-[1200px] mx-auto px-4 py-6">
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <button
          type="button"
          onClick={goHome}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0284C7] hover:underline self-start"
        >
          <ArrowLeft className="w-4 h-4" />
          Seguir comprando en GOLTEX.uy
        </button>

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

      {checkoutStep === 'success' && lastOrder ? (
        <OrderSuccessView
          order={lastOrder}
          onTrackOrder={(code) => openOrdersPage(code)}
          onGoHome={goHome}
        />
      ) : detailedItems.length === 0 ? (
        <EmptyCartView
          suggestedProducts={products
            .filter(
              (p) =>
                p.price > 0 && ALL_SIZES.some((s) => (p.sizesStock[s] ?? 0) > 0)
            )
            .slice(0, 3)}
          orderHistory={orderHistory}
          onGoHome={goHome}
          onOpenProduct={openProduct}
          onQuickAdd={(id) => {
            const prod = products.find((p) => p.id === id);
            const firstAvailable = prod
              ? ALL_SIZES.find((s) => (prod.sizesStock[s] ?? 0) > 0) ?? 'L'
              : 'L';
            addToCart(id, firstAvailable, 1, '', '', false);
          }}
          onOpenOrders={(code) => openOrdersPage(code)}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-5">
            {checkoutStep === 'cart' && (
              <CartItemsStep
                items={detailedItems}
                department={department}
                postalCode={postalCode}
                shippingMethod={shippingMethod}
                shippingOptions={shippingOptions}
                appliedCoupon={appliedCoupon}
                couponDiscountAmount={couponDiscountAmount}
                missingForFreeShipping={missingForFreeShipping}
                freeShippingProgress={freeShippingProgress}
                onOpenProduct={openProduct}
                onUpdateSize={updateCartItemSize}
                onUpdateQuantity={updateCartQuantity}
                onRemoveItem={removeFromCart}
                onChangeDepartment={setDepartment}
                onChangePostalCode={setPostalCode}
                onSelectShippingMethod={setShippingMethod}
                onApplyCoupon={applyCoupon}
                onRemoveCoupon={removeCoupon}
              />
            )}

            {checkoutStep === 'shipping' && (
              <ShippingStep
                shippingOptions={shippingOptions}
                shippingMethod={shippingMethod}
                department={department}
                postalCode={postalCode}
                customerName={customerName}
                phone={phone}
                locality={locality}
                streetAddress={streetAddress}
                deliveryNotes={deliveryNotes}
                pickupBranch={pickupBranch}
                shippingError={shippingError}
                onSelectShippingMethod={setShippingMethod}
                onChangeDepartment={setDepartment}
                onChangePostalCode={setPostalCode}
                onChangeCustomerName={setCustomerName}
                onChangePhone={setPhone}
                onChangeLocality={setLocality}
                onChangeStreetAddress={setStreetAddress}
                onChangeDeliveryNotes={setDeliveryNotes}
                onChangePickupBranch={setPickupBranch}
                onBackToCart={() => setCheckoutStep('cart')}
                onSubmit={handleContinueFromShipping}
              />
            )}

            {checkoutStep === 'payment' && (
              <PaymentStep
                paymentType={paymentType}
                cardNumber={cardNumber}
                cardHolder={cardHolder}
                cardExpiry={cardExpiry}
                cardCvv={cardCvv}
                installments={installments}
                debitBank={debitBank}
                cashNetwork={cashNetwork}
                cardBrand={cardBrand}
                cartGrandTotal={cartGrandTotal}
                paymentError={paymentError}
                onSelectPaymentType={(t) => {
                  setPaymentType(t);
                  setPaymentError('');
                }}
                onFillDemoCard={() => {
                  setCardNumber('4532 8810 2940 7714');
                  setCardHolder((customerName.trim() || 'MATIAS PRESTES').toUpperCase());
                  setCardExpiry('08/29');
                  setCardCvv('418');
                  setPaymentError('');
                }}
                onChangeCardNumber={(raw) => setCardNumber(formatCardNumber(raw))}
                onChangeCardHolder={setCardHolder}
                onChangeCardExpiry={(val) => {
                  const digits = val.replace(/\D/g, '').slice(0, 4);
                  setCardExpiry(digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits);
                }}
                onChangeCardCvv={setCardCvv}
                onChangeInstallments={setInstallments}
                onChangeDebitBank={setDebitBank}
                onChangeCashNetwork={setCashNetwork}
                onBackToShipping={() => setCheckoutStep('shipping')}
                onSubmit={handleContinueFromPayment}
              />
            )}

            {checkoutStep === 'review' && (
              <ReviewStep
                selectedShippingOption={selectedShippingOption}
                shippingMethod={shippingMethod}
                department={department}
                postalCode={postalCode}
                pickupBranch={pickupBranch}
                streetAddress={streetAddress}
                locality={locality}
                customerName={customerName}
                phone={phone}
                paymentSummaryText={getPaymentSummaryText()}
                items={detailedItems}
                cartCount={cartCount}
                onEditShipping={() => setCheckoutStep('shipping')}
                onEditPayment={() => setCheckoutStep('payment')}
              />
            )}
          </div>

          <CheckoutSummary
            checkoutStep={checkoutStep === 'success' ? 'review' : checkoutStep}
            cartCount={cartCount}
            cartSubtotal={cartSubtotal}
            appliedCoupon={appliedCoupon}
            couponDiscountAmount={couponDiscountAmount}
            department={department}
            selectedShippingOption={selectedShippingOption}
            cartGrandTotal={cartGrandTotal}
            paymentType={paymentType}
            installments={installments}
            isProcessingPayment={isProcessingPayment}
            onContinueFromCart={handleContinueFromCart}
            onConfirmPurchase={handleConfirmPurchase}
          />
        </div>
      )}
    </main>
  );
}
