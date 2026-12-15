'use client';
// ./src/components/ingresar/LoginForm.tsx
import React, { useState } from 'react';
import { Eye, EyeOff, KeyRound, Loader2 } from 'lucide-react';

interface LoginResult {
  ok: boolean;
  message: string;
  requiresPasswordSetup?: boolean;
}

interface LoginFormProps {
  onSubmit: (email: string, password: string) => Promise<LoginResult>;
  onSetupPassword: (
    email: string,
    newPassword: string,
    confirmPassword: string
  ) => Promise<{ ok: boolean; message: string }>;
  onSwitchToRegister: () => void;
}

export function LoginForm({
  onSubmit,
  onSetupPassword,
  onSwitchToRegister,
}: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSetupMode, setIsSetupMode] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    if (isSetupMode) {
      const res = await onSetupPassword(email, newPassword, confirmPassword);
      setIsSubmitting(false);
      if (!res.ok) setError(res.message);
      return;
    }

    const res = await onSubmit(email, password);
    setIsSubmitting(false);
    if (res.requiresPasswordSetup) {
      setIsSetupMode(true);
      setError('');
      return;
    }
    if (!res.ok) {
      setError(res.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="login-email" className="block text-xs font-medium text-[#52606D] mb-1">
          Correo electrónico
        </label>
        <input
          id="login-email"
          type="email"
          required
          autoComplete="email"
          maxLength={120}
          disabled={isSetupMode}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="ejemplo@correo.com.uy"
          className="w-full h-11 px-3.5 rounded-[6px] border border-[#CBD5E1] text-sm text-[#0B0D10] disabled:bg-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
        />
      </div>

      {!isSetupMode ? (
        <div>
          <label htmlFor="login-password" className="block text-xs font-medium text-[#52606D] mb-1">
            Contraseña (dejala vacía en tu primer ingreso como admin)
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              maxLength={128}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
      ) : (
        <div className="p-4 rounded-[6px] bg-[#F0F9FF] border border-[#BAE6FD] space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0369A1]">
            <KeyRound className="w-4 h-4 shrink-0" />
            <span>Primer ingreso detectado: definí tu contraseña de administrador</span>
          </div>

          <div>
            <label htmlFor="setup-pass" className="block text-xs font-medium text-[#52606D] mb-1">
              Nueva contraseña (mín. 6 caracteres)
            </label>
            <input
              id="setup-pass"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="new-password"
              minLength={6}
              maxLength={128}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••"
              className="w-full h-10 px-3 rounded-[6px] bg-white border border-[#CBD5E1] text-sm text-[#0B0D10] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
            />
          </div>

          <div>
            <label htmlFor="setup-pass2" className="block text-xs font-medium text-[#52606D] mb-1">
              Confirmar nueva contraseña
            </label>
            <input
              id="setup-pass2"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="new-password"
              minLength={6}
              maxLength={128}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••"
              className="w-full h-10 px-3 rounded-[6px] bg-white border border-[#CBD5E1] text-sm text-[#0B0D10] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
            />
          </div>
        </div>
      )}

      {error && (
        <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-[6px] px-3 py-2">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full h-11 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-70 text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
      >
        {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
        {isSetupMode ? 'Guardar contraseña e ingresar' : 'Ingresar a GOLTEX.uy'}
      </button>

      {isSetupMode ? (
        <button
          type="button"
          onClick={() => {
            setIsSetupMode(false);
            setNewPassword('');
            setConfirmPassword('');
            setError('');
          }}
          className="w-full text-xs font-semibold text-[#52606D] hover:text-[#0B0D10]"
        >
          Usar otro correo
        </button>
      ) : (
        <p className="text-xs text-center text-[#52606D] pt-2">
          ¿Todavía no tenés cuenta?{' '}
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="font-semibold text-[#0284C7] hover:underline"
          >
            Registrate gratis
          </button>
        </p>
      )}
    </form>
  );
}
