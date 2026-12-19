// ./src/app/carrito/page.tsx
import type { Metadata } from 'next';
import { CartCheckoutView } from '../../components/carrito';

export const metadata: Metadata = {
  title: 'Tu Carrito y Checkout',
  description:
    'Revisá tus camisetas seleccionadas, calculá el costo de envío en Uruguay y pagá con Mercado Pago o transferencia bancaria en GOLTEX.uy.',
};

export default function CarritoPage() {
  return <CartCheckoutView />;
}
