'use client';
// ./src/components/layout/SiteCampaignOverlay.tsx
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell, CheckCircle2, Gift, Loader2, Sparkles, X } from 'lucide-react';
import { SiteCampaignDto } from '../../lib/campaigns';
import { URUGUAY_DEPARTMENTS } from '../../services/catalogService';
import { useStore } from '../../context/StoreContext';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogTitle } from '../ui/dialog';
import { sanitizeImageUrl, sanitizeInternalRedirect } from '../../utils/security';

interface SiteCampaignOverlayProps {
  campaigns: SiteCampaignDto[];
}

const DISMISS_PREFIX = 'goltex_campaign_dismissed_';

export function SiteCampaignOverlay({ campaigns }: SiteCampaignOverlayProps) {
  const pathname = usePathname() || '/';
  const { showToast, department: storeDepartment } = useStore();
  const hideFloatingPill =
    pathname.startsWith('/carrito') ||
    pathname.startsWith('/ingresar') ||
    pathname.startsWith('/sorteo');

  const activeAlert = campaigns.find((c) => c.type === 'alert') ?? null;
  const activeModal =
    campaigns.find((c) => c.type === 'raffle') ??
    campaigns.find((c) => c.type === 'modal') ??
    null;

  const [alertDismissed, setAlertDismissed] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [hasRegistered, setHasRegistered] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [instagram, setInstagram] = useState('');
  const [department, setDepartment] = useState(storeDepartment || 'Montevideo');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (activeAlert && activeAlert.showOnce) {
      try {
        if (window.sessionStorage.getItem(`${DISMISS_PREFIX}${activeAlert.id}`) === '1') {
          setAlertDismissed(true);
        }
      } catch {
        // ignore storage errors
      }
    }
  }, [activeAlert]);

  useEffect(() => {
    if (!activeModal) return;
    let shouldOpen = true;
    try {
      if (
        activeModal.showOnce &&
        window.localStorage.getItem(`${DISMISS_PREFIX}${activeModal.id}`) === '1'
      ) {
        shouldOpen = false;
      }
    } catch {
      // ignore storage errors
    }

    if (!shouldOpen) return;
    const timer = window.setTimeout(() => {
      setModalOpen(true);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [activeModal]);

  const dismissAlert = () => {
    setAlertDismissed(true);
    if (activeAlert?.showOnce) {
      try {
        window.sessionStorage.setItem(`${DISMISS_PREFIX}${activeAlert.id}`, '1');
      } catch {
        // ignore
      }
    }
  };

  const handleCloseModal = (open: boolean) => {
    setModalOpen(open);
    if (!open && activeModal?.showOnce) {
      try {
        window.localStorage.setItem(`${DISMISS_PREFIX}${activeModal.id}`, '1');
      } catch {
        // ignore
      }
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeModal) return;
    setFormError('');
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/campaigns/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignId: activeModal.id,
          name,
          email,
          phone,
          instagram,
          department,
        }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !data.ok) {
        setFormError(data.message || 'No pudimos completar tu registro.');
        return;
      }

      setHasRegistered(true);
      showToast(data.message || '¡Registro confirmado! Ya estás participando.');
      try {
        window.localStorage.setItem(`${DISMISS_PREFIX}${activeModal.id}`, '1');
      } catch {
        // ignore
      }
    } catch {
      setFormError('Error de conexión. Probá nuevamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* 1. Top Site Alert Bar */}
      {activeAlert && !alertDismissed && (
        <div
          role="region"
          aria-label="Aviso del sitio"
          className="bg-[#0B0D10] text-white border-b border-white/10 px-4 py-2 text-xs relative z-40"
        >
          <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#24B3F0] text-[#0B0D10] font-extrabold text-[10px] uppercase shrink-0">
                <Bell className="w-3 h-3" />
                {activeAlert.badge}
              </span>
              <span className="font-semibold truncate">{activeAlert.title}</span>
              {activeAlert.subtitle && (
                <span className="text-white/75 hidden sm:inline truncate">
                  — {activeAlert.subtitle}
                </span>
              )}
              {activeAlert.ctaUrl && (
                <Link
                  href={sanitizeInternalRedirect(activeAlert.ctaUrl)}
                  className="text-[#24B3F0] font-bold underline underline-offset-2 hover:text-white shrink-0"
                >
                  {activeAlert.ctaLabel || 'Ver más'}
                </Link>
              )}
            </div>
            <button
              type="button"
              onClick={dismissAlert}
              aria-label="Cerrar aviso"
              className="p-1 text-white/70 hover:text-white shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 2. Floating Re-open Pill when a Raffle / Promo Modal is active */}
      {activeModal && !modalOpen && !hideFloatingPill && (
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] left-4 sm:left-5 z-40 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#0B0D10] text-white text-xs font-bold border border-[#24B3F0]/50 shadow-xl hover:bg-[#161B22] transition-all active:scale-95"
        >
          {activeModal.type === 'raffle' ? (
            <Gift className="w-4 h-4 text-[#24B3F0]" />
          ) : (
            <Sparkles className="w-4 h-4 text-[#24B3F0]" />
          )}
          <span>{activeModal.badge || 'Novedad'}</span>
        </button>
      )}

      {/* 3. Modal / Raffle Registration Dialog */}
      {activeModal && (
        <Dialog open={modalOpen} onOpenChange={handleCloseModal}>
          <DialogContent className="max-w-lg max-h-[90dvh] flex flex-col p-0 overflow-hidden">
            <div className="overflow-y-auto flex-1">
            {activeModal.imageUrl && sanitizeImageUrl(activeModal.imageUrl) && (
              <div className="relative h-44 sm:h-52 w-full bg-[#0B0D10]">
                <img
                  src={sanitizeImageUrl(activeModal.imageUrl)}
                  alt={activeModal.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4">
                  <Badge variant="default" className="bg-[#24B3F0] text-[#0B0D10] font-extrabold">
                    {activeModal.badge}
                  </Badge>
                </div>
              </div>
            )}

            <div className="p-5 sm:p-6 space-y-3">
              {!activeModal.imageUrl && (
                <Badge variant="default" className="bg-[#24B3F0] text-[#0B0D10] font-extrabold">
                  {activeModal.badge}
                </Badge>
              )}

              <div>
                <DialogTitle className="text-lg sm:text-xl font-extrabold text-[#0B0D10] leading-snug pr-6">
                  {activeModal.title}
                </DialogTitle>
                {activeModal.subtitle && (
                  <p className="text-xs sm:text-sm font-medium text-[#0284C7] mt-1">
                    {activeModal.subtitle}
                  </p>
                )}
              </div>

              {activeModal.prizeSummary && (
                <div className="rounded-[8px] bg-[#E0F4FD]/70 border border-[#BAE6FD] px-3.5 py-2.5 text-xs text-[#0369A1] font-semibold flex items-center gap-2">
                  <Gift className="w-4 h-4 shrink-0" />
                  <span>Premio: {activeModal.prizeSummary}</span>
                </div>
              )}

              {activeModal.bodyText && (
                <p className="text-xs sm:text-sm text-[#52606D] leading-relaxed whitespace-pre-line">
                  {activeModal.bodyText}
                </p>
              )}

              {activeModal.allowRegistration ? (
                hasRegistered ? (
                  <div className="rounded-[10px] bg-[#DCFCE7] border border-[#BBF7D0] p-4 text-center space-y-2">
                    <CheckCircle2 className="w-8 h-8 text-[#166534] mx-auto" />
                    <p className="text-sm font-bold text-[#166534]">
                      ¡Ya estás participando!
                    </p>
                    <p className="text-xs text-[#166534]/90">
                      Guardamos tu registro correctamente. Te contactaremos si resultás ganador/a.
                    </p>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => handleCloseModal(false)}
                    >
                      Seguir viendo camisetas
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleRegister} className="space-y-2.5 pt-2 border-t border-[#E2E8F0] text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Tu nombre completo *"
                        className="h-9 px-3 rounded-[6px] border border-[#CBD5E1] bg-white"
                      />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Tu email *"
                        className="h-9 px-3 rounded-[6px] border border-[#CBD5E1] bg-white"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="tel"
                        required={activeModal.requirePhone}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={`WhatsApp / Celular${activeModal.requirePhone ? ' *' : ''}`}
                        className="h-9 px-3 rounded-[6px] border border-[#CBD5E1] bg-white"
                      />
                      <input
                        type="text"
                        required={activeModal.requireInstagram}
                        value={instagram}
                        onChange={(e) => setInstagram(e.target.value)}
                        placeholder={`Instagram @usuario${activeModal.requireInstagram ? ' *' : ''}`}
                        className="h-9 px-3 rounded-[6px] border border-[#CBD5E1] bg-white"
                      />
                    </div>

                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      aria-label="Departamento"
                      className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] bg-white"
                    >
                      {URUGUAY_DEPARTMENTS.map((dep) => (
                        <option key={dep} value={dep}>
                          {dep}
                        </option>
                      ))}
                    </select>

                    {formError && (
                      <p className="text-xs font-semibold text-red-600">{formError}</p>
                    )}

                    <Button
                      type="submit"
                      variant="celeste"
                      className="w-full h-10 text-sm"
                      disabled={isSubmitting}
                    >
                      {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                      {activeModal.ctaLabel || 'Participar ahora'}
                    </Button>
                  </form>
                )
              ) : (
                <div className="pt-2 flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => handleCloseModal(false)}>
                    Cerrar
                  </Button>
                  {activeModal.ctaUrl ? (
                    <Button asChild variant="celeste">
                      <Link
                        href={sanitizeInternalRedirect(activeModal.ctaUrl)}
                        onClick={() => handleCloseModal(false)}
                      >
                        {activeModal.ctaLabel || 'Ver más'}
                      </Link>
                    </Button>
                  ) : (
                    <Button type="button" variant="celeste" onClick={() => handleCloseModal(false)}>
                      {activeModal.ctaLabel || 'Entendido'}
                    </Button>
                  )}
                </div>
              )}
            </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
