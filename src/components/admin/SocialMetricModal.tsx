'use client';
// ./src/components/admin/SocialMetricModal.tsx
import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  ClipboardPaste,
  FileCode2,
  FileSpreadsheet,
  Loader2,
  PenLine,
  Save,
  Share2,
  Upload,
  X,
} from 'lucide-react';
import {
  InstagramCsvSummary,
  InstagramImportSummary,
  parseInstagramCsvFiles,
  parseInstagramFollowersExport,
} from '../../utils/instagramImport';

const SOCIAL_PLATFORMS = ['Instagram', 'TikTok', 'Facebook', 'WhatsApp'] as const;
type ImportMode = 'csv' | 'file' | 'paste' | 'manual';

interface SocialMetricModalProps {
  onClose: () => void;
  onSaved: () => void;
}

export function SocialMetricModal({ onClose, onSaved }: SocialMetricModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);
  const [platform, setPlatform] = useState<string>('Instagram');
  const [importMode, setImportMode] = useState<ImportMode>('csv');
  const [pastedText, setPastedText] = useState('');
  const [importSummary, setImportSummary] = useState<InstagramImportSummary | null>(null);
  const [csvSummary, setCsvSummary] = useState<InstagramCsvSummary | null>(null);
  const [importError, setImportError] = useState('');

  const [periodLabel, setPeriodLabel] = useState<string>('Diciembre 2026');
  const [followers, setFollowers] = useState<number>(0);
  const [reach, setReach] = useState<number>(0);
  const [interactions, setInteractions] = useState<number>(0);
  const [inquiries, setInquiries] = useState<number>(0);
  const [adSpend, setAdSpend] = useState<number>(0);
  const [notes, setNotes] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const applyParsedSummary = (summary: InstagramImportSummary) => {
    if (summary.totalFollowers === 0) {
      setImportError(
        'No encontramos seguidores en ese archivo/texto. Verificá que sea la exportación de seguidores de Instagram (.html, .txt o .json).'
      );
      setImportSummary(null);
      return;
    }
    setImportError('');
    setCsvSummary(null);
    setImportSummary(summary);
    setFollowers(summary.totalFollowers);
    setPeriodLabel(summary.periodLabel);
    setNotes(summary.summaryNote);
  };

  const handleCsvFilesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length === 0) return;

    try {
      const loaded = await Promise.all(
        selected
          .filter((f) => f.size <= 15 * 1024 * 1024)
          .map(async (f) => ({ name: f.name, content: await f.text() }))
      );
      const summary = parseInstagramCsvFiles(loaded);
      if (summary.detectedFiles.length === 0) {
        setImportError(
          'No reconocimos el formato CSV. Subí los archivos de rendimiento de cuenta, diario, posts o interacciones de Instagram.'
        );
        setCsvSummary(null);
        return;
      }
      setImportError('');
      setImportSummary(null);
      setCsvSummary(summary);
      if (summary.followers > 0) setFollowers(summary.followers);
      if (summary.reach > 0) setReach(summary.reach);
      if (summary.interactions > 0) setInteractions(summary.interactions);
      if (summary.periodLabel) setPeriodLabel(summary.periodLabel);
      setNotes(summary.summaryNote);
    } catch {
      setImportError('No pudimos leer los archivos CSV seleccionados.');
    } finally {
      if (csvInputRef.current) csvInputRef.current.value = '';
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setImportError('El archivo supera el límite de 10 MB.');
      return;
    }
    try {
      const content = await file.text();
      const summary = parseInstagramFollowersExport(content, file.name);
      applyParsedSummary(summary);
    } catch {
      setImportError('No pudimos leer el archivo seleccionado.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAnalyzePaste = () => {
    if (!pastedText.trim()) {
      setImportError('Pegá primero el texto o HTML exportado de Instagram.');
      return;
    }
    const summary = parseInstagramFollowersExport(pastedText);
    applyParsedSummary(summary);
  };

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
      <div className="bg-white rounded-[8px] shadow-2xl w-full max-w-[640px] max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-[#0B0D10] text-white flex items-center justify-between shrink-0">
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

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-5">
          {/* Platform + Period */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="soc-platform" className="block text-xs font-medium text-[#52606D] mb-1">
                Red social
              </label>
              <select
                id="soc-platform"
                value={platform}
                onChange={(e) => {
                  setPlatform(e.target.value);
                  setImportError('');
                }}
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
          </div>

          {/* Instagram Multi-Option Importer */}
          {platform === 'Instagram' && (
            <div className="p-4 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#0B0D10]">
                  Elegí cómo cargar los datos de Instagram:
                </p>
                <div className="inline-flex flex-wrap rounded-[6px] border border-[#CBD5E1] bg-white p-0.5 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setImportMode('csv')}
                    className={`px-2.5 py-1 rounded-[4px] inline-flex items-center gap-1 transition-colors ${
                      importMode === 'csv'
                        ? 'bg-[#0284C7] text-white'
                        : 'text-[#52606D] hover:text-[#0B0D10]'
                    }`}
                  >
                    <FileSpreadsheet className="w-3 h-3" />
                    CSV Reportes
                  </button>
                  <button
                    type="button"
                    onClick={() => setImportMode('file')}
                    className={`px-2.5 py-1 rounded-[4px] inline-flex items-center gap-1 transition-colors ${
                      importMode === 'file'
                        ? 'bg-[#0284C7] text-white'
                        : 'text-[#52606D] hover:text-[#0B0D10]'
                    }`}
                  >
                    <Upload className="w-3 h-3" />
                    Archivo HTML/TXT
                  </button>
                  <button
                    type="button"
                    onClick={() => setImportMode('paste')}
                    className={`px-2.5 py-1 rounded-[4px] inline-flex items-center gap-1 transition-colors ${
                      importMode === 'paste'
                        ? 'bg-[#0284C7] text-white'
                        : 'text-[#52606D] hover:text-[#0B0D10]'
                    }`}
                  >
                    <ClipboardPaste className="w-3 h-3" />
                    Pegar texto
                  </button>
                  <button
                    type="button"
                    onClick={() => setImportMode('manual')}
                    className={`px-2.5 py-1 rounded-[4px] inline-flex items-center gap-1 transition-colors ${
                      importMode === 'manual'
                        ? 'bg-[#0284C7] text-white'
                        : 'text-[#52606D] hover:text-[#0B0D10]'
                    }`}
                  >
                    <PenLine className="w-3 h-3" />
                    Manual
                  </button>
                </div>
              </div>

              {importMode === 'csv' && (
                <div className="space-y-2">
                  <input
                    ref={csvInputRef}
                    type="file"
                    multiple
                    accept=".csv,text/csv"
                    onChange={handleCsvFilesChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => csvInputRef.current?.click()}
                    className="w-full py-4 px-4 rounded-[6px] border-2 border-dashed border-[#0284C7]/50 bg-white hover:bg-[#F0F9FF] transition-colors flex flex-col items-center justify-center gap-1.5 text-center"
                  >
                    <FileSpreadsheet className="w-6 h-6 text-[#0284C7]" />
                    <span className="text-xs font-bold text-[#0B0D10]">
                      Subir 1 o varios archivos CSV de Instagram
                    </span>
                    <span className="text-[11px] text-[#52606D]">
                      Podés seleccionar juntos <code className="font-mono">rendimiento_cuenta.csv</code>,{' '}
                      <code className="font-mono">rendimiento_diario.csv</code>,{' '}
                      <code className="font-mono">posts.csv</code> e{' '}
                      <code className="font-mono">interacciones.csv</code>
                    </span>
                  </button>
                </div>
              )}

              {importMode === 'file' && (
                <div className="space-y-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".html,.htm,.txt,.json,text/html,text/plain,application/json"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-4 px-4 rounded-[6px] border-2 border-dashed border-[#0284C7]/50 bg-white hover:bg-[#F0F9FF] transition-colors flex flex-col items-center justify-center gap-1.5 text-center"
                  >
                    <FileCode2 className="w-6 h-6 text-[#0284C7]" />
                    <span className="text-xs font-bold text-[#0B0D10]">
                      Subir archivo de exportación de Instagram
                    </span>
                    <span className="text-[11px] text-[#52606D]">
                      Acepta <code className="font-mono">followers_1.html</code>,{' '}
                      <code className="font-mono">followers_1.txt</code> o{' '}
                      <code className="font-mono">followers_1.json</code>
                    </span>
                  </button>
                </div>
              )}

              {importMode === 'paste' && (
                <div className="space-y-2">
                  <textarea
                    rows={4}
                    value={pastedText}
                    onChange={(e) => setPastedText(e.target.value)}
                    placeholder="Pegá acá el contenido de tu archivo followers_1.txt o followers_1.html..."
                    className="w-full p-2.5 rounded-[6px] border border-[#CBD5E1] bg-white text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                  />
                  <button
                    type="button"
                    onClick={handleAnalyzePaste}
                    className="px-3.5 py-1.5 rounded-[6px] bg-[#0B0D10] hover:bg-[#1E293B] text-[#24B3F0] text-xs font-semibold"
                  >
                    Analizar y contar seguidores
                  </button>
                </div>
              )}

              {importError && (
                <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-[6px] px-3 py-2">
                  {importError}
                </p>
              )}

              {csvSummary && (
                <div className="p-3 rounded-[6px] bg-[#F0FDF4] border border-[#BBF7D0] space-y-1.5 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-[#166534]">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      ¡CSV procesados! ({csvSummary.detectedFiles.join(' · ')})
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px] text-[#15803D] tabular-nums">
                    <span>Seguidores: <strong>{csvSummary.followers.toLocaleString('es-UY')}</strong></span>
                    <span>Alcance: <strong>{csvSummary.reach.toLocaleString('es-UY')}</strong></span>
                    <span>Interacciones: <strong>{csvSummary.interactions.toLocaleString('es-UY')}</strong></span>
                    <span>Visitas perfil: <strong>{csvSummary.profileVisits.toLocaleString('es-UY')}</strong></span>
                    <span>Vistas: <strong>{csvSummary.views.toLocaleString('es-UY')}</strong></span>
                    {csvSummary.engagementRate && (
                      <span>Engagement: <strong>{csvSummary.engagementRate}</strong></span>
                    )}
                  </div>
                </div>
              )}

              {importSummary && (
                <div className="p-3 rounded-[6px] bg-[#F0FDF4] border border-[#BBF7D0] space-y-1.5 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-[#166534]">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      ¡Archivo analizado! Se detectaron{' '}
                      {importSummary.totalFollowers.toLocaleString('es-UY')} seguidores
                    </span>
                  </div>
                  <p className="text-[11px] text-[#15803D] tabular-nums">
                    Nuevos últimos 30 días: <strong>{importSummary.newLast30Days}</strong> · Últimos
                    7 días: <strong>{importSummary.newLast7Days}</strong>
                  </p>
                  {importSummary.sampleFollowers.length > 0 && (
                    <p className="text-[11px] text-[#166534] truncate">
                      Más recientes:{' '}
                      {importSummary.sampleFollowers.map((f) => `@${f.username}`).join(', ')}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Numeric Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
