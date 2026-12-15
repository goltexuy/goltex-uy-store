// ./src/app/ingresar/page.tsx
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthView } from '../../components/ingresar';

export const metadata: Metadata = {
  title: 'Ingresá o Creá tu cuenta',
  description:
    'Iniciá sesión o registrate en GOLTEX.uy para guardar tu dirección en Uruguay, favoritos y seguir tus compras.',
};

export default function IngresarPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1040px] mx-auto px-4 py-12 text-center text-sm text-[#52606D]">
          Cargando acceso de cuenta...
        </div>
      }
    >
      <AuthView />
    </Suspense>
  );
}
