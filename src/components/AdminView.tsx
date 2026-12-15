'use client';
// ./src/components/AdminView.tsx
import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Copy,
  Edit3,
  ExternalLink,
  Lock,
  Package,
  Plus,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  ALL_SIZES,
  CATEGORY_LABELS,
  JerseyCategory,
  JerseyProduct,
  JerseySize,
  JerseyVersion,
  JerseyVisualSpec,
} from '../services/catalogService';
import { calculateDiscountPercent, formatUYU } from '../utils/formatters';
import { JerseyVisual } from './JerseyVisual';

const IMAGE_PRESETS = [
  { label: 'Sin foto (usar diseño SVG en vivo)', value: '' },
  { label: 'Uruguay Celeste Oficial', value: '/images/jersey_uruguay_celeste_1797284934686.jpg' },
  { label: 'Peñarol Aurinegra', value: '/images/jersey_penarol_aurinegra_1797284933440.jpg' },
  { label: 'Nacional Tricolor', value: '/images/jersey_nacional_tricolor_1797284933708.jpg' },
  { label: 'Real Madrid Blanca y Oro', value: '/images/jersey_real_madrid_blanca_1797284935429.jpg' },
  { label: 'Argentina Albiceleste', value: '/images/jersey_argentina_albiceleste_1797284935808.jpg' },
];

const PATTERN_OPTIONS: { value: JerseyVisualSpec['pattern']; label: string }[] = [
  { value: 'solid', label: 'Lisa clásica' },
  { value: 'vertical-stripes', label: 'Bastones verticales' },
  { value: 'hoops', label: 'Franjas horizontales' },
  { value: 'sash', label: 'Banda diagonal' },
  { value: 'collar-trim', label: 'Cuello y puños contrastantes' },
];

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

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
    originalPrice: 4490,
    installments: 12,
    interestFree: true,
    freeShipping: true,
    isFull: true,
    rating: 4.9,
    reviewCount: 1,
    soldCount: 0,
    imageUrl: '',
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
    products,
    currentUser,
    loginUser,
    saveProduct,
    deleteProduct,
    resetCatalogToDefault,
    showToast,
  } = useStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<JerseyCategory>('todos');
  const [editingProduct, setEditingProduct] = useState<JerseyProduct | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Admin inline login gate state
  const [adminEmail, setAdminEmail] = useState('admin@goltex.uy');
  const [adminPass, setAdminPass] = useState('');
  const [adminLoginErr, setAdminLoginErr] = useState('');

  const isAdmin = currentUser?.role === 'admin';

  const stats = useMemo(() => {
    const totalProducts = products.length;
    const totalStock = products.reduce(
      (sum, p) => sum + ALL_SIZES.reduce((s, sz) => s + (p.sizesStock[sz] ?? 0), 0),
      0
    );
    const fullCount = products.filter((p) => p.isFull).length;
    const dealsCount = products.filter(
      (p) => p.originalPrice && p.originalPrice > p.price
    ).length;
    return { totalProducts, totalStock, fullCount, dealsCount };
  }, [products]);

  const filteredList = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'todos' && p.category !== categoryFilter) return false;
      if (q) {
        const hay = `${p.title} ${p.team} ${p.league} ${p.brand} ${p.slug}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, searchTerm, categoryFilter]);

  const handleAdminSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginUser(adminEmail, adminPass);
    if (!res.ok || !res.user) {
      setAdminLoginErr(res.message);
      return;
    }
    if (res.user.role !== 'admin') {
      setAdminLoginErr('Esta cuenta tiene rol de cliente. Ingresá con una cuenta de administrador.');
      return;
    }
    setAdminLoginErr('');
  };

  const openCreateModal = () => {
    setIsCreatingNew(true);
    setEditingProduct(createEmptyDraft());
    setFormError('');
  };

  const openEditModal = (product: JerseyProduct) => {
    setIsCreatingNew(false);
    setEditingProduct({
      ...product,
      sizesStock: { ...product.sizesStock },
      visualSpec: { ...product.visualSpec },
      specs: product.specs.map((s) => ({ ...s })),
      questions: [...product.questions],
    });
    setFormError('');
  };

  const handleDuplicate = (product: JerseyProduct) => {
    const copyId = `${product.id}-copia-${Date.now().toString().slice(-4)}`;
    const copyTitle = `${product.title} (Nueva edición)`;
    const duplicated: JerseyProduct = {
      ...product,
      id: copyId,
      slug: `${product.slug}-${Date.now().toString().slice(-4)}`,
      title: copyTitle,
      soldCount: 0,
      sizesStock: { ...product.sizesStock },
      visualSpec: { ...product.visualSpec },
      specs: product.specs.map((s) => ({ ...s })),
      questions: [],
    };
    saveProduct(duplicated);
  };

  const handleSaveDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    if (!editingProduct.title.trim() || !editingProduct.team.trim()) {
      setFormError('Completá al menos el título de publicación y el equipo o selección.');
      return;
    }
    if (editingProduct.price <= 0) {
      setFormError('El precio en pesos uruguayos ($U) debe ser mayor a 0.');
      return;
    }

    const baseSlug = slugify(editingProduct.slug || editingProduct.title);
    const resolvedSlug = baseSlug || `camiseta-${Date.now()}`;
    const resolvedId = editingProduct.id || `${resolvedSlug}-${Date.now().toString().slice(-4)}`;

    const normalizedOriginal =
      editingProduct.originalPrice && editingProduct.originalPrice > editingProduct.price
        ? Math.round(editingProduct.originalPrice)
        : undefined;

    const finalProduct: JerseyProduct = {
      ...editingProduct,
      id: resolvedId,
      slug: resolvedSlug,
      title: editingProduct.title.trim(),
      team: editingProduct.team.trim(),
      league: editingProduct.league.trim() || 'Edición Oficial',
      brand: editingProduct.brand.trim() || 'GOLTEX',
      season: editingProduct.season.trim() || '2026',
      price: Math.round(editingProduct.price),
      originalPrice: normalizedOriginal,
      imageUrl: editingProduct.imageUrl?.trim() || undefined,
      visualSpec: {
        ...editingProduct.visualSpec,
        crestLabel: (editingProduct.visualSpec.crestLabel || 'GOL').toUpperCase().slice(0, 5),
      },
      specs: editingProduct.specs.filter((s) => s.label.trim() && s.value.trim()),
    };

    saveProduct(finalProduct);
    setEditingProduct(null);
  };

  if (!isAdmin) {
    return (
      <main className="max-w-[580px] mx-auto px-4 py-12">
        <div className="bg-white rounded-[8px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-6 md:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#0B0D10] text-[#24B3F0] flex items-center justify-center shrink-0">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#0284C7]">Acceso restringido · GOLTEX.uy</p>
              <h1 className="text-xl font-bold text-[#0B0D10]">
                Panel de Administración de Catálogo
              </h1>
            </div>
          </div>

          <p className="text-sm text-[#52606D]">
            {currentUser
              ? `Iniciaste sesión como ${currentUser.name} (rol Cliente). Para agregar o modificar camisetas necesitás ingresar con la cuenta de Administrador.`
              : 'Ingresá con credenciales de administrador para dar de alta, editar o eliminar camisetas de la tienda.'}
          </p>

          <form onSubmit={handleAdminSignIn} className="space-y-3.5 pt-2 border-t border-[#F1F5F9]">
            <div>
              <label htmlFor="adm-email" className="block text-xs font-medium text-[#52606D] mb-1">
                Correo administrador
              </label>
              <input
                id="adm-email"
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
              />
            </div>

            <div>
              <label htmlFor="adm-pass" className="block text-xs font-medium text-[#52606D] mb-1">
                Contraseña
              </label>
              <input
                id="adm-pass"
                type="password"
                required
                value={adminPass}
                onChange={(e) => setAdminPass(e.target.value)}
                placeholder="admin2026"
                className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
              />
            </div>

            {adminLoginErr && (
              <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-[6px] px-3 py-2">
                {adminLoginErr}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="submit"
                className="flex-1 h-10 px-4 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Ingresar al panel
              </button>
              <button
                type="button"
                onClick={() => loginUser('admin@goltex.uy', 'admin2026')}
                className="h-10 px-4 rounded-[6px] bg-[#0B0D10] hover:bg-[#1E293B] text-[#24B3F0] text-xs font-semibold transition-colors whitespace-nowrap"
              >
                Acceso demo Admin
              </button>
            </div>
          </form>

          <div className="pt-2 text-center">
            <Link href="/" className="text-xs font-semibold text-[#0284C7] hover:underline">
              Volver a la tienda pública
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-[1200px] mx-auto px-4 py-6 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] hover:underline mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Ver tienda en vivo
          </Link>
          <div className="flex items-center gap-2.5">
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

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-4">
          <p className="text-xs text-[#52606D]">Camisetas publicadas</p>
          <p className="text-2xl font-bold text-[#0B0D10] mt-1 tabular-nums">{stats.totalProducts}</p>
        </div>
        <div className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-4">
          <p className="text-xs text-[#52606D]">Unidades totales en stock</p>
          <p className="text-2xl font-bold text-[#0B0D10] mt-1 tabular-nums">
            {stats.totalStock.toLocaleString('es-UY')}
          </p>
        </div>
        <div className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-4">
          <p className="text-xs text-[#52606D]">Con Envío Full activo</p>
          <p className="text-2xl font-bold text-[#00A650] mt-1 tabular-nums">{stats.fullCount}</p>
        </div>
        <div className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-4">
          <p className="text-xs text-[#52606D]">Publicaciones en oferta</p>
          <p className="text-2xl font-bold text-[#0284C7] mt-1 tabular-nums">{stats.dealsCount}</p>
        </div>
      </div>

      {/* Search & Category Filter */}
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

      {/* Product Management Table */}
      <div className="bg-white rounded-[8px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] overflow-hidden">
        {filteredList.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Package className="w-12 h-12 text-[#CBD5E1] mx-auto" />
            <p className="text-base font-semibold text-[#0B0D10]">
              No hay productos que coincidan con la búsqueda
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="px-4 py-2 rounded-[6px] bg-[#0284C7] text-white text-xs font-semibold"
            >
              + Crear camiseta nueva
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#E2E8F0]">
            {filteredList.map((product) => {
              const totalUnits = ALL_SIZES.reduce(
                (acc, sz) => acc + (product.sizesStock[sz] ?? 0),
                0
              );
              const discount = calculateDiscountPercent(product.price, product.originalPrice);

              return (
                <div
                  key={product.id}
                  className="p-4 md:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors"
                >
                  {/* Thumbnail + Title + Metadata */}
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <div className="w-16 h-16 rounded-[6px] border border-[#E2E8F0] overflow-hidden shrink-0 bg-white">
                      <JerseyVisual product={product} />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#52606D]">
                        <span className="font-semibold text-[#0284C7]">
                          {CATEGORY_LABELS[product.category]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{product.team}</span>
                        <span aria-hidden="true">·</span>
                        <span>{product.brand}</span>
                        {product.isFull && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-0.5 font-extrabold italic text-[#00A650]">
                              <Zap className="w-3 h-3 fill-[#00A650]" />
                              FULL
                            </span>
                          </>
                        )}
                        {product.dealOfDay && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[#0B0D10]">Oferta destacada</span>
                          </>
                        )}
                      </div>

                      <p className="text-sm font-semibold text-[#0B0D10] leading-snug line-clamp-1">
                        {product.title}
                      </p>

                      {/* Stock per size */}
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#52606D] tabular-nums">
                        <span className="font-medium text-[#0B0D10]">Stock total: {totalUnits}</span>
                        {ALL_SIZES.map((sz) => (
                          <span key={sz}>
                            {sz}:{' '}
                            <strong
                              className={
                                (product.sizesStock[sz] ?? 0) === 0 ? 'text-red-500' : 'text-[#334155]'
                              }
                            >
                              {product.sizesStock[sz] ?? 0}
                            </strong>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Price & Row Actions */}
                  <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4 shrink-0">
                    <div className="text-left lg:text-right tabular-nums">
                      <div className="flex items-baseline gap-1.5 lg:justify-end">
                        <span className="text-base font-bold text-[#0B0D10]">
                          {formatUYU(product.price)}
                        </span>
                        {discount > 0 && (
                          <span className="text-xs font-semibold text-[#00A650]">
                            {discount}% OFF
                          </span>
                        )}
                      </div>
                      {product.originalPrice && product.originalPrice > product.price && (
                        <p className="text-[11px] text-[#94A3B8] line-through">
                          {formatUYU(product.originalPrice)}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`/producto/${product.slug}`}
                        title="Ver publicación en tienda"
                        className="h-9 px-2.5 rounded-[6px] border border-[#CBD5E1] bg-white hover:border-[#0284C7] text-[#334155] hover:text-[#0284C7] inline-flex items-center gap-1 text-xs font-medium transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Ver</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        className="h-9 px-3 rounded-[6px] bg-[#E0F4FD] hover:bg-[#CBEBFC] text-[#0369A1] inline-flex items-center gap-1.5 text-xs font-semibold transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Editar
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDuplicate(product)}
                        title="Duplicar camiseta"
                        className="h-9 px-2.5 rounded-[6px] border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] text-[#334155] inline-flex items-center text-xs font-medium transition-colors"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>

                      {confirmDeleteId === product.id ? (
                        <div className="inline-flex items-center gap-1.5 px-2.5 h-9 rounded-[6px] bg-red-50 border border-red-200 text-xs">
                          <button
                            type="button"
                            onClick={() => {
                              deleteProduct(product.id);
                              setConfirmDeleteId(null);
                            }}
                            className="font-bold text-red-600 hover:underline"
                          >
                            Confirmar
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-[#52606D]"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(product.id)}
                          title="Eliminar camiseta"
                          className="h-9 px-2.5 rounded-[6px] border border-[#CBD5E1] bg-white hover:border-red-300 text-[#52606D] hover:text-red-600 inline-flex items-center text-xs font-medium transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create / Edit Product Modal */}
      {editingProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-modal-title"
        >
          <div className="bg-white rounded-[8px] shadow-2xl w-full max-w-[920px] max-h-[92vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-[#24B3F0] text-[#0B0D10] flex items-center justify-between shrink-0">
              <h2 id="admin-modal-title" className="text-base font-bold">
                {isCreatingNew ? 'Agregar nueva camiseta al catálogo' : `Editar: ${editingProduct.team}`}
              </h2>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                aria-label="Cerrar formulario"
                className="p-1 rounded hover:bg-black/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSaveDraft} className="overflow-y-auto p-6 space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left: Live Preview & Visual Designer */}
                <div className="lg:col-span-4 space-y-4">
                  <div className="aspect-[4/3] rounded-[6px] border border-[#E2E8F0] overflow-hidden bg-white">
                    <JerseyVisual product={editingProduct} />
                  </div>

                  <div className="p-3.5 rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
                    <p className="text-xs font-semibold text-[#0B0D10]">
                      Diseño visual e imagen
                    </p>

                    <div>
                      <label htmlFor="prod-img-preset" className="block text-[11px] text-[#52606D] mb-1">
                        Fotografía predefinida o SVG en vivo
                      </label>
                      <select
                        id="prod-img-preset"
                        value={
                          IMAGE_PRESETS.some((p) => p.value === (editingProduct.imageUrl || ''))
                            ? editingProduct.imageUrl || ''
                            : '__custom__'
                        }
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val !== '__custom__') {
                            setEditingProduct({ ...editingProduct, imageUrl: val });
                          }
                        }}
                        className="w-full h-9 px-2.5 rounded border border-[#CBD5E1] bg-white text-xs"
                      >
                        {IMAGE_PRESETS.map((preset) => (
                          <option key={preset.label} value={preset.value}>
                            {preset.label}
                          </option>
                        ))}
                        {!IMAGE_PRESETS.some((p) => p.value === (editingProduct.imageUrl || '')) && (
                          <option value="__custom__">URL personalizada</option>
                        )}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="prod-img-url" className="block text-[11px] text-[#52606D] mb-1">
                        URL de imagen (opcional)
                      </label>
                      <input
                        id="prod-img-url"
                        type="text"
                        value={editingProduct.imageUrl || ''}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, imageUrl: e.target.value })
                        }
                        placeholder="/images/... o vacío para SVG"
                        className="w-full h-9 px-2.5 rounded border border-[#CBD5E1] bg-white text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label htmlFor="c-pri" className="block text-[11px] text-[#52606D] mb-1">
                          Color base
                        </label>
                        <input
                          id="c-pri"
                          type="color"
                          value={editingProduct.visualSpec.primaryColor}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              visualSpec: {
                                ...editingProduct.visualSpec,
                                primaryColor: e.target.value,
                              },
                            })
                          }
                          className="w-full h-8 rounded border border-[#CBD5E1] cursor-pointer"
                        />
                      </div>
                      <div>
                        <label htmlFor="c-sec" className="block text-[11px] text-[#52606D] mb-1">
                          Secundario
                        </label>
                        <input
                          id="c-sec"
                          type="color"
                          value={editingProduct.visualSpec.secondaryColor}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              visualSpec: {
                                ...editingProduct.visualSpec,
                                secondaryColor: e.target.value,
                              },
                            })
                          }
                          className="w-full h-8 rounded border border-[#CBD5E1] cursor-pointer"
                        />
                      </div>
                      <div>
                        <label htmlFor="c-acc" className="block text-[11px] text-[#52606D] mb-1">
                          Detalles
                        </label>
                        <input
                          id="c-acc"
                          type="color"
                          value={editingProduct.visualSpec.accentColor}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              visualSpec: {
                                ...editingProduct.visualSpec,
                                accentColor: e.target.value,
                              },
                            })
                          }
                          className="w-full h-8 rounded border border-[#CBD5E1] cursor-pointer"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label htmlFor="v-pat" className="block text-[11px] text-[#52606D] mb-1">
                          Diseño tela
                        </label>
                        <select
                          id="v-pat"
                          value={editingProduct.visualSpec.pattern}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              visualSpec: {
                                ...editingProduct.visualSpec,
                                pattern: e.target.value as JerseyVisualSpec['pattern'],
                              },
                            })
                          }
                          className="w-full h-9 px-2 rounded border border-[#CBD5E1] bg-white text-xs"
                        >
                          {PATTERN_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="v-crest" className="block text-[11px] text-[#52606D] mb-1">
                          Sigla escudo
                        </label>
                        <input
                          id="v-crest"
                          type="text"
                          maxLength={5}
                          value={editingProduct.visualSpec.crestLabel}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              visualSpec: {
                                ...editingProduct.visualSpec,
                                crestLabel: e.target.value.toUpperCase(),
                              },
                            })
                          }
                          className="w-full h-9 px-2.5 rounded border border-[#CBD5E1] bg-white text-xs uppercase"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right: Product Data Fields */}
                <div className="lg:col-span-8 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="sm:col-span-2">
                      <label htmlFor="p-title" className="block text-xs font-medium text-[#52606D] mb-1">
                        Título de la publicación
                      </label>
                      <input
                        id="p-title"
                        type="text"
                        required
                        value={editingProduct.title}
                        onChange={(e) => {
                          const nextTitle = e.target.value;
                          setEditingProduct({
                            ...editingProduct,
                            title: nextTitle,
                            slug: isCreatingNew ? slugify(nextTitle) : editingProduct.slug,
                          });
                        }}
                        placeholder="Ej: Camiseta Danubio FC Titular 2026 La Franja Oficial"
                        className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                      />
                    </div>

                    <div>
                      <label htmlFor="p-team" className="block text-xs font-medium text-[#52606D] mb-1">
                        Equipo o selección
                      </label>
                      <input
                        id="p-team"
                        type="text"
                        required
                        value={editingProduct.team}
                        onChange={(e) => setEditingProduct({ ...editingProduct, team: e.target.value })}
                        placeholder="Ej: Danubio FC"
                        className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                      />
                    </div>

                    <div>
                      <label htmlFor="p-cat" className="block text-xs font-medium text-[#52606D] mb-1">
                        Categoría
                      </label>
                      <select
                        id="p-cat"
                        value={editingProduct.category}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            category: e.target.value as Exclude<JerseyCategory, 'todos'>,
                          })
                        }
                        className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                      >
                        <option value="futbol-uruguayo">Fútbol Uruguayo</option>
                        <option value="selecciones">Selecciones</option>
                        <option value="clubes-europeos">Clubes Europeos</option>
                        <option value="retro">Retro y Colección</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="p-league" className="block text-xs font-medium text-[#52606D] mb-1">
                        Liga / Competición
                      </label>
                      <input
                        id="p-league"
                        type="text"
                        value={editingProduct.league}
                        onChange={(e) => setEditingProduct({ ...editingProduct, league: e.target.value })}
                        className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label htmlFor="p-brand" className="block text-xs font-medium text-[#52606D] mb-1">
                          Marca
                        </label>
                        <input
                          id="p-brand"
                          type="text"
                          value={editingProduct.brand}
                          onChange={(e) => setEditingProduct({ ...editingProduct, brand: e.target.value })}
                          className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                        />
                      </div>
                      <div>
                        <label htmlFor="p-season" className="block text-xs font-medium text-[#52606D] mb-1">
                          Temporada
                        </label>
                        <input
                          id="p-season"
                          type="text"
                          value={editingProduct.season}
                          onChange={(e) => setEditingProduct({ ...editingProduct, season: e.target.value })}
                          className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="p-ver" className="block text-xs font-medium text-[#52606D] mb-1">
                        Versión
                      </label>
                      <select
                        id="p-ver"
                        value={editingProduct.version}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            version: e.target.value as JerseyVersion,
                          })
                        }
                        className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                      >
                        <option value="Hincha (Stadium)">Hincha (Stadium)</option>
                        <option value="Jugador (Authentic)">Jugador (Authentic)</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="p-slug" className="block text-xs font-medium text-[#52606D] mb-1">
                        Slug de URL (/producto/...)
                      </label>
                      <input
                        id="p-slug"
                        type="text"
                        value={editingProduct.slug}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, slug: slugify(e.target.value) })
                        }
                        className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                      />
                    </div>

                    <div>
                      <label htmlFor="p-price" className="block text-xs font-medium text-[#52606D] mb-1">
                        Precio de venta ($U)
                      </label>
                      <input
                        id="p-price"
                        type="number"
                        min={100}
                        required
                        value={editingProduct.price}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, price: Number(e.target.value) || 0 })
                        }
                        className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                      />
                    </div>

                    <div>
                      <label htmlFor="p-orig" className="block text-xs font-medium text-[#52606D] mb-1">
                        Precio anterior tachado ($U, opcional)
                      </label>
                      <input
                        id="p-orig"
                        type="number"
                        min={0}
                        value={editingProduct.originalPrice ?? ''}
                        onChange={(e) => {
                          const raw = e.target.value;
                          setEditingProduct({
                            ...editingProduct,
                            originalPrice: raw ? Number(raw) : undefined,
                          });
                        }}
                        placeholder="Ej: 4990"
                        className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                      />
                    </div>
                  </div>

                  {/* Stock per size */}
                  <div className="p-3.5 rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5">
                    <p className="text-xs font-semibold text-[#0B0D10]">Stock por talle</p>
                    <div className="grid grid-cols-5 gap-2.5">
                      {ALL_SIZES.map((size) => (
                        <div key={size}>
                          <label
                            htmlFor={`stock-${size}`}
                            className="block text-center text-xs font-semibold text-[#334155] mb-1"
                          >
                            {size}
                          </label>
                          <input
                            id={`stock-${size}`}
                            type="number"
                            min={0}
                            max={999}
                            value={editingProduct.sizesStock[size] ?? 0}
                            onChange={(e) =>
                              setEditingProduct({
                                ...editingProduct,
                                sizesStock: {
                                  ...editingProduct.sizesStock,
                                  [size]: Math.max(0, Number(e.target.value) || 0),
                                },
                              })
                            }
                            className="w-full h-9 px-2 text-center rounded border border-[#CBD5E1] bg-white text-sm tabular-nums"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Shipping & Highlight Flags */}
                  <div className="flex flex-wrap items-center gap-5 text-xs text-[#0B0D10]">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingProduct.isFull}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, isFull: e.target.checked })
                        }
                        className="w-4 h-4 accent-[#00A650]"
                      />
                      <span className="font-semibold">Envío Full habilitado</span>
                    </label>

                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingProduct.freeShipping}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, freeShipping: e.target.checked })
                        }
                        className="w-4 h-4 accent-[#0284C7]"
                      />
                      <span className="font-medium">Envío gratis</span>
                    </label>

                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProduct.dealOfDay)}
                        onChange={(e) =>
                          setEditingProduct({ ...editingProduct, dealOfDay: e.target.checked })
                        }
                        className="w-4 h-4 accent-[#0284C7]"
                      />
                      <span className="font-medium">Mostrar en Ofertas de la semana</span>
                    </label>
                  </div>

                  {/* Description */}
                  <div>
                    <label htmlFor="p-desc" className="block text-xs font-medium text-[#52606D] mb-1">
                      Descripción comercial
                    </label>
                    <textarea
                      id="p-desc"
                      rows={3}
                      value={editingProduct.description}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, description: e.target.value })
                      }
                      className="w-full p-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                    />
                  </div>
                </div>
              </div>

              {formError && (
                <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-[6px] px-3 py-2">
                  {formError}
                </p>
              )}

              <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    showToast('Edición cancelada');
                  }}
                  className="px-4 py-2 rounded-[6px] border border-[#CBD5E1] text-sm font-semibold text-[#334155] hover:bg-[#F8FAFC]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors"
                >
                  <Save className="w-4 h-4" />
                  {isCreatingNew ? 'Publicar camiseta' : 'Guardar cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
