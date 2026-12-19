'use client';
// ./src/components/home/CatalogSection.tsx
import { Zap, SlidersHorizontal, RotateCcw, Search, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useStore, SortOption } from '../../context/StoreContext';
import {
  ALL_SIZES,
  CATEGORY_LABELS,
  JerseyCategory,
  JerseySize,
} from '../../services/catalogService';
import { ProductCard } from '../producto/ProductCard';
import { PromoDualBanners, PromoWideBanner } from './PromoBanners';

export function CatalogSection() {
  const {
    products,
    filteredProducts,
    searchQuery,
    setSearchQuery,
    activeCategory,
    setActiveCategory,
    selectedSizeFilter,
    setSelectedSizeFilter,
    onlyFullShipping,
    setOnlyFullShipping,
    onlyDeals,
    setOnlyDeals,
    sortBy,
    setSortBy,
    resetFilters,
    recentlyViewed,
  } = useStore();

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    activeCategory !== 'todos' ||
    selectedSizeFilter !== 'todos' ||
    onlyFullShipping ||
    onlyDeals;

  const dealProducts = products.filter((p) => p.dealOfDay).slice(0, 4);
  const recentProducts = recentlyViewed
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 4);

  const categories: JerseyCategory[] = [
    'todos',
    'futbol-uruguayo',
    'selecciones',
    'clubes-europeos',
    'retro',
  ];

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-8 space-y-10">
      {/* Ofertas de la Semana — Only visible on unfiltered homepage view */}
      {!hasActiveFilters && dealProducts.length > 0 && (
        <section aria-labelledby="ofertas-heading" className="animate-slide-up">
          <div className="flex items-baseline justify-between mb-4">
            <div className="flex items-baseline gap-3">
              <h2 id="ofertas-heading" className="font-display text-2xl font-bold uppercase tracking-tight text-text-primary">
                Ofertas de la semana
              </h2>
              <button
                type="button"
                onClick={() => {
                  setOnlyDeals(true);
                  document.getElementById('catalogo-camisetas')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="text-sm font-semibold text-celeste-deep hover:underline"
              >
                Ver todas
              </button>
            </div>
            <span className="hidden sm:inline text-xs text-text-tertiary">
              Stock inmediato en Montevideo · Hasta 12 cuotas sin recargo
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {dealProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Horizontal Promotional Banners */}
      {!hasActiveFilters && (
        <div className="space-y-4 animate-slide-up" style={{ animationDelay: '100ms' }}>
          <PromoWideBanner />
          <PromoDualBanners />
        </div>
      )}

      {/* Main Interactive Catalog with Filters */}
      <section id="catalogo-camisetas" aria-labelledby="catalogo-heading" className="scroll-mt-6 animate-slide-up" style={{ animationDelay: '150ms' }}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-4">
          <div>
            <h2 id="catalogo-heading" className="font-display text-2xl font-bold uppercase tracking-tight text-text-primary">
              {searchQuery.trim()
                ? `Resultados para "${searchQuery.trim()}"`
                : onlyDeals
                ? 'Camisetas en oferta'
                : onlyFullShipping
                ? 'Camisetas con Envío Full'
                : CATEGORY_LABELS[activeCategory]}
            </h2>
            <p className="text-sm text-text-secondary mt-0.5 tabular-nums">
              {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'camiseta disponible' : 'camisetas disponibles'}
            </p>
          </div>

          {/* Sort Select */}
          <div className="flex items-center gap-2 text-sm text-text-primary">
            <label htmlFor="sort-select" className="text-text-secondary whitespace-nowrap">
              Ordenar por:
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="input-base bg-surface-elevated w-auto min-w-[180px]"
            >
              <option value="relevancia">Más relevantes</option>
              <option value="menor-precio">Menor precio</option>
              <option value="mayor-precio">Mayor precio</option>
              <option value="mayor-descuento">Mayor descuento</option>
            </select>
          </div>
        </div>

        {/* Filter Bar Card */}
        <div className="card-base p-4 md:p-5 mb-5 space-y-4">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-text-tertiary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar camiseta por equipo, liga, marca o temporada..."
              aria-label="Buscar camisetas en el catálogo"
              className="input-base bg-surface-elevated pl-10 pr-10"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-text-tertiary hover:text-text-primary rounded"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Row 1: Category Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filtrar por categoría">
              {categories.map((cat) => {
                const isSelected = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveCategory(cat)}
                    className={`relative px-4 py-2 rounded-[var(--radius-md)] text-sm font-semibold transition-all duration-200 whitespace-nowrap ${
                      isSelected
                        ? 'text-white bg-celeste-deep shadow-[0_4px_12px_-4px_rgba(2,132,199,0.4)]'
                        : 'bg-surface-elevated text-text-primary hover:bg-celeste-soft hover:text-celeste-deep border border-border-subtle'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="catalog-category-pill"
                        transition={{ type: 'spring', bounce: 0.18, duration: 0.36 }}
                        className="absolute inset-0 rounded-[var(--radius-md)] bg-celeste"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{CATEGORY_LABELS[cat]}</span>
                  </button>
                );
              })}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-celeste-deep hover:underline whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Limpiar filtros
              </button>
            )}
          </div>

          {/* Row 2: Size Filter + Full & Deals Toggles */}
          <div className="pt-3 border-t border-border-subtle flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary mr-1">
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                Talle:
              </span>
              <button
                type="button"
                aria-pressed={selectedSizeFilter === 'todos'}
                onClick={() => setSelectedSizeFilter('todos')}
                className={`px-3 py-1.5 rounded-[var(--radius-sm)] text-xs font-medium transition-all duration-150 ${
                  selectedSizeFilter === 'todos'
                    ? 'bg-pitch text-white shadow-sm'
                    : 'bg-surface-elevated text-text-primary hover:bg-celeste-soft hover:text-celeste-deep border border-border-subtle'
                }`}
              >
                Todos
              </button>
              {ALL_SIZES.map((size: JerseySize) => (
                <button
                  key={size}
                  type="button"
                  aria-pressed={selectedSizeFilter === size}
                  onClick={() => setSelectedSizeFilter(size)}
                  className={`min-w-[36px] px-3 py-1.5 rounded-[var(--radius-sm)] text-xs font-medium transition-all duration-150 ${
                    selectedSizeFilter === size
                      ? 'bg-pitch text-white shadow-sm'
                      : 'bg-surface-elevated text-text-primary hover:bg-celeste-soft hover:text-celeste-deep border border-border-subtle'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-2 text-sm text-text-primary cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={onlyFullShipping}
                  onChange={(e) => setOnlyFullShipping(e.target.checked)}
                  className="w-4 h-4 rounded border-border-default accent-grass"
                />
                <span className="inline-flex items-center gap-1 font-medium">
                  Solo envío
                  <span className="inline-flex items-center font-extrabold italic text-grass">
                    <Zap className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    FULL
                  </span>
                </span>
              </label>

              <label className="inline-flex items-center gap-2 text-sm text-text-primary cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={onlyDeals}
                  onChange={(e) => setOnlyDeals(e.target.checked)}
                  className="w-4 h-4 rounded border-border-default accent-celeste-deep"
                />
                <span className="font-medium">Solo con descuento</span>
              </label>
            </div>
          </div>
        </div>

        {/* Product Grid or Empty State */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredProducts.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.3), ease: [0.22, 1, 0.36, 1] }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="card-base py-14 px-6 text-center">
            <h3 className="text-lg font-semibold text-text-primary">
              No encontramos camisetas con esos filtros
            </h3>
            <p className="text-sm text-text-secondary mt-1.5 max-w-md mx-auto">
              Probá buscando otro club o selección, o limpiá los filtros activos para ver todo el catálogo de GOLTEX.uy.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 btn-primary"
            >
              Ver todas las camisetas
            </button>
          </div>
        )}
      </section>

      {/* Recently Viewed Strip — Only renders once user has viewed products */}
      {recentProducts.length > 0 && (
        <section aria-labelledby="recientes-heading" className="animate-slide-up">
          <div className="flex items-baseline justify-between mb-4">
            <h2 id="recientes-heading" className="font-display text-xl font-bold uppercase tracking-tight text-text-primary">
              Inspirado en lo último que viste
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
