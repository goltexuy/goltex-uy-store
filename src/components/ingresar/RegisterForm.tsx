'use client';
// ./src/components/ingresar/RegisterForm.tsx
import React, { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { RegisterPayload } from '../../context/StoreContext';
import { URUGUAY_DEPARTMENTS } from '../../services/catalogService';

interface RegisterFormProps {
  defaultDepartment: string;
  onSubmit: (payload: RegisterPayload) => Promise<string | null>;
}

export function RegisterForm({ defaultDepartment, onSubmit }: RegisterFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [documentId, setDocumentId] = useState('');
  const [department, setDepartment] = useState(defaultDepartment || 'Montevideo');
  const [locality, setLocality] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [postalCode, setPostalCode] = useState('11100');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim()) {
      setError('Completá tu nombre, email y celular de contacto.');
      return;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    const err = await onSubmit({
      name,
      email,
      password,
      phone,
      documentId,
      department,
      locality,
      streetAddress,
      postalCode,
    });
    setError(err || '');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="sm:col-span-2">
          <label htmlFor="reg-name" className="block text-xs font-medium text-[#52606D] mb-1">
            Nombre y apellido
          </label>
          <input
            id="reg-name"
            type="text"
            required
            autoComplete="name"
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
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
            autoComplete="email"
            maxLength={120}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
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
            autoComplete="tel"
            maxLength={20}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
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
            maxLength={16}
            value={documentId}
            onChange={(e) => setDocumentId(e.target.value)}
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
          <label htmlFor="reg-locality" className="block text-xs font-medium text-[#52606D] mb-1">
            Barrio o localidad
          </label>
          <input
            id="reg-locality"
            type="text"
            autoComplete="address-level2"
            maxLength={80}
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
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
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={5}
            value={postalCode}
            onChange={(e) => setPostalCode(e.target.value.replace(/\D/g, ''))}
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
            autoComplete="street-address"
            maxLength={140}
            value={streetAddress}
            onChange={(e) => setStreetAddress(e.target.value)}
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
            type="password"
            required
            autoComplete="new-password"
            minLength={6}
            maxLength={128}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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
            type="password"
            required
            autoComplete="new-password"
            minLength={6}
            maxLength={128}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••"
            className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
          />
        </div>
      </div>

      {error && (
        <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-[6px] px-3 py-2">
          {error}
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
  );
}
