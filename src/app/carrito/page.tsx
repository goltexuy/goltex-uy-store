// ./src/app/carrito/page.tsx
import type { Metadata } from 'next';
import { CartCheckoutView } from '../../components/CartCheckoutView';

export const metadata: Metadata = {
  title: 'Tu Carrito y Checkout',
  description:
    'Revisá tus camisetas seleccionadas, calculá el costo de envío en Uruguay y pagá hasta en 12 cuotas sin recargo en GOLTEX.uy.',
};

export default function CarritoPage() {
  return <CartCheckoutView />;
}
