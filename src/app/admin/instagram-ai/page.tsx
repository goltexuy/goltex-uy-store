// ./src/app/admin/instagram-ai/page.tsx
import type { Metadata } from 'next';
import { AdminInstagramAiView } from '../../../components/admin/AdminInstagramAiView';

export const metadata: Metadata = {
  title: 'Panel Administrador · Análisis IA Instagram',
  description:
    'Análisis inteligente de Instagram en el navegador separando Distribución, Respuesta y Crecimiento para decidir qué publicar mañana.',
};

export default function AdminInstagramAiPage() {
  return <AdminInstagramAiView />;
}
