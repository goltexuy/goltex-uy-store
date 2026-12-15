// ./src/app/admin/page.tsx
import type { Metadata } from 'next';
import { AdminView } from '../../components/AdminView';

export const metadata: Metadata = {
  title: 'Panel Administrador · Gestión de Productos',
  description:
    'Agregá, editá o eliminá camisetas oficiales y controlá el stock por talles en GOLTEX.uy.',
};

export default function AdminPage() {
  return <AdminView />;
}
