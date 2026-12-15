'use client';
// ./src/components/admin/AdminDashboardView.tsx
import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Award,
  DollarSign,
  Lightbulb,
  Loader2,
  MapPin,
  Package,
  Plus,
  RefreshCw,
  Share2,
  ShoppingBag,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatUYU } from '../../utils/formatters';
import { AdminAuthGate } from './AdminAuthGate';
import { AdminNav } from './AdminNav';
import { SocialMetricModal } from './SocialMetricModal';

interface DashboardData {
  summary: {
    totalRevenue: number;
    totalCost: number;
    totalShipping: number;
    totalAdSpend: number;
    grossProfit: number;
    netProfitAfterAds: number;
    profitMarginPercent: number;
    totalSalesCount: number;
    totalUnitsSold: number;
    averageTicket: number;
    totalStockUnits: number;
    inventoryRetailValue: number;
    inventoryCostValue: number;
  };
  byChannel: { channel: string; count: number; units: number; revenue: number; profit: number }[];
  topProducts: {
    team: string;
    title: string;
    units: number;
    revenue: number;
    cost: number;
    profit: number;
  }[];
  byDepartment: { department: string; count: number; revenue: number }[];
  socialSummary: {
    platform: string;
    latestFollowers: number;
    totalReach: number;
    totalInteractions: number;
    totalInquiries: number;
    totalAdSpend: number;
    attributedSalesCount: number;
    attributedRevenue: number;
  }[];
  socialMetrics: {
    id: string;
    platform: string;
    periodLabel: string;
    recordedAt: string;
    followers: number;
    reach: number;
    interactions: number;
    inquiries: number;
    adSpend: number;
    notes: string;
  }[];
  insights: string[];
}

export function AdminDashboardView() {
  const {
    currentUser,
    loginUser,
    authenticateWithServer,
    setupInitialPassword,
    showToast,
  } = useStore();

  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSocialModalOpen, setIsSocialModalOpen] = useState(false);

  const isAdmin = currentUser?.role === 'admin';

  const fetchDashboard = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/dashboard', { cache: 'no-store' });
      const json = (await res.json()) as { ok: boolean } & DashboardData;
      if (res.ok && json.ok) {
        setData({
          summary: json.summary,
          byChannel: json.byChannel,
          topProducts: json.topProducts,
          byDepartment: json.byDepartment,
          socialSummary: json.socialSummary,
          socialMetrics: json.socialMetrics,
          insights: json.insights,
        });
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      fetchDashboard();
    }
  }, [isAdmin, fetchDashboard]);

  const handleDeleteSocialMetric = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/social-metrics/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        showToast('Registro de red social eliminado');
        fetchDashboard();
      }
    } catch {
      showToast('No pudimos eliminar el registro');
    }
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

  const maxChannelRev = data?.byChannel[0]?.revenue || 1;
  const maxDeptRev = data?.byDepartment[0]?.revenue || 1;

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
          <h1 className="text-2xl font-bold text-[#0B0D10]">
            Dashboard del Dueño · Resumen del Negocio
          </h1>
          <p className="text-xs text-[#52606D] mt-0.5">
            Toda la información de ventas, costos, ganancias y redes sociales explicada de forma simple.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={fetchDashboard}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] bg-white border border-[#CBD5E1] hover:border-[#0284C7] text-xs font-semibold text-[#334155]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            Actualizar datos
          </button>
          <button
            type="button"
            onClick={() => setIsSocialModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-semibold shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Cargar datos de redes sociales
          </button>
        </div>
      </div>

      <AdminNav />

      {isLoading && !data ? (
        <div className="bg-white rounded-[8px] p-12 text-center text-sm text-[#52606D] flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-[#0284C7]" />
          Preparando el resumen completo de GOLTEX.uy...
        </div>
      ) : data ? (
        <>
          {/* 1. Primary Plain-Language Owner KPIs */}
          <section aria-label="Números principales del negocio" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-[8px] border border-[#E2E8F0] p-5 shadow-[var(--shadow-card)]">
              <div className="flex items-center justify-between text-xs text-[#52606D]">
                <span className="font-semibold">Total vendido (Ingresos)</span>
                <DollarSign className="w-4 h-4 text-[#0284C7]" />
              </div>
              <p className="text-2xl font-bold text-[#0B0D10] tabular-nums mt-2">
                {formatUYU(data.summary.totalRevenue)}
              </p>
              <p className="text-[11px] text-[#52606D] mt-1 tabular-nums">
                En {data.summary.totalSalesCount} ventas ({data.summary.totalUnitsSold} camisetas)
              </p>
            </div>

            <div className="bg-white rounded-[8px] border border-[#E2E8F0] p-5 shadow-[var(--shadow-card)]">
              <div className="flex items-center justify-between text-xs text-[#52606D]">
                <span className="font-semibold">Costo de mercadería</span>
                <ShoppingBag className="w-4 h-4 text-[#64748B]" />
              </div>
              <p className="text-2xl font-bold text-[#334155] tabular-nums mt-2">
                {formatUYU(data.summary.totalCost)}
              </p>
              <p className="text-[11px] text-[#52606D] mt-1 tabular-nums">
                + {formatUYU(data.summary.totalAdSpend)} invertidos en redes
              </p>
            </div>

            <div className="bg-[#0B0D10] text-white rounded-[8px] p-5 shadow-[var(--shadow-card)]">
              <div className="flex items-center justify-between text-xs text-white/75">
                <span className="font-semibold">Ganancia limpia final</span>
                <TrendingUp className="w-4 h-4 text-[#22C55E]" />
              </div>
              <p
                className={`text-2xl font-bold tabular-nums mt-2 ${
                  data.summary.netProfitAfterAds >= 0 ? 'text-[#22C55E]' : 'text-red-400'
                }`}
              >
                {formatUYU(data.summary.netProfitAfterAds)}
              </p>
              <p className="text-[11px] text-white/75 mt-1 tabular-nums">
                Margen bruto: {data.summary.profitMarginPercent}% · Ticket prom.:{' '}
                {formatUYU(data.summary.averageTicket)}
              </p>
            </div>

            <div className="bg-white rounded-[8px] border border-[#E2E8F0] p-5 shadow-[var(--shadow-card)]">
              <div className="flex items-center justify-between text-xs text-[#52606D]">
                <span className="font-semibold">Mercadería en stock</span>
                <Package className="w-4 h-4 text-[#0284C7]" />
              </div>
              <p className="text-2xl font-bold text-[#0B0D10] tabular-nums mt-2">
                {data.summary.totalStockUnits} unid.
              </p>
              <p className="text-[11px] text-[#52606D] mt-1 tabular-nums">
                Valor venta: {formatUYU(data.summary.inventoryRetailValue)} (Costo:{' '}
                {formatUYU(data.summary.inventoryCostValue)})
              </p>
            </div>
          </section>

          {/* 2. Simple Owner Insights */}
          {data.insights.length > 0 && (
            <section className="bg-[#F0F9FF] border border-[#BAE6FD] rounded-[8px] p-5 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0369A1]">
                <Lightbulb className="w-4 h-4 shrink-0" />
                <h2>Lo más importante para tener en cuenta hoy</h2>
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm text-[#0F172A]">
                {data.insights.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-[#0284C7] font-bold">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* 3. Sales by Channel & Top Products */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Channels */}
            <section className="lg:col-span-6 bg-white rounded-[8px] border border-[#E2E8F0] shadow-[var(--shadow-card)] p-5 space-y-4">
              <div>
                <h2 className="text-base font-bold text-[#0B0D10]">
                  ¿Por dónde te compran más?
                </h2>
                <p className="text-xs text-[#52606D]">
                  Comparación de ingresos y ganancia según el canal de venta.
                </p>
              </div>

              {data.byChannel.length === 0 ? (
                <p className="text-xs text-[#64748B] py-6 text-center">
                  Aún no hay ventas registradas para comparar canales.
                </p>
              ) : (
                <div className="space-y-3.5">
                  {data.byChannel.map((ch) => {
                    const pct = Math.max(4, Math.round((ch.revenue / maxChannelRev) * 100));
                    return (
                      <div key={ch.channel} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#0B0D10]">
                            {ch.channel}{' '}
                            <span className="font-normal text-[#64748B]">
                              ({ch.count} {ch.count === 1 ? 'venta' : 'ventas'} · {ch.units} unid.)
                            </span>
                          </span>
                          <span className="font-bold text-[#0284C7] tabular-nums">
                            {formatUYU(ch.revenue)}
                          </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-[#EEF2F6] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#24B3F0]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <p className="text-[11px] text-[#166534] tabular-nums">
                          Ganancia estimada: {formatUYU(ch.profit)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Top Products */}
            <section className="lg:col-span-6 bg-white rounded-[8px] border border-[#E2E8F0] shadow-[var(--shadow-card)] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-[#0B0D10]">
                    Camisetas que más se venden
                  </h2>
                  <p className="text-xs text-[#52606D]">
                    Ranking por cantidad de unidades vendidas y ganancia.
                  </p>
                </div>
                <Award className="w-5 h-5 text-[#24B3F0]" />
              </div>

              {data.topProducts.length === 0 ? (
                <p className="text-xs text-[#64748B] py-6 text-center">
                  Todavía no hay camisetas vendidas registradas.
                </p>
              ) : (
                <div className="divide-y divide-[#F1F5F9]">
                  {data.topProducts.map((p, idx) => (
                    <div key={p.title} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <p className="font-semibold text-[#0B0D10] truncate">
                          #{idx + 1} · {p.team}
                        </p>
                        <p className="text-[11px] text-[#64748B] truncate">{p.title}</p>
                      </div>
                      <div className="text-right tabular-nums shrink-0">
                        <p className="font-bold text-[#0B0D10]">
                          {p.units} unid. · {formatUYU(p.revenue)}
                        </p>
                        <p className="text-[11px] text-[#00A650]">
                          Ganancia: {formatUYU(p.profit)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* 4. Social Media Analytics + Departments */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Social Media ROI & Performance */}
            <section className="lg:col-span-8 bg-white rounded-[8px] border border-[#E2E8F0] shadow-[var(--shadow-card)] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#0B0D10] flex items-center gap-2">
                    <Share2 className="w-4 h-4 text-[#0284C7]" />
                    Análisis de Redes Sociales y Publicidad
                  </h2>
                  <p className="text-xs text-[#52606D]">
                    Seguidores, consultas recibidas, dinero invertido y ventas logradas en cada red.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsSocialModalOpen(true)}
                  className="text-xs font-semibold text-[#0284C7] hover:underline"
                >
                  + Agregar registro
                </button>
              </div>

              {data.socialSummary.length === 0 ? (
                <div className="p-6 rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] text-center space-y-2">
                  <p className="text-xs text-[#52606D]">
                    Cargá los datos de Instagram, TikTok o Facebook (seguidores, alcance, consultas e inversión) para analizar qué red te rinde más.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsSocialModalOpen(true)}
                    className="px-3.5 py-1.5 rounded-[6px] bg-[#0284C7] text-white text-xs font-semibold"
                  >
                    Cargar primer registro de redes
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {data.socialSummary.map((soc) => {
                    const roi =
                      soc.totalAdSpend > 0
                        ? Math.round(
                            ((soc.attributedRevenue - soc.totalAdSpend) / soc.totalAdSpend) * 100
                          )
                        : null;
                    return (
                      <div
                        key={soc.platform}
                        className="p-4 rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-[#0B0D10]">{soc.platform}</span>
                          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#E0F4FD] text-[#0369A1] tabular-nums">
                            {soc.attributedSalesCount} ventas ({formatUYU(soc.attributedRevenue)})
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-[11px] text-[#52606D] tabular-nums">
                          <span>
                            Seguidores: <strong className="text-[#0B0D10]">{soc.latestFollowers.toLocaleString('es-UY')}</strong>
                          </span>
                          <span>
                            Alcance: <strong className="text-[#0B0D10]">{soc.totalReach.toLocaleString('es-UY')}</strong>
                          </span>
                          <span>
                            Interacciones: <strong className="text-[#0B0D10]">{soc.totalInteractions.toLocaleString('es-UY')}</strong>
                          </span>
                          <span>
                            Consultas: <strong className="text-[#0B0D10]">{soc.totalInquiries.toLocaleString('es-UY')}</strong>
                          </span>
                        </div>
                        <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-xs tabular-nums">
                          <span className="text-[#52606D]">
                            Inversión: <strong>{formatUYU(soc.totalAdSpend)}</strong>
                          </span>
                          {roi !== null && (
                            <span
                              className={`font-bold ${
                                roi >= 0 ? 'text-[#00A650]' : 'text-red-600'
                              }`}
                            >
                              Retorno: {roi}%
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Historical Social Metrics Table */}
              {data.socialMetrics.length > 0 && (
                <div className="pt-2">
                  <p className="text-xs font-semibold text-[#334155] mb-2">
                    Últimos registros cargados
                  </p>
                  <div className="divide-y divide-[#F1F5F9] border border-[#E2E8F0] rounded-[6px]">
                    {data.socialMetrics.slice(0, 8).map((m) => (
                      <div
                        key={m.id}
                        className="px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="font-bold text-[#0B0D10]">{m.platform}</span>{' '}
                          <span className="text-[#52606D]">· {m.periodLabel}</span>
                          {m.notes && (
                            <span className="text-[11px] text-[#64748B] ml-2">({m.notes})</span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 tabular-nums text-[11px] text-[#52606D]">
                          <span>Seg: {m.followers}</span>
                          <span>Alc: {m.reach}</span>
                          <span>Cons: {m.inquiries}</span>
                          <span>Pauta: {formatUYU(m.adSpend)}</span>
                          <button
                            type="button"
                            onClick={() => handleDeleteSocialMetric(m.id)}
                            aria-label="Eliminar registro"
                            className="p-1 text-[#64748B] hover:text-red-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Departments */}
            <section className="lg:col-span-4 bg-white rounded-[8px] border border-[#E2E8F0] shadow-[var(--shadow-card)] p-5 space-y-4">
              <div>
                <h2 className="text-base font-bold text-[#0B0D10] flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#0284C7]" />
                  Ventas por Departamento
                </h2>
                <p className="text-xs text-[#52606D]">
                  Montevideo e Interior del país.
                </p>
              </div>

              {data.byDepartment.length === 0 ? (
                <p className="text-xs text-[#64748B] py-6 text-center">
                  Sin ventas por departamento todavía.
                </p>
              ) : (
                <div className="space-y-3">
                  {data.byDepartment.slice(0, 8).map((d) => {
                    const pct = Math.max(6, Math.round((d.revenue / maxDeptRev) * 100));
                    return (
                      <div key={d.department} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#0B0D10]">
                            {d.department}{' '}
                            <span className="font-normal text-[#64748B]">({d.count})</span>
                          </span>
                          <span className="font-bold text-[#0B0D10] tabular-nums">
                            {formatUYU(d.revenue)}
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-[#EEF2F6] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#0284C7]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </>
      ) : null}

      {isSocialModalOpen && (
        <SocialMetricModal
          onClose={() => setIsSocialModalOpen(false)}
          onSaved={() => {
            setIsSocialModalOpen(false);
            fetchDashboard();
            showToast('Métricas de redes sociales guardadas');
          }}
        />
      )}
    </main>
  );
}
