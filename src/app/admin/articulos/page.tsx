// ./src/app/admin/articulos/page.tsx
import type { Metadata } from 'next';
import { AdminOwnerArticlesView } from '../../../components/admin/AdminOwnerArticlesView';

export const metadata: Metadata = {
  title: 'Panel Administrador · Lista Rápida del Dueño',
  description:
    'Lista simple de artículos con nombre, precio y estado activo para controlar qué falta cargar en la base de datos de GOLTEX.uy.',
};

export default function AdminArticulosPage() {
  return <AdminOwnerArticlesView />;
}
