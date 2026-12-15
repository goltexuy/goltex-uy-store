// ./src/app/mis-compras/page.tsx
import type { Metadata } from 'next';
import { OrdersView } from '../../components/mis-compras';

export const metadata: Metadata = {
  title: 'Mis Compras y Seguimiento Envío Full',
  description:
    'Consultá tu historial de compras y seguí el recorrido de tu Envío Full en tiempo real en GOLTEX.uy.',
};

export default function MisComprasPage() {
  return <OrdersView />;
}
