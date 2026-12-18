'use client';

import React, { Suspense, useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, CheckCircle2, Gift, Sparkles, Trophy, X } from 'lucide-react';
import { SORTEO_CONFIG } from '@/lib/sorteo';
import { MOTION_DURATION, MOTION_EASE } from '@/lib/motion';
import { SorteoRegistrationCard } from './SorteoRegistrationCard';

const REGISTERED_KEY = 'goltex_sorteo_registered_v1';
const DISMISSED_KEY = 'goltex_sorteo_modal_dismissed_v1';
const STORAGE_EVENT = 'goltex-sorteo-modal-sync';

function subscribeStorage(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

function getModalStateSnapshot(): string {
  try {
    const registered = window.localStorage.getItem(REGISTERED_KEY) === '1';
    const dismissed = window.localStorage.getItem(DISMISSED_KEY) === '1';
    return `${registered ? '1' : '0'}:${dismissed ? '1' : '0'}`;
  } catch {
    return '0:0';
  }
}

function getServerSnapshot(): string {
  // Default to dismissed on server so modal never flashes during SSR/hydration
  return '0:1';
}

function setStorageFlag(key: string) {
  try {
    window.localStorage.setItem(key, '1');
    window.dispatchEvent(new Event(STORAGE_EVENT));
  } catch {
    // ignore storage errors in private browsing
  }
}

export function HomeSorteoModal({
  sorteoCount,
  sorteoClosed,
}: {
  sorteoCount: number;
  sorteoClosed: boolean;
}) {
  const { status } = useSession();
  const shouldReduceMotion = useReducedMotion();
  const [step, setStep] = useState<'intro' | 'form'>('intro');

  const snapshot = useSyncExternalStore(
    subscribeStorage,
    getModalStateSnapshot,
    getServerSnapshot
  );
  const [isRegistered, isDismissed] = snapshot.split(':').map((v) => v === '1');

  const isOpen =
    !sorteoClosed &&
    status === 'unauthenticated' &&
    !isRegistered &&
    !isDismissed;

  const handleSkip = useCallback(() => {
    setStorageFlag(DISMISSED_KEY);
  }, []);

  const handleRegistered = useCallback(() => {
    setStorageFlag(REGISTERED_KEY);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleSkip]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="home-sorteo-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={
              shouldReduceMotion
                ? { duration: 0.15, ease: MOTION_EASE }
                : { duration: MOTION_DURATION.fast, ease: MOTION_EASE }
            }
            onClick={handleSkip}
            className="absolute inset-0 bg-pitch-deep/80 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.div
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, transform: 'translate3d(0, 10px, 0) scale(0.96)' }
            }
            animate={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' }
            }
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, transform: 'translate3d(0, 10px, 0) scale(0.96)' }
            }
            transition={
              shouldReduceMotion
                ? { duration: 0.15, ease: MOTION_EASE }
                : { duration: MOTION_DURATION.base, ease: MOTION_EASE }
            }
            className="relative w-full max-w-lg max-h-[90dvh] flex flex-col bg-surface-container-low border border-border-subtle rounded-2xl shadow-2xl overflow-hidden overscroll-contain"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-border-subtle bg-surface-container flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-primary-container/15 border border-primary-container/35 text-primary shrink-0">
                  <Gift className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-primary truncate">
                  Sorteo Oficial · <span translate="no">Goltex.uy</span>
                </span>
              </div>

              <button
                type="button"
                onClick={handleSkip}
                aria-label="Cerrar modal del sorteo"
                className="w-10 h-10 -mr-1.5 rounded-lg flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-surface-container-high transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6">
              {step === 'intro' ? (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-container/15 border border-primary-container/30 text-[11px] font-bold uppercase tracking-wider text-primary">
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Gratis · Sin obligación de compra</span>
                    </div>
                    <h2
                      id="home-sorteo-modal-title"
                      className="font-display text-3xl sm:text-4xl font-bold uppercase text-text-primary leading-[0.95] text-balance"
                    >
                      Ganate una camiseta a elección
                    </h2>
                    <p className="text-sm text-text-secondary leading-relaxed">
                      Premio valuado en{' '}
                      <strong className="text-text-primary">
                        {SORTEO_CONFIG.prizeValueLabel}
                      </strong>{' '}
                      con envío gratis a los 19 departamentos. Sorteamos el{' '}
                      <strong className="text-text-primary">
                        {SORTEO_CONFIG.drawShortLabel}
                      </strong>
                      .
                    </p>
                  </div>

                  {/* Para qué registrarse */}
                  <div className="rounded-xl bg-surface-container border border-border-subtle p-4 space-y-2.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-text-primary flex items-center gap-1.5">
                      <Trophy className="w-4 h-4 text-primary-container shrink-0" aria-hidden="true" />
                      <span>¿Para qué registrarte?</span>
                    </p>
                    <ul className="space-y-2 text-xs sm:text-sm text-text-secondary">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-status-valid shrink-0 mt-0.5" aria-hidden="true" />
                        <span>
                          Participás por <strong className="text-text-primary">1 camiseta a elección</strong> del catálogo (Fútbol, Básquet o Retro).
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-status-valid shrink-0 mt-0.5" aria-hidden="true" />
                        <span>
                          Obtenés un link personal para sumar hasta{' '}
                          <strong className="text-text-primary tabular-nums">
                            {SORTEO_CONFIG.maxExtraChances} chances extra
                          </strong>{' '}
                          invitando amigos.
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-status-valid shrink-0 mt-0.5" aria-hidden="true" />
                        <span>
                          Recibís aviso prioritario de nuevos ingresos y descuentos del Club Goltex.
                        </span>
                      </li>
                    </ul>
                  </div>

                  {/* Cómo registrarse */}
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                      ¿Cómo participar en 30 segundos?
                    </p>
                    <ol className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                      <li className="rounded-xl bg-pitch-deep border border-border-subtle p-3">
                        <span className="font-display text-base font-bold text-primary tabular-nums block">
                          01. Datos
                        </span>
                        <span className="text-text-secondary">
                          Dejanos tu nombre, email y WhatsApp para avisarte si ganás.
                        </span>
                      </li>
                      <li className="rounded-xl bg-pitch-deep border border-border-subtle p-3">
                        <span className="font-display text-base font-bold text-primary tabular-nums block">
                          02. Inscripción
                        </span>
                        <span className="text-text-secondary">
                          Confirmás en un clic y ya quedás participando gratis.
                        </span>
                      </li>
                      <li className="rounded-xl bg-pitch-deep border border-border-subtle p-3">
                        <span className="font-display text-base font-bold text-primary tabular-nums block">
                          03. Más chances
                        </span>
                        <span className="text-text-secondary">
                          Compartí tu link y multiplicá tus posibilidades.
                        </span>
                      </li>
                    </ol>
                  </div>

                  <p className="text-xs text-text-secondary text-center">
                    Ya participan{' '}
                    <strong className="text-text-primary tabular-nums">
                      {sorteoCount}
                    </strong>{' '}
                    {sorteoCount === 1 ? 'persona' : 'personas'}.
                  </p>

                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setStep('form')}
                      className="btn-shop-glow flex-1 min-h-12 px-5 rounded-xl bg-primary-container text-on-primary-container font-bold text-sm uppercase tracking-wide inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <span>Quiero participar</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={handleSkip}
                      className="min-h-12 px-5 rounded-xl bg-surface-container hover:bg-surface-container-high border border-border-subtle text-text-secondary hover:text-text-primary font-semibold text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
                    >
                      Saltar por ahora
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-text-secondary border-t border-border-subtle/60">
                    <Link
                      href="/login"
                      onClick={handleSkip}
                      className="hover:text-text-primary underline underline-offset-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
                    >
                      ¿Ya tenés cuenta? Iniciá sesión
                    </Link>
                    <Link
                      href="/sorteo/bases"
                      onClick={handleSkip}
                      className="hover:text-text-primary underline underline-offset-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
                    >
                      Ver bases del sorteo
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setStep('intro')}
                      className="inline-flex items-center gap-1.5 min-h-10 px-2.5 -ml-2.5 rounded-lg text-xs font-bold uppercase tracking-wider text-text-secondary hover:text-text-primary hover:bg-surface-container transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      <span>Volver</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSkip}
                      className="min-h-10 px-3 rounded-lg text-xs font-semibold text-text-secondary hover:text-text-primary hover:bg-surface-container transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
                    >
                      Saltar por ahora
                    </button>
                  </div>

                  <h2
                    id="home-sorteo-modal-title"
                    className="font-display text-2xl sm:text-3xl font-bold uppercase text-text-primary leading-none text-balance"
                  >
                    Completá tu inscripción
                  </h2>

                  <Suspense
                    fallback={
                      <div className="py-8 text-center text-sm text-text-secondary">
                        Cargando formulario…
                      </div>
                    }
                  >
                    <SorteoRegistrationCard
                      initialCount={sorteoCount}
                      isClosed={sorteoClosed}
                      showOfferHeader={false}
                      idPrefix="home-sorteo-modal"
                      onRegistered={handleRegistered}
                    />
                  </Suspense>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
