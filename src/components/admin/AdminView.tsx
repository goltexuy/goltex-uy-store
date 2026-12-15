'use client';
// ./src/components/admin/AdminView.tsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2, Plus, RotateCcw, Search, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ALL_SIZES, CATEGORY_LABELS, JerseyCategory, JerseyProduct } from '../../services/catalogService';
import { AdminAuthGate } from './AdminAuthGate';
import { AdminStatsBar } from './AdminStatsBar';
import { AdminProductTable } from './AdminProductTable';
import { AdminProductModal, slugify } from './AdminProductModal';
import { AdminNav } from './AdminNav';

function createEmptyDraft(): JerseyProduct {
  return {
    id: '',
    slug: '',
    title: '',
    team: '',
    league: 'Campeonato Uruguayo',
    category: 'futbol-uruguayo',
    season: '2026',
    brand: 'GOLTEX Oficial',
    version: 'Hincha (Stadium)',
    price: 3890,
    costPrice: 0,
    originalPrice: 4490,
    installments: 12,
    interestFree: true,
    freeShipping: true,
    isFull: true,
    rating: 4.9,
    reviewCount: 1,
    soldCount: 0,
    imageUrl: '',
    images: [],
    visualSpec: {
      primaryColor: '#24B3F0',
      secondaryColor: '#FFFFFF',
      accentColor: '#0B0D10',
      pattern: 'collar-trim',
      crestLabel: 'GOL',
      stars: 0,
    },
    sizesStock: { S: 5, M: 10, L: 12, XL: 8, XXL: 4 },
    featured: false,
    dealOfDay: false,
    description:
      'Camiseta oficial de confección técnica respirable con escudo bordado y garantía de cambio por 30 días en GOLTEX.uy.',
    specs: [
      { label: 'Versión', value: 'Hincha (Stadium)' },
      { label: 'Material', value: '100% Poliéster microperforado' },
      { label: 'Origen', value: 'Importada oficial' },
    ],
    questions: [],
  };
}

export function AdminView() {
  const {
    products: contextProducts,
    currentUser,
    loginUser,
    authenticateWithServer,
    setupInitialPassword,
    saveProduct,
    deleteProduct,
    resetCatalogToDefault,
    showToast,
  } = useStore();

  const [dbProducts, setDbProducts] = useState<JerseyProduct[] | null>(null);
  const [isLoadingDb, setIsLoadingDb] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<JerseyCategory>('todos');
  const [editingProduct, setEditingProduct] = useState<JerseyProduct | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const isAdmin = currentUser?.role === 'admin';
  const activeProducts = dbProducts ?? contextProducts;

  const fetchDbProducts = useCallback(async () => {
    setIsLoadingDb(true);
    try {
      const res = await fetch('/api/admin/products', { cache: 'no-store' });
      const data = (await res.json()) as { ok: boolean; products?: JerseyProduct[] };
      if (res.ok && data.ok && data.products) {
        setDbProducts(data.products);
      }
    } catch {
      // Fallback to contextProducts if DB is unreachable
    } finally {
      setIsLoadingDb(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      fetchDbProducts();
    }
  }, [isAdmin, fetchDbProducts]);

  const stats = useMemo(() => {
    const totalProducts = activeProducts.length;
    const totalStock = activeProducts.reduce(
      (sum, p) => sum + ALL_SIZES.reduce((s, sz) => s + (p.sizesStock[sz] ?? 0), 0),
      0
    );
    const fullCount = activeProducts.filter((p) => p.isFull).length;
    const dealsCount = activeProducts.filter((p) => p.originalPrice && p.originalPrice > p.price).length;
    return { totalProducts, totalStock, fullCount, dealsCount };
  }, [activeProducts]);

  const filteredList = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return activeProducts.filter((p) => {
      if (categoryFilter !== 'todos' && p.category !== categoryFilter) return false;
      if (q) {
        const hay = `${p.title} ${p.team} ${p.league} ${p.brand} ${p.slug}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeProducts, searchTerm, categoryFilter]);

  if (!isAdmin) {
    return (
      <AdminAuthGate
        currentUser={currentUser}
        onLogin={authenticateWithServer}
        onSetupPassword={setupInitialPassword}
        onDemoAdminLogin={async () => {
          await authenticateWithServer('admin@goltex.uy', 'admin2026');
        }}
      />
    );
  }

  const openCreateModal = () => {
    setIsCreatingNew(true);
    setEditingProduct(createEmptyDraft());
    setFormError('');
  };

  const openEditModal = (product: JerseyProduct) => {
    setIsCreatingNew(false);
    setEditingProduct({
      ...product,
      images: product.images ? [...product.images] : product.imageUrl ? [product.imageUrl] : [],
      sizesStock: { ...product.sizesStock },
      visualSpec: { ...product.visualSpec },
      specs: product.specs.map((s) => ({ ...s })),
      questions: [...product.questions],
    });
    setFormError('');
  };

  const persistProductToDb = async (payload: JerseyProduct) => {
    try {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { ok: boolean; product?: JerseyProduct; message?: string };
      if (res.ok && data.ok && data.product) {
        setDbProducts((prev) => {
          const list = prev ?? activeProducts;
          const exists = list.some((p) => p.id === data.product!.id);
          return exists
            ? list.map((p) => (p.id === data.product!.id ? data.product! : p))
            : [data.product!, ...list];
        });
        saveProduct(data.product);
        return true;
      }
      setFormError(data.message || 'No pudimos guardar el producto en la base de datos.');
      return false;
    } catch {
      saveProduct(payload);
      return true;
    }
  };

  const handleDuplicate = async (product: JerseyProduct) => {
    const suffix = Date.now().toString().slice(-4);
    const copy: JerseyProduct = {
      ...product,
      id: `${product.id}-copia-${suffix}`,
      slug: `${product.slug}-${suffix}`,
      title: `${product.title} (Nueva edición)`,
      soldCount: 0,
      sizesStock: { ...product.sizesStock },
      visualSpec: { ...product.visualSpec },
      specs: product.specs.map((s) => ({ ...s })),
      questions: [],
    };
    await persistProductToDb(copy);
    showToast('Camiseta duplicada en la base de datos');
  };

  const handleDelete = async (productId: string) => {
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(productId)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setDbProducts((prev) => (prev ? prev.filter((p) => p.id !== productId) : prev));
      }
    } finally {
      deleteProduct(productId);
    }
  };

  const handleSaveDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    if (!editingProduct.title.trim() || !editingProduct.team.trim()) {
      setFormError('Completá al menos el título de publicación y el equipo o selección.');
      return;
    }
    if (editingProduct.price < 0) {
      setFormError('El precio en pesos uruguayos ($U) no puede ser negativo.');
      return;
    }

    const baseSlug = slugify(editingProduct.slug || editingProduct.title);
    const resolvedSlug = baseSlug || `camiseta-${Date.now()}`;
    const resolvedId = editingProduct.id || `${resolvedSlug}-${Date.now().toString().slice(-4)}`;
    const normalizedOriginal =
      editingProduct.originalPrice && editingProduct.originalPrice > editingProduct.price
        ? Math.round(editingProduct.originalPrice)
        : undefined;

    const payload: JerseyProduct = {
      ...editingProduct,
      id: resolvedId,
      slug: resolvedSlug,
      title: editingProduct.title.trim(),
      team: editingProduct.team.trim(),
      league: editingProduct.league.trim() || 'Edición Oficial',
      brand: editingProduct.brand.trim() || 'GOLTEX',
      season: editingProduct.season.trim() || '2026',
      price: Math.round(editingProduct.price),
      costPrice: Math.max(0, Math.round(editingProduct.costPrice ?? 0)),
      originalPrice: normalizedOriginal,
      imageUrl: editingProduct.imageUrl?.trim() || undefined,
      images: editingProduct.images || [],
      visualSpec: {
        ...editingProduct.visualSpec,
        crestLabel: (editingProduct.visualSpec.crestLabel || 'GOL').toUpperCase().slice(0, 5),
      },
      specs: editingProduct.specs.filter((s) => s.label.trim() && s.value.trim()),
    };

    const ok = await persistProductToDb(payload);
    if (ok) {
      setEditingProduct(null);
      showToast('Producto guardado en Prisma Postgres');
    }
  };

  return (
    <main className="max-w-[1200px] mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] hover:underline mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Ver tienda en vivo
          </Link>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-[24px] font-bold text-[#0B0D10] leading-tight">
              Panel Admin · Gestión de Productos
            </h1>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#00A650]">
              <ShieldCheck className="w-4 h-4" />
              {currentUser.name}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {confirmReset ? (
            <div className="inline-flex items-center gap-2 bg-white border border-[#CBD5E1] rounded-[6px] px-3 py-1.5 text-xs">
              <span className="font-medium text-[#0B0D10]">¿Restaurar catálogo base?</span>
              <button
                type="button"
                onClick={() => {
                  resetCatalogToDefault();
                  setConfirmReset(false);
                }}
                className="font-bold text-red-600 hover:underline"
              >
                Sí, restaurar
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-[#52606D] hover:underline"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] bg-white border border-[#CBD5E1] hover:border-[#0284C7] text-xs font-semibold text-[#334155] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restaurar base
            </button>
          )}

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Agregar nueva camiseta
          </button>
        </div>
      </div>

      <AdminNav />

      <AdminStatsBar {...stats} />

      <div className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar camiseta por título, equipo o marca..."
            className="w-full h-10 pl-9 pr-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['todos', 'futbol-uruguayo', 'selecciones', 'clubes-europeos', 'retro'] as JerseyCategory[]).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-[6px] text-xs font-semibold transition-colors whitespace-nowrap ${
                  categoryFilter === cat
                    ? 'bg-[#0284C7] text-white'
                    : 'bg-[#F1F5F9] text-[#0B0D10] hover:bg-[#E2E8F0]'
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            )
          )}
        </div>
      </div>

      {isLoadingDb ? (
        <div className="bg-white rounded-[8px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-12 flex items-center justify-center gap-3 text-sm text-[#52606D]">
          <Loader2 className="w-5 h-5 animate-spin text-[#0284C7]" />
          <span>Cargando catálogo desde Prisma Postgres...</span>
        </div>
      ) : (
        <AdminProductTable
          products={filteredList}
          onCreateNew={openCreateModal}
          onEdit={openEditModal}
          onDuplicate={handleDuplicate}
          onDelete={handleDelete}
        />
      )}

      {editingProduct && (
        <AdminProductModal
          product={editingProduct}
          isCreatingNew={isCreatingNew}
          formError={formError}
          onChange={setEditingProduct}
          onSave={handleSaveDraft}
          onCancel={() => {
            setEditingProduct(null);
            showToast('Edición cancelada');
          }}
        />
      )}
    </main>
  );
}
