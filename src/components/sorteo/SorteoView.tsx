'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Clock, Gift, ShieldAlert, Sparkles, Truck, Trophy } from 'lucide-react';
import { JerseyImage } from '@/components/JerseyImage';
import { SORTEO_CONFIG } from '@/lib/sorteo';
import { SorteoRegistrationCard } from '@/components/sorteo/SorteoRegistrationCard';

export interface SorteoFeaturedProduct {
  id: string;
  slug: string;
  title: string;
  team: string;
  priceUYU: number;
  image: string;
}

interface SorteoViewProps {
  initialCount: number;
  initialClosed: boolean;
  featuredProducts: SorteoFeaturedProduct[];
}

interface CountdownParts {
  days: number;
  hours: string;
  minutes: string;
  seconds: string;
  urgent: boolean;
  closed: boolean;
}

function computeCountdown(closeMs: number, nowMs: number): CountdownParts {
  const diff = closeMs - nowMs;
  if (!Number.isFinite(closeMs) || diff <= 0) {
    return {
      days: 0,
      hours: '00',
      minutes: '00',
      seconds: '00',
      urgent: false,
      closed: true,
    };
  }
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = String(Math.floor((totalSec % 86400) / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const seconds = String(totalSec % 60).padStart(2, '0');
  const urgent = diff < 3 * 24 * 60 * 60 * 1000;
  return { days, hours, minutes, seconds, urgent, closed: false };
}

const priceFormatter = new Intl.NumberFormat('es-UY');

export function SorteoView({
  initialCount,
  initialClosed,
  featuredProducts,
}: SorteoViewProps) {
  const closeMs = useMemo(
    () => new Date(SORTEO_CONFIG.closeAtIso).getTime(),
    []
  );

  const [countdown, setCountdown] = useState<CountdownParts | null>(null);
  const [hasRegistered, setHasRegistered] = useState(false);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCountdown(computeCountdown(closeMs, Date.now()));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [closeMs]);

  const isClosed = countdown ? countdown.closed : initialClosed;

  const formSectionRef = useRef<HTMLDivElement | null>(null);
  const [showStickyCta, setShowStickyCta] = useState(false);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        setShowStickyCta(!entry.isIntersecting);
      }
    });
    if (formSectionRef.current) observer.observe(formSectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-background text-text-primary pb-24 sm:pb-16">
      {/* Countdown Strip */}
      <div
        className={`w-full border-y border-border-subtle/60 ${
          countdown?.urgent
            ? 'bg-sale-badge-strong text-white'
            : 'bg-surface-container text-text-primary'
        }`}
      >
        <div className="max-w-[1160px] mx-auto px-4 py-3 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-5 text-center">
          {isClosed ? (
            <p className="text-sm font-bold uppercase tracking-wider">
              Inscripciones cerradas · Sorteamos el {SORTEO_CONFIG.drawShortLabel} en{' '}
              {SORTEO_CONFIG.instagramHandle}
            </p>
          ) : (
            <>
              <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold uppercase tracking-widest text-primary-container">
                <Clock className="w-4 h-4" aria-hidden="true" />
                Las inscripciones cierran en
              </span>
              {countdown ? (
                <div
                  className="flex items-center gap-2 font-mono"
                  role="timer"
                  aria-label={`Faltan ${countdown.days} días y ${countdown.hours} horas`}
                >
                  {[
                    { value: String(countdown.days), label: 'días' },
                    { value: countdown.hours, label: 'horas' },
                    { value: countdown.minutes, label: 'min' },
                    { value: countdown.seconds, label: 'seg' },
                  ].map((unit) => (
                    <div
                      key={unit.label}
                      className="min-w-[54px] px-2 py-1 rounded-lg bg-pitch-deep/80 border border-border-subtle/80 text-center"
                    >
                      <span className="block text-lg sm:text-xl font-extrabold leading-none">
                        {unit.value}
                      </span>
                      <span className="block text-[10px] uppercase tracking-wider text-text-secondary">
                        {unit.label}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <span className="text-sm font-semibold text-text-secondary">
                  Hasta el {SORTEO_CONFIG.closeShortLabel} (hora UY)
                </span>
              )}
            </>
          )}
        </div>
      </div>

      {/* Hero Split (Mobile: Header -> Form -> Sample; Desktop: Left Header+Sample, Right Form) */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-8 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Header */}
          <div className="lg:col-span-7 lg:row-start-1 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-container/15 border border-primary-container/35 text-primary-container text-xs font-bold uppercase tracking-wider">
              <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
              Sorteo Reyes 2027 · Goltex.uy
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold uppercase tracking-tight leading-[1.02] text-text-primary text-balance">
              Estrená camiseta{' '}
              <span className="text-primary-container">gratis</span> este Reyes (6/01)
            </h1>
            <p className="text-base sm:text-lg text-text-secondary leading-relaxed max-w-2xl text-pretty">
              Mirá nuestro catálogo desde cualquier lugar de Uruguay, elegí{' '}
              <strong className="text-text-primary">
                1 camiseta a elección (Fútbol, Básquet o Retro)
              </strong>{' '}
              y recibila{' '}
              <strong className="text-text-primary">sin costo</strong>. Sin vueltas: te
              anotás en 30 segundos y después podés sumar hasta +10 chances.
            </p>
          </div>

          {/* Registration Card (2nd on mobile, Right Column on desktop) */}
          <div
            id="participar"
            ref={formSectionRef}
            className="lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:row-span-2 scroll-mt-[116px] sm:scroll-mt-[152px]"
          >
            <SorteoRegistrationCard
              initialCount={initialCount}
              isClosed={isClosed}
              showOfferHeader={true}
              onRegistered={() => setHasRegistered(true)}
              idPrefix="sorteo-page"
            />
          </div>

          {/* Sample Jerseys (no outgoing links before registration to avoid funnel leaks) */}
          {featuredProducts.length > 0 && (
            <div className="lg:col-span-7 lg:row-start-2 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl sm:text-2xl font-bold uppercase text-text-primary">
                  Algunas camisetas que podés elegir
                </h2>
                {hasRegistered && (
                  <Link
                    href="/#catalogo-camisetas"
                    className="min-h-10 inline-flex items-center text-xs sm:text-sm font-semibold text-primary-container hover:underline shrink-0"
                  >
                    Ver todo el catálogo →
                  </Link>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {featuredProducts.map((product) => (
                  <div
                    key={product.id}
                    className="rounded-xl bg-surface-container border border-border-subtle overflow-hidden"
                  >
                    <div className="relative aspect-[4/5] bg-pitch-deep overflow-hidden">
                      <JerseyImage
                        src={product.image}
                        alt={product.title}
                        sizes="(min-width: 1024px) 200px, 33vw"
                        className="object-cover"
                      />
                    </div>
                    <div className="p-2.5">
                      <p className="text-xs font-bold text-text-primary line-clamp-1">
                        {product.team || product.title}
                      </p>
                      <p className="text-[11px] text-text-secondary line-clamp-1 tabular-nums">
                        ${priceFormatter.format(product.priceUYU)} UYU
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Prize Details */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-14">
        <h2 className="font-display text-3xl font-bold uppercase text-text-primary mb-5">
          ¿Qué incluye el premio?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-surface-container border border-border-subtle p-5 space-y-2">
            <Gift className="w-6 h-6 text-primary-container" aria-hidden="true" />
            <h3 className="font-display text-xl font-bold uppercase text-text-primary">
              1 Camiseta a elección
            </h3>
            <p className="text-sm text-text-secondary leading-relaxed">
              Elegís el modelo que más te guste de nuestro catálogo: Selecciones, Clubes,
              Básquetbol o Retro (sujeto a stock y talle disponible).
            </p>
          </div>

          <div className="rounded-2xl bg-surface-container border border-border-subtle p-5 space-y-2">
            <Sparkles className="w-6 h-6 text-primary-container" aria-hidden="true" />
            <h3 className="font-display text-xl font-bold uppercase text-text-primary">
              Calidad transparente
            </h3>
            <p className="text-sm text-text-secondary leading-relaxed">
              Versiones Jugador, Hincha o Retro (no oficiales) con escudo bordado o
              termoaplicado en relieve y talles S a XXL. Te mostramos fotos reales antes de enviar.
            </p>
          </div>

          <div className="rounded-2xl bg-surface-container border border-border-subtle p-5 space-y-2">
            <Truck className="w-6 h-6 text-primary-container" aria-hidden="true" />
            <h3 className="font-display text-xl font-bold uppercase text-text-primary">
              Envío gratis a todo Uruguay
            </h3>
            <p className="text-sm text-text-secondary leading-relaxed">
              Te la enviamos sin costo a los 19 departamentos por DAC, Mirtrans o Correo
              Uruguayo, o coordinamos entrega en Montevideo.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-14">
        <div className="rounded-2xl bg-surface-container border border-border-subtle p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-3xl font-bold uppercase text-text-primary">
            Cómo funciona
          </h2>
          <ul className="space-y-2.5 text-sm sm:text-base text-text-secondary list-disc list-inside">
            <li>
              Te anotás gratis hasta el{' '}
              <strong className="text-text-primary">{SORTEO_CONFIG.closeLabel}</strong>{' '}
              (hora de Montevideo).
            </li>
            <li>
              Al anotarte recibís tu link personal: por cada amigo que se sume con él, ganás{' '}
              <strong className="text-text-primary">+1 chance extra</strong> (hasta{' '}
              {SORTEO_CONFIG.maxExtraChances} extra).
            </li>
            <li>
              Sorteamos el{' '}
              <strong className="text-text-primary">{SORTEO_CONFIG.drawDateLabel}</strong> y
              comunicamos el ganador en{' '}
              <a
                href={SORTEO_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-container font-semibold hover:underline"
              >
                {SORTEO_CONFIG.instagramHandle}
              </a>
              .
            </li>
            <li>
              Contactamos al ganador por WhatsApp y email para elegir talle, modelo y
              coordinar el envío sin costo.
            </li>
            <li>
              Participar es gratis y sin obligación de compra.{' '}
              <Link
                href="/sorteo/bases"
                className="text-primary-container font-semibold hover:underline"
              >
                Ver las bases completas
              </Link>
              .
            </li>
          </ul>

          <div className="rounded-xl bg-pitch-deep border border-border-subtle p-4 flex items-start gap-3 text-xs sm:text-sm text-text-secondary">
            <ShieldAlert
              className="w-5 h-5 text-gold-edition shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p>
              <strong className="text-text-primary">Ojo con las cuentas falsas:</strong>{' '}
              solo anunciamos al ganador desde{' '}
              <a
                href={SORTEO_CONFIG.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-container hover:underline"
              >
                {SORTEO_CONFIG.instagramHandle}
              </a>{' '}
              y nunca te vamos a pedir pagos, claves ni datos de tarjeta para entregarte el
              premio.
            </p>
          </div>
        </div>
      </section>

      {/* Sticky Mobile CTA */}
      {showStickyCta && !isClosed && !hasRegistered && (
        <div className="lg:hidden fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] sm:bottom-0 left-0 right-0 z-30 px-4 py-2.5 sm:pb-[calc(0.625rem+env(safe-area-inset-bottom))] bg-pitch-deep/95 backdrop-blur-md border-t border-border-subtle">
          <a
            href="#participar"
            className="w-full min-h-11 rounded-xl bg-primary-container text-on-primary-container font-bold text-sm flex items-center justify-center shadow-lg"
          >
            Quiero participar gratis
          </a>
        </div>
      )}
    </div>
  );
}
