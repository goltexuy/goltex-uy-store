'use client';
// ./src/components/admin/AdminSalesView.tsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Instagram,
  Loader2,
  MapPin,
  Phone,
  Plus,
  ReceiptText,
  Search,
  Trash2,
} from 'lucide-react';
import { LegacyColumnDef } from '@tanstack/react-table/legacy';
import { useStore } from '../../context/StoreContext';
import { formatUYU } from '../../utils/formatters';
import { DataTable } from '../ui/data-table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { AdminPageShell } from './AdminPageShell';
import { AdminSaleModal, SALE_STATUSES, SALES_CHANNELS } from './AdminSaleModal';

export interface AdminSaleItemDto {
  id: string;
  productId: string | null;
  productTitle: string;
  team: string;
  size: string;
  quantity: number;
  unitPrice: number;
  unitCost: number;
  customLabel: string | null;
}

export interface AdminSaleDto {
  id: string;
  saleCode: string;
  saleDate: string;
  salesChannel: string;
  paymentMethod: string;
  status: string;
  buyerName: string;
  buyerPhone: string;
  buyerEmail: string;
  buyerDepartment: string;
  buyerAddress: string;
  buyerInstagram: string;
  buyerFacebook: string;
  buyerTiktok: string;
  buyerNotes: string;
  shippingCost: number;
  discountAmount: number;
  subtotal: number;
  totalRevenue: number;
  totalCost: number;
  netProfit: number;
  items: AdminSaleItemDto[];
}

export function AdminSalesView() {
  const {
    products,
    currentUser,
    showToast,
  } = useStore();

  const [sales, setSales] = useState<AdminSaleDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [channelFilter, setChannelFilter] = useState('todos');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const isAdmin = currentUser?.role === 'admin';

  const fetchSales = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/sales', { cache: 'no-store' });
      const data = (await res.json()) as { ok: boolean; sales?: AdminSaleDto[] };
      if (res.ok && data.ok && data.sales) {
        setSales(data.sales);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      fetchSales();
    }
  }, [isAdmin, fetchSales]);

  const handleStatusChange = async (saleId: string, nextStatus: string) => {
    try {
      const res = await fetch(`/api/admin/sales/${encodeURIComponent(saleId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await res.json()) as { ok: boolean; sale?: AdminSaleDto };
      if (res.ok && data.ok && data.sale) {
        setSales((prev) => prev.map((s) => (s.id === saleId ? data.sale! : s)));
        showToast(`Estado actualizado a "${nextStatus}"`);
      }
    } catch {
      showToast('No pudimos actualizar el estado');
    }
  };

  const handleDeleteSale = async (saleId: string) => {
    try {
      const res = await fetch(`/api/admin/sales/${encodeURIComponent(saleId)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setSales((prev) => prev.filter((s) => s.id !== saleId));
        setConfirmDeleteId(null);
        showToast('Venta eliminada del registro');
      }
    } catch {
      showToast('No pudimos eliminar la venta');
    }
  };

  const filteredSales = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return sales.filter((s) => {
      if (channelFilter !== 'todos' && s.salesChannel !== channelFilter) return false;
      if (statusFilter !== 'todos' && s.status !== statusFilter) return false;
      if (q) {
        const hay = `${s.saleCode} ${s.buyerName} ${s.buyerPhone} ${s.buyerInstagram} ${s.buyerTiktok} ${s.buyerFacebook} ${s.salesChannel} ${s.items.map((i) => `${i.team} ${i.productTitle}`).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [sales, searchTerm, channelFilter, statusFilter]);

  const stats = useMemo(() => {
    const active = sales.filter((s) => s.status !== 'Cancelada');
    const revenue = active.reduce((sum, s) => sum + s.totalRevenue, 0);
    const cost = active.reduce((sum, s) => sum + s.totalCost, 0);
    const profit = active.reduce((sum, s) => sum + s.netProfit, 0);
    return { count: active.length, revenue, cost, profit };
  }, [sales]);

  return (
    <AdminPageShell
      title="Registro de Ventas y Compradores"
      subtitle="Cargá ventas por Instagram, WhatsApp, TikTok o presencial con datos del comprador y ganancia real."
      compactSpacing
      actions={
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          Registrar nueva venta
        </button>
      }
    >

      {/* KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-[8px] border border-[#E2E8F0] p-4 shadow-[var(--shadow-card)]">
          <p className="text-xs text-[#52606D]">Ventas activas</p>
          <p className="text-2xl font-bold text-[#0B0D10] tabular-nums mt-1">{stats.count}</p>
        </div>
        <div className="bg-white rounded-[8px] border border-[#E2E8F0] p-4 shadow-[var(--shadow-card)]">
          <p className="text-xs text-[#52606D]">Facturación total</p>
          <p className="text-2xl font-bold text-[#0284C7] tabular-nums mt-1">
            {formatUYU(stats.revenue)}
          </p>
        </div>
        <div className="bg-white rounded-[8px] border border-[#E2E8F0] p-4 shadow-[var(--shadow-card)]">
          <p className="text-xs text-[#52606D]">Costo mercadería</p>
          <p className="text-2xl font-bold text-[#52606D] tabular-nums mt-1">
            {formatUYU(stats.cost)}
          </p>
        </div>
        <div className="bg-white rounded-[8px] border border-[#E2E8F0] p-4 shadow-[var(--shadow-card)]">
          <p className="text-xs text-[#52606D]">Ganancia neta</p>
          <p className="text-2xl font-bold text-[#00A650] tabular-nums mt-1">
            {formatUYU(stats.profit)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-[8px] shadow-[var(--shadow-card)] p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por comprador, @instagram, @tiktok, teléfono o código..."
            className="w-full h-10 pl-9 pr-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
          />
        </div>
        <select
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value)}
          aria-label="Filtrar por canal de compra"
          className="h-10 px-3 rounded-[6px] border border-[#CBD5E1] bg-white text-sm"
        >
          <option value="todos">Todos los canales</option>
          {SALES_CHANNELS.map((ch) => (
            <option key={ch} value={ch}>
              {ch}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filtrar por estado"
          className="h-10 px-3 rounded-[6px] border border-[#CBD5E1] bg-white text-sm"
        >
          <option value="todos">Todos los estados</option>
          {SALE_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Sales List */}
      {isLoading ? (
        <div className="bg-white rounded-[8px] p-12 text-center text-sm text-[#52606D] flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-[#0284C7]" />
          Cargando ventas registradas...
        </div>
      ) : filteredSales.length === 0 ? (
        <div className="bg-white rounded-[8px] shadow-[var(--shadow-card)] p-12 text-center space-y-3">
          <ReceiptText className="w-12 h-12 text-[#CBD5E1] mx-auto" />
          <p className="text-base font-semibold text-[#0B0D10]">
            Todavía no hay ventas registradas con esos filtros
          </p>
          <p className="text-xs text-[#52606D] max-w-[44ch] mx-auto">
            Registrá tu primera venta por Instagram, WhatsApp, TikTok o presencial para ver la ganancia y alimentar el Dashboard del Dueño.
          </p>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 rounded-[6px] bg-[#0284C7] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Registrar primera venta
          </button>
        </div>
      ) : (
        <Tabs defaultValue="tabla" className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <TabsList>
              <TabsTrigger value="tabla">Vista Tabla (ordenable)</TabsTrigger>
              <TabsTrigger value="tarjetas">Vista Tarjetas</TabsTrigger>
            </TabsList>
            <span className="text-xs text-[#52606D] tabular-nums">
              {filteredSales.length} {filteredSales.length === 1 ? 'venta' : 'ventas'}
            </span>
          </div>

          <TabsContent value="tabla">
            <DataTable
              data={filteredSales}
              pageSize={10}
              columns={
                [
                  {
                    accessorKey: 'saleCode',
                    header: 'Código',
                    cell: ({ row }) => (
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#0B0D10] text-[#24B3F0]">
                        {row.original.saleCode}
                      </span>
                    ),
                  },
                  {
                    accessorKey: 'saleDate',
                    header: 'Fecha',
                    cell: ({ row }) => (
                      <span className="text-xs text-[#52606D] tabular-nums whitespace-nowrap">
                        {new Date(row.original.saleDate).toLocaleDateString('es-UY')}
                      </span>
                    ),
                  },
                  {
                    accessorKey: 'buyerName',
                    header: 'Comprador',
                    cell: ({ row }) => (
                      <div className="min-w-[140px]">
                        <p className="font-semibold text-[#0B0D10]">{row.original.buyerName}</p>
                        <p className="text-[11px] text-[#52606D]">
                          {row.original.buyerDepartment}
                          {row.original.buyerInstagram ? ` · ${row.original.buyerInstagram}` : ''}
                        </p>
                      </div>
                    ),
                  },
                  {
                    accessorKey: 'salesChannel',
                    header: 'Canal',
                    cell: ({ row }) => (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#E0F4FD] text-[#0369A1] whitespace-nowrap">
                        {row.original.salesChannel}
                      </span>
                    ),
                  },
                  {
                    accessorKey: 'totalRevenue',
                    header: 'Total',
                    cell: ({ row }) => (
                      <span className="font-bold text-[#0B0D10] tabular-nums whitespace-nowrap">
                        {formatUYU(row.original.totalRevenue)}
                      </span>
                    ),
                  },
                  {
                    accessorKey: 'netProfit',
                    header: 'Ganancia',
                    cell: ({ row }) => (
                      <span
                        className={`font-bold tabular-nums whitespace-nowrap ${
                          row.original.netProfit >= 0 ? 'text-[#00A650]' : 'text-red-600'
                        }`}
                      >
                        {formatUYU(row.original.netProfit)}
                      </span>
                    ),
                  },
                  {
                    accessorKey: 'status',
                    header: 'Estado',
                    cell: ({ row }) => (
                      <select
                        value={row.original.status}
                        onChange={(e) => handleStatusChange(row.original.id, e.target.value)}
                        aria-label={`Estado de venta ${row.original.saleCode}`}
                        className="h-7 px-2 rounded border border-[#CBD5E1] bg-white text-[11px] font-semibold text-[#0B0D10]"
                      >
                        {SALE_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    ),
                  },
                ] satisfies LegacyColumnDef<AdminSaleDto, unknown>[]
              }
            />
          </TabsContent>

          <TabsContent value="tarjetas" className="space-y-3">
          {filteredSales.map((sale) => (
            <article
              key={sale.id}
              className="bg-white rounded-[8px] border border-[#E2E8F0] shadow-[var(--shadow-card)] p-4 md:p-5 space-y-3"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-[#F1F5F9]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-[#0B0D10] text-[#24B3F0]">
                    {sale.saleCode}
                  </span>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded bg-[#E0F4FD] text-[#0369A1]">
                    {sale.salesChannel}
                  </span>
                  <span className="text-xs text-[#52606D]">
                    {new Date(sale.saleDate).toLocaleDateString('es-UY')} · {sale.paymentMethod}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    value={sale.status}
                    onChange={(e) => handleStatusChange(sale.id, e.target.value)}
                    aria-label={`Estado de venta ${sale.saleCode}`}
                    className="h-8 px-2.5 rounded border border-[#CBD5E1] bg-white text-xs font-semibold text-[#0B0D10]"
                  >
                    {SALE_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>

                  {confirmDeleteId === sale.id ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDeleteSale(sale.id)}
                        className="px-2.5 py-1 rounded bg-red-600 text-white text-xs font-semibold"
                      >
                        Confirmar
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1 rounded border border-[#CBD5E1] text-xs text-[#52606D]"
                      >
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(sale.id)}
                      aria-label={`Eliminar venta ${sale.saleCode}`}
                      className="p-1.5 rounded border border-[#E2E8F0] text-[#64748B] hover:text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                {/* Buyer & Socials */}
                <div className="lg:col-span-5 space-y-1.5 text-xs">
                  <p className="text-sm font-bold text-[#0B0D10]">{sale.buyerName}</p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#52606D]">
                    {sale.buyerPhone && (
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Phone className="w-3.5 h-3.5 text-[#0284C7]" />
                        {sale.buyerPhone}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#0284C7]" />
                      {sale.buyerDepartment}
                      {sale.buyerAddress ? ` · ${sale.buyerAddress}` : ''}
                    </span>
                  </div>

                  {(sale.buyerInstagram || sale.buyerTiktok || sale.buyerFacebook) && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {sale.buyerInstagram && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-pink-50 text-pink-700 font-medium">
                          <Instagram className="w-3 h-3" />
                          {sale.buyerInstagram}
                        </span>
                      )}
                      {sale.buyerTiktok && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-medium">
                          TikTok: {sale.buyerTiktok}
                        </span>
                      )}
                      {sale.buyerFacebook && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-medium">
                          FB: {sale.buyerFacebook}
                        </span>
                      )}
                    </div>
                  )}

                  {sale.buyerNotes && (
                    <p className="text-[11px] text-[#64748B] italic pt-0.5">{sale.buyerNotes}</p>
                  )}
                </div>

                {/* Items */}
                <div className="lg:col-span-4 space-y-1 text-xs">
                  <p className="font-semibold text-[#334155]">Camisetas:</p>
                  <ul className="space-y-1 text-[#52606D]">
                    {sale.items.map((it) => (
                      <li key={it.id} className="flex items-center justify-between gap-2">
                        <span className="truncate">
                          {it.quantity}x {it.team} (Talle {it.size})
                        </span>
                        <span className="tabular-nums font-medium text-[#0B0D10] shrink-0">
                          {formatUYU(it.unitPrice * it.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Financials */}
                <div className="lg:col-span-3 bg-[#F8FAFC] rounded-[6px] p-3 border border-[#E2E8F0] space-y-1 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[#52606D]">Total cobrado:</span>
                    <span className="font-bold text-[#0B0D10]">{formatUYU(sale.totalRevenue)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#52606D]">Costo mercadería:</span>
                    <span className="text-[#52606D]">{formatUYU(sale.totalCost)}</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-[#E2E8F0]">
                    <span className="font-semibold text-[#166534]">Ganancia neta:</span>
                    <span
                      className={`font-bold ${
                        sale.netProfit >= 0 ? 'text-[#00A650]' : 'text-red-600'
                      }`}
                    >
                      {formatUYU(sale.netProfit)}
                    </span>
                  </div>
                </div>
              </div>
            </article>
          ))}
          </TabsContent>
        </Tabs>
      )}

      {isModalOpen && (
        <AdminSaleModal
          products={products}
          onClose={() => setIsModalOpen(false)}
          onSaved={() => {
            setIsModalOpen(false);
            fetchSales();
            showToast('¡Venta registrada con éxito!');
          }}
        />
      )}
    </AdminPageShell>
  );
}
