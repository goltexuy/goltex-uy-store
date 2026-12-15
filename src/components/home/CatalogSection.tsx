'use client';
// ./src/components/CatalogSection.tsx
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
      {!hasActiveFilters && (
        <section aria-labelledby="ofertas-heading">
          <div className="flex items-baseline justify-between mb-4">
            <div className="flex items-baseline gap-3">
              <h2 id="ofertas-heading" className="text-[22px] font-semibold text-[#0B0D10]">
                Ofertas de la semana
              </h2>
              <button
                type="button"
                onClick={() => {
                  setOnlyDeals(true);
                  document.getElementById('catalogo-camisetas')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="text-[14px] font-semibold text-[#0284C7] hover:underline"
              >
                Ver todas
              </button>
            </div>
            <span className="hidden sm:inline text-xs text-[#666666]">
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

      {/* Horizontal Promotional Banners — Mercado Libre Uruguay style */}
      {!hasActiveFilters && (
        <div className="space-y-4">
          <PromoWideBanner />
          <PromoDualBanners />
        </div>
      )}

      {/* Main Interactive Catalog with Filters */}
      <section id="catalogo-camisetas" aria-labelledby="catalogo-heading" className="scroll-mt-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-4">
          <div>
            <h2 id="catalogo-heading" className="text-[22px] font-semibold text-[#333333]">
              {searchQuery.trim()
                ? `Resultados para "${searchQuery.trim()}"`
                : onlyDeals
                ? 'Camisetas en oferta'
                : onlyFullShipping
                ? 'Camisetas con Envío Full'
                : CATEGORY_LABELS[activeCategory]}
            </h2>
            <p className="text-[13px] text-[#666666] mt-0.5 tabular-nums">
              {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'camiseta disponible' : 'camisetas disponibles'}
            </p>
          </div>

          {/* Sort Select */}
          <div className="flex items-center gap-2 text-[13px] text-[#333333]">
            <label htmlFor="sort-select" className="text-[#666666] whitespace-nowrap">
              Ordenar por:
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-white border border-[#DCDCDC] rounded-[6px] px-3 py-1.5 text-[13px] font-medium text-[#0B0D10] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
            >
              <option value="relevancia">Más relevantes</option>
              <option value="menor-precio">Menor precio</option>
              <option value="mayor-precio">Mayor precio</option>
              <option value="mayor-descuento">Mayor descuento</option>
            </select>
          </div>
        </div>

        {/* Filter Bar Card */}
        <div className="bg-white rounded-[6px] shadow-[0_1px_2px_0_rgba(0,0,0,0.12)] p-4 mb-5 space-y-3.5">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar camiseta por equipo, liga, marca o temporada..."
              aria-label="Buscar camisetas en el catálogo"
              className="w-full h-10 pl-9 pr-9 rounded-[6px] border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white text-sm text-[#0B0D10] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#24B3F0] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#64748B] hover:text-[#0B0D10] rounded"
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
                    className={`relative px-3.5 py-1.5 rounded-[6px] text-[13px] font-semibold transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'text-white'
                        : 'bg-[#F1F5F9] text-[#0B0D10] hover:bg-[#E2E8F0]'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="catalog-category-pill"
                        transition={{ type: 'spring', bounce: 0.18, duration: 0.36 }}
                        className="absolute inset-0 rounded-[6px] bg-[#0284C7]"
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
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] hover:underline whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Limpiar filtros
              </button>
            )}
          </div>

          {/* Row 2: Size Filter + Full & Deals Toggles */}
          <div className="pt-3 border-t border-[#F0F0F0] flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#666666] mr-1">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Talle:
              </span>
              <button
                type="button"
                aria-pressed={selectedSizeFilter === 'todos'}
                onClick={() => setSelectedSizeFilter('todos')}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  selectedSizeFilter === 'todos'
                    ? 'bg-[#333333] text-white'
                    : 'bg-[#F5F5F5] text-[#333333] hover:bg-[#E8E8E8]'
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
                  className={`min-w-[34px] px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                    selectedSizeFilter === size
                      ? 'bg-[#333333] text-white'
                      : 'bg-[#F5F5F5] text-[#333333] hover:bg-[#E8E8E8]'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-2 text-[13px] text-[#333333] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={onlyFullShipping}
                  onChange={(e) => setOnlyFullShipping(e.target.checked)}
                  className="w-4 h-4 rounded border-[#CCCCCC] accent-[#00A650]"
                />
                <span className="inline-flex items-center gap-1 font-medium">
                  Solo envío
                  <span className="inline-flex items-center font-extrabold italic text-[#00A650]">
                    <Zap className="w-3.5 h-3.5 fill-[#00A650]" />
                    FULL
                  </span>
                </span>
              </label>

              <label className="inline-flex items-center gap-2 text-[13px] text-[#0B0D10] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={onlyDeals}
                  onChange={(e) => setOnlyDeals(e.target.checked)}
                  className="w-4 h-4 rounded border-[#CCCCCC] accent-[#0284C7]"
                />
                <span className="font-medium">Solo con descuento</span>
              </label>
            </div>
          </div>
        </div>

        {/* Product Grid or Empty State */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-[6px] shadow-[0_1px_2px_0_rgba(0,0,0,0.12)] py-14 px-6 text-center">
            <h3 className="text-lg font-semibold text-[#0B0D10]">
              No encontramos camisetas con esos filtros
            </h3>
            <p className="text-sm text-[#52606D] mt-1.5 max-w-md mx-auto">
              Probá buscando otro club o selección, o limpiá los filtros activos para ver todo el catálogo de GOLTEX.uy.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 px-5 py-2.5 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors"
            >
              Ver todas las camisetas
            </button>
          </div>
        )}
      </section>

      {/* Recently Viewed Strip — Only renders once user has viewed products */}
      {recentProducts.length > 0 && (
        <section aria-labelledby="recientes-heading">
          <div className="flex items-baseline justify-between mb-4">
            <h2 id="recientes-heading" className="text-[20px] font-semibold text-[#333333]">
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
