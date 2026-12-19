'use client';
// ./src/components/layout/Footer.tsx
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, CreditCard, MessageCircle, Truck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

const FAQ_ITEMS = [
  {
    q: '¿Son camisetas oficiales?',
    a: 'No, y preferimos decírtelo de frente. No son productos oficiales ni licenciados por los clubes. Son camisetas de muy buena calidad, con escudo y número bien terminados, a una fracción del precio de una oficial. Antes de pagar te mandamos fotos y video reales de la tuya, así sabés exactamente qué recibís.',
  },
  {
    q: '¿Qué diferencia hay entre Versión Jugador y Versión Hincha?',
    a: 'La Versión Hincha tiene corte clásico y tela respirable pensada para uso diario. La Versión Jugador es más entallada al cuerpo, con tela técnica liviana y detalles termosellados.',
  },
  {
    q: '¿Cómo sé que la calidad es buena?',
    a: 'Antes de que transfieras o coordines el pago, te enviamos fotos y video reales de tu camiseta para que verifiques tela, escudo, costuras y talle.',
  },
  {
    q: '¿Por qué son más accesibles que en una tienda oficial?',
    a: 'Trabajamos directo con importación y pedidos por encargo, sin intermediarios ni locales comerciales costosos, lo que nos permite mantener precios accesibles.',
  },
  {
    q: '¿Hacen envíos al Interior?',
    a: 'Sí, enviamos a los 19 departamentos de Uruguay por DAC, Mirtrans y Correo Uruguayo con seguimiento.',
  },
  {
    q: '¿Cómo pago?',
    a: 'Aceptamos transferencia bancaria, Mercado Pago y efectivo a coordinar luego de confirmar stock y talle por WhatsApp.',
  },
  {
    q: '¿Tienen otros deportes?',
    a: 'Nuestro foco principal es fútbol (uruguayo, selecciones, clubes europeos y retro), pero podés consultarnos por encargo para otros modelos o deportes.',
  },
];

export function Footer() {
  const pathname = usePathname() || '/';
  const { setIsPaymentModalOpen, setIsLocationModalOpen, setActiveCategory, goHome, openOrdersPage } =
    useStore();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const hideFaqSection = pathname.startsWith('/contacto');

  const navigateCategory = (cat: 'futbol-uruguayo' | 'selecciones' | 'clubes-europeos' | 'retro') => {
    goHome();
    setActiveCategory(cat);
    window.setTimeout(() => {
      document.getElementById('catalogo-camisetas')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  return (
    <footer className="mt-12 bg-surface border-t border-border-subtle text-text-primary">
      {/* GOLTEX.uy 3-Column Trust Section */}
      <div className="max-w-[1200px] mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 border-b border-border-subtle">
        <div className="flex flex-col items-center text-center px-4">
          <Truck className="w-10 h-10 text-celeste-deep stroke-[1.5] mb-3" aria-hidden="true" />
          <h3 className="text-base font-semibold text-text-primary">Envíos a todo Uruguay</h3>
          <p className="text-sm text-text-secondary mt-1.5 leading-relaxed max-w-[34ch]">
            Envío por DAC a cargo del cliente · Envío GRATIS en compras desde $U 4.000
          </p>
          <button
            type="button"
            onClick={() => setIsLocationModalOpen(true)}
            className="mt-2.5 text-xs font-semibold text-celeste-deep hover:underline"
          >
            Consultar plazos por departamento
          </button>
        </div>

        <div className="flex flex-col items-center text-center px-4 md:border-x md:border-border-subtle">
          <CreditCard className="w-10 h-10 text-celeste-deep stroke-[1.5] mb-3" aria-hidden="true" />
          <h3 className="text-base font-semibold text-text-primary">Medios de pago seguros</h3>
          <p className="text-sm text-text-secondary mt-1.5 leading-relaxed max-w-[32ch]">
            Mercado Pago y Transferencia bancaria · Despachamos tras confirmar el pago
          </p>
          <button
            type="button"
            onClick={() => setIsPaymentModalOpen(true)}
            className="mt-2.5 text-xs font-semibold text-celeste-deep hover:underline"
          >
            Ver medios de pago
          </button>
        </div>

        <div className="flex flex-col items-center text-center px-4">
          <MessageCircle className="w-10 h-10 text-celeste-deep stroke-[1.5] mb-3" aria-hidden="true" />
          <h3 className="text-base font-semibold text-text-primary">Confirmación por WhatsApp</h3>
          <p className="text-sm text-text-secondary mt-1.5 leading-relaxed max-w-[34ch]">
            Confirmamos stock, talle y promociones antes de coordinar pago y envío.
          </p>
          <button
            type="button"
            onClick={() => openOrdersPage()}
            className="mt-2.5 text-xs font-semibold text-celeste-deep hover:underline"
          >
            Seguir mis pedidos
          </button>
        </div>
      </div>

      {/* Preguntas Frecuentes (omitida en /contacto para evitar duplicación con Preguntas rápidas) */}
      {!hideFaqSection && (
      <section aria-labelledby="footer-faq-heading" className="max-w-[1200px] mx-auto px-4 py-10 border-b border-border-subtle">
        <div className="max-w-[780px] mx-auto">
          <h2 id="footer-faq-heading" className="text-xl font-bold text-text-primary">
            Preguntas frecuentes
          </h2>
          <p className="text-sm text-text-secondary mt-1">
            Respuestas claras sobre calidad, versiones, envíos y medios de pago.
          </p>

          <div className="mt-5 divide-y divide-border-subtle border-y border-border-subtle">
            {FAQ_ITEMS.map((item, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="w-full py-3.5 flex items-center justify-between gap-4 text-left text-sm font-semibold text-text-primary hover:text-celeste-deep transition-colors"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 text-text-tertiary transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-celeste-deep' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-4 text-sm text-text-secondary leading-relaxed max-w-[65ch]">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
      )}

      {/* Compact Bottom Links & Brand Lockup */}
      <div className="max-w-[1200px] mx-auto px-4 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-text-tertiary">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <div className="flex items-center gap-2 mr-2">
            <img
              src="/assets/aistudio/Meta_AI_goltex_circular_mejorado_20261201_052553_f239042c.png"
              alt="Logo GOLTEX.uy"
              className="w-9 h-9 rounded-full object-cover shrink-0"
            />
            <span className="font-extrabold italic text-sm text-text-primary">
              GOLTEX<span className="text-celeste-deep not-italic">.uy</span>
            </span>
          </div>
          <Link href="/catalogo" className="hover:text-text-primary">
            Catálogo completo
          </Link>
          <button type="button" onClick={() => navigateCategory('futbol-uruguayo')} className="hover:text-text-primary">
            Fútbol Uruguayo
          </button>
          <button type="button" onClick={() => navigateCategory('selecciones')} className="hover:text-text-primary">
            Selecciones
          </button>
          <button type="button" onClick={() => navigateCategory('clubes-europeos')} className="hover:text-text-primary">
            Clubes Europeos
          </button>
          <button type="button" onClick={() => navigateCategory('retro')} className="hover:text-text-primary">
            Retro y Colección
          </button>
          <button type="button" onClick={() => openOrdersPage()} className="hover:text-text-primary">
            Mis compras y seguimiento
          </button>
          <button type="button" onClick={() => setIsPaymentModalOpen(true)} className="hover:text-text-primary">
            Medios de pago
          </button>
          <Link href="/contacto" className="hover:text-text-primary">
            Contacto
          </Link>
          <Link href="/ingresar" className="hover:text-text-primary">
            Ingresar / Registro
          </Link>
          <Link href="/mi-cuenta" className="hover:text-text-primary">
            Mi cuenta
          </Link>
        </div>
        <p className="text-text-tertiary">
          © 2026 GOLTEX.uy · Camisetas Deportivas · Montevideo, Uruguay
        </p>
      </div>
    </footer>
  );
}
