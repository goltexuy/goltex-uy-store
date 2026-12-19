'use client';
// ./src/components/catalogo/CatalogPageView.tsx
import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  X,
  SlidersHorizontal,
  LayoutGrid,
  List,
  RotateCcw,
  MapPin,
  Check,
} from 'lucide-react';
import { useStore, SortOption } from '../../context/StoreContext';
import {
  ALL_SIZES,
  CATEGORY_LABELS,
  JerseyCategory,
  JerseySize,
  JerseyVersion,
} from '../../services/catalogService';
import { ProductCard } from '../producto/ProductCard';
import { CatalogProductRow } from './CatalogProductRow';

type PriceBand = 'todos' | 'hasta-2500' | '2500-4000' | 'mas-4000';
type ExtendedSort = SortOption | 'mas-vendidas';
type ViewMode = 'grid' | 'list';

const PAGE_SIZE = 12;

const CATEGORIES: JerseyCategory[] = [
  'todos',
  'futbol-uruguayo',
  'selecciones',
  'clubes-europeos',
  'retro',
];

const PRICE_BANDS: { id: PriceBand; label: string }[] = [
  { id: 'todos', label: 'Cualquier precio' },
  { id: 'hasta-2500', label: 'Hasta $U 2.500' },
  { id: '2500-4000', label: '$U 2.500 a $U 4.000' },
  { id: 'mas-4000', label: 'Más de $U 4.000' },
];

export function CatalogPageView() {
  const searchParams = useSearchParams();
  const {
    products,
    department,
    setIsLocationModalOpen,
    recentlyViewed,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<JerseyCategory>('todos');
  const [selectedSize, setSelectedSize] = useState<JerseySize | 'todos'>('todos');
  const [selectedVersion, setSelectedVersion] = useState<JerseyVersion | 'todos'>('todos');
  const [selectedBrand, setSelectedBrand] = useState<string>('todas');
  const [priceBand, setPriceBand] = useState<PriceBand>('todos');
  const [onlyDeals, setOnlyDeals] = useState(false);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sortBy, setSortBy] = useState<ExtendedSort>('relevancia');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync initial query parameters if user arrives with ?categoria=...&q=...&talle=...&ofertas=1
  useEffect(() => {
    const catParam = searchParams.get('categoria') as JerseyCategory | null;
    if (catParam && CATEGORIES.includes(catParam)) {
      setActiveCategory(catParam);
    }
    const qParam = searchParams.get('q');
    if (qParam) setSearchQuery(qParam);

    const sizeParam = searchParams.get('talle') as JerseySize | null;
    if (sizeParam && ALL_SIZES.includes(sizeParam)) {
      setSelectedSize(sizeParam);
    }
    if (searchParams.get('ofertas') === '1') {
      setOnlyDeals(true);
    }
  }, [searchParams]);

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [
    searchQuery,
    activeCategory,
    selectedSize,
    selectedVersion,
    selectedBrand,
    priceBand,
    onlyDeals,
    onlyInStock,
    sortBy,
  ]);

  // Lock body scroll when mobile filter drawer is open
  useEffect(() => {
    if (!mobileFiltersOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileFiltersOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileFiltersOpen]);

  // Category counts from full catalog
  const categoryCounts = useMemo(() => {
    const counts: Record<JerseyCategory, number> = {
      todos: products.length,
      'futbol-uruguayo': 0,
      selecciones: 0,
      'clubes-europeos': 0,
      retro: 0,
    };
    for (const p of products) {
      if (p.category in counts) {
        counts[p.category] += 1;
      }
    }
    return counts;
  }, [products]);

  // Available brands derived dynamically from catalog
  const availableBrands = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      const b = (p.brand || '').trim();
      if (!b) continue;
      map.set(b, (map.get(b) ?? 0) + 1);
    }
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es'))
      .map(([name, count]) => ({ name, count }));
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((p) => {
      if (activeCategory !== 'todos' && p.category !== activeCategory) return false;
      if (selectedSize !== 'todos' && (p.sizesStock[selectedSize] ?? 0) <= 0) return false;
      if (selectedVersion !== 'todos' && p.version !== selectedVersion) return false;
      if (selectedBrand !== 'todas' && p.brand.toLowerCase() !== selectedBrand.toLowerCase()) {
        return false;
      }

      if (onlyDeals) {
        const hasDiscount = Boolean(p.originalPrice && p.originalPrice > p.price);
        if (!hasDiscount && !p.dealOfDay) return false;
      }

      if (onlyInStock) {
        const total = ALL_SIZES.reduce((sum, s) => sum + Math.max(0, p.sizesStock[s] ?? 0), 0);
        if (total <= 0) return false;
      }

      if (priceBand !== 'todos') {
        if (p.price <= 0) return false;
        if (priceBand === 'hasta-2500' && p.price > 2500) return false;
        if (priceBand === '2500-4000' && (p.price < 2500 || p.price > 4000)) return false;
        if (priceBand === 'mas-4000' && p.price <= 4000) return false;
      }

      if (q) {
        const haystack = `${p.title} ${p.team} ${p.league} ${p.brand} ${p.season} ${p.version}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'menor-precio':
        sorted.sort((a, b) => (a.price || Infinity) - (b.price || Infinity));
        break;
      case 'mayor-precio':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'mayor-descuento': {
        const disc = (p: (typeof products)[number]) =>
          p.originalPrice && p.originalPrice > p.price
            ? (p.originalPrice - p.price) / p.originalPrice
            : 0;
        sorted.sort((a, b) => disc(b) - disc(a));
        break;
      }
      case 'mas-vendidas':
        sorted.sort((a, b) => b.soldCount - a.soldCount);
        break;
      default:
        sorted.sort((a, b) => {
          const scoreA = (a.featured ? 2 : 0) + (a.dealOfDay ? 1 : 0);
          const scoreB = (b.featured ? 2 : 0) + (b.dealOfDay ? 1 : 0);
          return scoreB - scoreA || b.soldCount - a.soldCount;
        });
        break;
    }

    return sorted;
  }, [
    products,
    searchQuery,
    activeCategory,
    selectedSize,
    selectedVersion,
    selectedBrand,
    priceBand,
    onlyDeals,
    onlyInStock,
    sortBy,
  ]);

  const activeFilterChips = useMemo(() => {
    const chips: { id: string; label: string; onRemove: () => void }[] = [];
    if (activeCategory !== 'todos') {
      chips.push({
        id: 'cat',
        label: CATEGORY_LABELS[activeCategory],
        onRemove: () => setActiveCategory('todos'),
      });
    }
    if (selectedSize !== 'todos') {
      chips.push({
        id: 'size',
        label: `Talle ${selectedSize}`,
        onRemove: () => setSelectedSize('todos'),
      });
    }
    if (selectedVersion !== 'todos') {
      chips.push({
        id: 'version',
        label: selectedVersion,
        onRemove: () => setSelectedVersion('todos'),
      });
    }
    if (selectedBrand !== 'todas') {
      chips.push({
        id: 'brand',
        label: selectedBrand,
        onRemove: () => setSelectedBrand('todas'),
      });
    }
    if (priceBand !== 'todos') {
      const bandLabel = PRICE_BANDS.find((b) => b.id === priceBand)?.label ?? priceBand;
      chips.push({
        id: 'price',
        label: bandLabel,
        onRemove: () => setPriceBand('todos'),
      });
    }
    if (onlyDeals) {
      chips.push({
        id: 'deals',
        label: 'En oferta',
        onRemove: () => setOnlyDeals(false),
      });
    }
    if (onlyInStock) {
      chips.push({
        id: 'stock',
        label: 'Con stock inmediato',
        onRemove: () => setOnlyInStock(false),
      });
    }
    if (searchQuery.trim()) {
      chips.push({
        id: 'search',
        label: `"${searchQuery.trim()}"`,
        onRemove: () => setSearchQuery(''),
      });
    }
    return chips;
  }, [
    activeCategory,
    selectedSize,
    selectedVersion,
    selectedBrand,
    priceBand,
    onlyDeals,
    onlyInStock,
    searchQuery,
  ]);

  const resetAllFilters = () => {
    setSearchQuery('');
    setActiveCategory('todos');
    setSelectedSize('todos');
    setSelectedVersion('todos');
    setSelectedBrand('todas');
    setPriceBand('todos');
    setOnlyDeals(false);
    setOnlyInStock(false);
    setSortBy('relevancia');
  };

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const remainingCount = Math.max(0, filteredProducts.length - visibleProducts.length);

  const recentProducts = useMemo(
    () =>
      recentlyViewed
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 4),
    [recentlyViewed, products]
  );

  const filterPanelContent = (
    <div className="space-y-6">
      {/* Category */}
      <div>
        <h2 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-2.5">
          Categoría
        </h2>
        <ul className="space-y-1">
          {CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat;
            return (
              <li key={cat}>
                <button
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-[var(--radius-md)] text-sm transition-colors ${
                    isSelected
                      ? 'bg-celeste text-pitch font-bold'
                      : 'text-text-primary hover:bg-surface-subtle font-medium'
                  }`}
                >
                  <span className="truncate">{CATEGORY_LABELS[cat]}</span>
                  <span
                    className={`text-xs tabular-nums ${
                      isSelected ? 'text-pitch/80 font-bold' : 'text-text-tertiary'
                    }`}
                  >
                    {categoryCounts[cat]}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Size */}
      <div className="pt-5 border-t border-border-subtle">
        <h2 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-2.5">
          Talle disponible
        </h2>
        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            aria-pressed={selectedSize === 'todos'}
            onClick={() => setSelectedSize('todos')}
            className={`px-2.5 py-2 rounded-[var(--radius-sm)] text-xs font-semibold transition-colors ${
              selectedSize === 'todos'
                ? 'bg-pitch text-white'
                : 'bg-surface-elevated text-text-primary border border-border-subtle hover:border-celeste-deep'
            }`}
          >
            Todos
          </button>
          {ALL_SIZES.map((sz) => {
            const active = selectedSize === sz;
            return (
              <button
                key={sz}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedSize(sz)}
                className={`px-2.5 py-2 rounded-[var(--radius-sm)] text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-pitch text-white'
                    : 'bg-surface-elevated text-text-primary border border-border-subtle hover:border-celeste-deep'
                }`}
              >
                {sz}
              </button>
            );
          })}
        </div>
      </div>

      {/* Version */}
      <div className="pt-5 border-t border-border-subtle">
        <h2 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-2.5">
          Versión
        </h2>
        <div className="space-y-1.5">
          {(
            [
              { id: 'todos', label: 'Todas las versiones' },
              { id: 'Hincha (Stadium)', label: 'Hincha (Stadium)' },
              { id: 'Jugador (Authentic)', label: 'Jugador (Authentic)' },
            ] as const
          ).map((opt) => {
            const active = selectedVersion === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedVersion(opt.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-[var(--radius-sm)] text-xs font-medium transition-colors ${
                  active
                    ? 'bg-celeste-soft text-celeste-ink font-semibold border border-celeste/40'
                    : 'text-text-primary hover:bg-surface-subtle border border-transparent'
                }`}
              >
                <span>{opt.label}</span>
                {active && <Check className="w-3.5 h-3.5 text-celeste-deep" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Brand */}
      {availableBrands.length > 0 && (
        <div className="pt-5 border-t border-border-subtle">
          <h2 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-2.5">
            Marca
          </h2>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedBrand('todas')}
              className={`px-2.5 py-1.5 rounded-[var(--radius-sm)] text-xs font-medium transition-colors ${
                selectedBrand === 'todas'
                  ? 'bg-pitch text-white'
                  : 'bg-surface-elevated text-text-primary border border-border-subtle hover:border-celeste-deep'
              }`}
            >
              Todas
            </button>
            {availableBrands.map((brand) => {
              const active = selectedBrand.toLowerCase() === brand.name.toLowerCase();
              return (
                <button
                  key={brand.name}
                  type="button"
                  onClick={() => setSelectedBrand(brand.name)}
                  className={`px-2.5 py-1.5 rounded-[var(--radius-sm)] text-xs font-medium transition-colors ${
                    active
                      ? 'bg-pitch text-white'
                      : 'bg-surface-elevated text-text-primary border border-border-subtle hover:border-celeste-deep'
                  }`}
                >
                  {brand.name} ({brand.count})
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Price Band */}
      <div className="pt-5 border-t border-border-subtle">
        <h2 className="text-xs font-bold text-text-secondary uppercase tracking-wider mb-2.5">
          Precio en $U
        </h2>
        <div className="space-y-1.5">
          {PRICE_BANDS.map((band) => {
            const active = priceBand === band.id;
            return (
              <button
                key={band.id}
                type="button"
                aria-pressed={active}
                onClick={() => setPriceBand(band.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-[var(--radius-sm)] text-xs font-medium transition-colors ${
                  active
                    ? 'bg-celeste-soft text-celeste-ink font-semibold border border-celeste/40'
                    : 'text-text-primary hover:bg-surface-subtle border border-transparent'
                }`}
              >
                <span>{band.label}</span>
                {active && <Check className="w-3.5 h-3.5 text-celeste-deep" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Toggles */}
      <div className="pt-5 border-t border-border-subtle space-y-2.5">
        <label className="flex items-center gap-2.5 text-sm text-text-primary cursor-pointer select-none">
          <input
            type="checkbox"
            checked={onlyInStock}
            onChange={(e) => setOnlyInStock(e.target.checked)}
            className="w-4 h-4 rounded border-border-default accent-celeste-deep"
          />
          <span className="font-medium">Solo con stock inmediato</span>
        </label>
        <label className="flex items-center gap-2.5 text-sm text-text-primary cursor-pointer select-none">
          <input
            type="checkbox"
            checked={onlyDeals}
            onChange={(e) => setOnlyDeals(e.target.checked)}
            className="w-4 h-4 rounded border-border-default accent-celeste-deep"
          />
          <span className="font-medium">Solo en oferta</span>
        </label>
      </div>
    </div>
  );

  return (
    <main className="min-h-screen bg-canvas">
      {/* Editorial Pitch Header */}
      <section className="relative overflow-hidden bg-pitch text-white border-b border-white/10">
        {/* Ambient celeste glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 pitch-glow"
          style={{
            background:
              'radial-gradient(ellipse 55% 90% at 78% 15%, rgba(36,179,240,0.22) 0%, rgba(36,179,240,0.06) 45%, transparent 70%)',
          }}
        />
        <div className="relative max-w-[1200px] mx-auto px-4 py-8 md:py-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h1 className="animate-rise-in font-display text-[clamp(2rem,4vw,3.25rem)] font-extrabold uppercase tracking-tight leading-none">
                {activeCategory === 'todos'
                  ? 'Catálogo de camisetas'
                  : CATEGORY_LABELS[activeCategory]}
              </h1>
              <p
                className="animate-rise-in mt-2.5 text-sm md:text-base text-white/75 leading-relaxed"
                style={{ animationDelay: '70ms' }}
              >
                Fútbol uruguayo, selecciones, clubes europeos y ediciones retro. Precios en pesos
                uruguayos con envío por DAC a todo el país.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsLocationModalOpen(true)}
              className="animate-rise-in self-start lg:self-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-[var(--radius-md)] bg-pitch-soft border border-white/15 hover:border-celeste text-xs font-medium text-white/90 transition-colors"
              style={{ animationDelay: '130ms' }}
            >
              <MapPin className="w-4 h-4 text-celeste shrink-0" aria-hidden="true" />
              <span>
                Envío a <strong className="text-white">{department}</strong> · Gratis desde $U 4.000
              </span>
            </button>
          </div>

          {/* Integrated Search Input */}
          <div
            className="animate-rise-in mt-6 max-w-2xl relative"
            style={{ animationDelay: '180ms' }}
          >
            <Search
              className="w-4 h-4 text-white/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por equipo, selección, jugador, marca o temporada..."
              aria-label="Buscar camisetas en el catálogo"
              className="w-full h-11 pl-10 pr-10 rounded-[var(--radius-md)] bg-pitch-soft border border-white/15 text-sm text-white placeholder:text-white/45 focus:border-celeste focus:outline-none focus:ring-2 focus:ring-celeste/30 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/60 hover:text-white rounded"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Main Content: Sticky Filter Sidebar + Results Grid */}
      <div className="max-w-[1200px] mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Desktop Sidebar */}
          <aside
            aria-label="Filtros del catálogo"
            className="hidden lg:block w-[260px] shrink-0 card-base p-5 lg:sticky lg:top-20"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-bold text-text-primary flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-celeste-deep" aria-hidden="true" />
                Filtros
              </span>
              {activeFilterChips.length > 0 && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-xs font-semibold text-celeste-deep hover:underline"
                >
                  Limpiar
                </button>
              )}
            </div>
            {filterPanelContent}
          </aside>

          {/* Results Column */}
          <div className="flex-1 min-w-0 w-full space-y-5">
            {/* Toolbar: Count, Mobile Filter Trigger, View Toggle, Sort */}
            <div className="card-base p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden inline-flex items-center gap-2 px-3 py-2 rounded-[var(--radius-md)] bg-surface-elevated border border-border-default text-xs font-semibold text-text-primary hover:border-celeste-deep"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-celeste-deep" aria-hidden="true" />
                  Filtros
                  {activeFilterChips.length > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-celeste text-pitch text-[10px] font-bold tabular-nums">
                      {activeFilterChips.length}
                    </span>
                  )}
                </button>

                <p className="text-sm text-text-secondary tabular-nums">
                  <strong className="text-text-primary font-semibold">
                    {filteredProducts.length}
                  </strong>{' '}
                  {filteredProducts.length === 1 ? 'camiseta encontrada' : 'camisetas encontradas'}
                </p>
              </div>

              <div className="flex items-center gap-2.5 ml-auto">
                {/* View Mode Toggle */}
                <div
                  className="hidden sm:inline-flex items-center rounded-[var(--radius-md)] border border-border-default bg-surface-elevated p-0.5"
                  role="group"
                  aria-label="Modo de visualización"
                >
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    aria-pressed={viewMode === 'grid'}
                    aria-label="Vista en grilla"
                    className={`p-1.5 rounded-[var(--radius-sm)] transition-colors ${
                      viewMode === 'grid'
                        ? 'bg-white text-pitch shadow-xs'
                        : 'text-text-tertiary hover:text-text-primary'
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    aria-pressed={viewMode === 'list'}
                    aria-label="Vista en lista"
                    className={`p-1.5 rounded-[var(--radius-sm)] transition-colors ${
                      viewMode === 'list'
                        ? 'bg-white text-pitch shadow-xs'
                        : 'text-text-tertiary hover:text-text-primary'
                    }`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>

                {/* Sort Select */}
                <div className="flex items-center gap-2">
                  <label htmlFor="catalog-sort" className="text-xs text-text-secondary hidden sm:inline">
                    Ordenar:
                  </label>
                  <select
                    id="catalog-sort"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as ExtendedSort)}
                    className="input-base h-9 bg-surface-elevated w-auto min-w-[165px] text-xs sm:text-sm"
                  >
                    <option value="relevancia">Más relevantes</option>
                    <option value="mas-vendidas">Más vendidas</option>
                    <option value="menor-precio">Menor precio</option>
                    <option value="mayor-precio">Mayor precio</option>
                    <option value="mayor-descuento">Mayor descuento</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Active Filter Chips */}
            {activeFilterChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {activeFilterChips.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={chip.onRemove}
                    className="animate-scale-in inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-border-default hover:border-celeste-deep text-xs font-medium text-text-primary transition-colors"
                  >
                    <span>{chip.label}</span>
                    <X className="w-3 h-3 text-text-tertiary" aria-hidden="true" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-celeste-deep hover:underline px-2 py-1"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  Limpiar todo
                </button>
              </div>
            )}

            {/* Product Results */}
            {visibleProducts.length > 0 ? (
              <>
                {viewMode === 'grid' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {visibleProducts.map((product, idx) => (
                      <div
                        key={product.id}
                        className="catalog-card-enter h-full [&>article]:h-full"
                        style={{ animationDelay: `${Math.min(idx, 9) * 45}ms` }}
                      >
                        <ProductCard product={product} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {visibleProducts.map((product, idx) => (
                      <div
                        key={product.id}
                        className="catalog-card-enter"
                        style={{ animationDelay: `${Math.min(idx, 9) * 40}ms` }}
                      >
                        <CatalogProductRow product={product} />
                      </div>
                    ))}
                  </div>
                )}

                {remainingCount > 0 && (
                  <div className="pt-4 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                      className="btn-secondary px-6 py-2.5"
                    >
                      Mostrar {Math.min(PAGE_SIZE, remainingCount)} camisetas más ({remainingCount}{' '}
                      restantes)
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="card-base py-16 px-6 text-center">
                <h2 className="text-lg font-semibold text-text-primary">
                  No encontramos camisetas con esa combinación de filtros
                </h2>
                <p className="text-sm text-text-secondary mt-1.5 max-w-md mx-auto">
                  Probá quitando algún filtro de talle o marca, o volvé a ver todo el catálogo
                  disponible en GOLTEX.uy.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="mt-5 btn-primary"
                >
                  Ver todo el catálogo
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Recently Viewed */}
        {recentProducts.length > 0 && (
          <section aria-labelledby="catalog-recent-heading" className="mt-12 pt-8 border-t border-border-subtle">
            <h2
              id="catalog-recent-heading"
              className="font-display text-xl font-bold uppercase tracking-tight text-text-primary mb-4"
            >
              Viste hace poco
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {recentProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Filtros del catálogo"
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 w-full max-w-xs bg-white h-full overflow-y-auto p-5 shadow-2xl flex flex-col">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-border-subtle">
              <span className="text-base font-bold text-text-primary flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-celeste-deep" aria-hidden="true" />
                Filtrar camisetas
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Cerrar filtros"
                className="p-1.5 rounded-full hover:bg-surface-subtle text-text-secondary"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1">{filterPanelContent}</div>

            <div className="pt-4 mt-6 border-t border-border-subtle flex items-center gap-2.5 sticky bottom-0 bg-white pb-1">
              {activeFilterChips.length > 0 && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="btn-secondary flex-1 py-2.5"
                >
                  Limpiar
                </button>
              )}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="btn-primary flex-1 py-2.5"
              >
                Ver {filteredProducts.length}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
