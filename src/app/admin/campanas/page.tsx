// ./src/app/admin/campanas/page.tsx
import type { Metadata } from 'next';
import { AdminCampaignsView } from '../../../components/admin/AdminCampaignsView';

export const metadata: Metadata = {
  title: 'Panel Administrador · Banners y Sorteos',
  description:
    'Configurá banners dinámicos del Hero, alertas superiores, ventanas emergentes y sorteos con registro en GOLTEX.uy.',
};

export default function AdminCampanasPage() {
  return <AdminCampaignsView />;
}
