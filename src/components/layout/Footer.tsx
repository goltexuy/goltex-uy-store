'use client';
// ./src/components/Footer.tsx
import Link from 'next/link';
import { CreditCard, PackageCheck, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function Footer() {
  const { setIsPaymentModalOpen, setIsLocationModalOpen, setActiveCategory, goHome, openOrdersPage } =
    useStore();

  const navigateCategory = (cat: 'futbol-uruguayo' | 'selecciones' | 'clubes-europeos' | 'retro') => {
    goHome();
    setActiveCategory(cat);
    window.setTimeout(() => {
      document.getElementById('catalogo-camisetas')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  return (
    <footer className="mt-12 bg-white border-t border-[#E2E8F0] text-[#0B0D10]">
      {/* Classic Mercado Libre 3-Column Trust Section */}
      <div className="max-w-[1200px] mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 border-b border-[#E2E8F0]">
        <div className="flex flex-col items-center text-center px-4">
          <CreditCard className="w-10 h-10 text-[#0284C7] stroke-[1.5] mb-3" />
          <h3 className="text-[17px] font-semibold text-[#0B0D10]">Elegí cómo pagar</h3>
          <p className="text-[13px] text-[#52606D] mt-1.5 leading-relaxed max-w-[30ch]">
            Pagá con tarjeta de crédito hasta en 12 cuotas sin recargo, débito o efectivo en Abitab y RedPagos.
          </p>
          <button
            type="button"
            onClick={() => setIsPaymentModalOpen(true)}
            className="mt-2.5 text-xs font-semibold text-[#0284C7] hover:underline"
          >
            Cómo pagar tus compras
          </button>
        </div>

        <div className="flex flex-col items-center text-center px-4 md:border-x md:border-[#E2E8F0]">
          <PackageCheck className="w-10 h-10 text-[#0284C7] stroke-[1.5] mb-3" />
          <h3 className="text-[17px] font-semibold text-[#0B0D10]">Envío gratis desde $U 3.900</h3>
          <p className="text-[13px] text-[#52606D] mt-1.5 leading-relaxed max-w-[30ch]">
            Despachamos en el día desde nuestro depósito Full en Montevideo hacia los 19 departamentos.
          </p>
          <button
            type="button"
            onClick={() => setIsLocationModalOpen(true)}
            className="mt-2.5 text-xs font-semibold text-[#0284C7] hover:underline"
          >
            Consultar plazos por departamento
          </button>
        </div>

        <div className="flex flex-col items-center text-center px-4">
          <ShieldCheck className="w-10 h-10 text-[#0284C7] stroke-[1.5] mb-3" />
          <h3 className="text-[17px] font-semibold text-[#0B0D10]">Seguridad, de principio a fin</h3>
          <p className="text-[13px] text-[#52606D] mt-1.5 leading-relaxed max-w-[30ch]">
            ¿El talle no te quedó bien? Tenés 30 días de cambio o devolución gratis con Compra Protegida.
          </p>
          <button
            type="button"
            onClick={() => setIsPaymentModalOpen(true)}
            className="mt-2.5 text-xs font-semibold text-[#0284C7] hover:underline"
          >
            Cómo te protegemos
          </button>
        </div>
      </div>

      {/* Compact Bottom Links & Brand Lockup */}
      <div className="max-w-[1200px] mx-auto px-4 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-[#52606D]">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <div className="flex items-center gap-2 mr-2">
            <img
              src="/assets/aistudio/Meta_AI_goltex_circular_mejorado_20261201_052553_f239042c.png"
              alt="Logo GOLTEX.uy"
              className="w-9 h-9 rounded-full object-cover shrink-0"
            />
            <span className="font-extrabold italic text-sm text-[#0B0D10]">
              GOLTEX<span className="text-[#0284C7] not-italic">.uy</span>
            </span>
          </div>
          <button type="button" onClick={() => navigateCategory('futbol-uruguayo')} className="hover:text-[#0B0D10]">
            Fútbol Uruguayo
          </button>
          <button type="button" onClick={() => navigateCategory('selecciones')} className="hover:text-[#0B0D10]">
            Selecciones
          </button>
          <button type="button" onClick={() => navigateCategory('clubes-europeos')} className="hover:text-[#0B0D10]">
            Clubes Europeos
          </button>
          <button type="button" onClick={() => navigateCategory('retro')} className="hover:text-[#0B0D10]">
            Retro y Colección
          </button>
          <button type="button" onClick={() => openOrdersPage()} className="hover:text-[#0B0D10]">
            Mis compras y seguimiento
          </button>
          <button type="button" onClick={() => setIsPaymentModalOpen(true)} className="hover:text-[#0B0D10]">
            Medios de pago
          </button>
          <Link href="/ingresar" className="hover:text-[#0B0D10]">
            Ingresar / Registro
          </Link>
          <Link href="/mi-cuenta" className="hover:text-[#0B0D10]">
            Mi cuenta
          </Link>
          <Link href="/admin" className="hover:text-[#0B0D10]">
            Panel Admin
          </Link>
        </div>
        <p className="text-[#64748B]">
          © 2026 GOLTEX.uy · Tienda Oficial de Indumentaria Deportiva · Montevideo, Uruguay
        </p>
      </div>
    </footer>
  );
}
