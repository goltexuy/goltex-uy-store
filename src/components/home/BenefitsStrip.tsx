'use client';
// ./src/components/home/BenefitsStrip.tsx
import { Camera, CreditCard, MapPin, Shirt, Truck, MessageCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function BenefitsStrip() {
  const { setIsPaymentModalOpen, setIsLocationModalOpen, setActiveCategory } = useStore();

  const scrollToCatalog = () => {
    document.getElementById('catalogo-camisetas')?.scrollIntoView({ behavior: 'smooth' });
  };

  const items = [
    {
      icon: Shirt,
      title: 'Ver la camiseta antes de pagar',
      subtitle: 'Te mandamos fotos y video reales de tu talle, escudo y tela.',
      actionLabel: 'Explorar modelos',
      onClick: () => {
        setActiveCategory('todos');
        scrollToCatalog();
      },
    },
    {
      icon: MessageCircle,
      title: 'Confirmamos por WhatsApp',
      subtitle: 'Stock, talle y promo confirmados antes de coordinar el pago.',
      actionLabel: 'Ver cómo funciona',
      onClick: () => setIsLocationModalOpen(true),
    },
    {
      icon: Truck,
      title: 'Envíos a los 19 departamentos',
      subtitle: 'DAC, Mirtrans y Correo Uruguayo con seguimiento en tiempo real.',
      actionLabel: 'Consultar tu zona',
      onClick: () => setIsLocationModalOpen(true),
    },
    {
      icon: CreditCard,
      title: 'Pago flexible y local',
      subtitle: 'Transferencia, Mercado Pago o efectivo a coordinar.',
      actionLabel: 'Ver medios de pago',
      onClick: () => setIsPaymentModalOpen(true),
    },
  ];

  return (
    <section aria-label="Por qué comprar en GOLTEX.uy" className="max-w-[1200px] mx-auto px-4 -mt-8 relative z-20">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {items.map((item, index) => {
          const Icon = item.icon;
          return (
            <button
              key={item.title}
              type="button"
              onClick={item.onClick}
              className="group card-base card-hover p-5 flex flex-col gap-3 text-left animate-slide-up"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <span className="w-12 h-12 rounded-xl bg-celeste-soft border border-celeste/30 flex items-center justify-center text-celeste-deep shrink-0 transition-all duration-300 group-hover:scale-110 group-hover:bg-celeste group-hover:text-white group-hover:border-celeste">
                <Icon className="w-6 h-6" aria-hidden="true" />
              </span>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-semibold text-text-primary leading-snug group-hover:text-celeste-deep transition-colors">
                  {item.title}
                </h3>
                <p className="text-sm text-text-secondary mt-1 leading-snug">
                  {item.subtitle}
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-celeste-deep mt-2 group-hover:underline">
                  {item.actionLabel}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
