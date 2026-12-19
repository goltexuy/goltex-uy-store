'use client';
// ./src/components/admin/AdminProductModal.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, FolderOpen, Loader2, Save, Star, Trash2, Upload, X } from 'lucide-react';
import {
  ALL_SIZES,
  JerseyCategory,
  JerseyProduct,
  JerseyVersion,
  JerseyVisualSpec,
} from '../../services/catalogService';
import { JerseyVisual } from '../producto/JerseyVisual';
import { sanitizeImageUrl } from '../../utils/security';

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

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

interface AdminProductModalProps {
  product: JerseyProduct;
  isCreatingNew: boolean;
  isSaving?: boolean;
  formError: string;
  onChange: (next: JerseyProduct) => void;
  onSave: (e: React.FormEvent) => void;
  onCancel: () => void;
}

export function AdminProductModal({
  product,
  isCreatingNew,
  isSaving = false,
  formError,
  onChange,
  onSave,
  onCancel,
}: AdminProductModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [pendingPreviews, setPendingPreviews] = useState<string[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string>(product.imageUrl || '');
  const [isLocalPickerOpen, setIsLocalPickerOpen] = useState(false);
  const [localImages, setLocalImages] = useState<{ url: string; folder: string; name: string }[]>([]);
  const [localSearch, setLocalSearch] = useState('');
  const [isLoadingLocal, setIsLoadingLocal] = useState(false);

  useEffect(() => {
    setPreviewUrl(product.imageUrl || '');
  }, [product.imageUrl]);

  const filteredLocalImages = useMemo(() => {
    const q = localSearch.trim().toLowerCase();
    const list = q
      ? localImages.filter((img) => img.url.toLowerCase().includes(q))
      : localImages;
    return list.slice(0, 60);
  }, [localImages, localSearch]);

  const openLocalPicker = async () => {
    const nextState = !isLocalPickerOpen;
    setIsLocalPickerOpen(nextState);
    if (nextState && localImages.length === 0) {
      setIsLoadingLocal(true);
      try {
        const res = await fetch('/api/images/local');
        const data = (await res.json()) as {
          ok: boolean;
          images?: { url: string; folder: string; name: string }[];
        };
        if (data.ok && data.images) setLocalImages(data.images);
      } finally {
        setIsLoadingLocal(false);
      }
    }
  };

  const toggleLocalImage = (url: string) => {
    const exists = galleryImages.includes(url);
    if (exists) {
      handleRemoveImage(url);
    } else {
      const merged = [...galleryImages, url];
      const nextCover = product.imageUrl || url;
      onChange({ ...product, imageUrl: nextCover, images: merged });
      setPreviewUrl(url);
    }
  };

  const safePreviewUrl = sanitizeImageUrl(previewUrl, { allowBlob: true });
  const galleryImages = Array.from(
    new Set(
      [...(product.images || []), ...(product.imageUrl ? [product.imageUrl] : [])]
        .map((url) => sanitizeImageUrl(url))
        .filter(Boolean)
    )
  );

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadError('');
    setIsUploading(true);

    const localUrls = files.map((f) => URL.createObjectURL(f));
    setPendingPreviews(localUrls);
    setPreviewUrl(localUrls[0]);

    const uploadedUrls: string[] = [];
    const errors: string[] = [];

    for (const file of files) {
      try {
        const formData = new FormData();
        formData.append('file', file);
        const res = await fetch('/api/upload', { method: 'POST', body: formData });
        const data = (await res.json()) as { ok: boolean; url?: string; message?: string };
        if (!res.ok || !data.ok || !data.url) {
          errors.push(`${file.name}: ${data.message || 'error al subir'}`);
        } else {
          uploadedUrls.push(data.url);
        }
      } catch {
        errors.push(`${file.name}: error de red`);
      }
    }

    localUrls.forEach((u) => URL.revokeObjectURL(u));
    setPendingPreviews([]);

    if (uploadedUrls.length > 0) {
      const merged = Array.from(new Set([...galleryImages, ...uploadedUrls]));
      const nextCover = product.imageUrl || uploadedUrls[0];
      onChange({
        ...product,
        imageUrl: nextCover,
        images: merged,
      });
      setPreviewUrl(uploadedUrls[0]);
    }

    if (errors.length > 0) {
      setUploadError(errors.join(' · '));
    }

    setIsUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSetCover = (url: string) => {
    const merged = galleryImages.includes(url) ? galleryImages : [url, ...galleryImages];
    onChange({ ...product, imageUrl: url, images: merged });
    setPreviewUrl(url);
  };

  const handleRemoveImage = (url: string) => {
    const remaining = galleryImages.filter((item) => item !== url);
    const nextCover = product.imageUrl === url ? remaining[0] || '' : product.imageUrl || '';
    onChange({
      ...product,
      imageUrl: nextCover || undefined,
      images: remaining,
    });
    if (previewUrl === url) setPreviewUrl(nextCover);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
    >
      <div className="bg-white rounded-[8px] shadow-2xl w-full max-w-[920px] max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-[#24B3F0] text-[#0B0D10] flex items-center justify-between shrink-0">
          <h2 id="admin-modal-title" className="text-base font-bold">
            {isCreatingNew ? 'Agregar nueva camiseta al catálogo' : `Editar: ${product.team}`}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cerrar formulario"
            className="p-1 rounded hover:bg-black/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSave} className="overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Live Preview & Visual Designer */}
            <div className="lg:col-span-4 space-y-4">
              <div className="aspect-[4/3] rounded-[6px] border border-[#E2E8F0] overflow-hidden bg-white relative">
                {safePreviewUrl ? (
                  <img
                    src={safePreviewUrl}
                    alt={product.title || 'Vista previa de camiseta'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <JerseyVisual product={product} />
                )}
                {safePreviewUrl && safePreviewUrl === product.imageUrl && (
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#0B0D10]/85 text-white text-[10px] font-bold">
                    Portada
                  </span>
                )}
              </div>

              <div className="p-3.5 rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
                <p className="text-xs font-semibold text-[#0B0D10]">Diseño visual e imagen</p>

                <div>
                  <label htmlFor="prod-img-preset" className="block text-[11px] text-[#52606D] mb-1">
                    Fotografía predefinida o SVG en vivo
                  </label>
                  <select
                    id="prod-img-preset"
                    value={
                      IMAGE_PRESETS.some((p) => p.value === (product.imageUrl || ''))
                        ? product.imageUrl || ''
                        : '__custom__'
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val !== '__custom__') onChange({ ...product, imageUrl: val });
                    }}
                    className="w-full h-9 px-2.5 rounded border border-[#CBD5E1] bg-white text-xs"
                  >
                    {IMAGE_PRESETS.map((preset) => (
                      <option key={preset.label} value={preset.value}>
                        {preset.label}
                      </option>
                    ))}
                    {!IMAGE_PRESETS.some((p) => p.value === (product.imageUrl || '')) && (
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
                    maxLength={500}
                    value={product.imageUrl || ''}
                    onChange={(e) => onChange({ ...product, imageUrl: e.target.value })}
                    placeholder="/images/... o vacío para SVG"
                    className="w-full h-9 px-2.5 rounded border border-[#CBD5E1] bg-white text-xs"
                  />
                </div>

                <div className="space-y-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full h-9 px-3 rounded border border-[#0284C7] bg-[#E0F4FD] hover:bg-[#CBEBFC] disabled:opacity-65 text-[#0369A1] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      {isUploading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          Subiendo...
                        </>
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5" />
                          Subir al bucket S3
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={openLocalPicker}
                      className="w-full h-9 px-3 rounded border border-[#CBD5E1] bg-white hover:border-[#0284C7] text-[#0B0D10] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <FolderOpen className="w-3.5 h-3.5 text-[#0284C7]" />
                      Elegir de public/
                    </button>
                  </div>

                  {isLocalPickerOpen && (
                    <div className="p-2.5 rounded border border-[#CBD5E1] bg-white space-y-2">
                      <input
                        type="text"
                        value={localSearch}
                        onChange={(e) => setLocalSearch(e.target.value)}
                        placeholder="Buscar en public/nuevas (ej: boca, penarol, messi)..."
                        className="w-full h-8 px-2.5 rounded border border-[#CBD5E1] text-xs focus:outline-none focus:ring-1 focus:ring-[#24B3F0]"
                      />
                      {isLoadingLocal ? (
                        <p className="text-[11px] text-[#64748B] py-2 text-center">Cargando imágenes de public/...</p>
                      ) : (
                        <div className="grid grid-cols-4 gap-1.5 max-h-44 overflow-y-auto pr-0.5">
                          {filteredLocalImages.map((img) => {
                            const selected = galleryImages.includes(img.url);
                            return (
                              <button
                                key={img.url}
                                type="button"
                                onClick={() => toggleLocalImage(img.url)}
                                title={img.url}
                                className={`relative aspect-square rounded border overflow-hidden ${
                                  selected
                                    ? 'border-[#0284C7] ring-2 ring-[#0284C7]/50'
                                    : 'border-[#E2E8F0] hover:border-[#24B3F0]'
                                }`}
                              >
                                <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                                {selected && (
                                  <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-[#0284C7] text-white flex items-center justify-center">
                                    <Check className="w-2.5 h-2.5" />
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                  {uploadError && <p className="text-[11px] text-red-600">{uploadError}</p>}

                  {(galleryImages.length > 0 || pendingPreviews.length > 0) && (
                    <div className="space-y-1.5 pt-1">
                      <p className="text-[11px] font-medium text-[#52606D]">
                        Galería ({galleryImages.length}) · Elegí cuál es portada:
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {galleryImages.map((imgUrl) => {
                          const isCover = product.imageUrl === imgUrl;
                          return (
                            <div
                              key={imgUrl}
                              className={`relative aspect-square rounded border overflow-hidden bg-white ${
                                isCover ? 'border-[#0284C7] ring-2 ring-[#0284C7]/40' : 'border-[#CBD5E1]'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => setPreviewUrl(imgUrl)}
                                className="w-full h-full block"
                                title="Ver vista previa"
                              >
                                <img
                                  src={imgUrl}
                                  alt="Miniatura"
                                  className="w-full h-full object-cover"
                                />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSetCover(imgUrl)}
                                title={isCover ? 'Portada actual' : 'Usar como portada'}
                                className={`absolute bottom-1 left-1 px-1.5 py-0.5 rounded text-[10px] font-bold inline-flex items-center gap-0.5 ${
                                  isCover
                                    ? 'bg-[#0284C7] text-white'
                                    : 'bg-black/70 text-white hover:bg-[#0284C7]'
                                }`}
                              >
                                <Star className={`w-2.5 h-2.5 ${isCover ? 'fill-white' : ''}`} />
                                {isCover ? 'Portada' : 'Portada'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveImage(imgUrl)}
                                title="Quitar imagen"
                                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 hover:bg-red-600 text-white flex items-center justify-center"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          );
                        })}

                        {pendingPreviews.map((blobUrl) => (
                          <div
                            key={blobUrl}
                            className="relative aspect-square rounded border border-[#24B3F0] overflow-hidden bg-white opacity-75"
                          >
                            <img src={blobUrl} alt="Subiendo..." className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                              <Loader2 className="w-4 h-4 text-white animate-spin" />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'c-pri', label: 'Color base', key: 'primaryColor' as const },
                    { id: 'c-sec', label: 'Secundario', key: 'secondaryColor' as const },
                    { id: 'c-acc', label: 'Detalles', key: 'accentColor' as const },
                  ].map((c) => (
                    <div key={c.id}>
                      <label htmlFor={c.id} className="block text-[11px] text-[#52606D] mb-1">
                        {c.label}
                      </label>
                      <input
                        id={c.id}
                        type="color"
                        value={product.visualSpec[c.key]}
                        onChange={(e) =>
                          onChange({
                            ...product,
                            visualSpec: { ...product.visualSpec, [c.key]: e.target.value },
                          })
                        }
                        className="w-full h-8 rounded border border-[#CBD5E1] cursor-pointer"
                      />
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="v-pat" className="block text-[11px] text-[#52606D] mb-1">
                      Diseño tela
                    </label>
                    <select
                      id="v-pat"
                      value={product.visualSpec.pattern}
                      onChange={(e) =>
                        onChange({
                          ...product,
                          visualSpec: {
                            ...product.visualSpec,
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
                      value={product.visualSpec.crestLabel}
                      onChange={(e) =>
                        onChange({
                          ...product,
                          visualSpec: { ...product.visualSpec, crestLabel: e.target.value.toUpperCase() },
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
                    value={product.title}
                    onChange={(e) => {
                      const nextTitle = e.target.value;
                      onChange({
                        ...product,
                        title: nextTitle,
                        slug: isCreatingNew ? slugify(nextTitle) : product.slug,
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
                    value={product.team}
                    onChange={(e) => onChange({ ...product, team: e.target.value })}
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
                    value={product.category}
                    onChange={(e) =>
                      onChange({
                        ...product,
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
                    value={product.league}
                    onChange={(e) => onChange({ ...product, league: e.target.value })}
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
                      value={product.brand}
                      onChange={(e) => onChange({ ...product, brand: e.target.value })}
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
                      value={product.season}
                      onChange={(e) => onChange({ ...product, season: e.target.value })}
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
                    value={product.version}
                    onChange={(e) =>
                      onChange({ ...product, version: e.target.value as JerseyVersion })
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
                    value={product.slug}
                    onChange={(e) => onChange({ ...product, slug: slugify(e.target.value) })}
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
                    min={0}
                    required
                    value={product.price}
                    onChange={(e) => onChange({ ...product, price: Number(e.target.value) || 0 })}
                    className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                  />
                </div>

                <div>
                  <label htmlFor="p-cost" className="block text-xs font-medium text-[#52606D] mb-1">
                    Costo del producto ($U)
                  </label>
                  <input
                    id="p-cost"
                    type="number"
                    min={0}
                    value={product.costPrice ?? 0}
                    onChange={(e) =>
                      onChange({ ...product, costPrice: Math.max(0, Number(e.target.value) || 0) })
                    }
                    placeholder="Ej: 1650"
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
                    value={product.originalPrice ?? ''}
                    onChange={(e) =>
                      onChange({ ...product, originalPrice: e.target.value ? Number(e.target.value) : undefined })
                    }
                    placeholder="Ej: 4990"
                    className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                  />
                </div>

                <div className="flex items-end">
                  {(() => {
                    const cost = product.costPrice ?? 0;
                    const profit = product.price - cost;
                    const margin = product.price > 0 ? Math.round((profit / product.price) * 100) : 0;
                    const isPositive = profit >= 0;
                    return (
                      <div
                        className={`w-full h-10 px-3 rounded-[6px] border flex items-center justify-between text-xs tabular-nums ${
                          isPositive
                            ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#166534]'
                            : 'bg-red-50 border-red-200 text-red-700'
                        }`}
                      >
                        <span className="font-medium">Ganancia est.:</span>
                        <span className="font-bold">
                          $U {profit.toLocaleString('es-UY')} ({margin}%)
                        </span>
                      </div>
                    );
                  })()}
                </div>
              </div>

              <div className="p-3.5 rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5">
                <p className="text-xs font-semibold text-[#0B0D10]">Stock por talle</p>
                <div className="grid grid-cols-5 gap-2.5">
                  {ALL_SIZES.map((size) => (
                    <div key={size}>
                      <label htmlFor={`stock-${size}`} className="block text-center text-xs font-semibold text-[#334155] mb-1">
                        {size}
                      </label>
                      <input
                        id={`stock-${size}`}
                        type="number"
                        min={0}
                        max={999}
                        value={product.sizesStock[size] ?? 0}
                        onChange={(e) =>
                          onChange({
                            ...product,
                            sizesStock: {
                              ...product.sizesStock,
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

              <div className="flex flex-wrap items-center gap-5 text-xs text-[#0B0D10]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={product.isFull}
                    onChange={(e) => onChange({ ...product, isFull: e.target.checked })}
                    className="w-4 h-4 accent-[#00A650]"
                  />
                  <span className="font-semibold">Envío Full habilitado</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={product.freeShipping}
                    onChange={(e) => onChange({ ...product, freeShipping: e.target.checked })}
                    className="w-4 h-4 accent-[#0284C7]"
                  />
                  <span className="font-medium">Envío gratis</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(product.dealOfDay)}
                    onChange={(e) => onChange({ ...product, dealOfDay: e.target.checked })}
                    className="w-4 h-4 accent-[#0284C7]"
                  />
                  <span className="font-medium">Mostrar en Ofertas de la semana</span>
                </label>
              </div>

              <div>
                <label htmlFor="p-desc" className="block text-xs font-medium text-[#52606D] mb-1">
                  Descripción comercial
                </label>
                <textarea
                  id="p-desc"
                  rows={3}
                  value={product.description}
                  onChange={(e) => onChange({ ...product, description: e.target.value })}
                  className="w-full p-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                />
              </div>
            </div>
          </div>

          {formError && (
            <p
              role="alert"
              className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-[6px] px-3 py-2"
            >
              {formError}
            </p>
          )}

          <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-end gap-3">
            <button
              type="button"
              disabled={isSaving}
              onClick={onCancel}
              className="px-4 py-2 rounded-[6px] border border-[#CBD5E1] text-sm font-semibold text-[#334155] hover:bg-[#F8FAFC] disabled:opacity-60"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {isSaving
                ? 'Guardando...'
                : isCreatingNew
                ? 'Publicar camiseta'
                : 'Guardar cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
