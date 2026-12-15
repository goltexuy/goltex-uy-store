// ./src/app/admin/dashboard/page.tsx
import type { Metadata } from 'next';
import { AdminDashboardView } from '../../../components/admin/AdminDashboardView';

export const metadata: Metadata = {
  title: 'Panel Administrador · Dashboard del Dueño',
  description:
    'Resumen ejecutivo claro de ingresos, costos, ganancias, canales de venta y análisis de redes sociales en GOLTEX.uy.',
};

export default function AdminDashboardPage() {
  return <AdminDashboardView />;
}
