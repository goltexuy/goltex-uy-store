'use client';
// ./src/components/BenefitsStrip.tsx
import { CreditCard, Zap, ShieldCheck, Tag } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function BenefitsStrip() {
  const { setIsPaymentModalOpen, setOnlyFullShipping, setOnlyDeals, setActiveCategory } = useStore();

  const scrollToCatalog = () => {
    document.getElementById('catalogo-camisetas')?.scrollIntoView({ behavior: 'smooth' });
  };

  const items = [
    {
      icon: CreditCard,
      title: 'Hasta 12 cuotas sin recargo',
      subtitle: 'OCA, Visa, Mastercard y Mercado Pago',
      actionLabel: 'Ver medios de pago',
      onClick: () => setIsPaymentModalOpen(true),
    },
    {
      icon: Zap,
      title: 'Envío Full a todo Uruguay',
      subtitle: 'Llega mañana en Montevideo y en 24-48 hs al interior',
      actionLabel: 'Filtrar Envío Full',
      onClick: () => {
        setActiveCategory('todos');
        setOnlyDeals(false);
        setOnlyFullShipping(true);
        scrollToCatalog();
      },
    },
    {
      icon: Tag,
      title: 'Ofertas de la semana',
      subtitle: 'Hasta 25% OFF en camisetas oficiales',
      actionLabel: 'Ver descuentos',
      onClick: () => {
        setActiveCategory('todos');
        setOnlyFullShipping(false);
        setOnlyDeals(true);
        scrollToCatalog();
      },
    },
    {
      icon: ShieldCheck,
      title: 'Cambio de talle gratis',
      subtitle: 'Compra Protegida por 30 días en todo el país',
      actionLabel: 'Conocer garantía',
      onClick: () => setIsPaymentModalOpen(true),
    },
  ];

  return (
    <section aria-label="Medios de pago y beneficios" className="max-w-[1200px] mx-auto px-4 -mt-10 relative z-20">
      <div className="bg-white rounded-[6px] shadow-[0_1px_2px_0_rgba(0,0,0,0.12)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#EEEEEE]">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.title}
              type="button"
              onClick={item.onClick}
              className="p-5 flex items-start gap-3.5 text-left hover:bg-[#FAFAFA] transition-colors first:rounded-t-[6px] sm:first:rounded-l-[6px] sm:first:rounded-tr-none last:rounded-b-[6px] sm:last:rounded-r-[6px] sm:last:rounded-bl-none"
            >
              <span className="w-10 h-10 rounded-full bg-[#E0F4FD] border border-[#24B3F0]/30 flex items-center justify-center text-[#0284C7] shrink-0 mt-0.5">
                <Icon className="w-5 h-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-[15px] font-semibold text-[#0B0D10] leading-snug">
                  {item.title}
                </span>
                <span className="block text-xs text-[#52606D] mt-0.5 leading-snug">
                  {item.subtitle}
                </span>
                <span className="inline-block text-xs font-semibold text-[#0284C7] mt-1.5">
                  {item.actionLabel}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
