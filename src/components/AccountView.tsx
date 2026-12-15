'use client';
// ./src/components/AccountView.tsx
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Heart,
  LogOut,
  MapPin,
  Package,
  Save,
  ShieldCheck,
  ShoppingCart,
  User,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { URUGUAY_DEPARTMENTS } from '../services/catalogService';

export function AccountView() {
  const {
    currentUser,
    updateUserProfile,
    logoutUser,
    orderHistory,
    favorites,
    cartCount,
    setIsFavoritesOpen,
  } = useStore();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [documentId, setDocumentId] = useState('');
  const [department, setDepartment] = useState('Montevideo');
  const [locality, setLocality] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!currentUser) return;
    setName(currentUser.name);
    setPhone(currentUser.phone);
    setDocumentId(currentUser.documentId || '');
    setDepartment(currentUser.department);
    setLocality(currentUser.locality);
    setStreetAddress(currentUser.streetAddress);
    setPostalCode(currentUser.postalCode);
  }, [currentUser]);

  if (!currentUser) {
    return (
      <main className="max-w-[720px] mx-auto px-4 py-14">
        <div className="bg-white rounded-[8px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] px-6 py-12 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-[#E0F4FD] text-[#0284C7] flex items-center justify-center mx-auto">
            <User className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-[#0B0D10]">Ingresá a tu cuenta GOLTEX.uy</h1>
          <p className="text-sm text-[#52606D] max-w-md mx-auto">
            Iniciá sesión o registrate gratis para administrar tus datos de envío en Uruguay, favoritos y compras.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/ingresar"
              className="px-6 py-2.5 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors"
            >
              Iniciar sesión
            </Link>
            <Link
              href="/ingresar?modo=registro"
              className="px-5 py-2.5 rounded-[6px] bg-[#E0F4FD] hover:bg-[#CBEBFC] text-[#0369A1] text-sm font-semibold transition-colors"
            >
              Crear cuenta
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      name: name.trim() || currentUser.name,
      phone: phone.trim(),
      documentId: documentId.trim() || undefined,
      department,
      locality: locality.trim(),
      streetAddress: streetAddress.trim(),
      postalCode: postalCode.trim(),
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2600);
  };

  return (
    <main className="max-w-[1100px] mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] hover:underline mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver a la tienda
          </Link>
          <h1 className="text-[24px] font-bold text-[#0B0D10] leading-tight">
            Mi cuenta · {currentUser.name}
          </h1>
          <p className="text-xs text-[#52606D] mt-0.5">
            {currentUser.email} · Miembro desde {currentUser.createdAt} ·{' '}
            {currentUser.role === 'admin' ? 'Administrador de catálogo' : 'Cuenta personal'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {currentUser.role === 'admin' && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] bg-[#0B0D10] hover:bg-[#1E293B] text-white text-xs font-semibold transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-[#24B3F0]" />
              Panel de Administrador
            </Link>
          )}
          <button
            type="button"
            onClick={logoutUser}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] bg-white border border-[#CBD5E1] hover:border-red-300 text-xs font-semibold text-[#334155] hover:text-red-600 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Cerrar sesión
          </button>
        </div>
      </div>

      {/* Quick Activity Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          href="/mis-compras"
          className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-4 flex items-center gap-3.5 hover:border-[#0284C7] border border-transparent transition-colors"
        >
          <span className="w-10 h-10 rounded-full bg-[#E0F4FD] text-[#0284C7] flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[#0B0D10]">Mis compras</p>
            <p className="text-xs text-[#52606D] tabular-nums">
              {orderHistory.length} {orderHistory.length === 1 ? 'pedido registrado' : 'pedidos registrados'}
            </p>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setIsFavoritesOpen(true)}
          className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-4 flex items-center gap-3.5 text-left hover:border-[#0284C7] border border-transparent transition-colors"
        >
          <span className="w-10 h-10 rounded-full bg-[#E0F4FD] text-[#0284C7] flex items-center justify-center shrink-0">
            <Heart className="w-5 h-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[#0B0D10]">Favoritos guardados</p>
            <p className="text-xs text-[#52606D] tabular-nums">
              {favorites.length} {favorites.length === 1 ? 'camiseta favorita' : 'camisetas favoritas'}
            </p>
          </div>
        </button>

        <Link
          href="/carrito"
          className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-4 flex items-center gap-3.5 hover:border-[#0284C7] border border-transparent transition-colors"
        >
          <span className="w-10 h-10 rounded-full bg-[#E0F4FD] text-[#0284C7] flex items-center justify-center shrink-0">
            <ShoppingCart className="w-5 h-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[#0B0D10]">Tu carrito actual</p>
            <p className="text-xs text-[#52606D] tabular-nums">
              {cartCount} {cartCount === 1 ? 'unidad seleccionada' : 'unidades seleccionadas'}
            </p>
          </div>
        </Link>
      </div>

      {/* Editable Personal & Address Form */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-white rounded-[8px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-6 space-y-5"
      >
        <div className="flex items-center gap-2 pb-3 border-b border-[#E2E8F0]">
          <MapPin className="w-5 h-5 text-[#0284C7]" />
          <h2 className="text-base font-semibold text-[#0B0D10]">
            Datos personales y dirección predeterminada para Envío Full
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="acc-name" className="block text-xs font-medium text-[#52606D] mb-1">
              Nombre y apellido
            </label>
            <input
              id="acc-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
            />
          </div>

          <div>
            <label htmlFor="acc-phone" className="block text-xs font-medium text-[#52606D] mb-1">
              Celular de contacto
            </label>
            <input
              id="acc-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
            />
          </div>

          <div>
            <label htmlFor="acc-doc" className="block text-xs font-medium text-[#52606D] mb-1">
              Cédula de Identidad
            </label>
            <input
              id="acc-doc"
              type="text"
              value={documentId}
              onChange={(e) => setDocumentId(e.target.value)}
              className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
            />
          </div>

          <div>
            <label htmlFor="acc-dept" className="block text-xs font-medium text-[#52606D] mb-1">
              Departamento
            </label>
            <select
              id="acc-dept"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
            >
              {URUGUAY_DEPARTMENTS.map((dep) => (
                <option key={dep} value={dep}>
                  {dep}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="acc-loc" className="block text-xs font-medium text-[#52606D] mb-1">
              Barrio o localidad
            </label>
            <input
              id="acc-loc"
              type="text"
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
            />
          </div>

          <div>
            <label htmlFor="acc-cp" className="block text-xs font-medium text-[#52606D] mb-1">
              Código postal
            </label>
            <input
              id="acc-cp"
              type="text"
              maxLength={5}
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value.replace(/\D/g, ''))}
              className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="acc-street" className="block text-xs font-medium text-[#52606D] mb-1">
              Dirección de entrega
            </label>
            <input
              id="acc-street"
              type="text"
              value={streetAddress}
              onChange={(e) => setStreetAddress(e.target.value)}
              placeholder="Calle, número y apartamento"
              className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {savedNotice ? (
            <span className="text-xs font-semibold text-[#00A650]">
              ¡Cambios guardados! Se aplicarán automáticamente en tu próximo checkout.
            </span>
          ) : (
            <span className="text-xs text-[#64748B]">
              Tus datos se sincronizan automáticamente con tu carrito y envíos.
            </span>
          )}
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors"
          >
            <Save className="w-4 h-4" />
            Guardar cambios
          </button>
        </div>
      </form>
    </main>
  );
}
