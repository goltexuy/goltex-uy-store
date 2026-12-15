// ./src/app/admin/ventas/page.tsx
import type { Metadata } from 'next';
import { AdminSalesView } from '../../../components/admin/AdminSalesView';

export const metadata: Metadata = {
  title: 'Panel Administrador · Registro de Ventas',
  description:
    'Registrá ventas manuales y de redes sociales con datos del comprador, canal de compra, costos y ganancia en GOLTEX.uy.',
};

export default function AdminVentasPage() {
  return <AdminSalesView />;
}
