'use client';
// ./src/components/AuthView.tsx
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { URUGUAY_DEPARTMENTS } from '../services/catalogService';

export function AuthView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currentUser, loginUser, registerUser, department } = useStore();

  const initialTab = searchParams.get('modo') === 'registro' ? 'register' : 'login';
  const redirectTarget = searchParams.get('next') || '';

  const [activeTab, setActiveTab] = useState<'login' | 'register'>(initialTab);
  const [showPassword, setShowPassword] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Register state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regDocumentId, setRegDocumentId] = useState('');
  const [regDepartment, setRegDepartment] = useState(department || 'Montevideo');
  const [regLocality, setRegLocality] = useState('');
  const [regStreet, setRegStreet] = useState('');
  const [regPostalCode, setRegPostalCode] = useState('11100');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [registerError, setRegisterError] = useState('');

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!currentUser) return;
    if (redirectTarget) {
      router.replace(redirectTarget);
    }
  }, [currentUser, redirectTarget, router]);

  const navigateAfterAuth = (role: 'user' | 'admin') => {
    if (redirectTarget) {
      router.push(redirectTarget);
      return;
    }
    if (role === 'admin') {
      router.push('/admin');
    } else {
      router.push('/mi-cuenta');
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginUser(loginEmail, loginPassword);
    if (!res.ok || !res.user) {
      setLoginError(res.message);
      return;
    }
    setLoginError('');
    navigateAfterAuth(res.user.role);
  };

  const handleQuickDemo = (email: string, password: string) => {
    const res = loginUser(email, password);
    if (res.ok && res.user) {
      setLoginError('');
      navigateAfterAuth(res.user.role);
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regPhone.trim()) {
      setRegisterError('Completá tu nombre, email y celular de contacto.');
      return;
    }
    if (regPassword.length < 6) {
      setRegisterError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setRegisterError('Las contraseñas no coinciden.');
      return;
    }

    const res = registerUser({
      name: regName,
      email: regEmail,
      password: regPassword,
      phone: regPhone,
      documentId: regDocumentId,
      department: regDepartment,
      locality: regLocality,
      streetAddress: regStreet,
      postalCode: regPostalCode,
    });

    if (!res.ok || !res.user) {
      setRegisterError(res.message);
      return;
    }

    setRegisterError('');
    navigateAfterAuth(res.user.role);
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
        {/* Left Editorial Column (Mercado Libre Uruguay style) */}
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

          {/* Quick Demo Access Card */}
          <div className="bg-white rounded-[8px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-5 space-y-3">
            <p className="text-xs font-semibold text-[#0B0D10]">
              Acceso rápido para probar perfiles
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
              <button
                type="button"
                onClick={() => handleQuickDemo('cliente@goltex.uy', 'goltex2026')}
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
                onClick={() => handleQuickDemo('admin@goltex.uy', 'admin2026')}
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

        {/* Right Form Card */}
        <div className="lg:col-span-7 bg-white rounded-[8px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] overflow-hidden">
          {/* Tabs */}
          <div className="grid grid-cols-2 border-b border-[#E2E8F0] bg-[#F8FAFC]" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'login'}
              onClick={() => {
                setActiveTab('login');
                setLoginError('');
              }}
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
              onClick={() => {
                setActiveTab('register');
                setRegisterError('');
              }}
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
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label htmlFor="login-email" className="block text-xs font-medium text-[#52606D] mb-1">
                    Correo electrónico
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="ejemplo@correo.com.uy"
                    className="w-full h-11 px-3.5 rounded-[6px] border border-[#CBD5E1] text-sm text-[#0B0D10] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                  />
                </div>

                <div>
                  <label htmlFor="login-password" className="block text-xs font-medium text-[#52606D] mb-1">
                    Contraseña
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Ingresá tu contraseña"
                      className="w-full h-11 pl-3.5 pr-11 rounded-[6px] border border-[#CBD5E1] text-sm text-[#0B0D10] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#64748B] hover:text-[#0B0D10]"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-[6px] px-3 py-2">
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full h-11 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors"
                >
                  Ingresar a GOLTEX.uy
                </button>

                <p className="text-xs text-center text-[#52606D] pt-2">
                  ¿Todavía no tenés cuenta?{' '}
                  <button
                    type="button"
                    onClick={() => setActiveTab('register')}
                    className="font-semibold text-[#0284C7] hover:underline"
                  >
                    Registrate gratis
                  </button>
                </p>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="sm:col-span-2">
                    <label htmlFor="reg-name" className="block text-xs font-medium text-[#52606D] mb-1">
                      Nombre y apellido
                    </label>
                    <input
                      id="reg-name"
                      type="text"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="Ej: Valentina Sosa"
                      className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-email" className="block text-xs font-medium text-[#52606D] mb-1">
                      Correo electrónico
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="valentina@correo.uy"
                      className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-phone" className="block text-xs font-medium text-[#52606D] mb-1">
                      Celular (Uruguay)
                    </label>
                    <input
                      id="reg-phone"
                      type="tel"
                      required
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="099 123 456"
                      className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-doc" className="block text-xs font-medium text-[#52606D] mb-1">
                      Cédula de Identidad (opcional)
                    </label>
                    <input
                      id="reg-doc"
                      type="text"
                      value={regDocumentId}
                      onChange={(e) => setRegDocumentId(e.target.value)}
                      placeholder="Ej: 4.821.330-2"
                      className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-dept" className="block text-xs font-medium text-[#52606D] mb-1">
                      Departamento
                    </label>
                    <select
                      id="reg-dept"
                      value={regDepartment}
                      onChange={(e) => setRegDepartment(e.target.value)}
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
                    <label htmlFor="reg-locality" className="block text-xs font-medium text-[#52606D] mb-1">
                      Barrio o localidad
                    </label>
                    <input
                      id="reg-locality"
                      type="text"
                      value={regLocality}
                      onChange={(e) => setRegLocality(e.target.value)}
                      placeholder="Ej: Cordón / Punta Carretas"
                      className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-cp" className="block text-xs font-medium text-[#52606D] mb-1">
                      Código postal
                    </label>
                    <input
                      id="reg-cp"
                      type="text"
                      maxLength={5}
                      value={regPostalCode}
                      onChange={(e) => setRegPostalCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="11100"
                      className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="reg-street" className="block text-xs font-medium text-[#52606D] mb-1">
                      Calle y número para envíos
                    </label>
                    <input
                      id="reg-street"
                      type="text"
                      value={regStreet}
                      onChange={(e) => setRegStreet(e.target.value)}
                      placeholder="Ej: Bvar. Artigas 1820, Apto 302"
                      className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-pass" className="block text-xs font-medium text-[#52606D] mb-1">
                      Contraseña (mín. 6 caracteres)
                    </label>
                    <input
                      id="reg-pass"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="••••••"
                      className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                    />
                  </div>

                  <div>
                    <label htmlFor="reg-pass2" className="block text-xs font-medium text-[#52606D] mb-1">
                      Repetir contraseña
                    </label>
                    <input
                      id="reg-pass2"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={regConfirmPassword}
                      onChange={(e) => setRegConfirmPassword(e.target.value)}
                      placeholder="••••••"
                      className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                    />
                  </div>
                </div>

                {registerError && (
                  <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-[6px] px-3 py-2">
                    {registerError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full h-11 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
                >
                  <UserPlus className="w-4 h-4" />
                  Crear mi cuenta GOLTEX.uy
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
