'use client';
// ./src/components/admin/AdminOwnerArticlesView.tsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ClipboardList,
  Download,
  Edit3,
  Loader2,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatUYU } from '../../utils/formatters';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { AdminPageShell } from './AdminPageShell';

interface OwnerArticleRow {
  id: string;
  name: string;
  price: number;
  costPrice: number;
  isActive: boolean;
  createdAt: string;
  inStore: boolean;
  matchedProduct: {
    id: string;
    title: string;
    price: number;
    slug: string;
  } | null;
}

interface MissingStoreProduct {
  id: string;
  title: string;
  team: string;
  price: number;
}

export function AdminOwnerArticlesView() {
  const { currentUser, showToast } = useStore();
  const isAdmin = currentUser?.role === 'admin';

  const [articles, setArticles] = useState<OwnerArticleRow[]>([]);
  const [storeProductsCount, setStoreProductsCount] = useState(0);
  const [missingInOwnerList, setMissingInOwnerList] = useState<MissingStoreProduct[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  // Quick add form
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newCostPrice, setNewCostPrice] = useState('');
  const [newIsActive, setNewIsActive] = useState(true);
  const [isSavingNew, setIsSavingNew] = useState(false);

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editCostPrice, setEditCostPrice] = useState('');

  // Simple filters
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'todos' | 'activos' | 'faltan'>('todos');
  const [showStoreOnlyList, setShowStoreOnlyList] = useState(false);

  const loadArticles = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/admin/owner-articles', { cache: 'no-store' });
      const data = (await res.json()) as {
        ok: boolean;
        articles?: OwnerArticleRow[];
        storeProductsCount?: number;
        missingInOwnerList?: MissingStoreProduct[];
      };
      if (res.ok && data.ok) {
        setArticles(data.articles || []);
        setStoreProductsCount(data.storeProductsCount ?? 0);
        setMissingInOwnerList(data.missingInOwnerList || []);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      loadArticles();
    }
  }, [isAdmin, loadArticles]);

  const handleAddArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      showToast('Escribí el nombre del artículo');
      return;
    }

    setIsSavingNew(true);
    try {
      const res = await fetch('/api/admin/owner-articles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName.trim(),
          price: Number(newPrice) || 0,
          costPrice: Number(newCostPrice) || 0,
          isActive: newIsActive,
        }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !data.ok) {
        showToast(data.message || 'No se pudo agregar el artículo');
        return;
      }

      setNewName('');
      setNewPrice('');
      setNewCostPrice('');
      setNewIsActive(true);
      showToast('Artículo agregado a tu lista');
      loadArticles();
    } finally {
      setIsSavingNew(false);
    }
  };

  const handleToggleActive = async (row: OwnerArticleRow) => {
    const next = !row.isActive;
    setArticles((prev) => prev.map((a) => (a.id === row.id ? { ...a, isActive: next } : a)));

    const res = await fetch(`/api/admin/owner-articles/${encodeURIComponent(row.id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: next }),
    });
    if (res.ok) {
      showToast(next ? `"${row.name}" marcado como Activo` : `"${row.name}" marcado como Inactivo`);
    } else {
      loadArticles();
    }
  };

  const startEditing = (row: OwnerArticleRow) => {
    setEditingId(row.id);
    setEditName(row.name);
    setEditPrice(String(row.price));
    setEditCostPrice(String(row.costPrice ?? 0));
  };

  const saveEdit = async (id: string) => {
    const res = await fetch(`/api/admin/owner-articles/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: editName.trim(),
        price: Number(editPrice) || 0,
        costPrice: Number(editCostPrice) || 0,
      }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string };
    if (!res.ok || !data.ok) {
      showToast(data.message || 'No se pudo guardar');
      return;
    }
    setEditingId(null);
    showToast('Artículo actualizado');
    loadArticles();
  };

  const handleDelete = async (id: string, name: string) => {
    const res = await fetch(`/api/admin/owner-articles/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      showToast(`"${name}" eliminado de tu lista`);
      loadArticles();
    }
  };

  const handleImportFromStore = async () => {
    setIsImporting(true);
    try {
      const res = await fetch('/api/admin/owner-articles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'import-from-store' }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      showToast(data.message || 'Lista actualizada');
      loadArticles();
    } finally {
      setIsImporting(false);
    }
  };

  const stats = useMemo(() => {
    const total = articles.length;
    const active = articles.filter((a) => a.isActive).length;
    const missingInWeb = articles.filter((a) => a.isActive && !a.inStore).length;
    const inWeb = articles.filter((a) => a.inStore).length;
    return { total, active, missingInWeb, inWeb };
  }, [articles]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((a) => {
      if (filterMode === 'activos' && !a.isActive) return false;
      if (filterMode === 'faltan' && (!a.isActive || a.inStore)) return false;
      if (q && !a.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [articles, filterMode, search]);

  return (
    <AdminPageShell
      title="Lista Rápida de Artículos (Dueño)"
      subtitle="Control simple con solo Nombre, Precio y si está Activo o No. Te muestra al instante qué falta cargar en la tienda web."
      actions={
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleImportFromStore}
          disabled={isImporting}
        >
          {isImporting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4 text-[#0284C7]" />
          )}
          Copiar artículos de la tienda web
        </Button>
      }
    >
      {/* 1. Simple Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-[#52606D] font-medium">Artículos en tu lista</p>
              <p className="text-2xl font-extrabold text-[#0B0D10] tabular-nums mt-0.5">
                {stats.total}
              </p>
              <p className="text-[11px] text-[#52606D] mt-0.5">
                <strong className="text-[#00A650]">{stats.active} activos</strong> ·{' '}
                {stats.total - stats.active} inactivos
              </p>
            </div>
            <ClipboardList className="w-8 h-8 text-[#0284C7]/70" />
          </CardContent>
        </Card>

        <Card className={stats.missingInWeb > 0 ? 'border-[#FDE68A] bg-[#FFFBEB]/60' : ''}>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-[#92400E] font-semibold">Faltan cargar en la web</p>
              <p className="text-2xl font-extrabold text-[#92400E] tabular-nums mt-0.5">
                {stats.missingInWeb}
              </p>
              <p className="text-[11px] text-[#92400E]/80 mt-0.5">
                Artículos activos que aún no están en la tienda
              </p>
            </div>
            <AlertCircle className="w-8 h-8 text-[#D97706]" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-[#52606D] font-medium">Ya publicados en la web</p>
              <p className="text-2xl font-extrabold text-[#00A650] tabular-nums mt-0.5">
                {stats.inWeb}
              </p>
              <p className="text-[11px] text-[#52606D] mt-0.5">
                De {storeProductsCount} productos en la tienda
              </p>
            </div>
            <CheckCircle2 className="w-8 h-8 text-[#00A650]/80" />
          </CardContent>
        </Card>
      </div>

      {/* 2. Ultra-Simple 3-Field Quick Add Form */}
      <Card className="border-[#BAE6FD] bg-white">
        <CardContent className="p-4 sm:p-5">
          <p className="text-sm font-bold text-[#0B0D10] mb-3">
            Agregar artículo nuevo (en 3 pasos)
          </p>
          <form
            onSubmit={handleAddArticle}
            className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
          >
            <label className="md:col-span-4 space-y-1 block">
              <span className="text-xs font-semibold text-[#52606D]">1. Nombre del artículo *</span>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ej: Camiseta Peñarol Titular 2026"
                className="w-full h-11 px-3.5 rounded-[8px] border border-[#CBD5E1] text-sm focus:border-[#0284C7] outline-none"
              />
            </label>

            <label className="md:col-span-2 space-y-1 block">
              <span className="text-xs font-semibold text-[#52606D]">2. Precio venta ($U) *</span>
              <input
                type="number"
                min={0}
                required
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder="2490"
                className="w-full h-11 px-3.5 rounded-[8px] border border-[#CBD5E1] text-sm tabular-nums focus:border-[#0284C7] outline-none"
              />
            </label>

            <label className="md:col-span-2 space-y-1 block">
              <span className="text-xs font-semibold text-[#52606D]">3. Precio costo ($U)</span>
              <input
                type="number"
                min={0}
                value={newCostPrice}
                onChange={(e) => setNewCostPrice(e.target.value)}
                placeholder="1200"
                className="w-full h-11 px-3.5 rounded-[8px] border border-[#CBD5E1] text-sm tabular-nums focus:border-[#0284C7] outline-none"
              />
            </label>

            <div className="md:col-span-2 space-y-1">
              <span className="text-xs font-semibold text-[#52606D] block">4. ¿Está activo?</span>
              <button
                type="button"
                onClick={() => setNewIsActive((v) => !v)}
                className={`w-full h-11 px-3 rounded-[8px] border text-sm font-bold transition-colors ${
                  newIsActive
                    ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#166534]'
                    : 'bg-[#F1F5F9] border-[#CBD5E1] text-[#52606D]'
                }`}
              >
                {newIsActive ? 'Sí, Activo' : 'No, Inactivo'}
              </button>
            </div>

            <div className="md:col-span-2">
              <Button
                type="submit"
                variant="celeste"
                disabled={isSavingNew}
                className="w-full h-11 text-sm"
              >
                {isSavingNew ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
                Agregar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* 3. Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterMode('todos')}
            className={`px-3.5 py-2 rounded-[8px] text-xs font-bold border transition-colors ${
              filterMode === 'todos'
                ? 'bg-[#0B0D10] text-white border-[#0B0D10]'
                : 'bg-white text-[#52606D] border-[#E2E8F0] hover:text-[#0B0D10]'
            }`}
          >
            Todos ({stats.total})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('activos')}
            className={`px-3.5 py-2 rounded-[8px] text-xs font-bold border transition-colors ${
              filterMode === 'activos'
                ? 'bg-[#00A650] text-white border-[#00A650]'
                : 'bg-white text-[#52606D] border-[#E2E8F0] hover:text-[#0B0D10]'
            }`}
          >
            Solo Activos ({stats.active})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('faltan')}
            className={`px-3.5 py-2 rounded-[8px] text-xs font-bold border transition-colors ${
              filterMode === 'faltan'
                ? 'bg-[#D97706] text-white border-[#D97706]'
                : 'bg-white text-[#92400E] border-[#FDE68A] hover:bg-[#FFFBEB]'
            }`}
          >
            Faltan cargar en la web ({stats.missingInWeb})
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar artículo..."
            className="w-full h-10 pl-9 pr-3 rounded-[8px] border border-[#CBD5E1] bg-white text-sm"
          />
        </div>
      </div>

      {/* 4. Simple Articles Table */}
      <div className="bg-white rounded-[10px] border border-[#E2E8F0] shadow-[var(--shadow-card)] overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-sm text-[#52606D] flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#0284C7]" />
            Cargando tu lista...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <ClipboardList className="w-10 h-10 text-[#CBD5E1] mx-auto" />
            <p className="text-sm font-semibold text-[#0B0D10]">
              No hay artículos en esta vista todavía
            </p>
            <p className="text-xs text-[#52606D]">
              Usá el recuadro de arriba para agregar tu primer artículo con Nombre, Precio y Activo.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-bold text-[#52606D]">
                  <th className="px-4 py-3.5">Nombre del artículo</th>
                  <th className="px-4 py-3.5">Precio venta ($U)</th>
                  <th className="px-4 py-3.5">Precio costo ($U)</th>
                  <th className="px-4 py-3.5">Estado (tocar para cambiar)</th>
                  <th className="px-4 py-3.5">Base de datos de la web</th>
                  <th className="px-4 py-3.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-sm">
                {filtered.map((row) => {
                  const isEditing = editingId === row.id;
                  const margin = row.price - (row.costPrice || 0);
                  return (
                    <tr key={row.id} className="hover:bg-[#F8FAFC]/70 transition-colors">
                      <td className="px-4 py-3.5 font-semibold text-[#0B0D10]">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full h-9 px-2.5 rounded border border-[#0284C7] text-sm"
                          />
                        ) : (
                          row.name
                        )}
                      </td>

                      <td className="px-4 py-3.5 font-bold text-[#0B0D10] tabular-nums whitespace-nowrap">
                        {isEditing ? (
                          <input
                            type="number"
                            min={0}
                            value={editPrice}
                            onChange={(e) => setEditPrice(e.target.value)}
                            className="w-28 h-9 px-2.5 rounded border border-[#0284C7] text-sm tabular-nums"
                          />
                        ) : (
                          formatUYU(row.price)
                        )}
                      </td>

                      <td className="px-4 py-3.5 tabular-nums whitespace-nowrap">
                        {isEditing ? (
                          <input
                            type="number"
                            min={0}
                            value={editCostPrice}
                            onChange={(e) => setEditCostPrice(e.target.value)}
                            className="w-28 h-9 px-2.5 rounded border border-[#0284C7] text-sm tabular-nums"
                          />
                        ) : (
                          <div>
                            <span className="font-semibold text-[#52606D]">
                              {row.costPrice > 0 ? formatUYU(row.costPrice) : '—'}
                            </span>
                            {row.costPrice > 0 && (
                              <p
                                className={`text-[11px] font-bold ${
                                  margin >= 0 ? 'text-[#00A650]' : 'text-red-600'
                                }`}
                              >
                                Ganancia: {margin >= 0 ? '+' : ''}
                                {formatUYU(margin)}
                              </p>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(row)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                            row.isActive
                              ? 'bg-[#DCFCE7] text-[#166534] border-[#86EFAC] hover:bg-[#BBF7D0]'
                              : 'bg-[#F1F5F9] text-[#52606D] border-[#CBD5E1] hover:bg-[#E2E8F0]'
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${
                              row.isActive ? 'bg-[#00A650]' : 'bg-[#94A3B8]'
                            }`}
                          />
                          {row.isActive ? 'Activo' : 'Inactivo'}
                        </button>
                      </td>

                      <td className="px-4 py-3.5">
                        {row.inStore ? (
                          <Badge variant="success">Ya está en la web</Badge>
                        ) : (
                          <Badge variant="warning">Falta cargar en la web</Badge>
                        )}
                      </td>

                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        {isEditing ? (
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => saveEdit(row.id)}
                            >
                              <Check className="w-3.5 h-3.5" />
                              Guardar
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => setEditingId(null)}
                            >
                              <X className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              type="button"
                              size="icon"
                              variant="outline"
                              onClick={() => startEditing(row)}
                              title="Editar nombre o precio"
                            >
                              <Edit3 className="w-4 h-4" />
                            </Button>
                            <Button
                              type="button"
                              size="icon"
                              variant="outline"
                              onClick={() => handleDelete(row.id, row.name)}
                              title="Eliminar"
                              className="text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 5. Optional helper: Store products not yet in owner's simple list */}
      {missingInOwnerList.length > 0 && (
        <div className="bg-white rounded-[10px] border border-[#E2E8F0] p-4">
          <button
            type="button"
            onClick={() => setShowStoreOnlyList((v) => !v)}
            className="w-full flex items-center justify-between text-xs font-bold text-[#52606D] hover:text-[#0B0D10]"
          >
            <span>
              Hay {missingInOwnerList.length} productos en la tienda web que todavía no están anotados en tu lista rápida
            </span>
            <span className="text-[#0284C7]">
              {showStoreOnlyList ? 'Ocultar' : 'Ver cuáles son'}
            </span>
          </button>

          {showStoreOnlyList && (
            <div className="mt-3 pt-3 border-t border-[#F1F5F9] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {missingInOwnerList.map((p) => (
                <div
                  key={p.id}
                  className="px-3 py-2 rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] text-xs flex items-center justify-between gap-2"
                >
                  <span className="font-medium text-[#0B0D10] truncate">{p.title}</span>
                  <span className="font-bold text-[#0284C7] tabular-nums shrink-0">
                    {formatUYU(p.price)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </AdminPageShell>
  );
}
