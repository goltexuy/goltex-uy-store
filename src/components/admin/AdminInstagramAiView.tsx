'use client';
// ./src/components/admin/AdminInstagramAiView.tsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Bot,
  CalendarClock,
  Eye,
  FileSpreadsheet,
  HeartHandshake,
  Loader2,
  Send,
  Sparkles,
  TrendingUp,
  Upload,
  UserPlus,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  extractInstagramDetailedData,
  InstagramAccountSnapshotInput,
  InstagramDailyInput,
  InstagramPostInput,
} from '../../utils/instagramImport';
import {
  answerOwnerQuestion,
  PillarStatus,
  runInstagramInBrowserAi,
} from '../../utils/instagramAiEngine';
import { sanitizeImageUrl } from '../../utils/security';
import { AdminAuthGate } from './AdminAuthGate';
import { AdminNav } from './AdminNav';

function statusBadgeClass(status: PillarStatus): string {
  switch (status) {
    case 'Excelente':
      return 'bg-[#DCFCE7] text-[#166534] border-[#BBF7D0]';
    case 'Bien':
      return 'bg-[#E0F4FD] text-[#0369A1] border-[#BAE6FD]';
    case 'A mejorar':
      return 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]';
    case 'Crítico':
    default:
      return 'bg-red-50 text-red-700 border-red-200';
  }
}

export function AdminInstagramAiView() {
  const {
    currentUser,
    loginUser,
    authenticateWithServer,
    setupInitialPassword,
    showToast,
  } = useStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [posts, setPosts] = useState<InstagramPostInput[]>([]);
  const [daily, setDaily] = useState<InstagramDailyInput[]>([]);
  const [snapshot, setSnapshot] = useState<InstagramAccountSnapshotInput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [activeTopTab, setActiveTopTab] = useState<'dist' | 'resp' | 'growth'>('resp');

  const [aiQuestion, setAiQuestion] = useState('');
  const [aiMessages, setAiMessages] = useState<{ q: string; a: string }[]>([]);

  const isAdmin = currentUser?.role === 'admin';

  const loadStoredData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/instagram-ai', { cache: 'no-store' });
      const json = (await res.json()) as {
        ok: boolean;
        posts?: InstagramPostInput[];
        daily?: InstagramDailyInput[];
        accountSnapshot?: InstagramAccountSnapshotInput | null;
      };
      if (res.ok && json.ok) {
        setPosts(json.posts || []);
        setDaily(json.daily || []);
        setSnapshot(json.accountSnapshot ?? null);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      loadStoredData();
    }
  }, [isAdmin, loadStoredData]);

  const report = useMemo(
    () => runInstagramInBrowserAi(posts, daily, snapshot),
    [posts, daily, snapshot]
  );

  const handleImportCsvs = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length === 0) return;

    setIsImporting(true);
    try {
      const loaded = await Promise.all(
        selected
          .filter((f) => f.size <= 15 * 1024 * 1024)
          .map(async (f) => ({ name: f.name, content: await f.text() }))
      );

      const extracted = extractInstagramDetailedData(loaded);
      if (
        extracted.posts.length === 0 &&
        extracted.daily.length === 0 &&
        !extracted.accountSnapshot
      ) {
        showToast('No reconocimos columnas de reportes de Instagram en esos CSV.');
        setIsImporting(false);
        return;
      }

      // Immediately update browser state so AI runs instantaneously in the browser
      if (extracted.posts.length > 0) setPosts(extracted.posts);
      if (extracted.daily.length > 0) setDaily(extracted.daily);
      if (extracted.accountSnapshot) setSnapshot(extracted.accountSnapshot);

      // Persist to Postgres in background/parallel
      const res = await fetch('/api/admin/instagram-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          posts: extracted.posts,
          daily: extracted.daily,
          accountSnapshot: extracted.accountSnapshot,
        }),
      });

      if (res.ok) {
        showToast(
          `IA actualizada y guardada en Postgres (${extracted.detectedSources.join(' · ')})`
        );
      } else {
        showToast('Analizado en el navegador (no se pudo guardar en Postgres)');
      }
    } catch {
      showToast('Error al leer los archivos CSV.');
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAskAi = (questionText?: string) => {
    const q = (questionText ?? aiQuestion).trim();
    if (!q) return;
    const answer = answerOwnerQuestion(q, report);
    setAiMessages((prev) => [{ q, a: answer }, ...prev].slice(0, 6));
    if (!questionText) setAiQuestion('');
  };

  if (!isAdmin) {
    return (
      <AdminAuthGate
        currentUser={currentUser}
        onLogin={authenticateWithServer}
        onSetupPassword={setupInitialPassword}
        onDemoAdminLogin={() => loginUser('admin@goltex.uy', 'admin2026')}
      />
    );
  }

  return (
    <main className="max-w-[1200px] mx-auto px-4 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] hover:underline mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver a la tienda pública
          </Link>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-bold text-[#0B0D10]">
              Análisis IA de Instagram · Decidir qué publicar mañana
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#0B0D10] text-[#24B3F0] text-[11px] font-bold">
              <Sparkles className="w-3 h-3" />
              IA en el navegador
            </span>
          </div>
          <p className="text-xs text-[#52606D] mt-0.5">
            Separa lo que mide distinto: <strong>Distribución</strong> (alcance),{' '}
            <strong>Respuesta</strong> (visitas al perfil y guardados) y <strong>Crecimiento</strong>{' '}
            (conversión a seguidor).
          </p>
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".csv,text/csv"
            onChange={handleImportCsvs}
            className="hidden"
          />
          <button
            type="button"
            disabled={isImporting}
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2.5 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-70 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 shadow-xs transition-colors"
          >
            {isImporting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            Subir CSVs de Instagram y analizar
          </button>
        </div>
      </div>

      <AdminNav />

      {isLoading && !report.hasData ? (
        <div className="bg-white rounded-[8px] p-12 text-center text-sm text-[#52606D] flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-[#0284C7]" />
          Cargando análisis de Instagram...
        </div>
      ) : !report.hasData ? (
        <div className="bg-white rounded-[8px] border border-[#E2E8F0] shadow-[var(--shadow-card)] p-10 text-center space-y-4">
          <FileSpreadsheet className="w-12 h-12 text-[#0284C7] mx-auto" />
          <div className="space-y-1 max-w-[52ch] mx-auto">
            <h2 className="text-lg font-bold text-[#0B0D10]">
              Subí tus reportes CSV de Instagram para activar el análisis IA
            </h2>
            <p className="text-xs text-[#52606D]">
              Podés seleccionar juntos <code className="font-mono">posts.csv</code>,{' '}
              <code className="font-mono">rendimiento_cuenta.csv</code> y{' '}
              <code className="font-mono">rendimiento_diario.csv</code>. La IA los analiza en tu navegador al instante y los guarda en Postgres.
            </p>
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-5 py-2.5 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold inline-flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            Seleccionar archivos CSV
          </button>
        </div>
      ) : (
        <>
          {/* Dataset badge */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#52606D] bg-white rounded-[8px] border border-[#E2E8F0] px-4 py-2.5">
            <span>
              Período analizado: <strong className="text-[#0B0D10]">{report.periodLabel}</strong> ·{' '}
              <strong>{report.postsAnalyzed}</strong> publicaciones ·{' '}
              <strong>{report.daysAnalyzed}</strong> días registrados
            </span>
            <span className="text-[11px] text-[#0284C7] font-semibold">
              Regla clave: nunca mezclar Distribución, Respuesta y Crecimiento
            </span>
          </div>

          {/* 3 SEPARATED PILLARS */}
          <section
            aria-label="Los 3 pilares separados de Instagram"
            className="grid grid-cols-1 lg:grid-cols-3 gap-5"
          >
            {/* PILLAR 1: DISTRIBUCIÓN */}
            <article className="bg-white rounded-[8px] border-t-4 border-t-[#24B3F0] border border-[#E2E8F0] shadow-[var(--shadow-card)] p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-9 h-9 rounded-full bg-[#E0F4FD] text-[#0284C7] flex items-center justify-center shrink-0">
                      <Eye className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#0284C7]">
                        1. Distribución
                      </p>
                      <h2 className="text-base font-bold text-[#0B0D10]">¿Te ve gente nueva?</h2>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusBadgeClass(
                      report.distribution.status
                    )}`}
                  >
                    {report.distribution.score}/100 · {report.distribution.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 bg-[#F8FAFC] p-3 rounded-[6px] border border-[#E2E8F0] tabular-nums">
                  <div>
                    <p className="text-[11px] text-[#52606D]">Alcance total</p>
                    <p className="text-lg font-bold text-[#0B0D10]">
                      {report.distribution.totalReach.toLocaleString('es-UY')}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#52606D]">No seguidores</p>
                    <p className="text-lg font-bold text-[#0284C7]">
                      {report.distribution.nonFollowerSharePercent}%
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#52606D]">Vistas totales</p>
                    <p className="text-sm font-semibold text-[#334155]">
                      {report.distribution.totalViews.toLocaleString('es-UY')}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#52606D]">Vistas / persona</p>
                    <p className="text-sm font-semibold text-[#334155]">
                      {report.distribution.viewsPerPerson}x
                    </p>
                  </div>
                </div>

                <p className="text-xs text-[#334155] leading-relaxed">
                  {report.distribution.diagnosis}
                </p>
              </div>

              <div className="pt-3 border-t border-[#F1F5F9] text-[11px] text-[#52606D] flex items-center justify-between">
                <span>
                  Mejor formato: <strong className="text-[#0B0D10]">{report.distribution.bestFormatForReach}</strong>
                </span>
                <span>
                  Prom/post: <strong className="text-[#0B0D10]">{report.distribution.avgReachPerPost}</strong>
                </span>
              </div>
            </article>

            {/* PILLAR 2: RESPUESTA */}
            <article className="bg-white rounded-[8px] border-t-4 border-t-[#00A650] border border-[#E2E8F0] shadow-[var(--shadow-card)] p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-9 h-9 rounded-full bg-[#DCFCE7] text-[#00A650] flex items-center justify-center shrink-0">
                      <HeartHandshake className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#00A650]">
                        2. Respuesta
                      </p>
                      <h2 className="text-base font-bold text-[#0B0D10]">¿Genera intención?</h2>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusBadgeClass(
                      report.response.status
                    )}`}
                  >
                    {report.response.score}/100 · {report.response.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 bg-[#F8FAFC] p-3 rounded-[6px] border border-[#E2E8F0] tabular-nums">
                  <div>
                    <p className="text-[11px] text-[#52606D]">Visitas al perfil</p>
                    <p className="text-lg font-bold text-[#0B0D10]">
                      {report.response.totalProfileVisits.toLocaleString('es-UY')}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#52606D]">Tasa visita/alcance</p>
                    <p className="text-lg font-bold text-[#00A650]">
                      {report.response.profileVisitRatePercent}%
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#52606D]">Interacciones</p>
                    <p className="text-sm font-semibold text-[#334155]">
                      {report.response.totalInteractions.toLocaleString('es-UY')}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#52606D]">Guardados (posts)</p>
                    <p className="text-sm font-semibold text-[#334155]">
                      {report.response.totalSaves} ({report.response.saveRatePercent}%)
                    </p>
                  </div>
                </div>

                <p className="text-xs text-[#334155] leading-relaxed">
                  {report.response.diagnosis}
                </p>
              </div>

              <div className="pt-3 border-t border-[#F1F5F9] text-[11px] text-[#52606D] flex items-center justify-between">
                <span>
                  Tema ganador: <strong className="text-[#0B0D10]">{report.response.bestTopicForResponse}</strong>
                </span>
                <span>
                  Eng.: <strong className="text-[#0B0D10]">{report.response.engagementRatePercent}%</strong>
                </span>
              </div>
            </article>

            {/* PILLAR 3: CRECIMIENTO */}
            <article className="bg-white rounded-[8px] border-t-4 border-t-[#0B0D10] border border-[#E2E8F0] shadow-[var(--shadow-card)] p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-9 h-9 rounded-full bg-[#0B0D10] text-[#24B3F0] flex items-center justify-center shrink-0">
                      <UserPlus className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#0B0D10]">
                        3. Crecimiento
                      </p>
                      <h2 className="text-base font-bold text-[#0B0D10]">¿Se quedan a seguirte?</h2>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusBadgeClass(
                      report.growth.status
                    )}`}
                  >
                    {report.growth.score}/100 · {report.growth.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 bg-[#F8FAFC] p-3 rounded-[6px] border border-[#E2E8F0] tabular-nums">
                  <div>
                    <p className="text-[11px] text-[#52606D]">Seguidores totales</p>
                    <p className="text-lg font-bold text-[#0B0D10]">
                      {report.growth.totalFollowers.toLocaleString('es-UY')}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#52606D]">Visita → Seguidor</p>
                    <p className="text-lg font-bold text-[#0284C7]">
                      {report.growth.visitToFollowerRatePercent}%
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#52606D]">Altas / Bajas</p>
                    <p className="text-sm font-semibold text-[#334155]">
                      +{report.growth.totalFollows} / -{report.growth.totalUnfollows}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#52606D]">Neto período</p>
                    <p className="text-sm font-semibold text-[#00A650]">
                      +{report.growth.netFollowersGained}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-[#334155] leading-relaxed">
                  {report.growth.diagnosis}
                </p>
              </div>

              <div className="pt-3 border-t border-[#F1F5F9] text-[11px] text-[#52606D] flex items-center justify-between">
                <span>
                  Mejor tema: <strong className="text-[#0B0D10]">{report.growth.bestTopicForGrowth}</strong>
                </span>
                <span>
                  Desde posts: <strong className="text-[#0B0D10]">+{report.growth.followersFromPosts}</strong>
                </span>
              </div>
            </article>
          </section>

          {/* TOMORROW ACTION PLAN + IN-BROWSER AI ASSISTANT */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Plan de Acción para Mañana */}
            <section className="lg:col-span-7 bg-[#0B0D10] text-white rounded-[8px] p-5 md:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#24B3F0]" />
                  <div>
                    <h2 className="text-base font-bold">
                      Plan de Acción IA: ¿Qué publicar mañana?
                    </h2>
                    <p className="text-xs text-white/70">
                      Recomendaciones concretas basadas en tus números reales.
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] text-[#24B3F0] font-semibold">
                  <CalendarClock className="w-3.5 h-3.5" />
                  {report.distribution.bestTimeSlot}
                </span>
              </div>

              <div className="space-y-3">
                {report.tomorrowPlan.map((rec, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-[6px] bg-white/5 border border-white/10 space-y-1.5"
                  >
                    <div className="flex items-center gap-2 text-[11px]">
                      <span
                        className={`px-2 py-0.5 rounded font-bold ${
                          rec.priority === 'Alta'
                            ? 'bg-[#24B3F0] text-[#0B0D10]'
                            : 'bg-white/15 text-white'
                        }`}
                      >
                        Prioridad {rec.priority}
                      </span>
                      <span className="text-[#24B3F0] font-semibold">Pilar: {rec.pillar}</span>
                    </div>
                    <p className="text-sm font-bold text-white">{rec.title}</p>
                    <p className="text-xs text-white/90">{rec.action}</p>
                    <p className="text-[11px] text-white/65">Por qué: {rec.reason}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* In-Browser AI Analyst Chat */}
            <section className="lg:col-span-5 bg-white rounded-[8px] border border-[#E2E8F0] shadow-[var(--shadow-card)] p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Bot className="w-5 h-5 text-[#0284C7]" />
                  <div>
                    <h2 className="text-base font-bold text-[#0B0D10]">
                      Consultá a tu Analista IA
                    </h2>
                    <p className="text-xs text-[#52606D]">
                      Corre 100% en tu navegador usando tus datos cargados.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {[
                    '¿Qué camiseta publico mañana?',
                    '¿A qué hora me conviene subir?',
                    '¿Cómo está mi crecimiento?',
                    '¿Por qué importa la respuesta?',
                  ].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => handleAskAi(chip)}
                      className="px-2.5 py-1 rounded-full bg-[#E0F4FD] hover:bg-[#CBEBFC] text-[#0369A1] text-[11px] font-semibold transition-colors"
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                <div className="space-y-2.5 max-h-[240px] overflow-y-auto pr-1">
                  {aiMessages.length === 0 ? (
                    <p className="text-xs text-[#64748B] bg-[#F8FAFC] p-3 rounded-[6px] border border-[#E2E8F0]">
                      Tocá una pregunta rápida o escribí tu duda abajo para recibir una respuesta directa.
                    </p>
                  ) : (
                    aiMessages.map((msg, idx) => (
                      <div key={idx} className="space-y-1 text-xs">
                        <p className="font-semibold text-[#0284C7]">Vos: {msg.q}</p>
                        <p className="text-[#0B0D10] bg-[#F8FAFC] p-2.5 rounded-[6px] border border-[#E2E8F0] leading-relaxed">
                          {msg.a}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAskAi();
                }}
                className="flex gap-2 pt-2 border-t border-[#F1F5F9]"
              >
                <input
                  type="text"
                  maxLength={200}
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  placeholder="Preguntá qué publicar mañana..."
                  className="flex-1 h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-xs focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                />
                <button
                  type="submit"
                  aria-label="Enviar consulta IA"
                  className="h-10 px-3.5 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white inline-flex items-center justify-center"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </section>
          </div>

          {/* TOPIC & FORMAT BREAKDOWN */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <section className="lg:col-span-7 bg-white rounded-[8px] border border-[#E2E8F0] shadow-[var(--shadow-card)] p-5 space-y-3">
              <div>
                <h2 className="text-base font-bold text-[#0B0D10]">
                  Rendimiento por Tema / Tipo de Camiseta (NLP)
                </h2>
                <p className="text-xs text-[#52606D]">
                  Clasificación automática en el navegador según el contenido de cada post.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead className="bg-[#F8FAFC] text-[#52606D] border-b border-[#E2E8F0]">
                    <tr>
                      <th className="px-3 py-2 font-semibold">Tema</th>
                      <th className="px-3 py-2 font-semibold">Posts</th>
                      <th className="px-3 py-2 font-semibold">Visitas perfil</th>
                      <th className="px-3 py-2 font-semibold">Saves / 1k alc.</th>
                      <th className="px-3 py-2 font-semibold">Visitas / 1k alc.</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {report.byTopic.map((t) => (
                      <tr key={t.topic} className="hover:bg-[#F8FAFC]">
                        <td className="px-3 py-2 font-semibold text-[#0B0D10]">{t.topic}</td>
                        <td className="px-3 py-2">{t.postsCount}</td>
                        <td className="px-3 py-2 font-semibold text-[#0B0D10]">{t.totalProfileVisits}</td>
                        <td className="px-3 py-2 font-semibold text-[#0284C7]">{t.savesPer1kReach}</td>
                        <td className="px-3 py-2 font-bold text-[#00A650]">
                          {t.visitsPer1kReach}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="lg:col-span-5 bg-white rounded-[8px] border border-[#E2E8F0] shadow-[var(--shadow-card)] p-5 space-y-3">
              <div>
                <h2 className="text-base font-bold text-[#0B0D10] flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#0284C7]" />
                  Mejores Horarios y Formatos
                </h2>
                <p className="text-xs text-[#52606D]">
                  {report.distribution.formatCaveat}
                </p>
              </div>
              <div className="space-y-2.5">
                {report.byTimeSlot.map((slot) => (
                  <div
                    key={slot.slotLabel}
                    className="p-3 rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between text-xs tabular-nums"
                  >
                    <div>
                      <p className="font-semibold text-[#0B0D10]">{slot.slotLabel}</p>
                      <p className="text-[11px] text-[#52606D]">{slot.postsCount} publicaciones</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-[#0284C7]">{slot.avgReach} alcance</p>
                      <p className="text-[11px] text-[#00A650]">
                        Resp. prom: {slot.avgResponseScore}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* TOP POSTS BY PILLAR */}
          <section className="bg-white rounded-[8px] border border-[#E2E8F0] shadow-[var(--shadow-card)] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#0B0D10]">
                  Top Publicaciones según cada Pilar
                </h2>
                <p className="text-xs text-[#52606D]">
                  Un post puede tener mucha distribución pero poca respuesta, o viceversa.
                </p>
              </div>
              <div className="inline-flex rounded-[6px] border border-[#CBD5E1] bg-[#F8FAFC] p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setActiveTopTab('dist')}
                  className={`px-3 py-1.5 rounded-[4px] ${
                    activeTopTab === 'dist' ? 'bg-[#24B3F0] text-[#0B0D10]' : 'text-[#52606D]'
                  }`}
                >
                  Top Distribución
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTopTab('resp')}
                  className={`px-3 py-1.5 rounded-[4px] ${
                    activeTopTab === 'resp' ? 'bg-[#00A650] text-white' : 'text-[#52606D]'
                  }`}
                >
                  Top Respuesta
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTopTab('growth')}
                  className={`px-3 py-1.5 rounded-[4px] ${
                    activeTopTab === 'growth' ? 'bg-[#0B0D10] text-white' : 'text-[#52606D]'
                  }`}
                >
                  Top Crecimiento
                </button>
              </div>
            </div>

            <div className="divide-y divide-[#F1F5F9]">
              {(activeTopTab === 'dist'
                ? report.topPostsDistribution
                : activeTopTab === 'resp'
                  ? report.topPostsResponse
                  : report.topPostsGrowth
              ).map((p) => {
                const safeHref = sanitizeImageUrl(p.link);
                return (
                  <div
                    key={p.postId}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-[#EEF2F6] text-[#334155] font-semibold">
                          {p.tipoMedia}
                        </span>
                        <span className="text-[#52606D] tabular-nums">
                          {new Date(p.publishedAt).toLocaleDateString('es-UY')}
                        </span>
                        {safeHref && (
                          <a
                            href={safeHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#0284C7] font-semibold hover:underline"
                          >
                            Ver post
                          </a>
                        )}
                      </div>
                      <p className="text-[#0B0D10] line-clamp-1">
                        {p.captionSummary || p.postId}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 tabular-nums shrink-0 text-[11px]">
                      <span>
                        Alcance: <strong className="text-[#0B0D10]">{p.alcance}</strong>
                      </span>
                      <span>
                        Visitas perfil: <strong className="text-[#00A650]">{p.visitasPerfil}</strong>
                      </span>
                      <span>
                        Guardados: <strong className="text-[#0284C7]">{p.guardados}</strong>
                      </span>
                      <span>
                        Seguidores: <strong className="text-[#0B0D10]">+{p.seguidoresNuevos}</strong>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
