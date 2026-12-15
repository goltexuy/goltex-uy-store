'use client';
// ./src/components/home/BenefitsStrip.tsx
import { Camera, CreditCard, MapPin, Tag } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function BenefitsStrip() {
  const { setIsPaymentModalOpen, setIsLocationModalOpen, setActiveCategory } = useStore();

  const scrollToCatalog = () => {
    document.getElementById('catalogo-camisetas')?.scrollIntoView({ behavior: 'smooth' });
  };

  const items = [
    {
      icon: Camera,
      title: 'Fotos y video reales',
      subtitle: 'Ves tela, escudo y talle antes de transferir.',
      actionLabel: 'Explorar modelos',
      onClick: () => {
        setActiveCategory('todos');
        scrollToCatalog();
      },
    },
    {
      icon: Tag,
      title: 'Cualquier modelo',
      subtitle: 'Stock inmediato o pedido por encargo.',
      actionLabel: 'Ver catálogo',
      onClick: () => {
        setActiveCategory('todos');
        scrollToCatalog();
      },
    },
    {
      icon: MapPin,
      title: 'Los 19 departamentos',
      subtitle: 'DAC, Mirtrans y Correo Uruguayo con seguimiento.',
      actionLabel: 'Consultar envíos',
      onClick: () => setIsLocationModalOpen(true),
    },
    {
      icon: CreditCard,
      title: 'Medios de pago locales',
      subtitle: 'Transferencia, Mercado Pago o efectivo.',
      actionLabel: 'Ver formas de pago',
      onClick: () => setIsPaymentModalOpen(true),
    },
  ];

  return (
    <section aria-label="Por qué comprar en GOLTEX.uy" className="max-w-[1200px] mx-auto px-4 -mt-10 relative z-20">
      <div className="bg-white rounded-[8px] border border-[#E2E8F0]/90 shadow-[var(--shadow-card)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#EEF2F6]">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.title}
              type="button"
              onClick={item.onClick}
              className="group p-5 flex items-start gap-3.5 text-left hover:bg-[#F8FAFC] transition-colors first:rounded-t-[8px] sm:first:rounded-l-[8px] sm:first:rounded-tr-none last:rounded-b-[8px] sm:last:rounded-r-[8px] sm:last:rounded-bl-none"
            >
              <span className="w-10 h-10 rounded-full bg-[#E0F4FD] border border-[#24B3F0]/30 flex items-center justify-center text-[#0284C7] shrink-0 mt-0.5 transition-transform duration-200 group-hover:scale-105 group-hover:bg-[#24B3F0]/20">
                <Icon className="w-5 h-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-[15px] font-semibold text-[#0B0D10] leading-snug group-hover:text-[#0284C7] transition-colors">
                  {item.title}
                </span>
                <span className="block text-xs text-[#52606D] mt-0.5 leading-snug">
                  {item.subtitle}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] mt-1.5 group-hover:underline">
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
