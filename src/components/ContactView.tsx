'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  MessageCircle,
  MapPin,
  Clock,
  Truck,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Mail,
  Phone,
  PhoneCall,
} from 'lucide-react';
import { CONTACT_EMAIL, LOGISTICS_AGENCIES, WHATSAPP_NUMBER } from '@/lib/commerce';

interface ContactFormData {
  nombre: string;
  email: string;
  whatsapp: string;
  tema: string;
  mensaje: string;
  consentimiento: boolean;
}

const TEMAS = [
  { value: 'stock', label: 'Consultar stock y talles' },
  { value: 'envio', label: 'Envíos y plazos de entrega' },
  { value: 'pago', label: 'Medios de pago y promociones' },
  { value: 'personalizado', label: 'Personalización (nombre/número)' },
  { value: 'pedido', label: 'Seguimiento de mi pedido' },
  { value: 'otro', label: 'Otra consulta' },
];

export function ContactView() {
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [formMessage, setFormMessage] = useState<string>('');
  const [formData, setFormData] = useState<ContactFormData>({
    nombre: '',
    email: '',
    whatsapp: '',
    tema: 'stock',
    mensaje: '',
    consentimiento: false,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormData, string>>>({});
  const [charCount, setCharCount] = useState(0);

  const validate = (): boolean => {
    const next: Partial<Record<keyof ContactFormData, string>> = {};
    let valid = true;

    if (!formData.nombre.trim()) {
      next.nombre = '¿Cómo te llamás?';
      valid = false;
    } else if (formData.nombre.trim().length < 2) {
      next.nombre = 'Mínimo 2 caracteres';
      valid = false;
    }

    if (!formData.email.trim()) {
      next.email = 'Necesitamos tu email para responderte';
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(formData.email.trim())) {
      next.email = 'Revisá el email: parece que le falta algo';
      valid = false;
    }

    if (!formData.whatsapp.trim()) {
      next.whatsapp = 'Tu WhatsApp para responderte rápido';
      valid = false;
    } else {
      const digits = formData.whatsapp.replace(/\D/g, '');
      const normalized = digits.startsWith('598') ? digits.slice(3) : digits;
      const withZero = normalized.length === 8 && normalized.startsWith('9') ? `0${normalized}` : normalized;
      if (!/^09\d{7}$/.test(withZero)) {
        next.whatsapp = 'Ese número no parece un celular uruguayo';
        valid = false;
      }
    }

    if (!formData.tema) {
      next.tema = 'Elegí un tema';
      valid = false;
    }

    if (!formData.mensaje.trim()) {
      next.mensaje = 'Escribinos qué necesitás';
      valid = false;
    } else if (formData.mensaje.trim().length < 10) {
      next.mensaje = 'Contanos un poco más (mín. 10 caracteres)';
      valid = false;
    }

    if (!formData.consentimiento) {
      next.consentimiento = 'Autorizanos a contactarte';
      valid = false;
    }

    setErrors(next);
    return valid;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setFormStatus('submitting');
    setFormMessage('');

    try {
      const res = await fetch('/api/contacto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await res.json();

      if (!res.ok || !result.ok) {
        throw new Error(result.error || 'No pudimos enviar tu mensaje. Intentá de nuevo en un momento.');
      }

      setFormStatus('success');
      setFormMessage('¡Mensaje enviado! Te respondemos por WhatsApp o email en breve.');
      setFormData({
        nombre: '',
        email: '',
        whatsapp: '',
        tema: 'stock',
        mensaje: '',
        consentimiento: false,
      });
      setCharCount(0);
    } catch (err) {
      setFormStatus('error');
      setFormMessage(err instanceof Error ? err.message : 'Error inesperado. Probá contactarnos directo por WhatsApp.');
    }
  };

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER.replace(/\D/g, '')}?text=${encodeURIComponent('Hola Goltex.uy, quiero consultar sobre camisetas.')}`;

  return (
    <div className="min-h-screen bg-canvas text-pitch-deep">
      {/* Hero Section */}
      <section className="relative max-w-[1160px] mx-auto px-4 sm:px-6 py-16 sm:py-24 lg:py-32">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left: Hero Content */}
          <div className="lg:col-span-7 lg:col-start-1 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-celeste-primary/15 border border-celeste-primary/35 text-celeste-deep text-xs font-bold uppercase tracking-wider">
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              Atención directa · Respuesta en minutos
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold uppercase tracking-tight leading-[1.02] text-pitch-deep text-balance">
              Hablá con nosotros{' '}
              <span className="text-celeste-primary">por WhatsApp</span>
            </h1>
            <p className="text-base sm:text-lg text-pitch-mid leading-relaxed max-w-2xl text-pretty">
              Consultá stock, talles, estampados, promociones vigentes y envíos a los 19 departamentos de Uruguay.
              Sin bots, sin formularios eternos: te responde una persona real.
            </p>

            {/* WhatsApp CTA */}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 min-h-14 px-8 rounded-xl bg-celeste-primary hover:bg-celeste-deep text-white font-bold text-base transition-colors shadow-lg hover:shadow-xl"
            >
              <Send className="w-5 h-5" aria-hidden="true" />
              <span>Escribinos por WhatsApp</span>
              <span className="hidden sm:inline" aria-hidden="true">→</span>
            </a>

            {/* Quick Info Badges */}
            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-pitch-mid/15">
              <div className="flex items-center gap-2 text-sm text-pitch-mid">
                <Clock className="w-4 h-4 text-celeste-primary shrink-0" aria-hidden="true" />
                <span>Lun–Sáb 9:00–19:00 (hora UY)</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-pitch-mid">
                <Truck className="w-4 h-4 text-celeste-primary shrink-0" aria-hidden="true" />
                <span>Envío a 19 dptos: {LOGISTICS_AGENCIES.join(', ')}</span>
              </div>
            </div>
          </div>

          {/* Right: Contact Form Card */}
          <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1">
            <div className="rounded-2xl bg-surface border border-pitch-mid/10 p-5 sm:p-6 shadow-card hover:shadow-card-hover transition-shadow">
              <div className="space-y-1 mb-5">
                <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-pitch-deep leading-none">
                  O dejános tu consulta
                </h2>
                <p className="text-sm text-pitch-mid">
                  Te respondemos por WhatsApp o email. Son 4 datos rápidos.
                </p>
              </div>

              {formStatus === 'success' && (
                <div
                  role="status"
                  className="mb-4 rounded-xl bg-green-success/15 border border-green-success/35 px-3.5 py-2.5 text-sm text-green-success flex items-start gap-2 animate-in fade-in slide-in-from-top-2"
                >
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <p>{formMessage}</p>
                </div>
              )}

              {formStatus === 'error' && (
                <div
                  role="alert"
                  className="mb-4 rounded-xl bg-red-error/15 border border-red-error/35 px-3.5 py-2.5 text-sm text-red-error flex items-start gap-2 animate-in fade-in slide-in-from-top-2"
                >
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <p>{formMessage}</p>
                </div>
              )}

              <form onSubmit={onSubmit} noValidate className="space-y-3.5">
                <div>
                  <label
                    htmlFor="nombre"
                    className="block text-xs font-semibold text-pitch-mid mb-1"
                  >
                    Nombre <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="nombre"
                    name="nombre"
                    type="text"
                    autoComplete="name"
                    placeholder="Ej. Martín"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    aria-invalid={errors.nombre ? 'true' : 'false'}
                    aria-describedby={errors.nombre ? 'nombre-error' : undefined}
                    className="w-full min-h-12 px-3.5 rounded-xl bg-canvas border border-pitch-mid/20 text-base text-pitch-deep placeholder:text-pitch-mid/75 focus:outline-none focus-visible:outline-2 focus-visible:outline-celeste-primary focus:border-celeste-primary transition-colors"
                  />
                  {errors.nombre && (
                    <p id="nombre-error" className="mt-1 text-xs text-red-error flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.nombre}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs font-semibold text-pitch-mid mb-1"
                  >
                    Email <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="tu@email.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    aria-invalid={errors.email ? 'true' : 'false'}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    className="w-full min-h-12 px-3.5 rounded-xl bg-canvas border border-pitch-mid/20 text-base text-pitch-deep placeholder:text-pitch-mid/75 focus:outline-none focus-visible:outline-2 focus-visible:outline-celeste-primary focus:border-celeste-primary transition-colors"
                  />
                  {errors.email && (
                    <p id="email-error" className="mt-1 text-xs text-red-error flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="whatsapp"
                    className="block text-xs font-semibold text-pitch-mid mb-1"
                  >
                    WhatsApp <span aria-hidden="true">*</span>
                  </label>
                  <span id="whatsapp-help" className="block text-[11px] text-pitch-mid/80 mb-1">
                    Celular uruguayo (ej: 99 123 456)
                  </span>
                  <div className="flex">
                    <span
                      aria-hidden="true"
                      className="inline-flex items-center px-3 rounded-l-xl bg-pitch-mid/10 border-r-0 border-pitch-mid/20 text-sm font-semibold text-pitch-mid"
                    >
                      +598
                    </span>
                    <input
                      id="whatsapp"
                      name="whatsapp"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel-national"
                      placeholder="99 123 456"
                      value={formData.whatsapp}
                      onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                      aria-invalid={errors.whatsapp ? 'true' : 'false'}
                      aria-describedby={`${errors.whatsapp ? 'whatsapp-error ' : ''}whatsapp-help`}
                      className="flex-1 min-w-0 min-h-12 px-3.5 rounded-r-xl bg-canvas border border-pitch-mid/20 text-base text-pitch-deep placeholder:text-pitch-mid/75 focus:outline-none focus-visible:outline-2 focus-visible:outline-celeste-primary focus:border-celeste-primary transition-colors"
                    />
                  </div>
                  {errors.whatsapp && (
                    <p id="whatsapp-error" className="mt-1 text-xs text-red-error flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.whatsapp}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="tema"
                    className="block text-xs font-semibold text-pitch-mid mb-1"
                  >
                    Tema <span aria-hidden="true">*</span>
                  </label>
                  <select
                    id="tema"
                    name="tema"
                    value={formData.tema}
                    onChange={(e) => setFormData({ ...formData, tema: e.target.value })}
                    aria-invalid={errors.tema ? 'true' : 'false'}
                    aria-describedby={errors.tema ? 'tema-error' : undefined}
                    className="w-full min-h-12 px-3.5 rounded-xl bg-canvas border border-pitch-mid/20 text-base text-pitch-deep focus:outline-none focus-visible:outline-2 focus-visible:outline-celeste-primary focus:border-celeste-primary transition-colors appearance-none bg-no-repeat bg-right pr-10"
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2352606D' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
                      backgroundPosition: 'right 12px center',
                    }}
                  >
                    <option value="" disabled>
                      Seleccioná un tema
                    </option>
                    {TEMAS.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                  {errors.tema && (
                    <p id="tema-error" className="mt-1 text-xs text-red-error flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.tema}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="mensaje"
                    className="block text-xs font-semibold text-pitch-mid mb-1"
                  >
                    Mensaje <span aria-hidden="true">*</span>
                  </label>
                  <textarea
                    id="mensaje"
                    name="mensaje"
                    rows={4}
                    placeholder="Ej. Quiero saber si tienen la camiseta de Uruguay talle M, versión jugador..."
                    value={formData.mensaje}
                    onChange={(e) => {
                      setFormData({ ...formData, mensaje: e.target.value });
                      setCharCount(e.target.value.length);
                    }}
                    aria-invalid={errors.mensaje ? 'true' : 'false'}
                    aria-describedby={errors.mensaje ? 'mensaje-error' : 'mensaje-help'}
                    className="w-full min-h-[110px] px-3.5 py-3 rounded-xl bg-canvas border border-pitch-mid/20 text-base text-pitch-deep placeholder:text-pitch-mid/75 focus:outline-none focus-visible:outline-2 focus-visible:outline-celeste-primary focus:border-celeste-primary transition-colors resize-y"
                  />
                  <p id="mensaje-help" className="mt-1 text-[11px] text-pitch-mid/80 text-right">
                    <span id="char-count">{charCount}</span>/2000
                  </p>
                  {errors.mensaje && (
                    <p id="mensaje-error" className="mt-1 text-xs text-red-error flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.mensaje}</span>
                    </p>
                  )}
                </div>

                <div className="space-y-2.5 pt-1">
                  <div>
                    <label className="min-h-10 flex items-start gap-2.5 py-1.5 text-xs text-pitch-mid cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.consentimiento}
                        onChange={(e) => setFormData({ ...formData, consentimiento: e.target.checked })}
                        className="mt-0.5 w-5 h-5 rounded border-pitch-mid/30 accent-celeste-primary shrink-0"
                      />
                      <span>
                        Autorizo a Goltex.uy a contactarme por WhatsApp y email para responder mi consulta y enviarme novedades.
                        <Link href="/privacidad" className="text-celeste-primary underline font-semibold ml-1">
                          Ver política
                        </Link>
                      </span>
                    </label>
                    {errors.consentimiento && (
                      <p className="mt-1 text-xs text-red-error flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.consentimiento}</span>
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={formStatus === 'submitting'}
                  className="w-full min-h-12 rounded-xl bg-celeste-primary hover:bg-celeste-deep text-white font-bold text-base transition-colors cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2"
                >
                  {formStatus === 'submitting' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                      <span>Enviando…</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>Enviar consulta</span>
                    </>
                  )}
                </button>

                <p className="text-[11px] text-center text-pitch-mid/80 leading-relaxed">
                  Sin spam. Solo usamos tus datos para responderte. Podés darte de baja en cualquier momento respondiendo
                  &ldquo;BAJA&rdquo; por WhatsApp o escribiendo a{' '}
                  <a href={`mailto:${CONTACT_EMAIL}`} className="text-celeste-primary underline font-semibold">
                    {CONTACT_EMAIL}
                  </a>
                  .
                </p>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Alternative Contact Methods */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 pb-16 sm:pb-24">
        <h2 className="font-display text-3xl font-bold uppercase text-pitch-deep mb-8 text-center">
          Otras formas de contactarnos
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* WhatsApp */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-2xl bg-surface border border-pitch-mid/10 p-6 space-y-3 hover:border-celeste-primary/50 hover:shadow-card-hover transition-all"
          >
            <div className="w-12 h-12 rounded-xl bg-celeste-primary/15 border border-celeste-primary/35 flex items-center justify-center group-hover:bg-celeste-primary group-hover:border-celeste-primary transition-colors">
              <Send className="w-6 h-6 text-celeste-primary group-hover:text-white transition-colors" aria-hidden="true" />
            </div>
            <h3 className="font-display text-xl font-bold uppercase text-pitch-deep">
              WhatsApp Directo
            </h3>
            <p className="text-sm text-pitch-mid leading-relaxed">
              La forma más rápida. Te respondemos en minutos horario comercial.
            </p>
            <div className="pt-2 border-t border-pitch-mid/10">
              <span className="text-xs font-semibold text-celeste-primary flex items-center gap-1.5">
                <span aria-hidden="true">→</span>
                Abrir chat en WhatsApp
              </span>
            </div>
          </a>

          {/* Email */}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="group rounded-2xl bg-surface border border-pitch-mid/10 p-6 space-y-3 hover:border-celeste-primary/50 hover:shadow-card-hover transition-all"
          >
            <div className="w-12 h-12 rounded-xl bg-celeste-primary/15 border border-celeste-primary/35 flex items-center justify-center group-hover:bg-celeste-primary group-hover:border-celeste-primary transition-colors">
              <Mail className="w-6 h-6 text-celeste-primary group-hover:text-white transition-colors" aria-hidden="true" />
            </div>
            <h3 className="font-display text-xl font-bold uppercase text-pitch-deep">
              Email
            </h3>
            <p className="text-sm text-pitch-mid leading-relaxed">
              Para consultas detalladas, reclamos o adjuntar archivos.
            </p>
            <div className="pt-2 border-t border-pitch-mid/10">
              <span className="text-xs font-semibold text-celeste-primary flex items-center gap-1.5">
                <span aria-hidden="true">→</span>
                {CONTACT_EMAIL}
              </span>
            </div>
          </a>

          {/* Showroom/Retiro */}
          <div className="group rounded-2xl bg-surface border border-pitch-mid/10 p-6 space-y-3 hover:border-celeste-primary/50 hover:shadow-card-hover transition-all">
            <div className="w-12 h-12 rounded-xl bg-celeste-primary/15 border border-celeste-primary/35 flex items-center justify-center group-hover:bg-celeste-primary group-hover:border-celeste-primary transition-colors">
              <MapPin className="w-6 h-6 text-celeste-primary group-hover:text-white transition-colors" aria-hidden="true" />
            </div>
            <h3 className="font-display text-xl font-bold uppercase text-pitch-deep">
              Showroom Montevideo
            </h3>
            <p className="text-sm text-pitch-mid leading-relaxed">
              Retirá tu compra, probá talles y ves la calidad en persona. Coordiná previa por WhatsApp.
            </p>
            <div className="pt-2 border-t border-pitch-mid/10">
              <button
                type="button"
                onClick={() => window.open(whatsappUrl, '_blank')}
                className="text-xs font-semibold text-celeste-primary flex items-center gap-1.5 hover:underline"
              >
                <span aria-hidden="true">→</span>
                Coordinar visita
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Preview */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 pb-16 sm:pb-24 border-t border-pitch-mid/10 pt-16">
        <h2 className="font-display text-3xl font-bold uppercase text-pitch-deep mb-8 text-center">
          Preguntas rápidas
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: Truck,
              q: '¿Cuánto tarda el envío?',
              a: 'Montevideo: 24–48 hs. Interior: 2–5 días hábiles según departamento. Gratis en compras full.',
            },
            {
              icon: Clock,
              q: '¿Horarios de atención?',
              a: 'Lunes a sábados de 9:00 a 19:00 (hora Uruguay). Domingos y feriados cerramos.',
            },
            {
              icon: PhoneCall,
              q: '¿Puedo pagar contra entrega?',
              a: 'Solo coordinado previa por WhatsApp. Aceptamos transferencia, Mercado Pago y efectivo.',
            },
            {
              icon: MapPin,
              q: '¿Envían a todo el país?',
              a: 'Sí, a los 19 departamentos por DAC, Mirtrans y Correo Uruguayo con seguimiento.',
            },
          ].map((item, idx) => (
            <div key={idx} className="rounded-2xl bg-surface border border-pitch-mid/10 p-5 space-y-2.5 hover:border-celeste-primary/30 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-celeste-primary/15 border border-celeste-primary/35 flex items-center justify-center">
                <item.icon className="w-5 h-5 text-celeste-primary" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-bold uppercase text-pitch-deep">{item.q}</h3>
              <p className="text-sm text-pitch-mid leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
        <div className="text-center mt-10">
          <Link
            href="/sorteo/bases"
            className="text-sm font-semibold text-celeste-primary hover:underline flex items-center justify-center gap-1.5 inline-flex"
          >
            <span aria-hidden="true">→</span>
            Ver todas las preguntas frecuentes en las bases del sorteo
          </Link>
        </div>
      </section>
    </div>
  );
}
