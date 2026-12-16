'use client';
// ./src/components/admin/AdminAuthGate.tsx
import React, { useState } from 'react';
import Link from 'next/link';
import { KeyRound, Loader2, Lock } from 'lucide-react';
import { StoreUser, useStore } from '../../context/StoreContext';

interface AdminAuthGateProps {
  currentUser?: StoreUser | null;
  onLogin?: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; message: string; requiresPasswordSetup?: boolean; user?: StoreUser }>;
  onSetupPassword?: (
    email: string,
    newPassword: string,
    confirmPassword: string
  ) => Promise<{ ok: boolean; message: string; user?: StoreUser }>;
  onDemoAdminLogin?: () => void | Promise<unknown>;
}

export function AdminAuthGate({
  currentUser: currentUserProp,
  onLogin: onLoginProp,
  onSetupPassword: onSetupPasswordProp,
  onDemoAdminLogin: onDemoAdminLoginProp,
}: AdminAuthGateProps = {}) {
  const store = useStore();
  const currentUser = currentUserProp !== undefined ? currentUserProp : store.currentUser;
  const onLogin = onLoginProp ?? store.authenticateWithServer;
  const onSetupPassword = onSetupPasswordProp ?? store.setupInitialPassword;
  const onDemoAdminLogin =
    onDemoAdminLoginProp ??
    (async () => {
      await store.authenticateWithServer('admin@goltex.uy', 'admin2026');
    });

  const [adminEmail, setAdminEmail] = useState('profematiasprestes@gmail.com');
  const [adminPass, setAdminPass] = useState('');
  const [isSetupMode, setIsSetupMode] = useState(false);
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [adminLoginErr, setAdminLoginErr] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminLoginErr('');
    setIsSubmitting(true);

    if (isSetupMode) {
      const res = await onSetupPassword(adminEmail, newPass, confirmPass);
      setIsSubmitting(false);
      if (!res.ok) setAdminLoginErr(res.message);
      return;
    }

    const res = await onLogin(adminEmail, adminPass);
    setIsSubmitting(false);
    if (res.requiresPasswordSetup) {
      setIsSetupMode(true);
      setAdminLoginErr('');
      return;
    }
    if (!res.ok || !res.user) {
      setAdminLoginErr(res.message);
      return;
    }
    if (res.user.role !== 'admin') {
      setAdminLoginErr('Esta cuenta tiene rol de cliente. Ingresá con una cuenta de administrador.');
    }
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
            ? `Iniciaste sesión como ${currentUser.name} (rol Cliente). Para agregar o modificar camisetas necesitás ingresar con una cuenta de Administrador.`
            : 'Ingresá con tu cuenta administradora. Si es tu primer ingreso con contraseña vacía, te pediremos crear una contraseña nueva.'}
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
              autoComplete="email"
              maxLength={120}
              disabled={isSetupMode}
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm disabled:bg-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
            />
          </div>

          {!isSetupMode ? (
            <div>
              <label htmlFor="adm-pass" className="block text-xs font-medium text-[#52606D] mb-1">
                Contraseña (dejala vacía en el primer ingreso)
              </label>
              <input
                id="adm-pass"
                type="password"
                autoComplete="current-password"
                maxLength={128}
                value={adminPass}
                onChange={(e) => setAdminPass(e.target.value)}
                placeholder="Vacía si es tu primer ingreso"
                className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
              />
            </div>
          ) : (
            <div className="p-3.5 rounded-[6px] bg-[#F0F9FF] border border-[#BAE6FD] space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0369A1]">
                <KeyRound className="w-4 h-4 shrink-0" />
                <span>Primer ingreso: configurá tu contraseña nueva</span>
              </div>
              <div>
                <label htmlFor="adm-new-pass" className="block text-xs font-medium text-[#52606D] mb-1">
                  Nueva contraseña (mín. 6 caracteres)
                </label>
                <input
                  id="adm-new-pass"
                  type="password"
                  required
                  autoComplete="new-password"
                  minLength={6}
                  maxLength={128}
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  className="w-full h-10 px-3 rounded-[6px] bg-white border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                />
              </div>
              <div>
                <label htmlFor="adm-confirm-pass" className="block text-xs font-medium text-[#52606D] mb-1">
                  Confirmar contraseña
                </label>
                <input
                  id="adm-confirm-pass"
                  type="password"
                  required
                  autoComplete="new-password"
                  minLength={6}
                  maxLength={128}
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  className="w-full h-10 px-3 rounded-[6px] bg-white border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                />
              </div>
            </div>
          )}

          {adminLoginErr && (
            <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-[6px] px-3 py-2">
              {adminLoginErr}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 h-10 px-4 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-70 text-white text-sm font-semibold transition-colors whitespace-nowrap inline-flex items-center justify-center gap-2"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {isSetupMode ? 'Guardar contraseña e ingresar' : 'Ingresar al panel'}
            </button>
            {!isSetupMode && (
              <button
                type="button"
                onClick={onDemoAdminLogin}
                className="h-10 px-4 rounded-[6px] bg-[#0B0D10] hover:bg-[#1E293B] text-[#24B3F0] text-xs font-semibold transition-colors whitespace-nowrap"
              >
                Acceso demo Admin
              </button>
            )}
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
