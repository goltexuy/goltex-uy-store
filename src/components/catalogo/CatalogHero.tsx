'use client';
// ./src/components/catalogo/CatalogHero.tsx
import React, { useMemo } from 'react';
import { MapPin, Search, X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  JerseyCategory,
  JerseyProduct,
} from '../../services/catalogService';
import { useStore } from '../../context/StoreContext';
import { formatUYU } from '../../utils/formatters';
import { JerseyVisual } from '../producto/JerseyVisual';

interface CatalogHeroProps {
  activeCategory: JerseyCategory;
  onSelectCategory: (cat: JerseyCategory) => void;
  categoryCounts: Record<JerseyCategory, number>;
  categories: JerseyCategory[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  filteredCount: number;
  products: JerseyProduct[];
  department: string;
  onOpenLocationModal: () => void;
}

const CATEGORY_COPY: Record<JerseyCategory, string> = {
  todos:
    'Fútbol uruguayo, selecciones, clubes europeos y ediciones retro. Precios en pesos uruguayos con envío por DAC a todo el país.',
  'futbol-uruguayo':
    'Camisetas oficiales y versiones hincha o jugador de los clubes de Primera División y el interior uruguayo.',
  selecciones:
    'La Celeste histórica y actual junto a las selecciones campeonas del mundo y de América.',
  'clubes-europeos':
    'Modelos de la Champions League, Premier League, LaLiga y Serie A listos para despacho inmediato.',
  retro:
    'Reediciones de época y dorsales legendarios que marcaron la historia del fútbol mundial.',
};

export function CatalogHero({
  activeCategory,
  onSelectCategory,
  categoryCounts,
  categories,
  searchQuery,
  onSearchChange,
  filteredCount,
  products,
  department,
  onOpenLocationModal,
}: CatalogHeroProps) {
  const { openProduct } = useStore();

  // Showcase up to 3 standout kits from the active category
  const showcaseKits = useMemo(() => {
    const pool =
      activeCategory === 'todos'
        ? products
        : products.filter((p) => p.category === activeCategory);

    const hasWorkingLocalImage = (p: JerseyProduct) => {
      const url = p.imageUrl || p.images?.[0] || '';
      return Boolean(url) && !url.startsWith('/api/blob/');
    };

    return [...pool]
      .sort((a, b) => {
        const hasImgA = hasWorkingLocalImage(a) ? 1 : 0;
        const hasImgB = hasWorkingLocalImage(b) ? 1 : 0;
        const scoreA = hasImgA * 4 + (a.featured ? 2 : 0) + (a.dealOfDay ? 1 : 0);
        const scoreB = hasImgB * 4 + (b.featured ? 2 : 0) + (b.dealOfDay ? 1 : 0);
        return scoreB - scoreA || b.soldCount - a.soldCount;
      })
      .slice(0, 3);
  }, [products, activeCategory]);

  return (
    <section className="relative overflow-hidden bg-pitch text-white border-b border-white/10">
      {/* Subtle architectural pitch lines + directional celeste spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.6) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: 'linear-gradient(to bottom, black 20%, transparent 95%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 20%, transparent 95%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 48% 85% at 82% 40%, rgba(36,179,240,0.20) 0%, rgba(36,179,240,0.05) 48%, transparent 72%)',
        }}
      />

      <div className="relative max-w-[1200px] mx-auto px-4 py-8 md:py-11">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Editorial Headline, Search, Category Rail */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-2">
                <h1 className="animate-rise-in font-display text-[clamp(2.2rem,4.3vw,3.65rem)] font-extrabold uppercase tracking-tight leading-[0.96] text-white">
                  {activeCategory === 'todos'
                    ? 'Catálogo de camisetas'
                    : CATEGORY_LABELS[activeCategory]}
                </h1>
                <span className="animate-rise-in inline-flex items-center px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-celeste tabular-nums">
                  {filteredCount} {filteredCount === 1 ? 'modelo' : 'modelos'}
                </span>
              </div>
              <p
                className="animate-rise-in mt-3 text-sm md:text-base text-white/75 leading-relaxed max-w-xl"
                style={{ animationDelay: '60ms' }}
              >
                {CATEGORY_COPY[activeCategory]}
              </p>
            </div>

            {/* Integrated Search Input */}
            <div
              className="animate-rise-in max-w-xl relative"
              style={{ animationDelay: '110ms' }}
            >
              <Search
                className="w-4 h-4 text-white/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Buscar por equipo, selección, jugador, marca o temporada..."
                aria-label="Buscar camisetas en el catálogo"
                className="w-full h-11 pl-10 pr-10 rounded-[var(--radius-md)] bg-pitch-soft border border-white/15 text-sm text-white placeholder:text-white/45 focus:border-celeste focus:outline-none focus:ring-2 focus:ring-celeste/30 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/60 hover:text-white rounded"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Category Quick Rail */}
            <div
              className="animate-rise-in flex flex-wrap items-center gap-2"
              style={{ animationDelay: '150ms' }}
              role="tablist"
              aria-label="Categorías del catálogo"
            >
              {categories.map((cat) => {
                const isSelected = activeCategory === cat;
                const label = cat === 'todos' ? 'Todas' : CATEGORY_LABELS[cat];
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => onSelectCategory(cat)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                      isSelected
                        ? 'bg-celeste text-pitch font-bold shadow-xs'
                        : 'bg-white/5 text-white/80 border border-white/10 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span>{label}</span>
                    <span
                      className={`tabular-nums text-[11px] ${
                        isSelected ? 'text-pitch/75 font-bold' : 'text-white/50'
                      }`}
                    >
                      {categoryCounts[cat]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Shipping Pill */}
            <div className="animate-rise-in pt-0.5" style={{ animationDelay: '185ms' }}>
              <button
                type="button"
                onClick={onOpenLocationModal}
                className="inline-flex items-center gap-2 text-xs text-white/75 hover:text-white transition-colors group"
              >
                <MapPin className="w-3.5 h-3.5 text-celeste shrink-0" aria-hidden="true" />
                <span>
                  Envío por DAC a{' '}
                  <strong className="text-white font-semibold underline decoration-white/30 underline-offset-4 group-hover:decoration-celeste">
                    {department}
                  </strong>{' '}
                  (gratis desde $U 4.000)
                </span>
              </button>
            </div>
          </div>

          {/* Right Column: Live Category Kit Rack Showcase */}
          {showcaseKits.length > 0 && (
            <div
              className="lg:col-span-5 animate-rise-in"
              style={{ animationDelay: '140ms' }}
            >
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3 items-end">
                {showcaseKits.map((kit, idx) => {
                  const isCenter = idx === 1 && showcaseKits.length === 3;
                  return (
                    <button
                      key={kit.id}
                      type="button"
                      onClick={() => openProduct(kit.slug)}
                      aria-label={`Ver ${kit.title}`}
                      className={`group text-left rounded-[var(--radius-lg)] bg-pitch-soft/90 border transition-all duration-200 p-2 sm:p-2.5 hover:border-celeste/70 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-celeste ${
                        isCenter
                          ? 'border-celeste/40 lg:-translate-y-2 shadow-[0_18px_36px_-18px_rgba(36,179,240,0.45)]'
                          : 'border-white/10'
                      }`}
                    >
                      <div className="relative aspect-[3/4] w-full rounded-[var(--radius-md)] bg-surface overflow-hidden">
                        <JerseyVisual
                          product={kit}
                          className="transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="mt-2 px-0.5">
                        <p className="text-[11px] font-semibold text-white/90 truncate group-hover:text-celeste transition-colors">
                          {kit.team}
                        </p>
                        <p className="text-xs font-bold text-celeste tabular-nums mt-0.5">
                          {kit.price > 0 ? formatUYU(kit.price) : 'Consultar'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
