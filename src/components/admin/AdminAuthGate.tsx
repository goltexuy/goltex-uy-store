'use client';
// ./src/components/admin/AdminAuthGate.tsx
import React, { useState } from 'react';
import Link from 'next/link';
import { Lock } from 'lucide-react';
import { StoreUser } from '../../context/StoreContext';

interface AdminAuthGateProps {
  currentUser: StoreUser | null;
  onLogin: (email: string, password: string) => { ok: boolean; message: string; user?: StoreUser };
}

export function AdminAuthGate({ currentUser, onLogin }: AdminAuthGateProps) {
  const [adminEmail, setAdminEmail] = useState('admin@goltex.uy');
  const [adminPass, setAdminPass] = useState('');
  const [adminLoginErr, setAdminLoginErr] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onLogin(adminEmail, adminPass);
    if (!res.ok || !res.user) {
      setAdminLoginErr(res.message);
      return;
    }
    if (res.user.role !== 'admin') {
      setAdminLoginErr('Esta cuenta tiene rol de cliente. Ingresá con una cuenta de administrador.');
      return;
    }
    setAdminLoginErr('');
  };

  return (
    <main className="max-w-[580px] mx-auto px-4 py-12">
      <div className="bg-white rounded-[8px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-6 md:p-8 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-[#0B0D10] text-[#24B3F0] flex items-center justify-center shrink-0">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#0284C7]">Acceso restringido · GOLTEX.uy</p>
            <h1 className="text-xl font-bold text-[#0B0D10]">
              Panel de Administración de Catálogo
            </h1>
          </div>
        </div>

        <p className="text-sm text-[#52606D]">
          {currentUser
            ? `Iniciaste sesión como ${currentUser.name} (rol Cliente). Para agregar o modificar camisetas necesitás ingresar con la cuenta de Administrador.`
            : 'Ingresá con credenciales de administrador para dar de alta, editar o eliminar camisetas de la tienda.'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-3.5 pt-2 border-t border-[#F1F5F9]">
          <div>
            <label htmlFor="adm-email" className="block text-xs font-medium text-[#52606D] mb-1">
              Correo administrador
            </label>
            <input
              id="adm-email"
              type="email"
              required
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
            />
          </div>

          <div>
            <label htmlFor="adm-pass" className="block text-xs font-medium text-[#52606D] mb-1">
              Contraseña
            </label>
            <input
              id="adm-pass"
              type="password"
              required
              value={adminPass}
              onChange={(e) => setAdminPass(e.target.value)}
              placeholder="admin2026"
              className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
            />
          </div>

          {adminLoginErr && (
            <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-[6px] px-3 py-2">
              {adminLoginErr}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="submit"
              className="flex-1 h-10 px-4 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              Ingresar al panel
            </button>
            <button
              type="button"
              onClick={() => onLogin('admin@goltex.uy', 'admin2026')}
              className="h-10 px-4 rounded-[6px] bg-[#0B0D10] hover:bg-[#1E293B] text-[#24B3F0] text-xs font-semibold transition-colors whitespace-nowrap"
            >
              Acceso demo Admin
            </button>
          </div>
        </form>

        <div className="pt-2 text-center">
          <Link href="/" className="text-xs font-semibold text-[#0284C7] hover:underline">
            Volver a la tienda pública
          </Link>
        </div>
      </div>
    </main>
  );
}
