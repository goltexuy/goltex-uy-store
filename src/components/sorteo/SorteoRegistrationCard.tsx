'use client';

import React, { useId, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Gift,
  Loader2,
  Share2,
  Sparkles,
} from 'lucide-react';
import { GoltexLogo } from '@/components/GoltexLogo';
import {
  EMAIL_REGEX,
  SORTEO_CONFIG,
  buildSorteoWhatsAppShareUrl,
  normalizeUyWhatsapp,
  suggestEmailTypo,
} from '@/lib/sorteo';
import { trackMetaLead } from '@/lib/meta-pixel';

export interface SorteoRegistrationCardProps {
  initialCount: number;
  isClosed: boolean;
  showOfferHeader?: boolean;
  onRegistered?: () => void;
  idPrefix?: string;
}

interface RegisteredEntry {
  nombre: string;
  referralCode: string;
  extraChances: number;
  totalChances: number;
  alreadyRegistered: boolean;
}

type FieldName = 'nombre' | 'email' | 'whatsapp' | 'consentimiento' | 'mayor18';

export function SorteoRegistrationCard({
  initialCount,
  isClosed,
  showOfferHeader = true,
  onRegistered,
  idPrefix,
}: SorteoRegistrationCardProps) {
  const reactId = useId();
  const prefix = idPrefix ?? reactId;
  const searchParams = useSearchParams();

  const refParam = searchParams.get('ref')?.trim() || '';
  const utmSource =
    searchParams.get('utm_source')?.trim() || (refParam ? 'compartido' : '');
  const utmMedium =
    searchParams.get('utm_medium')?.trim() || (refParam ? 'referido' : '');
  const utmCampaign = searchParams.get('utm_campaign')?.trim() || '';
  const utmContent = searchParams.get('utm_content')?.trim() || '';

  const [participantCount, setParticipantCount] = useState(initialCount);
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [favorito, setFavorito] = useState('');
  const [consentimiento, setConsentimiento] = useState(false);
  const [mayor18, setMayor18] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [formAlert, setFormAlert] = useState<string | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const [emailSuggestion, setEmailSuggestion] = useState<string | null>(null);
  const [emailSuggestionDismissed, setEmailSuggestionDismissed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [registered, setRegistered] = useState<RegisteredEntry | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const nombreRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const whatsappRef = useRef<HTMLInputElement>(null);
  const consentimientoRef = useRef<HTMLInputElement>(null);
  const emailSuggestionBtnRef = useRef<HTMLButtonElement>(null);
  const mayor18Ref = useRef<HTMLInputElement>(null);

  const referralUrl = registered
    ? `${SORTEO_CONFIG.siteUrl}/sorteo?ref=${encodeURIComponent(registered.referralCode)}`
    : '';

  const validateField = (
    field: FieldName,
    overrideValue?: string | boolean
  ): string => {
    switch (field) {
      case 'nombre': {
        const v = typeof overrideValue === 'string' ? overrideValue : nombre;
        return v.trim().length >= 2
          ? ''
          : '¿Cómo te llamás? Lo necesitamos para avisarte si ganás.';
      }
      case 'email': {
        const v = typeof overrideValue === 'string' ? overrideValue : email;
        return EMAIL_REGEX.test(v.trim())
          ? ''
          : 'Revisá el email: parece que le falta algo (ejemplo: nombre@gmail.com).';
      }
      case 'whatsapp': {
        const v = typeof overrideValue === 'string' ? overrideValue : whatsapp;
        return normalizeUyWhatsapp(v)
          ? ''
          : 'Ese número no parece un celular uruguayo. Escribilo así: 99 123 456.';
      }
      case 'consentimiento': {
        return '';
      }
      case 'mayor18': {
        const v = typeof overrideValue === 'boolean' ? overrideValue : mayor18;
        return v
          ? ''
          : 'Marcá esta casilla para participar: el sorteo es solo para mayores de 18 años.';
      }
    }
  };

  const focusFirstInvalid = (errors: Partial<Record<FieldName, string>>) => {
    const order: Array<[FieldName, React.RefObject<HTMLInputElement | null>]> = [
      ['nombre', nombreRef],
      ['email', emailRef],
      ['whatsapp', whatsappRef],
      ['consentimiento', consentimientoRef],
      ['mayor18', mayor18Ref],
    ];
    for (const [key, ref] of order) {
      if (errors[key] && ref.current) {
        ref.current.focus();
        return;
      }
    }
  };

  const handleFieldBlur = (field: 'nombre' | 'email' | 'whatsapp') => {
    const raw = field === 'nombre' ? nombre : field === 'email' ? email : whatsapp;
    if (raw.trim()) {
      const err = validateField(field);
      setFieldErrors((prev) => ({ ...prev, [field]: err || undefined }));
      if (err) {
        setLiveAnnouncement(`Error: ${err}`);
      }
    }
    if (field === 'email' && !emailSuggestionDismissed) {
      setEmailSuggestion(suggestEmailTypo(email));
    }
  };

  const submitRegistration = async () => {
    setFormAlert(null);
    const nextErrors: Partial<Record<FieldName, string>> = {};
    const fields: FieldName[] = [
      'nombre',
      'email',
      'whatsapp',
      'mayor18',
    ];
    for (const key of fields) {
      const err = validateField(key);
      if (err) nextErrors[key] = err;
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      focusFirstInvalid(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/sorteo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: nombre.trim(),
          email: email.trim(),
          whatsapp: whatsapp.trim(),
          favorito: favorito.trim() || undefined,
          consentimiento,
          mayor18,
          sitio_web: honeypot,
          ref: refParam || undefined,
          utm_source: utmSource || undefined,
          utm_medium: utmMedium || undefined,
          utm_campaign: utmCampaign || undefined,
          utm_content: utmContent || undefined,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        closed?: boolean;
        alreadyRegistered?: boolean;
        message?: string;
        error?: string;
        errors?: Partial<Record<FieldName, string>>;
        entry?: {
          nombre: string;
          referralCode: string;
          extraChances: number;
          totalChances: number;
        };
      };

      if (!res.ok || !data.ok) {
        if (data.errors) {
          setFieldErrors(data.errors);
          focusFirstInvalid(data.errors);
        } else {
          const msg =
            data.error ||
            'Uy, algo falló. Tocá el botón de nuevo en un momento; tus datos siguen acá.';
          setFormAlert(msg);
          setLiveAnnouncement(msg);
        }
        return;
      }

      if (data.entry) {
        setRegistered({
          ...data.entry,
          alreadyRegistered: Boolean(data.alreadyRegistered),
        });
        if (!data.alreadyRegistered) {
          setParticipantCount((prev) => prev + 1);
          trackMetaLead({
            contentName: SORTEO_CONFIG.campaignSlug,
            eventId: `sorteo_${data.entry.referralCode}`,
          });
        }
        setLiveAnnouncement(
          `Inscripción confirmada para ${data.entry.nombre}. Tenés ${data.entry.totalChances} chances.`
        );
        onRegistered?.();
      } else {
        const msg =
          data.message ||
          'Ese email ya está anotado en este sorteo. Revisá tu inscripción o probá con otro correo.';
        setFormAlert(msg);
        setLiveAnnouncement(msg);
      }
    } catch {
      const msg =
        'No pudimos conectarnos. Revisá tu conexión y tocá el botón de nuevo.';
      setFormAlert(msg);
      setLiveAnnouncement(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailSuggestionDismissed) {
      const suggestion = suggestEmailTypo(email);
      if (suggestion) {
        setEmailSuggestion(suggestion);
        setLiveAnnouncement(`Revisá tu email: ¿quisiste decir ${suggestion}?`);
        window.setTimeout(() => emailSuggestionBtnRef.current?.focus(), 0);
        return;
      }
    }
    await submitRegistration();
  };

  const handleCopyReferral = async () => {
    if (!referralUrl) return;
    try {
      await navigator.clipboard.writeText(referralUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const headingId = `${prefix}-heading`;
  const nombreId = `${prefix}-nombre`;
  const nombreErrId = `${prefix}-nombre-err`;
  const emailId = `${prefix}-email`;
  const emailErrId = `${prefix}-email-err`;
  const whatsappId = `${prefix}-whatsapp`;
  const whatsappHelpId = `${prefix}-whatsapp-help`;
  const whatsappErrId = `${prefix}-whatsapp-err`;
  const favoritoId = `${prefix}-favorito`;
  const consentimientoErrId = `${prefix}-consentimiento-err`;
  const mayor18ErrId = `${prefix}-mayor18-err`;
  const honeypotId = `${prefix}-sitio-web`;
  const referralInputId = `${prefix}-referral-link`;

  return (
    <div className="space-y-4">
      <div className="sr-only" aria-live="polite">
        {liveAnnouncement}
      </div>

      {showOfferHeader && (
        <div className="rounded-2xl bg-surface-container border border-border-subtle p-4 space-y-3">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-pitch-deep border border-border-subtle flex items-center justify-center shrink-0">
              <GoltexLogo
                variant="circular"
                surface="dark"
                sizes="40px"
                className="w-10 h-10"
              />
            </div>
            <div className="min-w-0">
              <p className="font-display text-lg sm:text-xl font-bold uppercase text-text-primary leading-tight flex items-center gap-1.5">
                <Gift className="w-4 h-4 text-primary-container shrink-0" aria-hidden="true" />
                <span>Camiseta a elección + Envío gratis</span>
              </p>
              <p className="text-xs sm:text-sm text-text-secondary">
                Valor:{' '}
                <strong className="text-text-primary">
                  {SORTEO_CONFIG.prizeValueLabel}
                </strong>{' '}
                · Sorteo {SORTEO_CONFIG.drawShortLabel}
              </p>
              <p className="text-xs font-medium text-status-valid text-center">
                {SORTEO_CONFIG.prizeShippingNote}
              </p>
            </div>
          </div>

          {refParam && (
            <p className="rounded-xl bg-primary-container/15 border border-primary-container/35 px-3 py-2 text-xs font-semibold text-text-primary flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary-container shrink-0" aria-hidden="true" />
              <span>
                Te pasaron este link: anotate gratis y sumale una chance a quien te invitó.
              </span>
            </p>
          )}

          <p className="text-xs font-medium text-text-secondary text-center pt-1 border-t border-border-subtle/60">
            {participantCount >= SORTEO_CONFIG.minVisibleParticipantsCount ? (
              <>
                Ya se anotaron{' '}
                <strong className="text-text-primary font-mono">{participantCount}</strong>{' '}
                {participantCount === 1 ? 'persona' : 'personas'}
              </>
            ) : (
              'Sumate al sorteo de Reyes 2027. Sin obligación de compra.'
            )}
          </p>
        </div>
      )}

      {isClosed ? (
        <div className="rounded-2xl bg-surface-container border border-border-subtle p-6 text-center space-y-4">
          <h2 className="font-display text-3xl font-bold uppercase text-text-primary">
            Inscripciones cerradas, sorteamos el {SORTEO_CONFIG.drawShortLabel}
          </h2>
          <p className="text-sm text-text-secondary leading-relaxed">
            Gracias a todos los que se anotaron. Seguinos para enterarte quién ganó.
          </p>
          <p className="text-xs font-medium text-status-valid text-center">
            {SORTEO_CONFIG.prizeShippingNote}
          </p>
          <a
            href={SORTEO_CONFIG.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-12 rounded-xl bg-primary-container hover:bg-primary text-on-primary-container font-bold text-sm flex items-center justify-center transition-colors"
          >
            Seguir a {SORTEO_CONFIG.instagramHandle}
          </a>
        </div>
      ) : registered ? (
        <div className="rounded-2xl bg-surface-container border-2 border-primary-container p-5 sm:p-6 space-y-4">
          <div className="text-center space-y-1.5">
            <div className="w-12 h-12 rounded-full bg-status-valid/15 border border-status-valid/40 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7 text-status-valid" aria-hidden="true" />
            </div>
            <p className="text-xs font-bold uppercase tracking-tight text-primary-container">
              {registered.alreadyRegistered
                ? 'Ya estabas inscripto/a'
                : '¡Inscripción confirmada!'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-text-primary leading-none">
              ¡Mucha suerte, {registered.nombre}!
            </h2>
            <p className="text-sm text-text-secondary">
              Tenés{' '}
              <strong className="text-text-primary">
                {registered.totalChances} de {1 + SORTEO_CONFIG.maxExtraChances} chances posibles
              </strong>{' '}
              para el sorteo del {SORTEO_CONFIG.drawShortLabel}.
              {favorito.trim() ? ` Ya participás por tu camiseta de ${favorito.trim()}.` : ''}
            </p>
            <p className="text-xs font-medium text-status-valid text-center mt-1">
              {SORTEO_CONFIG.prizeShippingNote}
            </p>
          </div>

          <div className="rounded-xl bg-pitch-deep border border-border-subtle p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-text-secondary uppercase tracking-wider">
                Chances extra por compartir
              </span>
              <span className="text-primary-container font-mono">
                {registered.extraChances} / {SORTEO_CONFIG.maxExtraChances}
              </span>
            </div>
            <div className="grid grid-cols-10 gap-1" aria-hidden="true">
              {Array.from({ length: SORTEO_CONFIG.maxExtraChances }).map((_, idx) => (
                <span
                  key={idx}
                  className={`h-2 rounded-sm ${
                    idx < registered.extraChances
                      ? 'bg-status-valid'
                      : 'bg-surface-container-highest'
                  }`}
                />
              ))}
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              Compartí tu link personal: por cada amigo que se anote gratis, sumás{' '}
              <strong className="text-text-primary">+1 chance</strong> (hasta{' '}
              {SORTEO_CONFIG.maxExtraChances}).
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={referralInputId}
              className="block text-xs font-semibold text-text-secondary"
            >
              Tu link personal
            </label>
            <div className="flex gap-2">
              <input
                id={referralInputId}
                name="referralLink"
                type="text"
                autoComplete="off"
                readOnly
                value={referralUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="flex-1 min-w-0 min-h-12 px-3 rounded-xl bg-pitch-deep border border-border-subtle text-sm text-text-primary font-mono"
              />
              <button
                type="button"
                onClick={handleCopyReferral}
                className="min-h-12 px-4 rounded-xl bg-surface-container-high hover:bg-surface-container-highest border border-border-subtle text-xs font-bold text-text-primary inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Copy className="w-4 h-4" aria-hidden="true" />
                {copiedLink ? '¡Copiado!' : 'Copiar mi link'}
              </button>
            </div>
          </div>

          <p className="text-xs text-text-secondary text-center">
            Tip rápido: mandalo al grupo del fútbol 5, básquet o amigos para sumar chances en 1 minuto.
          </p>

          <div className="grid grid-cols-1 gap-2">
            <a
              href={buildSorteoWhatsAppShareUrl(referralUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-12 rounded-xl bg-status-valid hover:opacity-90 text-pitch-deep font-bold text-sm flex items-center justify-center gap-2 transition-opacity"
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
              Compartir por WhatsApp (+1 chance)
            </a>
            <Link
              href="/#catalogo-camisetas"
              className="w-full min-h-11 rounded-xl bg-pitch-deep hover:bg-surface-container-high border border-border-subtle text-text-primary font-semibold text-xs sm:text-sm flex items-center justify-center transition-colors"
            >
              Explorar catálogo de Goltex.uy →
            </Link>
          </div>
        </div>
      ) : (
        <form
          action="/sorteo#participar"
          method="POST"
          aria-labelledby={headingId}
          onSubmit={handleSubmit}
          noValidate
          className="rounded-2xl bg-surface-container border border-border-subtle p-5 sm:p-6 space-y-3.5 shadow-xl"
        >
          <div className="space-y-1">
            <h2
              id={headingId}
              className="font-display text-2xl sm:text-3xl font-bold uppercase text-text-primary leading-none"
            >
              Anotate gratis
            </h2>
            <p className="text-xs sm:text-sm text-text-secondary">
              Son 3 datos. Después te damos tu link para sumar hasta{' '}
              {SORTEO_CONFIG.maxExtraChances} chances más.
            </p>
          </div>

          {formAlert && (
            <div
              role="alert"
              className="rounded-xl border border-sale-badge/60 bg-sale-badge/15 px-3.5 py-2.5 text-xs sm:text-sm text-text-primary flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 text-sale-badge shrink-0 mt-0.5" aria-hidden="true" />
              <span>{formAlert}</span>
            </div>
          )}

          <div>
            <label
              htmlFor={nombreId}
              className="block text-xs font-semibold text-text-secondary mb-1"
            >
              Nombre <span aria-hidden="true">*</span>
            </label>
            <input
              ref={nombreRef}
              id={nombreId}
              name="nombre"
              type="text"
              autoComplete="name"
              enterKeyHint="next"
              required
              minLength={2}
              maxLength={80}
              value={nombre}
              onChange={(e) => {
                setNombre(e.target.value);
                if (fieldErrors.nombre) {
                  const err = validateField('nombre', e.target.value);
                  setFieldErrors((prev) => ({ ...prev, nombre: err || undefined }));
                }
              }}
              onBlur={() => handleFieldBlur('nombre')}
              aria-invalid={fieldErrors.nombre ? 'true' : 'false'}
              aria-describedby={fieldErrors.nombre ? nombreErrId : undefined}
              placeholder="Ej. Martín"
              className="w-full min-h-12 px-3.5 rounded-xl bg-pitch-deep border border-border-subtle text-base text-text-primary placeholder:text-text-secondary/75 focus:outline-none focus-visible:outline-2 focus-visible:outline-primary-container focus:border-primary-container"
            />
            {fieldErrors.nombre && (
              <p
                id={nombreErrId}
                className="mt-1 text-xs text-sale-badge flex items-center gap-1"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{fieldErrors.nombre}</span>
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor={emailId}
              className="block text-xs font-semibold text-text-secondary mb-1"
            >
              Email <span aria-hidden="true">*</span>
            </label>
            <input
              ref={emailRef}
              id={emailId}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              required
              maxLength={254}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setEmailSuggestionDismissed(false);
                setEmailSuggestion(null);
                if (fieldErrors.email) {
                  const err = validateField('email', e.target.value);
                  setFieldErrors((prev) => ({ ...prev, email: err || undefined }));
                }
              }}
              onBlur={() => handleFieldBlur('email')}
              aria-invalid={fieldErrors.email ? 'true' : 'false'}
              aria-describedby={fieldErrors.email ? emailErrId : undefined}
              placeholder="tu@email.com"
              className="w-full min-h-12 px-3.5 rounded-xl bg-pitch-deep border border-border-subtle text-base text-text-primary placeholder:text-text-secondary/75 focus:outline-none focus-visible:outline-2 focus-visible:outline-primary-container focus:border-primary-container"
            />
            {emailSuggestion && !emailSuggestionDismissed && (
              <div className="mt-1.5 text-xs text-text-secondary space-y-1">
                <p>
                  ¿Quisiste decir{' '}
                  <button
                    ref={emailSuggestionBtnRef}
                    type="button"
                    onClick={() => {
                      setEmail(emailSuggestion);
                      setEmailSuggestion(null);
                      setEmailSuggestionDismissed(true);
                      const err = validateField('email', emailSuggestion);
                      setFieldErrors((prev) => ({ ...prev, email: err || undefined }));
                    }}
                    className="min-h-10 inline-flex items-center text-primary-container underline font-semibold cursor-pointer"
                  >
                    {emailSuggestion}
                  </button>
                  ?
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEmailSuggestionDismissed(true);
                    setEmailSuggestion(null);
                  }}
                  className="min-h-10 inline-flex items-center text-text-secondary hover:text-text-primary underline cursor-pointer"
                >
                  No, está bien así
                </button>
              </div>
            )}
            {fieldErrors.email && (
              <p
                id={emailErrId}
                className="mt-1 text-xs text-sale-badge flex items-center gap-1"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{fieldErrors.email}</span>
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor={whatsappId}
              className="block text-xs font-semibold text-text-secondary mb-1"
            >
              WhatsApp <span aria-hidden="true">*</span>
            </label>
            <span id={whatsappHelpId} className="block text-[11px] text-text-secondary mb-1">
              Celular uruguayo (ej: 99 123 456)
            </span>
            <div className="flex">
              <span
                aria-hidden="true"
                className="inline-flex items-center px-3 rounded-l-xl bg-surface-container-high border border-r-0 border-border-subtle text-sm font-semibold text-text-secondary"
              >
                +598
              </span>
              <input
                ref={whatsappRef}
                id={whatsappId}
                name="whatsapp"
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                enterKeyHint="next"
                required
                maxLength={30}
                value={whatsapp}
                onChange={(e) => {
                  setWhatsapp(e.target.value);
                  if (fieldErrors.whatsapp) {
                    const err = validateField('whatsapp', e.target.value);
                    setFieldErrors((prev) => ({
                      ...prev,
                      whatsapp: err || undefined,
                    }));
                  }
                }}
                onBlur={() => handleFieldBlur('whatsapp')}
                aria-invalid={fieldErrors.whatsapp ? 'true' : 'false'}
                aria-describedby={
                  fieldErrors.whatsapp
                    ? `${whatsappHelpId} ${whatsappErrId}`
                    : whatsappHelpId
                }
                placeholder="99 123 456"
                className="flex-1 min-w-0 min-h-12 px-3.5 rounded-r-xl bg-pitch-deep border border-border-subtle text-base text-text-primary placeholder:text-text-secondary/75 focus:outline-none focus-visible:outline-2 focus-visible:outline-primary-container focus:border-primary-container"
              />
            </div>
            {fieldErrors.whatsapp && (
              <p
                id={whatsappErrId}
                className="mt-1 text-xs text-sale-badge flex items-center gap-1"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{fieldErrors.whatsapp}</span>
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor={favoritoId}
              className="block text-xs font-semibold text-text-secondary mb-1"
            >
              ¿Qué camiseta o equipo te gustaría ganar?{' '}
              <span className="font-normal text-text-secondary">(opcional)</span>
            </label>
            <input
              id={favoritoId}
              name="favorito"
              type="text"
              autoComplete="off"
              enterKeyHint="done"
              maxLength={160}
              value={favorito}
              onChange={(e) => setFavorito(e.target.value)}
              placeholder="Ej. Uruguay, Peñarol, Nacional, Real Madrid…"
              className="w-full min-h-12 px-3.5 rounded-xl bg-pitch-deep border border-border-subtle text-base text-text-primary placeholder:text-text-secondary/75 focus:outline-none focus-visible:outline-2 focus-visible:outline-primary-container focus:border-primary-container"
            />
          </div>

          {/* Honeypot anti-bot */}
          <div className="sr-only" aria-hidden="true">
            <label htmlFor={honeypotId}>No completar</label>
            <input
              id={honeypotId}
              name="sitio_web"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <div className="space-y-2.5 pt-1">
            <div>
              <label className="min-h-10 flex items-start gap-2.5 py-1.5 text-xs text-text-secondary cursor-pointer">
                <input
                  ref={consentimientoRef}
                  type="checkbox"
                  name="consentimiento"
                  checked={consentimiento}
                  onChange={(e) => {
                    setConsentimiento(e.target.checked);
                    if (fieldErrors.consentimiento) {
                      const err = validateField('consentimiento', e.target.checked);
                      setFieldErrors((prev) => ({
                        ...prev,
                        consentimiento: err || undefined,
                      }));
                    }
                  }}
                  aria-invalid={fieldErrors.consentimiento ? 'true' : 'false'}
                  aria-describedby={
                    fieldErrors.consentimiento ? consentimientoErrId : undefined
                  }
                  className="mt-0.5 w-5 h-5 rounded border-border-subtle accent-primary-container shrink-0"
                />
                <span>
                  Quiero recibir novedades y promociones de Goltex.uy por email y WhatsApp (opcional).
                </span>
              </label>
              {fieldErrors.consentimiento && (
                <p
                  id={consentimientoErrId}
                  className="mt-1 text-xs text-sale-badge flex items-center gap-1"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{fieldErrors.consentimiento}</span>
                </p>
              )}
            </div>

            <div>
              <label className="min-h-10 flex items-start gap-2.5 py-1.5 text-xs text-text-secondary cursor-pointer">
                <input
                  ref={mayor18Ref}
                  type="checkbox"
                  name="mayor18"
                  checked={mayor18}
                  onChange={(e) => {
                    setMayor18(e.target.checked);
                    if (fieldErrors.mayor18) {
                      const err = validateField('mayor18', e.target.checked);
                      setFieldErrors((prev) => ({
                        ...prev,
                        mayor18: err || undefined,
                      }));
                    }
                  }}
                  aria-invalid={fieldErrors.mayor18 ? 'true' : 'false'}
                  aria-describedby={fieldErrors.mayor18 ? mayor18ErrId : undefined}
                  className="mt-0.5 w-5 h-5 rounded border-border-subtle accent-primary-container shrink-0"
                />
                <span>
                  Soy mayor de 18 años y acepto las{' '}
                  <Link
                    href="/sorteo/bases"
                    target="_blank"
                    className="text-primary-container underline font-semibold"
                  >
                    bases del sorteo
                  </Link>
                  .
                </span>
              </label>
              {fieldErrors.mayor18 && (
                <p
                  id={mayor18ErrId}
                  className="mt-1 text-xs text-sale-badge flex items-center gap-1"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{fieldErrors.mayor18}</span>
                </p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-12 rounded-xl bg-primary-container hover:bg-primary text-on-primary-container font-bold text-base transition-colors cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                <span>Anotándote…</span>
              </>
            ) : (
              'Participar gratis'
            )}
          </button>
          <p className="text-[11px] text-center text-text-secondary leading-relaxed">
            Sin obligación de compra. Solo usamos tu WhatsApp y email para avisarte si ganás.
          </p>
          <p className="text-xs font-medium text-status-valid text-center mt-2">
            {SORTEO_CONFIG.prizeShippingNote}
          </p>
        </form>
      )}
    </div>
  );
}
