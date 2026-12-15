// ./src/app/mi-cuenta/page.tsx
import type { Metadata } from 'next';
import { AccountView } from '../../components/AccountView';

export const metadata: Metadata = {
  title: 'Mi cuenta',
  description:
    'Administrá tus datos personales, dirección de Envío Full en Uruguay y actividad en GOLTEX.uy.',
};

export default function MiCuentaPage() {
  return <AccountView />;
}
