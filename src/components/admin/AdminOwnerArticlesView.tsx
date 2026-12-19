'use client';
// ./src/components/admin/AdminOwnerArticlesView.tsx
import React, { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { LegacyColumnDef } from '@tanstack/react-table/legacy';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ClipboardList,
  Download,
  Edit3,
  FileSpreadsheet,
  FilterX,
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
import { DataTable } from '../ui/data-table';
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

type StatusFilter = 'todos' | 'activos' | 'inactivos';
type WebFilter = 'todos' | 'en-web' | 'faltan';
type CostFilter = 'todos' | 'con-costo' | 'sin-costo';
type PriceRangeFilter = 'todos' | 'hasta-2000' | '2000-3500' | 'mas-3500';
type SessionFilter = 'todos' | 'sin-editar' | 'editados';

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

  // In-memory session tracking (resets on page reload)
  const [editedIds, setEditedIds] = useState<Set<string>>(new Set());
  const [createdIds, setCreatedIds] = useState<Set<string>>(new Set());
  const [sessionFilter, setSessionFilter] = useState<SessionFilter>('todos');

  // Interactive combinable filters
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('todos');
  const [webFilter, setWebFilter] = useState<WebFilter>('todos');
  const [costFilter, setCostFilter] = useState<CostFilter>('todos');
  const [priceRange, setPriceRange] = useState<PriceRangeFilter>('todos');
  const [pageSize, setPageSize] = useState<number>(10);

  // Multi-row selection for bulk actions
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isBulkUpdating, setIsBulkUpdating] = useState(false);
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
      const data = (await res.json()) as {
        ok: boolean;
        message?: string;
        article?: { id: string };
      };
      if (!res.ok || !data.ok) {
        showToast(data.message || 'No se pudo agregar el artículo');
        return;
      }

      if (data.article?.id) {
        const createdId = data.article.id;
        setCreatedIds((prev) => new Set(prev).add(createdId));
        setEditedIds((prev) => new Set(prev).add(createdId));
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

  const handleToggleActive = useCallback(
    async (row: OwnerArticleRow) => {
      const next = !row.isActive;
      setArticles((prev) => prev.map((a) => (a.id === row.id ? { ...a, isActive: next } : a)));

      const res = await fetch(`/api/admin/owner-articles/${encodeURIComponent(row.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: next }),
      });
      if (res.ok) {
        setEditedIds((prev) => new Set(prev).add(row.id));
        showToast(
          next ? `"${row.name}" marcado como Activo` : `"${row.name}" marcado como Inactivo`
        );
      } else {
        loadArticles();
      }
    },
    [loadArticles, showToast]
  );

  const startEditing = useCallback((row: OwnerArticleRow) => {
    setEditingId(row.id);
    setEditName(row.name);
    setEditPrice(String(row.price));
    setEditCostPrice(String(row.costPrice ?? 0));
  }, []);

  const saveEdit = useCallback(
    async (id: string) => {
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
      setEditedIds((prev) => new Set(prev).add(id));
      showToast('Artículo actualizado y marcado como editado');
      loadArticles();
    },
    [editCostPrice, editName, editPrice, loadArticles, showToast]
  );

  const handleDelete = useCallback(
    async (id: string, name: string) => {
      if (!window.confirm(`¿Eliminar "${name}" de tu lista?`)) return;
      try {
        const res = await fetch(`/api/admin/owner-articles/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        });
        if (res.ok) {
          setSelectedIds((prev) => {
            const next = new Set(prev);
            next.delete(id);
            return next;
          });
          setEditedIds((prev) => {
            const next = new Set(prev);
            next.delete(id);
            return next;
          });
          showToast(`"${name}" eliminado de tu lista`);
          loadArticles();
        } else {
          showToast('No pudimos eliminar el artículo');
        }
      } catch {
        showToast('Error de conexión al eliminar el artículo');
      }
    },
    [loadArticles, showToast]
  );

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

  const handleBulkStatus = async (isActive: boolean) => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    setIsBulkUpdating(true);
    try {
      const res = await fetch('/api/admin/owner-articles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'bulk-status', ids, isActive }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (res.ok && data.ok) {
        setEditedIds((prev) => {
          const next = new Set(prev);
          for (const id of ids) next.add(id);
          return next;
        });
        showToast(data.message || 'Artículos actualizados');
        setSelectedIds(new Set());
        loadArticles();
      } else {
        showToast(data.message || 'No se pudo actualizar en lote');
      }
    } finally {
      setIsBulkUpdating(false);
    }
  };

  const stats = useMemo(() => {
    const total = articles.length;
    const active = articles.filter((a) => a.isActive).length;
    const missingInWeb = articles.filter((a) => a.isActive && !a.inStore).length;
    const inWeb = articles.filter((a) => a.inStore).length;
    const withoutCost = articles.filter((a) => !a.costPrice || a.costPrice <= 0).length;
    const editedCount = articles.filter((a) => editedIds.has(a.id)).length;
    const pendingCount = total - editedCount;
    return { total, active, missingInWeb, inWeb, withoutCost, editedCount, pendingCount };
  }, [articles, editedIds]);

  const filtered = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return articles.filter((a) => {
      if (statusFilter === 'activos' && !a.isActive) return false;
      if (statusFilter === 'inactivos' && a.isActive) return false;
      if (webFilter === 'en-web' && !a.inStore) return false;
      if (webFilter === 'faltan' && (!a.isActive || a.inStore)) return false;
      if (costFilter === 'con-costo' && a.costPrice <= 0) return false;
      if (costFilter === 'sin-costo' && a.costPrice > 0) return false;
      if (priceRange === 'hasta-2000' && a.price > 2000) return false;
      if (priceRange === '2000-3500' && (a.price < 2000 || a.price > 3500)) return false;
      if (priceRange === 'mas-3500' && a.price <= 3500) return false;
      if (sessionFilter === 'editados' && !editedIds.has(a.id)) return false;
      if (sessionFilter === 'sin-editar' && editedIds.has(a.id)) return false;
      if (q && !a.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [
    articles,
    costFilter,
    deferredSearch,
    editedIds,
    priceRange,
    sessionFilter,
    statusFilter,
    webFilter,
  ]);

  const hasActiveFilters =
    search.trim() !== '' ||
    statusFilter !== 'todos' ||
    webFilter !== 'todos' ||
    costFilter !== 'todos' ||
    priceRange !== 'todos' ||
    sessionFilter !== 'todos';

  const resetAllFilters = () => {
    setSearch('');
    setStatusFilter('todos');
    setWebFilter('todos');
    setCostFilter('todos');
    setPriceRange('todos');
    setSessionFilter('todos');
  };

  const allFilteredSelected =
    filtered.length > 0 && filtered.every((row) => selectedIds.has(row.id));

  const toggleSelectAllFiltered = useCallback(() => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (filtered.length > 0 && filtered.every((r) => next.has(r.id))) {
        for (const r of filtered) next.delete(r.id);
      } else {
        for (const r of filtered) next.add(r.id);
      }
      return next;
    });
  }, [filtered]);

  const toggleRowSelection = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const exportCsv = (rowsToExport: OwnerArticleRow[]) => {
    if (rowsToExport.length === 0) return;
    const header = 'Nombre,Precio Venta ($U),Precio Costo ($U),Ganancia ($U),Estado,En Tienda Web\n';
    const csvCell = (value: string) => {
      const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const lines = rowsToExport
      .map((r) => {
        const margin = r.costPrice > 0 ? r.price - r.costPrice : 0;
        return [
          csvCell(r.name),
          r.price,
          r.costPrice,
          margin,
          r.isActive ? 'Activo' : 'Inactivo',
          r.inStore ? 'Si' : 'Falta cargar',
        ].join(',');
      })
      .join('\n');

    const blob = new Blob([header + lines], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `goltex_lista_rapida_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exportados ${rowsToExport.length} artículos a CSV`);
  };

  const columns = useMemo(
    () =>
      [
        {
          id: 'select',
          enableSorting: false,
          header: () => (
            <input
              type="checkbox"
              checked={allFilteredSelected}
              onChange={toggleSelectAllFiltered}
              aria-label="Seleccionar todos los artículos visibles"
              className="w-4 h-4 rounded border-[#CBD5E1] accent-[#0284C7] cursor-pointer"
            />
          ),
          cell: ({ row }) => (
            <input
              type="checkbox"
              checked={selectedIds.has(row.original.id)}
              onChange={() => toggleRowSelection(row.original.id)}
              aria-label={`Seleccionar ${row.original.name}`}
              className="w-4 h-4 rounded border-[#CBD5E1] accent-[#0284C7] cursor-pointer"
            />
          ),
        },
        {
          accessorKey: 'name',
          header: 'Nombre del artículo',
          cell: ({ row }) => {
            const isEditing = editingId === row.original.id;
            if (isEditing) {
              return (
                <input
                  type="text"
                  autoFocus
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveEdit(row.original.id);
                    if (e.key === 'Escape') setEditingId(null);
                  }}
                  className="w-full min-w-[200px] h-9 px-2.5 rounded border border-[#0284C7] text-sm"
                />
              );
            }
            return (
              <span
                onDoubleClick={() => startEditing(row.original)}
                title="Doble clic para editar rápido"
                className="font-semibold text-[#0B0D10] block min-w-[180px] cursor-text"
              >
                {row.original.name}
              </span>
            );
          },
        },
        {
          accessorKey: 'price',
          header: 'Precio venta',
          cell: ({ row }) => {
            const isEditing = editingId === row.original.id;
            if (isEditing) {
              return (
                <input
                  type="number"
                  min={0}
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveEdit(row.original.id);
                    if (e.key === 'Escape') setEditingId(null);
                  }}
                  className="w-24 h-9 px-2 rounded border border-[#0284C7] text-sm tabular-nums"
                />
              );
            }
            return (
              <span
                onDoubleClick={() => startEditing(row.original)}
                title="Doble clic para editar rápido"
                className="font-bold text-[#0B0D10] tabular-nums whitespace-nowrap cursor-text"
              >
                {formatUYU(row.original.price)}
              </span>
            );
          },
        },
        {
          accessorKey: 'costPrice',
          header: 'Precio costo',
          cell: ({ row }) => {
            const isEditing = editingId === row.original.id;
            if (isEditing) {
              return (
                <input
                  type="number"
                  min={0}
                  value={editCostPrice}
                  onChange={(e) => setEditCostPrice(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveEdit(row.original.id);
                    if (e.key === 'Escape') setEditingId(null);
                  }}
                  className="w-24 h-9 px-2 rounded border border-[#0284C7] text-sm tabular-nums"
                />
              );
            }
            return (
              <span
                onDoubleClick={() => startEditing(row.original)}
                title="Doble clic para editar rápido"
                className="font-semibold text-[#52606D] tabular-nums whitespace-nowrap cursor-text"
              >
                {row.original.costPrice > 0 ? formatUYU(row.original.costPrice) : 'Sin costo'}
              </span>
            );
          },
        },
        {
          id: 'margin',
          accessorFn: (row) => (row.costPrice > 0 ? row.price - row.costPrice : -999999),
          header: 'Ganancia',
          cell: ({ row }) => {
            if (row.original.costPrice <= 0) {
              return <span className="text-[#94A3B8]">—</span>;
            }
            const margin = row.original.price - row.original.costPrice;
            return (
              <span
                className={`font-bold tabular-nums whitespace-nowrap ${
                  margin >= 0 ? 'text-[#00A650]' : 'text-red-600'
                }`}
              >
                {margin >= 0 ? '+' : ''}
                {formatUYU(margin)}
              </span>
            );
          },
        },
        {
          id: 'sessionStatus',
          accessorFn: (row) => (editedIds.has(row.id) ? 1 : 0),
          header: 'Revisión',
          cell: ({ row }) => {
            const isCreated = createdIds.has(row.original.id);
            const isEdited = editedIds.has(row.original.id);
            if (isCreated) {
              return <Badge variant="default">Nuevo</Badge>;
            }
            if (isEdited) {
              return <Badge variant="success">Editado</Badge>;
            }
            return (
              <span className="text-[11px] font-medium text-[#94A3B8] whitespace-nowrap">
                Sin editar
              </span>
            );
          },
        },
        {
          accessorKey: 'isActive',
          header: 'Estado',
          cell: ({ row }) => (
            <button
              type="button"
              onClick={() => handleToggleActive(row.original)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-colors whitespace-nowrap ${
                row.original.isActive
                  ? 'bg-[#DCFCE7] text-[#166534] border-[#86EFAC] hover:bg-[#BBF7D0]'
                  : 'bg-[#F1F5F9] text-[#52606D] border-[#CBD5E1] hover:bg-[#E2E8F0]'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  row.original.isActive ? 'bg-[#00A650]' : 'bg-[#94A3B8]'
                }`}
              />
              {row.original.isActive ? 'Activo' : 'Inactivo'}
            </button>
          ),
        },
        {
          accessorKey: 'inStore',
          header: 'En la web',
          cell: ({ row }) =>
            row.original.inStore ? (
              <Badge variant="success">Ya está en la web</Badge>
            ) : (
              <Badge variant="warning">Falta cargar</Badge>
            ),
        },
        {
          id: 'actions',
          enableSorting: false,
          header: () => <span className="block text-right">Acciones</span>,
          cell: ({ row }) => {
            const isEditing = editingId === row.original.id;
            if (isEditing) {
              return (
                <div className="flex justify-end items-center gap-1.5 whitespace-nowrap">
                  <Button type="button" size="sm" onClick={() => saveEdit(row.original.id)}>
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
              );
            }
            return (
              <div className="flex justify-end items-center gap-1.5 whitespace-nowrap">
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  onClick={() => startEditing(row.original)}
                  title="Editar nombre, precio o costo"
                >
                  <Edit3 className="w-4 h-4" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  onClick={() => handleDelete(row.original.id, row.original.name)}
                  title="Eliminar"
                  className="text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            );
          },
        },
      ] satisfies LegacyColumnDef<OwnerArticleRow, unknown>[],
    [
      allFilteredSelected,
      createdIds,
      editCostPrice,
      editName,
      editPrice,
      editedIds,
      editingId,
      handleDelete,
      handleToggleActive,
      saveEdit,
      selectedIds,
      startEditing,
      toggleRowSelection,
      toggleSelectAllFiltered,
    ]
  );

  return (
    <AdminPageShell
      title="Lista Rápida de Artículos (Dueño)"
      subtitle="Control simple con Nombre, Precio de venta, Costo y estado Activo. Ordená, filtrá y editá con un clic."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => exportCsv(filtered)}
            disabled={filtered.length === 0}
          >
            <FileSpreadsheet className="w-4 h-4 text-[#00A650]" />
            Exportar CSV
          </Button>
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
        </div>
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

      {/* 2. Quick Add Form */}
      <Card className="border-[#BAE6FD] bg-white">
        <CardContent className="p-4 sm:p-5">
          <p className="text-sm font-bold text-[#0B0D10] mb-3">
            Agregar artículo nuevo (en segundos)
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

      {/* 3. Interactive Multi-Filter Toolbar */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-center">
            <div className="relative lg:col-span-4">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por nombre..."
                className="w-full h-10 pl-9 pr-3 rounded-[8px] border border-[#CBD5E1] bg-white text-sm"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              aria-label="Filtrar por estado"
              className="lg:col-span-2 h-10 px-3 rounded-[8px] border border-[#CBD5E1] bg-white text-xs font-semibold text-[#0B0D10]"
            >
              <option value="todos">Estado: Todos</option>
              <option value="activos">Solo Activos ({stats.active})</option>
              <option value="inactivos">Solo Inactivos ({stats.total - stats.active})</option>
            </select>

            <select
              value={webFilter}
              onChange={(e) => setWebFilter(e.target.value as WebFilter)}
              aria-label="Filtrar por base de datos web"
              className="lg:col-span-2 h-10 px-3 rounded-[8px] border border-[#CBD5E1] bg-white text-xs font-semibold text-[#0B0D10]"
            >
              <option value="todos">Web: Todos</option>
              <option value="en-web">Ya en la web ({stats.inWeb})</option>
              <option value="faltan">Faltan cargar ({stats.missingInWeb})</option>
            </select>

            <select
              value={costFilter}
              onChange={(e) => setCostFilter(e.target.value as CostFilter)}
              aria-label="Filtrar por costo cargado"
              className="lg:col-span-2 h-10 px-3 rounded-[8px] border border-[#CBD5E1] bg-white text-xs font-semibold text-[#0B0D10]"
            >
              <option value="todos">Costo: Todos</option>
              <option value="sin-costo">Sin costo ({stats.withoutCost})</option>
              <option value="con-costo">Con costo ({stats.total - stats.withoutCost})</option>
            </select>

            <select
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value as PriceRangeFilter)}
              aria-label="Filtrar por rango de precio"
              className="lg:col-span-2 h-10 px-3 rounded-[8px] border border-[#CBD5E1] bg-white text-xs font-semibold text-[#0B0D10]"
            >
              <option value="todos">Precio: Todos</option>
              <option value="hasta-2000">Hasta $U 2.000</option>
              <option value="2000-3500">$U 2.000 a $U 3.500</option>
              <option value="mas-3500">Más de $U 3.500</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#52606D]">
            <div className="flex flex-wrap items-center gap-2">
              <span>
                Mostrando <strong className="text-[#0B0D10]">{filtered.length}</strong> de{' '}
                <strong className="text-[#0B0D10]">{articles.length}</strong> artículos
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0B0D10] font-semibold transition-colors"
                >
                  <FilterX className="w-3.5 h-3.5 text-[#0284C7]" />
                  Limpiar filtros
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span>Ver por página:</span>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                aria-label="Cantidad por página"
                className="h-8 px-2 rounded border border-[#CBD5E1] bg-white text-xs font-semibold text-[#0B0D10]"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={200}>Todos</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Action Bar when rows are selected */}
      {selectedIds.size > 0 && (
        <div className="bg-[#0B0D10] text-white rounded-[10px] px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-lg">
          <span className="text-xs sm:text-sm font-bold">
            {selectedIds.size} {selectedIds.size === 1 ? 'artículo seleccionado' : 'artículos seleccionados'}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="celeste"
              disabled={isBulkUpdating}
              onClick={() => handleBulkStatus(true)}
            >
              Activar seleccionados
            </Button>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={isBulkUpdating}
              onClick={() => handleBulkStatus(false)}
            >
              Desactivar seleccionados
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => exportCsv(articles.filter((a) => selectedIds.has(a.id)))}
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#00A650]" />
              Exportar
            </Button>
            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              className="text-xs text-white/75 hover:text-white px-2 py-1"
            >
              Quitar selección
            </button>
          </div>
        </div>
      )}

      {/* Session Progress Bar (in-memory until page reload) */}
      <div className="bg-white rounded-[10px] border border-[#E2E8F0] px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="font-bold text-[#0B0D10]">
            Progreso de esta sesión:
          </span>
          <span className="tabular-nums text-[#52606D]">
            <strong className="text-[#00A650]">{stats.editedCount} editados</strong> ·{' '}
            <strong className="text-[#0B0D10]">{stats.pendingCount} sin editar</strong>
          </span>
          <div className="w-28 h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
            <div
              className="h-full bg-[#00A650] transition-all duration-300"
              style={{
                width: `${stats.total > 0 ? Math.round((stats.editedCount / stats.total) * 100) : 0}%`,
              }}
            />
          </div>
          <span className="text-[11px] text-[#64748B] hidden sm:inline">
            (Doble clic en nombre, venta o costo para editar rápido)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSessionFilter('todos')}
            className={`px-2.5 py-1 rounded-[6px] text-xs font-semibold border transition-colors ${
              sessionFilter === 'todos'
                ? 'bg-[#0B0D10] text-white border-[#0B0D10]'
                : 'bg-white text-[#52606D] border-[#E2E8F0] hover:text-[#0B0D10]'
            }`}
          >
            Todos
          </button>
          <button
            type="button"
            onClick={() => setSessionFilter('sin-editar')}
            className={`px-2.5 py-1 rounded-[6px] text-xs font-semibold border transition-colors ${
              sessionFilter === 'sin-editar'
                ? 'bg-[#0284C7] text-white border-[#0284C7]'
                : 'bg-white text-[#52606D] border-[#E2E8F0] hover:text-[#0B0D10]'
            }`}
          >
            Sin editar ({stats.pendingCount})
          </button>
          <button
            type="button"
            onClick={() => setSessionFilter('editados')}
            className={`px-2.5 py-1 rounded-[6px] text-xs font-semibold border transition-colors ${
              sessionFilter === 'editados'
                ? 'bg-[#00A650] text-white border-[#00A650]'
                : 'bg-white text-[#52606D] border-[#E2E8F0] hover:text-[#0B0D10]'
            }`}
          >
            Ya editados ({stats.editedCount})
          </button>
          {stats.editedCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setEditedIds(new Set());
                setCreatedIds(new Set());
                if (sessionFilter !== 'todos') setSessionFilter('todos');
                showToast('Marcas de edición reiniciadas');
              }}
              className="px-2.5 py-1 rounded-[6px] text-xs font-medium text-[#52606D] hover:text-[#0B0D10] underline underline-offset-2"
            >
              Reiniciar marcas
            </button>
          )}
        </div>
      </div>

      {/* 4. Interactive Sortable & Paginated TanStack DataTable */}
      {isLoading ? (
        <div className="bg-white rounded-[10px] border border-[#E2E8F0] p-12 text-center text-sm text-[#52606D] flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-[#0284C7]" />
          Cargando tu lista...
        </div>
      ) : (
        <DataTable
          data={filtered}
          columns={columns}
          pageSize={pageSize}
          emptyMessage="No hay artículos que coincidan con los filtros elegidos."
          getRowClassName={(row) => {
            if (createdIds.has(row.id)) {
              return 'bg-[#E0F4FD]/45 border-l-[3px] border-l-[#0284C7]';
            }
            if (editedIds.has(row.id)) {
              return 'bg-[#ECFDF5]/70 border-l-[3px] border-l-[#00A650]';
            }
            return '';
          }}
        />
      )}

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
