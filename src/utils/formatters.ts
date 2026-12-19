// ./src/utils/formatters.ts
import {
  ALL_SIZES,
  JerseyProduct,
  JerseySize,
  PERSONALIZATION_FEE,
} from '../services/catalogService';

export type ShippingMethodId = 'domicilio-express' | 'domicilio-estandar' | 'retiro-sucursal';

export interface ShippingOption {
  id: ShippingMethodId;
  title: string;
  subtitle: string;
  eta: string;
  cost: number;
  baseCost: number;
  isFree: boolean;
  isFull?: boolean;
}

export const FREE_SHIPPING_THRESHOLD = 4000;

export function formatUYU(amount: number): string {
  return `$U ${Math.round(amount).toLocaleString('es-UY')}`;
}

export function calculateInstallment(price: number, installments: number): string {
  if (installments <= 1) return formatUYU(price);
  return formatUYU(price / installments);
}

export function calculateDiscountPercent(price: number, originalPrice?: number): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function getDepartmentZone(department: string): 'metro' | 'cercano' | 'interior' {
  const metroArea = ['Montevideo', 'Canelones', 'San José'];
  const nearArea = ['Maldonado', 'Colonia', 'Florida', 'Lavalleja', 'Rocha', 'Flores'];
  if (metroArea.includes(department)) return 'metro';
  if (nearArea.includes(department)) return 'cercano';
  return 'interior';
}

export function calculateShippingOptions(
  department: string,
  subtotal: number
): ShippingOption[] {
  const zone = getDepartmentZone(department);
  const qualifiesFree = subtotal >= FREE_SHIPPING_THRESHOLD;

  const expressBase = zone === 'metro' ? 240 : zone === 'cercano' ? 320 : 390;
  const standardBase = zone === 'metro' ? 170 : zone === 'cercano' ? 240 : 290;

  return [
    {
      id: 'domicilio-express',
      title: zone === 'metro' ? 'Envío Full Flex a domicilio' : 'Envío Full prioritario a domicilio',
      subtitle:
        zone === 'metro'
          ? `Cadetería propia GOLTEX.uy en ${department}`
          : `Despacho prioritario desde depósito Full Montevideo a ${department}`,
      eta: zone === 'metro' ? 'Llega mañana' : 'Llega en 24 a 48 hs hábiles',
      baseCost: expressBase,
      cost: qualifiesFree ? 0 : expressBase,
      isFree: qualifiesFree,
      isFull: true,
    },
    {
      id: 'domicilio-estandar',
      title: 'Envío por DAC a domicilio',
      subtitle: `Entrega a domicilio en ${department} con código de rastreo · Lo paga el cliente al recibir`,
      eta: zone === 'metro' ? 'Llega en 48 hs hábiles' : 'Llega entre 2 y 4 días hábiles',
      baseCost: standardBase,
      cost: qualifiesFree ? 0 : standardBase,
      isFree: qualifiesFree,
      isFull: false,
    },
    {
      id: 'retiro-sucursal',
      title:
        zone === 'metro'
          ? 'Retirar en Sucursal GOLTEX.uy (Av. 18 de Julio)'
          : `Retirar en Punto Pickit / Agencia en ${department}`,
      subtitle:
        zone === 'metro'
          ? 'Montevideo Centro · Lunes a Sábado de 10 a 19 hs'
          : `Más de 80 puntos de retiro habilitados en ${department}`,
      eta: zone === 'metro' ? 'Listo para retirar hoy en 2 hs' : 'Disponible en 24 a 48 hs hábiles',
      baseCost: 0,
      cost: 0,
      isFree: true,
      isFull: false,
    },
  ];
}

export function getDeliveryPromise(department: string, isFull: boolean): {
  headline: string;
  subtext: string;
} {
  const zone = getDepartmentZone(department);
  const isMetro = zone === 'metro';

  if (isFull && isMetro) {
    return {
      headline: 'Llega mañana',
      subtext: `Comprando hoy con Envío Full a ${department} · Gratis desde ${formatUYU(FREE_SHIPPING_THRESHOLD)}`,
    };
  }
  if (isFull) {
    return {
      headline: 'Llega en 24 a 48 hs',
      subtext: `Despacho inmediato desde depósito Full hacia ${department}`,
    };
  }
  if (isMetro) {
    return {
      headline: 'Llega en 48 hs hábiles',
      subtext: `Envío por DAC a ${department} · Gratis desde ${formatUYU(FREE_SHIPPING_THRESHOLD)}`,
    };
  }
  return {
    headline: 'Llega entre 2 y 4 días hábiles',
    subtext: `Envío por DAC a ${department} · Gratis desde ${formatUYU(FREE_SHIPPING_THRESHOLD)}`,
  };
}

export function detectCardBrand(cardNumber: string): 'OCA' | 'Visa' | 'Mastercard' | 'Tarjeta' {
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.startsWith('5896') || digits.startsWith('6')) return 'OCA';
  if (digits.startsWith('4')) return 'Visa';
  if (/^5[1-5]/.test(digits) || /^2[2-7]/.test(digits)) return 'Mastercard';
  return 'Tarjeta';
}

export function sanitizeDigits(value: string, maxLength?: number): string {
  const digits = value.replace(/\D/g, '');
  return typeof maxLength === 'number' ? digits.slice(0, maxLength) : digits;
}

export function formatCardNumber(value: string): string {
  const digits = sanitizeDigits(value, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function generateOrderCode(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `UY-${num}`;
}

export function hasPersonalization(customName?: string, customNumber?: string): boolean {
  return Boolean(customName || customNumber);
}

export function formatPersonalizationLabel(
  customName?: string,
  customNumber?: string
): string | undefined {
  if (!hasPersonalization(customName, customNumber)) return undefined;
  return `${customName || ''} #${customNumber || ''}`.trim();
}

export function calculateCartItemUnitPrice(
  basePrice: number,
  customName?: string,
  customNumber?: string
): number {
  return basePrice + (hasPersonalization(customName, customNumber) ? PERSONALIZATION_FEE : 0);
}

export function buildDetailedCartItems<
  T extends { productId: string; customName?: string; customNumber?: string }
>(cart: T[], products: JerseyProduct[]): (T & { product: JerseyProduct; unitPrice: number })[] {
  return cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      return {
        ...item,
        product,
        unitPrice: calculateCartItemUnitPrice(product.price, item.customName, item.customNumber),
      };
    })
    .filter((x): x is T & { product: JerseyProduct; unitPrice: number } => Boolean(x));
}

export function getAvailableSizes(product: JerseyProduct): JerseySize[] {
  return ALL_SIZES.filter((size) => (product.sizesStock[size] ?? 0) > 0);
}

export function getFirstAvailableSize(product?: JerseyProduct): JerseySize {
  if (!product) return 'L';
  return getAvailableSizes(product)[0] ?? 'L';
}

export function resolveShippingAddress(params: {
  shippingMethod: ShippingMethodId;
  department: string;
  pickupBranch: string;
  streetAddress: string;
  locality: string;
}): string {
  const { shippingMethod, department, pickupBranch, streetAddress, locality } = params;
  if (shippingMethod === 'retiro-sucursal') {
    return department === 'Montevideo'
      ? pickupBranch
      : `Punto Pickit / Agencia DAC — ${department}`;
  }
  return `${streetAddress.trim()}, ${locality.trim()}`;
}

export function formatFullAddress(
  address: string,
  department: string,
  postalCode?: string
): string {
  return `${address}, ${department}${postalCode ? ` (CP ${postalCode})` : ''}`;
}
