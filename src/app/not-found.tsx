// ./src/app/not-found.tsx
import Link from 'next/link';
import { ArrowLeft, ShoppingBag } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="max-w-[720px] mx-auto px-4 py-16">
      <div className="bg-white rounded-[8px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] px-6 py-12 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-[#E0F4FD] text-[#0284C7] flex items-center justify-center mx-auto">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-[#0B0D10]">
          No encontramos esa página en GOLTEX.uy
        </h1>
        <p className="text-sm text-[#52606D] max-w-md mx-auto">
          La camiseta o sección que buscás puede haber cambiado de dirección o ya no estar disponible.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver a la tienda GOLTEX.uy
          </Link>
        </div>
      </div>
    </main>
  );
}
