'use client';
// ./src/components/ingresar/AuthView.tsx
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Lock, ShieldCheck, UserCheck, Zap } from 'lucide-react';
import { RegisterPayload, useStore } from '../../context/StoreContext';
import { sanitizeInternalRedirect } from '../../utils/security';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';

export function AuthView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    currentUser,
    authenticateWithServer,
    setupInitialPassword,
    registerWithServer,
    department,
  } = useStore();

  const initialTab = searchParams.get('modo') === 'registro' ? 'register' : 'login';
  const redirectTarget = sanitizeInternalRedirect(searchParams.get('next'));
  const [activeTab, setActiveTab] = useState<'login' | 'register'>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!currentUser) return;
    if (redirectTarget) router.replace(redirectTarget);
  }, [currentUser, redirectTarget, router]);

  const navigateAfterAuth = (role: 'user' | 'admin') => {
    if (redirectTarget) {
      router.push(redirectTarget);
      return;
    }
    router.push(role === 'admin' ? '/admin' : '/mi-cuenta');
  };

  const handleLogin = async (email: string, password: string) => {
    const res = await authenticateWithServer(email, password);
    if (res.ok && res.user) {
      navigateAfterAuth(res.user.role);
    }
    return {
      ok: res.ok,
      message: res.message,
      requiresPasswordSetup: res.requiresPasswordSetup,
    };
  };

  const handleSetupPassword = async (
    email: string,
    newPassword: string,
    confirmPassword: string
  ) => {
    const res = await setupInitialPassword(email, newPassword, confirmPassword);
    if (res.ok && res.user) {
      navigateAfterAuth(res.user.role);
    }
    return { ok: res.ok, message: res.message };
  };

  const handleRegister = async (payload: RegisterPayload) => {
    const res = await registerWithServer(payload);
    if (!res.ok || !res.user) return res.message;
    navigateAfterAuth(res.user.role);
    return null;
  };

  if (currentUser) {
    return (
      <main className="max-w-[680px] mx-auto px-4 py-12">
        <div className="bg-white rounded-[8px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-6 md:p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-[#E0F4FD] text-[#0284C7] flex items-center justify-center mx-auto">
            <UserCheck className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-[#0B0D10]">
            Ya iniciaste sesión como {currentUser.name}
          </h1>
          <p className="text-sm text-[#52606D]">
            {currentUser.email} · Rol: {currentUser.role === 'admin' ? 'Administrador de tienda' : 'Cliente'}
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/mi-cuenta"
              className="px-5 py-2.5 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors"
            >
              Ir a Mi cuenta
            </Link>
            {currentUser.role === 'admin' && (
              <Link
                href="/admin"
                className="px-5 py-2.5 rounded-[6px] bg-[#0B0D10] hover:bg-[#1E293B] text-white text-sm font-semibold transition-colors"
              >
                Abrir Panel Admin
              </Link>
            )}
            <Link
              href="/"
              className="px-5 py-2.5 rounded-[6px] bg-[#E0F4FD] hover:bg-[#CBEBFC] text-[#0369A1] text-sm font-semibold transition-colors"
            >
              Volver a la tienda
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-[1040px] mx-auto px-4 py-8">
      <div className="mb-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0284C7] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a GOLTEX.uy
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-[8px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-6 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/assets/aistudio/Meta_AI_goltex_circular_celeste_blanco_20261201_052548_6e077757.png"
                alt="GOLTEX.uy"
                className="w-12 h-12 rounded-full object-cover shrink-0"
              />
              <div>
                <p className="text-xs font-semibold text-[#0284C7]">GOLTEX.uy Uruguay</p>
                <h1 className="text-xl font-bold text-[#0B0D10] leading-tight">
                  {activeTab === 'login'
                    ? 'Ingresá a tu cuenta para comprar más rápido'
                    : 'Creá tu cuenta gratis en GOLTEX.uy'}
                </h1>
              </div>
            </div>

            <ul className="space-y-3 text-sm text-[#334155] pt-2 border-t border-[#F1F5F9]">
              <li className="flex items-start gap-2.5">
                <Zap className="w-4 h-4 text-[#00A650] fill-[#00A650] shrink-0 mt-0.5" />
                <span>
                  Guardá tu departamento y dirección en Uruguay para calcular el <strong>Envío Full</strong> al instante.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" />
                <span>
                  Seguí tus compras en tiempo real y conservá tus camisetas favoritas entre sesiones.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" />
                <span>
                  Acceso seguro tanto para compradores como para administradores del catálogo.
                </span>
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-[8px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-5 space-y-3">
            <p className="text-xs font-semibold text-[#0B0D10]">Acceso rápido para probar perfiles</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
              <button
                type="button"
                onClick={() => handleLogin('cliente@goltex.uy', 'goltex2026')}
                className="w-full px-4 py-2.5 rounded-[6px] bg-[#E0F4FD] hover:bg-[#CBEBFC] text-[#0369A1] text-xs font-semibold text-left flex items-center justify-between transition-colors"
              >
                <span>
                  <span className="block font-bold">Ingresar como Cliente</span>
                  <span className="text-[11px] opacity-85">cliente@goltex.uy · goltex2026</span>
                </span>
                <UserCheck className="w-4 h-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => handleLogin('admin@goltex.uy', 'admin2026')}
                className="w-full px-4 py-2.5 rounded-[6px] bg-[#0B0D10] hover:bg-[#1E293B] text-white text-xs font-semibold text-left flex items-center justify-between transition-colors"
              >
                <span>
                  <span className="block font-bold text-[#24B3F0]">Ingresar como Administrador</span>
                  <span className="text-[11px] text-white/80">admin@goltex.uy · admin2026</span>
                </span>
                <ShieldCheck className="w-4 h-4 text-[#24B3F0] shrink-0" />
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-[8px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] overflow-hidden">
          <div className="grid grid-cols-2 border-b border-[#E2E8F0] bg-[#F8FAFC]" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'login'}
              onClick={() => setActiveTab('login')}
              className={`py-3.5 px-4 text-sm font-semibold border-b-2 transition-colors ${
                activeTab === 'login'
                  ? 'border-[#0284C7] bg-white text-[#0284C7]'
                  : 'border-transparent text-[#52606D] hover:text-[#0B0D10]'
              }`}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'register'}
              onClick={() => setActiveTab('register')}
              className={`py-3.5 px-4 text-sm font-semibold border-b-2 transition-colors ${
                activeTab === 'register'
                  ? 'border-[#0284C7] bg-white text-[#0284C7]'
                  : 'border-transparent text-[#52606D] hover:text-[#0B0D10]'
              }`}
            >
              Crear cuenta nueva
            </button>
          </div>

          <div className="p-6 md:p-8">
            {activeTab === 'login' ? (
              <LoginForm
                onSubmit={handleLogin}
                onSetupPassword={handleSetupPassword}
                onSwitchToRegister={() => setActiveTab('register')}
              />
            ) : (
              <RegisterForm
                defaultDepartment={department}
                onSubmit={handleRegister}
              />
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
