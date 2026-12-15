// ./src/components/carrito/types.ts
import { CheckoutStep } from '../../context/StoreContext';
import { JerseyProduct, JerseySize } from '../../services/catalogService';

export type PaymentType = 'credito' | 'debito' | 'mercadopago' | 'redes';

export interface DetailedCartItem {
  key: string;
  productId: string;
  size: JerseySize;
  quantity: number;
  customName?: string;
  customNumber?: string;
  product: JerseyProduct;
  unitPrice: number;
}

export const STEP_ITEMS: { id: Exclude<CheckoutStep, 'success'>; number: number; label: string }[] = [
  { id: 'cart', number: 1, label: 'Tu carrito' },
  { id: 'shipping', number: 2, label: 'Envío' },
  { id: 'payment', number: 3, label: 'Pago' },
  { id: 'review', number: 4, label: 'Confirmación' },
];
