'use client';
// ./src/context/StoreContext.tsx
import React, { createContext, useContext, useMemo, useState, useCallback } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  JERSEY_CATALOG,
  JerseyCategory,
  JerseyProduct,
  JerseySize,
  PERSONALIZATION_FEE,
  ProductQuestion,
} from '../services/catalogService';
import {
  calculateShippingOptions,
  generateOrderCode,
  ShippingMethodId,
  ShippingOption,
} from '../utils/formatters';
import { useLocalStorage } from '../hooks/useLocalStorage';

export type SortOption = 'relevancia' | 'menor-precio' | 'mayor-precio' | 'mayor-descuento';
export type CheckoutStep = 'cart' | 'shipping' | 'payment' | 'review' | 'success';
export type AppView = 'home' | 'pdp' | 'cart-checkout' | 'orders';
export type TrackingStage = 0 | 1 | 2 | 3 | 4;

export interface CartItem {
  key: string;
  productId: string;
  size: JerseySize;
  quantity: number;
  customName?: string;
  customNumber?: string;
}

export interface CompletedOrderItem {
  productId?: string;
  title: string;
  team: string;
  size: JerseySize;
  quantity: number;
  unitPrice: number;
  customLabel?: string;
}

export interface TrackingEvent {
  stage: TrackingStage;
  title: string;
  location: string;
  timestamp: string;
  detail: string;
}

export interface CompletedOrder {
  orderCode: string;
  trackingCode?: string;
  trackingStage?: TrackingStage;
  trackingEvents?: TrackingEvent[];
  isFull?: boolean;
  courierName?: string;
  customerName: string;
  department: string;
  postalCode?: string;
  address: string;
  shippingTitle: string;
  shippingEta: string;
  shippingCost: number;
  paymentMethod: string;
  installments: number;
  subtotal: number;
  discountAmount: number;
  total: number;
  itemsCount: number;
  items: CompletedOrderItem[];
  createdAt: string;
}

interface ToastMessage {
  id: number;
  text: string;
}

const VALID_COUPONS: Record<string, { percent: number; label: string }> = {
  GOLTEX10: { percent: 10, label: '10% OFF cupón GOLTEX10' },
  CELESTE15: { percent: 15, label: '15% OFF cupón CELESTE15' },
};

export function buildTrackingEventForStage(
  stage: TrackingStage,
  department: string,
  address: string,
  isPickup: boolean
): TrackingEvent {
  const nowStr = new Date().toLocaleString('es-UY', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  switch (stage) {
    case 0:
      return {
        stage: 0,
        title: 'Pago aprobado y pedido confirmado',
        location: 'GOLTEX.uy · Montevideo',
        timestamp: nowStr,
        detail: 'Acreditamos tu pago y reservamos el stock oficial de tus camisetas.',
      };
    case 1:
      return {
        stage: 1,
        title: 'Armando paquete en Depósito Full',
        location: 'Centro Logístico Full · Montevideo',
        timestamp: nowStr,
        detail: 'Control de calidad de talles, escudo y empaque protector sellado.',
      };
    case 2:
      return {
        stage: 2,
        title: isPickup
          ? 'Enviado hacia punto de retiro seleccionado'
          : `Despachado en transporte Full hacia ${department}`,
        location: 'Planta de Distribución Full · Ruta 101',
        timestamp: nowStr,
        detail: isPickup
          ? `Tu paquete salió hacia ${address}.`
          : `El paquete dejó el depósito central con código de rastreo activo.`,
      };
    case 3:
      return {
        stage: 3,
        title: isPickup ? 'Listo para retirar en sucursal' : 'En camino hacia tu domicilio',
        location: `${department}, Uruguay`,
        timestamp: nowStr,
        detail: isPickup
          ? `Ya podés pasar con tu cédula por ${address}.`
          : `El repartidor de Envío Full está recorriendo tu zona (${address}).`,
      };
    case 4:
    default:
      return {
        stage: 4,
        title: isPickup ? 'Retirado en punto habilitado' : 'Entregado en tu dirección',
        location: `${address}, ${department}`,
        timestamp: nowStr,
        detail: 'Entrega confirmada. Recordá que tenés 30 días de cambio de talle gratis.',
      };
  }
}

export function normalizeOrderTracking(order: CompletedOrder): Required<
  Pick<CompletedOrder, 'trackingCode' | 'trackingStage' | 'trackingEvents' | 'isFull' | 'courierName'>
> &
  CompletedOrder {
  const isPickup = order.shippingTitle.toLowerCase().includes('retirar');
  const stage: TrackingStage = order.trackingStage ?? 1;
  const trackingCode =
    order.trackingCode ?? `FULL-UY-${order.orderCode.replace(/\D/g, '') || '804219'}`;
  const isFull = order.isFull ?? order.shippingTitle.toLowerCase().includes('full');
  const courierName =
    order.courierName ??
    (isPickup
      ? 'Punto de Retiro GOLTEX.uy'
      : isFull
      ? 'Mercado Envíos Full · GOLTEX.uy'
      : 'Agencia DAC / Mirtrans Uruguay');

  const events =
    order.trackingEvents && order.trackingEvents.length > 0
      ? order.trackingEvents
      : ([0, 1] as TrackingStage[])
          .filter((s) => s <= stage)
          .map((s) => buildTrackingEventForStage(s, order.department, order.address, isPickup));

  return {
    ...order,
    trackingCode,
    trackingStage: stage,
    trackingEvents: events,
    isFull,
    courierName,
  };
}

interface StoreContextValue {
  products: JerseyProduct[];
  filteredProducts: JerseyProduct[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  activeCategory: JerseyCategory;
  setActiveCategory: (c: JerseyCategory) => void;
  selectedSizeFilter: JerseySize | 'todos';
  setSelectedSizeFilter: (s: JerseySize | 'todos') => void;
  onlyFullShipping: boolean;
  setOnlyFullShipping: (v: boolean) => void;
  onlyDeals: boolean;
  setOnlyDeals: (v: boolean) => void;
  sortBy: SortOption;
  setSortBy: (s: SortOption) => void;
  resetFilters: () => void;

  department: string;
  setDepartment: (dep: string) => void;
  postalCode: string;
  setPostalCode: (cp: string) => void;
  shippingMethod: ShippingMethodId;
  setShippingMethod: (method: ShippingMethodId) => void;
  shippingOptions: ShippingOption[];
  selectedShippingOption: ShippingOption;

  activeView: AppView;
  checkoutStep: CheckoutStep;
  setCheckoutStep: (step: CheckoutStep) => void;
  openCartPage: (initialStep?: CheckoutStep) => void;
  openOrdersPage: (focusOrderCode?: string) => void;
  focusedOrderCode: string | null;
  setFocusedOrderCode: (code: string | null) => void;
  goHome: () => void;

  selectedProductId: string | null;
  selectedProduct: JerseyProduct | null;
  openProduct: (productId: string) => void;
  closeProduct: () => void;
  markRecentlyViewed: (productId: string) => void;

  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  appliedCoupon: string | null;
  couponDiscountPercent: number;
  couponDiscountAmount: number;
  cartGrandTotal: number;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;

  addToCart: (
    productId: string,
    size: JerseySize,
    quantity?: number,
    customName?: string,
    customNumber?: string,
    openDrawerImmediately?: boolean
  ) => void;
  updateCartQuantity: (itemKey: string, delta: number) => void;
  updateCartItemSize: (itemKey: string, newSize: JerseySize) => void;
  removeFromCart: (itemKey: string) => void;
  clearCart: () => void;

  favorites: string[];
  toggleFavorite: (productId: string) => void;
  recentlyViewed: string[];

  isCartOpen: boolean;
  setIsCartOpen: (v: boolean) => void;
  openCheckoutDirectly: () => void;
  isFavoritesOpen: boolean;
  setIsFavoritesOpen: (v: boolean) => void;
  isLocationModalOpen: boolean;
  setIsLocationModalOpen: (v: boolean) => void;
  isPaymentModalOpen: boolean;
  setIsPaymentModalOpen: (v: boolean) => void;

  customQuestions: Record<string, ProductQuestion[]>;
  submitQuestion: (productId: string, questionText: string) => void;

  lastOrder: CompletedOrder | null;
  setLastOrder: (order: CompletedOrder | null) => void;
  orderHistory: CompletedOrder[];
  recordCompletedOrder: (order: CompletedOrder) => void;
  advanceOrderTracking: (orderCode: string) => void;
  resetOrderTracking: (orderCode: string) => void;
  createDemoOrder: () => void;
  reorderFromHistory: (order: CompletedOrder) => void;

  toast: ToastMessage | null;
  showToast: (text: string) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<JerseyCategory>('todos');
  const [selectedSizeFilter, setSelectedSizeFilter] = useState<JerseySize | 'todos'>('todos');
  const [onlyFullShipping, setOnlyFullShipping] = useState(false);
  const [onlyDeals, setOnlyDeals] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('relevancia');

  const [department, setDepartment] = useLocalStorage<string>('mc_uy_department', 'Montevideo');
  const [postalCode, setPostalCode] = useLocalStorage<string>('mc_uy_cp', '11100');
  const [shippingMethod, setShippingMethod] = useLocalStorage<ShippingMethodId>(
    'mc_uy_shipping_method',
    'domicilio-express'
  );
  const [cart, setCart] = useLocalStorage<CartItem[]>('mc_uy_cart', []);
  const [favorites, setFavorites] = useLocalStorage<string[]>('mc_uy_favorites', []);
  const [recentlyViewed, setRecentlyViewed] = useLocalStorage<string[]>('mc_uy_recent', []);
  const [customQuestions, setCustomQuestions] = useLocalStorage<Record<string, ProductQuestion[]>>(
    'mc_uy_questions',
    {}
  );
  const [orderHistory, setOrderHistory] = useLocalStorage<CompletedOrder[]>('mc_uy_orders', []);

  const router = useRouter();
  const pathname = usePathname() || '/';

  const [checkoutStep, setCheckoutStep] = useState<CheckoutStep>('cart');
  const [focusedOrderCode, setFocusedOrderCode] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [lastOrder, setLastOrder] = useState<CompletedOrder | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const activeView: AppView = useMemo(() => {
    if (pathname.startsWith('/carrito')) return 'cart-checkout';
    if (pathname.startsWith('/mis-compras')) return 'orders';
    if (pathname.startsWith('/producto/')) return 'pdp';
    return 'home';
  }, [pathname]);

  const selectedProduct = useMemo(() => {
    if (!pathname.startsWith('/producto/')) return null;
    const slug = decodeURIComponent(pathname.slice('/producto/'.length).split('/')[0] || '');
    return JERSEY_CATALOG.find((p) => p.slug === slug) ?? null;
  }, [pathname]);

  const selectedProductId = selectedProduct?.id ?? null;

  const showToast = useCallback((text: string) => {
    const id = Date.now();
    setToast({ id, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 2800);
  }, []);

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setActiveCategory('todos');
    setSelectedSizeFilter('todos');
    setOnlyFullShipping(false);
    setOnlyDeals(false);
    setSortBy('relevancia');
  }, []);

  const markRecentlyViewed = useCallback(
    (productId: string) => {
      setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 6));
    },
    [setRecentlyViewed]
  );

  const goHome = useCallback(() => {
    setIsCartOpen(false);
    setIsFavoritesOpen(false);
    if (pathname !== '/') {
      router.push('/');
    }
  }, [pathname, router]);

  const openProduct = useCallback(
    (productId: string) => {
      const product = JERSEY_CATALOG.find((p) => p.id === productId);
      if (!product) return;
      setIsCartOpen(false);
      setIsFavoritesOpen(false);
      markRecentlyViewed(product.id);
      router.push(`/producto/${product.slug}`);
    },
    [markRecentlyViewed, router]
  );

  const closeProduct = useCallback(() => {
    router.push('/');
  }, [router]);

  const openCartPage = useCallback(
    (initialStep: CheckoutStep = 'cart') => {
      setIsCartOpen(false);
      setIsFavoritesOpen(false);
      setCheckoutStep(initialStep);
      if (pathname !== '/carrito') {
        router.push('/carrito');
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [pathname, router]
  );

  const openOrdersPage = useCallback(
    (focusCode?: string) => {
      setIsCartOpen(false);
      setIsFavoritesOpen(false);
      if (focusCode) {
        setFocusedOrderCode(focusCode);
      }
      if (pathname !== '/mis-compras') {
        router.push('/mis-compras');
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [pathname, router]
  );

  const openCheckoutDirectly = useCallback(() => {
    openCartPage('shipping');
  }, [openCartPage]);

  const toggleFavorite = useCallback(
    (productId: string) => {
      setFavorites((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? 'Quitaste la camiseta de favoritos' : 'Guardaste la camiseta en favoritos');
        return exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
      });
    },
    [setFavorites, showToast]
  );

  const addToCart = useCallback(
    (
      productId: string,
      size: JerseySize,
      quantity = 1,
      customName = '',
      customNumber = '',
      openDrawerImmediately = false
    ) => {
      const cleanName = customName.trim().toUpperCase();
      const cleanNumber = customNumber.trim();
      const key = `${productId}__${size}__${cleanName}__${cleanNumber}`;

      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key ? { ...item, quantity: Math.min(10, item.quantity + quantity) } : item
          );
        }
        return [
          ...prev,
          {
            key,
            productId,
            size,
            quantity,
            customName: cleanName || undefined,
            customNumber: cleanNumber || undefined,
          },
        ];
      });

      const product = JERSEY_CATALOG.find((p) => p.id === productId);
      showToast(
        product ? `Agregaste ${product.team} (Talle ${size}) al carrito` : 'Camiseta agregada al carrito'
      );

      if (openDrawerImmediately) {
        setIsCartOpen(true);
      }
    },
    [setCart, showToast]
  );

  const updateCartQuantity = useCallback(
    (itemKey: string, delta: number) => {
      setCart((prev) =>
        prev
          .map((item) =>
            item.key === itemKey ? { ...item, quantity: Math.min(10, item.quantity + delta) } : item
          )
          .filter((item) => item.quantity > 0)
      );
    },
    [setCart]
  );

  const updateCartItemSize = useCallback(
    (itemKey: string, newSize: JerseySize) => {
      setCart((prev) => {
        const target = prev.find((item) => item.key === itemKey);
        if (!target || target.size === newSize) return prev;
        const newKey = `${target.productId}__${newSize}__${target.customName || ''}__${target.customNumber || ''}`;
        const existingWithNewSize = prev.find((item) => item.key === newKey);

        if (existingWithNewSize) {
          return prev
            .filter((item) => item.key !== itemKey)
            .map((item) =>
              item.key === newKey
                ? { ...item, quantity: Math.min(10, item.quantity + target.quantity) }
                : item
            );
        }

        return prev.map((item) =>
          item.key === itemKey ? { ...item, key: newKey, size: newSize } : item
        );
      });
      showToast(`Talle actualizado a ${newSize}`);
    },
    [setCart, showToast]
  );

  const removeFromCart = useCallback(
    (itemKey: string) => {
      setCart((prev) => prev.filter((item) => item.key !== itemKey));
      showToast('Producto eliminado del carrito');
    },
    [setCart, showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCoupon(null);
  }, [setCart]);

  const applyCoupon = useCallback(
    (code: string) => {
      const normalized = code.trim().toUpperCase();
      if (!normalized) {
        return { ok: false, message: 'Ingresá un código promocional.' };
      }
      const match = VALID_COUPONS[normalized];
      if (!match) {
        return { ok: false, message: 'Cupón no válido. Probá GOLTEX10 o CELESTE15.' };
      }
      setAppliedCoupon(normalized);
      showToast(`Aplicaste ${match.label}`);
      return { ok: true, message: `¡Listo! ${match.label} aplicado.` };
    },
    [showToast]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    showToast('Cupón quitado del pedido');
  }, [showToast]);

  const recordCompletedOrder = useCallback(
    (order: CompletedOrder) => {
      const normalized = normalizeOrderTracking({
        ...order,
        trackingStage: 1,
      });
      setLastOrder(normalized);
      setFocusedOrderCode(normalized.orderCode);
      setOrderHistory((prev) => [normalized, ...prev].slice(0, 12));
    },
    [setOrderHistory]
  );

  const advanceOrderTracking = useCallback(
    (orderCode: string) => {
      setOrderHistory((prev) =>
        prev.map((rawOrder) => {
          if (rawOrder.orderCode !== orderCode) return rawOrder;
          const order = normalizeOrderTracking(rawOrder);
          if (order.trackingStage >= 4) return order;
          const nextStage = (order.trackingStage + 1) as TrackingStage;
          const isPickup = order.shippingTitle.toLowerCase().includes('retirar');
          const nextEvent = buildTrackingEventForStage(
            nextStage,
            order.department,
            order.address,
            isPickup
          );
          return {
            ...order,
            trackingStage: nextStage,
            trackingEvents: [...order.trackingEvents, nextEvent],
          };
        })
      );
    },
    [setOrderHistory]
  );

  const resetOrderTracking = useCallback(
    (orderCode: string) => {
      setOrderHistory((prev) =>
        prev.map((rawOrder) => {
          if (rawOrder.orderCode !== orderCode) return rawOrder;
          const order = normalizeOrderTracking(rawOrder);
          const isPickup = order.shippingTitle.toLowerCase().includes('retirar');
          return {
            ...order,
            trackingStage: 0 as TrackingStage,
            trackingEvents: [
              buildTrackingEventForStage(0, order.department, order.address, isPickup),
            ],
          };
        })
      );
      showToast('Seguimiento reiniciado al inicio del despacho');
    },
    [setOrderHistory, showToast]
  );

  const createDemoOrder = useCallback(() => {
    const celeste = JERSEY_CATALOG[0];
    const orderCode = generateOrderCode();
    const demoOrder = normalizeOrderTracking({
      orderCode,
      customerName: 'Cliente GOLTEX.uy',
      department,
      postalCode: postalCode || '11100',
      address: department === 'Montevideo' ? 'Av. 18 de Julio 1450, Centro' : `Centro, ${department}`,
      shippingTitle: 'Envío Full Flex a domicilio',
      shippingEta: department === 'Montevideo' ? 'Llega mañana' : 'Llega en 24 a 48 hs hábiles',
      shippingCost: 0,
      paymentMethod: 'OCA terminada en 7714 · 12x $U 358 sin recargo',
      installments: 12,
      subtotal: celeste.price,
      discountAmount: 0,
      total: celeste.price,
      itemsCount: 1,
      items: [
        {
          productId: celeste.id,
          title: celeste.title,
          team: celeste.team,
          size: 'L',
          quantity: 1,
          unitPrice: celeste.price,
        },
      ],
      createdAt: new Date().toLocaleString('es-UY', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
      trackingStage: 1,
      isFull: true,
    });

    setOrderHistory((prev) => [demoOrder, ...prev].slice(0, 12));
    setFocusedOrderCode(demoOrder.orderCode);
    showToast(`Pedido de demostración #${demoOrder.orderCode} creado`);
  }, [department, postalCode, setOrderHistory, showToast]);

  const reorderFromHistory = useCallback(
    (order: CompletedOrder) => {
      let addedCount = 0;
      order.items.forEach((item) => {
        const matched =
          (item.productId && JERSEY_CATALOG.find((p) => p.id === item.productId)) ||
          JERSEY_CATALOG.find((p) => p.title === item.title || p.team === item.team);
        if (matched) {
          addToCart(matched.id, item.size, item.quantity, '', '', false);
          addedCount += item.quantity;
        }
      });
      if (addedCount > 0) {
        openCartPage('cart');
      }
    },
    [addToCart, openCartPage]
  );

  const submitQuestion = useCallback(
    (productId: string, questionText: string) => {
      const trimmed = questionText.trim();
      if (!trimmed) return;
      const newQ: ProductQuestion = {
        id: `q-${Date.now()}`,
        question: trimmed,
        answer: `¡Hola! Gracias por tu consulta en GOLTEX.uy. Contamos con stock disponible para despachar a ${department} con cambio de talle gratis por 30 días. ¡Esperamos tu compra!`,
        date: 'Recién',
      };
      setCustomQuestions((prev) => ({
        ...prev,
        [productId]: [newQ, ...(prev[productId] || [])],
      }));
      showToast('Tu pregunta fue enviada a la tienda oficial');
    },
    [department, setCustomQuestions, showToast]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = JERSEY_CATALOG.filter((item) => {
      if (activeCategory !== 'todos' && item.category !== activeCategory) return false;
      if (selectedSizeFilter !== 'todos' && (item.sizesStock[selectedSizeFilter] ?? 0) <= 0) return false;
      if (onlyFullShipping && !item.isFull) return false;
      if (onlyDeals && (!item.originalPrice || item.originalPrice <= item.price)) return false;

      if (q) {
        const haystack =
          `${item.title} ${item.team} ${item.league} ${item.brand} ${item.season} ${item.category}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'menor-precio') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'mayor-precio') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'mayor-descuento') {
      const getDisc = (p: JerseyProduct) =>
        p.originalPrice ? (p.originalPrice - p.price) / p.originalPrice : 0;
      sorted.sort((a, b) => getDisc(b) - getDisc(a));
    } else {
      sorted.sort((a, b) => b.soldCount - a.soldCount);
    }

    return sorted;
  }, [searchQuery, activeCategory, selectedSizeFilter, onlyFullShipping, onlyDeals, sortBy]);

  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.quantity, 0), [cart]);

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const product = JERSEY_CATALOG.find((p) => p.id === item.productId);
      if (!product) return sum;
      const customFee = item.customName || item.customNumber ? PERSONALIZATION_FEE : 0;
      return sum + (product.price + customFee) * item.quantity;
    }, 0);
  }, [cart]);

  const couponDiscountPercent = appliedCoupon ? VALID_COUPONS[appliedCoupon]?.percent ?? 0 : 0;
  const couponDiscountAmount = Math.round((cartSubtotal * couponDiscountPercent) / 100);
  const discountedSubtotal = Math.max(0, cartSubtotal - couponDiscountAmount);

  const shippingOptions = useMemo(
    () => calculateShippingOptions(department, discountedSubtotal),
    [department, discountedSubtotal]
  );

  const selectedShippingOption = useMemo(
    () => shippingOptions.find((o) => o.id === shippingMethod) ?? shippingOptions[0],
    [shippingOptions, shippingMethod]
  );

  const cartGrandTotal =
    cart.length === 0 ? 0 : discountedSubtotal + selectedShippingOption.cost;

  const normalizedHistory = useMemo(
    () => orderHistory.map((o) => normalizeOrderTracking(o)),
    [orderHistory]
  );

  const value: StoreContextValue = {
    products: JERSEY_CATALOG,
    filteredProducts,
    searchQuery,
    setSearchQuery,
    activeCategory,
    setActiveCategory,
    selectedSizeFilter,
    setSelectedSizeFilter,
    onlyFullShipping,
    setOnlyFullShipping,
    onlyDeals,
    setOnlyDeals,
    sortBy,
    setSortBy,
    resetFilters,
    department,
    setDepartment,
    postalCode,
    setPostalCode,
    shippingMethod,
    setShippingMethod,
    shippingOptions,
    selectedShippingOption,
    activeView,
    checkoutStep,
    setCheckoutStep,
    openCartPage,
    openOrdersPage,
    focusedOrderCode,
    setFocusedOrderCode,
    goHome,
    selectedProductId,
    selectedProduct,
    openProduct,
    closeProduct,
    markRecentlyViewed,
    cart,
    cartCount,
    cartSubtotal,
    appliedCoupon,
    couponDiscountPercent,
    couponDiscountAmount,
    cartGrandTotal,
    applyCoupon,
    removeCoupon,
    addToCart,
    updateCartQuantity,
    updateCartItemSize,
    removeFromCart,
    clearCart,
    favorites,
    toggleFavorite,
    recentlyViewed,
    isCartOpen,
    setIsCartOpen,
    openCheckoutDirectly,
    isFavoritesOpen,
    setIsFavoritesOpen,
    isLocationModalOpen,
    setIsLocationModalOpen,
    isPaymentModalOpen,
    setIsPaymentModalOpen,
    customQuestions,
    submitQuestion,
    lastOrder,
    setLastOrder,
    orderHistory: normalizedHistory,
    recordCompletedOrder,
    advanceOrderTracking,
    resetOrderTracking,
    createDemoOrder,
    reorderFromHistory,
    toast,
    showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore debe usarse dentro de StoreProvider');
  return ctx;
}
