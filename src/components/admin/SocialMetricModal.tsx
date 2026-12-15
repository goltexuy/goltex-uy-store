'use client';
// ./src/components/admin/SocialMetricModal.tsx
import React, { useState } from 'react';
import { Loader2, Save, Share2, X } from 'lucide-react';

const SOCIAL_PLATFORMS = ['Instagram', 'TikTok', 'Facebook', 'WhatsApp'] as const;

interface SocialMetricModalProps {
  onClose: () => void;
  onSaved: () => void;
}

export function SocialMetricModal({ onClose, onSaved }: SocialMetricModalProps) {
  const [platform, setPlatform] = useState<string>('Instagram');
  const [periodLabel, setPeriodLabel] = useState<string>('Diciembre 2026');
  const [followers, setFollowers] = useState<number>(0);
  const [reach, setReach] = useState<number>(0);
  const [interactions, setInteractions] = useState<number>(0);
  const [inquiries, setInquiries] = useState<number>(0);
  const [adSpend, setAdSpend] = useState<number>(0);
  const [notes, setNotes] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!periodLabel.trim()) {
      setError('Indicá el mes o período del registro (ej: Diciembre 2026).');
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch('/api/admin/social-metrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform,
          periodLabel: periodLabel.trim(),
          followers,
          reach,
          interactions,
          inquiries,
          adSpend,
          notes,
        }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !data.ok) {
        setError(data.message || 'No pudimos guardar los datos de la red social.');
        setIsSaving(false);
        return;
      }
      onSaved();
    } catch {
      setError('Error de conexión al guardar las métricas.');
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="social-modal-title"
    >
      <div className="bg-white rounded-[8px] shadow-2xl w-full max-w-[560px] overflow-hidden">
        <div className="px-6 py-4 bg-[#0B0D10] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Share2 className="w-5 h-5 text-[#24B3F0]" />
            <div>
              <p className="text-[11px] font-semibold text-[#24B3F0] uppercase tracking-wider">
                Redes Sociales · GOLTEX.uy
              </p>
              <h2 id="social-modal-title" className="text-base font-bold">
                Cargar datos de rendimiento en redes
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar formulario"
            className="p-1 rounded hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="soc-platform" className="block text-xs font-medium text-[#52606D] mb-1">
                Red social
              </label>
              <select
                id="soc-platform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
              >
                {SOCIAL_PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="soc-period" className="block text-xs font-medium text-[#52606D] mb-1">
                Período / Mes
              </label>
              <input
                id="soc-period"
                type="text"
                required
                maxLength={60}
                value={periodLabel}
                onChange={(e) => setPeriodLabel(e.target.value)}
                placeholder="Ej: Diciembre 2026"
                className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
              />
            </div>

            <div>
              <label htmlFor="soc-followers" className="block text-xs font-medium text-[#52606D] mb-1">
                Seguidores totales
              </label>
              <input
                id="soc-followers"
                type="number"
                min={0}
                value={followers}
                onChange={(e) => setFollowers(Math.max(0, Number(e.target.value) || 0))}
                className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
              />
            </div>

            <div>
              <label htmlFor="soc-reach" className="block text-xs font-medium text-[#52606D] mb-1">
                Alcance (personas que vieron)
              </label>
              <input
                id="soc-reach"
                type="number"
                min={0}
                value={reach}
                onChange={(e) => setReach(Math.max(0, Number(e.target.value) || 0))}
                className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
              />
            </div>

            <div>
              <label htmlFor="soc-interactions" className="block text-xs font-medium text-[#52606D] mb-1">
                Interacciones (me gusta / comentarios)
              </label>
              <input
                id="soc-interactions"
                type="number"
                min={0}
                value={interactions}
                onChange={(e) => setInteractions(Math.max(0, Number(e.target.value) || 0))}
                className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
              />
            </div>

            <div>
              <label htmlFor="soc-inquiries" className="block text-xs font-medium text-[#52606D] mb-1">
                Mensajes / Consultas recibidas
              </label>
              <input
                id="soc-inquiries"
                type="number"
                min={0}
                value={inquiries}
                onChange={(e) => setInquiries(Math.max(0, Number(e.target.value) || 0))}
                className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="soc-spend" className="block text-xs font-medium text-[#52606D] mb-1">
                Dinero invertido en publicidad ($U)
              </label>
              <input
                id="soc-spend"
                type="number"
                min={0}
                value={adSpend}
                onChange={(e) => setAdSpend(Math.max(0, Number(e.target.value) || 0))}
                placeholder="Ej: 2500"
                className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="soc-notes" className="block text-xs font-medium text-[#52606D] mb-1">
                Notas (opcional, ej: campaña usada)
              </label>
              <input
                id="soc-notes"
                type="text"
                maxLength={300}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ej: Reel de Peñarol y Celeste con botón a WhatsApp"
                className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
              />
            </div>
          </div>

          {error && (
            <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-[6px] px-3 py-2">
              {error}
            </p>
          )}

          <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-[6px] border border-[#CBD5E1] text-sm font-semibold text-[#52606D] hover:bg-[#F8FAFC]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-70 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Guardar métricas
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
