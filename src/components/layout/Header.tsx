'use client';
// ./src/components/Header.tsx
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  MapPin,
  ShoppingCart,
  Heart,
  Package,
  User,
  ShieldCheck,
  Menu,
  LayoutGrid,
  Gift,
  MessageCircle,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { JerseyCategory } from '../../services/catalogService';
import { SplitTextHover, NavCurveUnderline } from './SplitTextHover';
import { NavMenuOverlay } from './NavMenuOverlay';

export function Header() {
  const {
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
    goHome,
    openCartPage,
    openOrdersPage,
    setIsFavoritesOpen,
    setIsLocationModalOpen,
    resetFilters,
    currentUser,
  } = useStore();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToCatalog = () => {
    window.setTimeout(() => {
      document.getElementById('catalogo-camisetas')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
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

  const handleCatalogClick = () => {
    goHome();
    resetFilters();
    scrollToCatalog();
  };

  const handleBrandClick = () => {
    goHome();
    resetFilters();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full bg-[#24B3F0] border-b border-black/10 text-[#0B0D10] transition-shadow duration-200 ${
          isScrolled ? 'shadow-[0_10px_28px_-10px_rgba(11,13,16,0.28)]' : ''
        }`}
      >
        <div className="max-w-[1200px] mx-auto px-4 h-16 flex items-center justify-between gap-4">
          {/* Left: Brand Logo + Wordmark */}
          <button
            type="button"
            onClick={handleBrandClick}
            className="group flex items-center gap-2.5 shrink-0 text-left focus-visible:outline-2 focus-visible:outline-[#0B0D10] rounded transition-transform duration-200 ease-out hover:-translate-y-0.5"
            aria-label="GOLTEX.uy Inicio"
          >
            <img
              src="/assets/aistudio/Meta_AI_goltex_circular_celeste_blanco_20261201_052548_6e077757.png"
              alt="Logo GOLTEX.uy"
              className="w-10 h-10 rounded-full object-cover shadow-xs shrink-0 bg-white"
            />
            <span className="font-bold italic text-[20px] tracking-tight text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.2)] leading-none whitespace-nowrap">
              GOLTEX<span className="text-[#0B0D10] not-italic font-extrabold">.uy</span>
            </span>
          </button>

          {/* Center: Page Links with Icons & NavMenuOverlay kinetic format */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center justify-center gap-6 lg:gap-8 text-[14px]"
          >
            <button
              type="button"
              data-active={activeView === 'home' ? 'true' : 'false'}
              onClick={handleCatalogClick}
              className={`nav-link-item nav-split-trigger relative inline-flex flex-col items-start whitespace-nowrap shrink-0 pt-1 pb-1 transition-colors ${
                activeView === 'home'
                  ? 'text-[#0B0D10] font-bold'
                  : 'text-[#0B0D10]/85 hover:text-[#0B0D10] font-semibold'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <LayoutGrid className="w-4 h-4 shrink-0" />
                <SplitTextHover text="Catálogo" staggerMs={14} />
              </span>
              <NavCurveUnderline className="w-full h-1.5 mt-0.5 text-[#0B0D10]" strokeWidth={6} />
            </button>

            <button
              type="button"
              data-active={activeView === 'orders' ? 'true' : 'false'}
              onClick={() => openOrdersPage()}
              className={`nav-link-item nav-split-trigger relative inline-flex flex-col items-start whitespace-nowrap shrink-0 pt-1 pb-1 transition-colors ${
                activeView === 'orders'
                  ? 'text-[#0B0D10] font-bold'
                  : 'text-[#0B0D10]/85 hover:text-[#0B0D10] font-semibold'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <Package className="w-4 h-4 shrink-0" />
                <SplitTextHover
                  text={orderHistory.length > 0 ? `Mis compras (${orderHistory.length})` : 'Mis compras'}
                  staggerMs={12}
                />
              </span>
              <NavCurveUnderline className="w-full h-1.5 mt-0.5 text-[#0B0D10]" strokeWidth={6} />
            </button>

            <Link
              href="/sorteo"
              data-active={activeView === 'sorteo' ? 'true' : 'false'}
              className={`nav-link-item nav-split-trigger relative inline-flex flex-col items-start whitespace-nowrap shrink-0 pt-1 pb-1 transition-colors ${
                activeView === 'sorteo'
                  ? 'text-[#0B0D10] font-bold'
                  : 'text-[#0B0D10]/85 hover:text-[#0B0D10] font-semibold'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <Gift className="w-4 h-4 shrink-0" />
                <SplitTextHover text="Sorteo Reyes" staggerMs={14} />
              </span>
              <NavCurveUnderline className="w-full h-1.5 mt-0.5 text-[#0B0D10]" strokeWidth={6} />
            </Link>

            <Link
              href="/contacto"
              data-active={activeView === 'contacto' ? 'true' : 'false'}
              className={`nav-link-item nav-split-trigger relative inline-flex flex-col items-start whitespace-nowrap shrink-0 pt-1 pb-1 transition-colors ${
                activeView === 'contacto'
                  ? 'text-[#0B0D10] font-bold'
                  : 'text-[#0B0D10]/85 hover:text-[#0B0D10] font-semibold'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <MessageCircle className="w-4 h-4 shrink-0" />
                <SplitTextHover text="Contacto" staggerMs={14} />
              </span>
              <NavCurveUnderline className="w-full h-1.5 mt-0.5 text-[#0B0D10]" strokeWidth={6} />
            </Link>

            {currentUser ? (
              <>
                <Link
                  href="/mi-cuenta"
                  data-active={activeView === 'account' ? 'true' : 'false'}
                  className={`nav-link-item nav-split-trigger relative inline-flex flex-col items-start whitespace-nowrap shrink-0 pt-1 pb-1 transition-colors ${
                    activeView === 'account'
                      ? 'text-[#0B0D10] font-bold'
                      : 'text-[#0B0D10]/85 hover:text-[#0B0D10] font-semibold'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <User className="w-4 h-4 shrink-0" />
                    <SplitTextHover text={currentUser.name.split(' ')[0]} staggerMs={14} />
                  </span>
                  <NavCurveUnderline className="w-full h-1.5 mt-0.5 text-[#0B0D10]" strokeWidth={6} />
                </Link>

                {currentUser.role === 'admin' && (
                  <Link
                    href="/admin"
                    data-active={activeView === 'admin' ? 'true' : 'false'}
                    className={`nav-link-item nav-split-trigger relative inline-flex flex-col items-start whitespace-nowrap shrink-0 pt-1 pb-1 transition-colors ${
                      activeView === 'admin'
                        ? 'text-[#0B0D10] font-bold'
                        : 'text-[#0B0D10]/85 hover:text-[#0B0D10] font-semibold'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <SplitTextHover text="Admin" staggerMs={14} />
                    </span>
                    <NavCurveUnderline className="w-full h-1.5 mt-0.5 text-[#0B0D10]" strokeWidth={6} />
                  </Link>
                )}
              </>
            ) : (
              <Link
                href="/ingresar"
                data-active={activeView === 'auth' ? 'true' : 'false'}
                className={`nav-link-item nav-split-trigger relative inline-flex flex-col items-start whitespace-nowrap shrink-0 pt-1 pb-1 transition-colors ${
                  activeView === 'auth'
                    ? 'text-[#0B0D10] font-bold'
                    : 'text-[#0B0D10]/85 hover:text-[#0B0D10] font-semibold'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <User className="w-4 h-4 shrink-0" />
                  <SplitTextHover text="Ingresá" staggerMs={14} />
                </span>
                <NavCurveUnderline className="w-full h-1.5 mt-0.5 text-[#0B0D10]" strokeWidth={6} />
              </Link>
            )}
          </nav>

          {/* Right: Location, Favorites, Cart & Overlay Menu Trigger */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsLocationModalOpen(true)}
              aria-label={`Cambiar departamento de envío (${department})`}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B0D10]/90 hover:text-[#0B0D10] hover:bg-black/5 px-2 py-1.5 rounded-[4px] transition-colors whitespace-nowrap"
            >
              <MapPin className="w-4 h-4 shrink-0" />
              <span className="hidden lg:inline">{department}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsFavoritesOpen(true)}
              aria-label="Favoritos"
              className="relative p-2 text-[#0B0D10] hover:bg-black/5 rounded-[4px] transition-colors"
            >
              <Heart className="w-5 h-5" />
              {favorites.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#0B0D10] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {favorites.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => openCartPage('cart')}
              aria-label={`Carrito con ${cartCount} productos`}
              className="relative p-2 text-[#0B0D10] hover:bg-black/5 rounded-[4px] transition-colors"
            >
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#0B0D10] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsMenuOpen(true)}
              aria-label="Abrir menú principal"
              aria-expanded={isMenuOpen}
              className="w-9 h-9 rounded-[4px] bg-[#0B0D10] text-white flex items-center justify-center hover:bg-[#1E293B] transition-colors shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <NavMenuOverlay
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        activeCategory={activeCategory}
        onlyDeals={onlyDeals}
        onlyFullShipping={onlyFullShipping}
        department={department}
        cartCount={cartCount}
        orderCount={orderHistory.length}
        currentUser={currentUser}
        onSelectHome={handleBrandClick}
        onSelectCategory={handleCategoryClick}
        onSelectDeals={handleDealsClick}
        onSelectFull={handleFullClick}
        onOpenCart={() => openCartPage('cart')}
        onOpenOrders={() => openOrdersPage()}
        onOpenLocation={() => setIsLocationModalOpen(true)}
      />
    </>
  );
}
