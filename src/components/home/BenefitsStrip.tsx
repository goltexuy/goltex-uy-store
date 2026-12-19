'use client';
// ./src/components/home/BenefitsStrip.tsx
import { ShieldCheck, Zap, Ruler } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function BenefitsStrip() {
  const { setActiveCategory, setIsLocationModalOpen } = useStore();

  const scrollToCatalog = () => {
    document.getElementById('catalogo-camisetas')?.scrollIntoView({ behavior: 'smooth' });
  };

  const items = [
    {
      icon: ShieldCheck,
      title: 'Buena calidad',
      subtitle: 'Escudo, tela y terminaciones cuidadas en cada camiseta.',
      actionLabel: 'Ver cómo verificamos',
      onClick: () => setIsLocationModalOpen(true),
    },
    {
      icon: Zap,
      title: 'Envío rápido',
      subtitle: 'Despachamos por DAC a los 19 departamentos de Uruguay.',
      actionLabel: 'Consultar plazos',
      onClick: () => setIsLocationModalOpen(true),
    },
    {
      icon: Ruler,
      title: 'Calce seguro',
      subtitle: 'Guía de talles clara y aviso: Versión Jugador = 1 talle más.',
      actionLabel: 'Ver tabla de talles',
      onClick: () => {
        setActiveCategory('todos');
        scrollToCatalog();
      },
    },
  ];

  return (
    <section aria-label="Por qué comprar en GOLTEX.uy" className="max-w-[1200px] mx-auto px-4 -mt-8 relative z-20">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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