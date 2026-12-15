'use client';
// ./src/components/Header.tsx
import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Search, MapPin, ShoppingCart, Heart, Zap, X, Package, User, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORY_LABELS, JerseyCategory } from '../services/catalogService';
import { formatUYU } from '../utils/formatters';

export function Header() {
  const {
    products,
    searchQuery,
    setSearchQuery,
    activeCategory,
    setActiveCategory,
    onlyFullShipping,
    setOnlyFullShipping,
    onlyDeals,
    setOnlyDeals,
    department,
    cartCount,
    favorites,
    orderHistory,
    activeView,
    openProduct,
    goHome,
    openCartPage,
    openOrdersPage,
    setIsFavoritesOpen,
    setIsLocationModalOpen,
    resetFilters,
    currentUser,
  } = useStore();

  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const suggestions = searchQuery.trim()
    ? products
        .filter((p) =>
          `${p.title} ${p.team} ${p.league} ${p.brand}`
            .toLowerCase()
            .includes(searchQuery.trim().toLowerCase())
        )
        .slice(0, 5)
    : [];

  const scrollToCatalog = () => {
    window.setTimeout(() => {
      document.getElementById('catalogo-camisetas')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearchFocused(false);
    goHome();
    scrollToCatalog();
  };

  const handleCategoryClick = (category: JerseyCategory) => {
    goHome();
    setOnlyDeals(false);
    setOnlyFullShipping(false);
    setActiveCategory(category);
    scrollToCatalog();
  };

  const handleDealsClick = () => {
    goHome();
    setActiveCategory('todos');
    setOnlyFullShipping(false);
    setOnlyDeals(true);
    scrollToCatalog();
  };

  const handleFullClick = () => {
    goHome();
    setActiveCategory('todos');
    setOnlyDeals(false);
    setOnlyFullShipping(true);
    scrollToCatalog();
  };

  const handleBrandClick = () => {
    goHome();
    resetFilters();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navCategories: JerseyCategory[] = [
    'futbol-uruguayo',
    'selecciones',
    'clubes-europeos',
    'retro',
  ];

  return (
    <header className="w-full bg-[#24B3F0] border-b border-black/10 text-[#0B0D10]">
      <div className="max-w-[1200px] mx-auto px-4 pt-2.5 pb-2">
        {/* Top Row: Brand — Central Search — Right Promo / Cart */}
        <div className="flex items-center justify-between gap-4 md:gap-8">
          {/* Brand Logo + Wordmark */}
          <button
            type="button"
            onClick={handleBrandClick}
            className="flex items-center gap-2.5 shrink-0 text-left focus-visible:outline-2 focus-visible:outline-[#0B0D10] rounded"
            aria-label="GOLTEX.uy Inicio"
          >
            <img
              src="/assets/aistudio/Meta_AI_goltex_circular_celeste_blanco_20261201_052548_6e077757.png"
              alt="Logo GOLTEX.uy"
              className="w-11 h-11 rounded-full object-cover shadow-xs shrink-0 bg-white"
            />
            <span className="font-bold italic text-[20px] tracking-tight text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.2)] leading-none whitespace-nowrap">
              GOLTEX<span className="text-[#0B0D10] not-italic font-extrabold">.uy</span>
            </span>
          </button>

          {/* Search Input */}
          <div ref={searchContainerRef} className="relative flex-1 max-w-[600px]">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setIsSearchFocused(true)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar camisetas de Uruguay, Peñarol, Nacional, Real Madrid..."
                aria-label="Buscar camisetas deportivas"
                className="w-full h-10 bg-white rounded-[4px] pl-4 pr-20 text-[15px] text-[#0B0D10] placeholder:text-[#7B8794] shadow-[0_1px_3px_0_rgba(0,0,0,0.18)] focus:outline-none focus:ring-2 focus:ring-[#0B0D10]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-11 p-1.5 text-[#52606D] hover:text-[#0B0D10]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="submit"
                aria-label="Buscar"
                className="absolute right-0 top-0 h-10 w-11 flex items-center justify-center border-l border-[#E2E8F0] text-[#52606D] hover:text-[#0B0D10] transition-colors"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            {/* Live Autocomplete Dropdown */}
            {isSearchFocused && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-[42px] bg-white rounded-[4px] shadow-[0_8px_24px_rgba(0,0,0,0.16)] border border-[#E2E8F0] z-50 overflow-hidden">
                <ul>
                  {suggestions.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setIsSearchFocused(false);
                          openProduct(item.id);
                        }}
                        className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#F0F9FF] transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Search className="w-3.5 h-3.5 text-[#7B8794] shrink-0" />
                          <span className="text-sm text-[#0B0D10] truncate">{item.title}</span>
                        </div>
                        <span className="text-xs font-semibold text-[#0B0D10] tabular-nums whitespace-nowrap shrink-0">
                          {formatUYU(item.price)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right Action: Full Uruguay highlight + Mobile Cart */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleFullClick}
              className="flex items-center gap-1.5 text-xs font-semibold text-[#0B0D10] bg-white/90 hover:bg-white px-3 py-1.5 rounded-[4px] shadow-xs transition-colors whitespace-nowrap shrink-0"
            >
              <Zap className="w-3.5 h-3.5 text-[#0284C7] fill-[#0284C7]" />
              <span>Envíos Full gratis desde $U 3.900</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => openCartPage('cart')}
            aria-label="Abrir carrito"
            className="lg:hidden relative p-2 text-[#0B0D10] hover:opacity-80 shrink-0"
          >
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#0B0D10] text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            )}
          </button>
        </div>

        {/* Second Row: Delivery Location — Category Nav — User Utilities */}
        <div className="mt-2 flex items-center justify-between gap-4 text-[13px]">
          {/* Delivery Department Selector */}
          <button
            type="button"
            onClick={() => setIsLocationModalOpen(true)}
            className="flex items-center gap-1.5 text-left text-[#0B0D10] hover:bg-black/5 transition-colors py-1 px-1.5 -ml-1.5 rounded shrink-0"
          >
            <MapPin className="w-4 h-4 text-[#0B0D10] shrink-0" />
            <span className="leading-tight">
              <span className="block text-[11px] text-[#0B0D10]/75">Enviar a</span>
              <span className="block text-[13px] font-semibold whitespace-nowrap">{department}</span>
            </span>
          </button>

          {/* Primary Navigation Links */}
          <nav
            aria-label="Categorías de camisetas"
            className="hidden md:flex items-center gap-5 overflow-x-auto"
          >
            {navCategories.map((cat) => {
              const isActive = activeCategory === cat && !onlyDeals && !onlyFullShipping;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryClick(cat)}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                    isActive
                      ? 'border-[#0B0D10] text-[#0B0D10] font-bold'
                      : 'border-transparent text-[#0B0D10]/85 hover:text-[#0B0D10] font-medium'
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              );
            })}
            <button
              type="button"
              onClick={handleDealsClick}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                onlyDeals
                  ? 'border-[#0B0D10] text-[#0B0D10] font-bold'
                  : 'border-transparent text-[#0B0D10]/85 hover:text-[#0B0D10] font-medium'
              }`}
            >
              Ofertas
            </button>
            <button
              type="button"
              onClick={handleFullClick}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                onlyFullShipping
                  ? 'border-[#0B0D10] text-[#0B0D10] font-bold'
                  : 'border-transparent text-[#0B0D10]/85 hover:text-[#0B0D10] font-medium'
              }`}
            >
              Envío Full
            </button>
          </nav>

          {/* Right User Utilities */}
          <div className="flex items-center gap-3 md:gap-4 shrink-0">
            {currentUser ? (
              <>
                <Link
                  href="/mi-cuenta"
                  className={`flex items-center gap-1.5 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    activeView === 'account'
                      ? 'border-[#0B0D10] text-[#0B0D10] font-bold'
                      : 'border-transparent text-[#0B0D10]/90 hover:text-black font-semibold'
                  }`}
                >
                  <User className="w-4 h-4" />
                  <span className="max-w-[110px] truncate">{currentUser.name.split(' ')[0]}</span>
                </Link>

                {currentUser.role === 'admin' && (
                  <Link
                    href="/admin"
                    className={`flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                      activeView === 'admin'
                        ? 'border-[#0B0D10] text-[#0B0D10] font-bold'
                        : 'border-transparent text-[#0B0D10]/90 hover:text-black font-semibold'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Admin</span>
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link
                  href="/ingresar?modo=registro"
                  className="hidden sm:inline-block whitespace-nowrap shrink-0 py-1 text-[#0B0D10]/90 hover:text-black font-medium transition-colors"
                >
                  Creá tu cuenta
                </Link>
                <Link
                  href="/ingresar"
                  className={`flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    activeView === 'auth'
                      ? 'border-[#0B0D10] text-[#0B0D10] font-bold'
                      : 'border-transparent text-[#0B0D10]/90 hover:text-black font-semibold'
                  }`}
                >
                  <User className="w-4 h-4 sm:hidden" />
                  <span>Ingresá</span>
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => openOrdersPage()}
              className={`flex items-center gap-1.5 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                activeView === 'orders'
                  ? 'border-[#0B0D10] text-[#0B0D10] font-bold'
                  : 'border-transparent text-[#0B0D10]/90 hover:text-black font-medium'
              }`}
            >
              <Package className="w-4 h-4" />
              <span className="hidden md:inline">Mis compras</span>
              {orderHistory.length > 0 && (
                <span className="text-xs font-bold tabular-nums">({orderHistory.length})</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsFavoritesOpen(true)}
              className="flex items-center gap-1.5 text-[#0B0D10]/90 hover:text-black font-medium whitespace-nowrap shrink-0"
              aria-label="Favoritos"
            >
              <Heart className="w-4 h-4" />
              <span className="hidden xl:inline">Favoritos</span>
              {favorites.length > 0 && (
                <span className="text-xs font-bold tabular-nums">({favorites.length})</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => openCartPage('cart')}
              className="hidden lg:flex items-center gap-1.5 text-[#0B0D10] hover:opacity-80 font-semibold whitespace-nowrap shrink-0"
              aria-label={`Carrito con ${cartCount} productos`}
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Carrito</span>
              {cartCount > 0 && (
                <span className="min-w-[20px] h-[20px] px-1.5 rounded-full bg-[#0B0D10] text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
