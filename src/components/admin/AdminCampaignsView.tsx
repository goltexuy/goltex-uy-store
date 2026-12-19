'use client';
// ./src/components/admin/AdminCampaignsView.tsx
import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Bell,
  Download,
  Edit3,
  Eye,
  EyeOff,
  Gift,
  Image as ImageIcon,
  Layers,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { HeroBannerDto, SiteCampaignDto } from '../../lib/campaigns';
import { sanitizeImageUrl } from '../../utils/security';
import { Badge } from '../ui/badge';

function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Dialog, DialogContent, DialogTitle } from '../ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { AdminPageShell } from './AdminPageShell';

interface RegistrationRow {
  id: string;
  campaignId: string;
  name: string;
  email: string;
  phone: string;
  instagram: string;
  department: string;
  notes: string;
  isWinner: boolean;
  createdAt: string;
}

const EMPTY_BANNER_FORM = {
  id: '',
  kicker: 'GOLTEX.uy · Temporada Oficial 2026',
  headline: '',
  subheadline: '',
  ctaLabel: 'Ver ofertas de hoy',
  filterCategory: 'todos',
  targetUrl: '',
  imageUrl: '/images/hero_jerseys_campaign_1797284933633.jpg',
  accentColor: '#24B3F0',
  sortOrder: 0,
  isActive: true,
  startsAt: '',
  endsAt: '',
};

const EMPTY_CAMPAIGN_FORM = {
  id: '',
  type: 'raffle' as 'modal' | 'alert' | 'raffle',
  badge: 'SORTEO OFICIAL',
  title: '',
  subtitle: '',
  bodyText: '',
  imageUrl: '',
  ctaLabel: 'Participar del sorteo',
  ctaUrl: '',
  accentColor: '#24B3F0',
  isActive: true,
  showOnce: true,
  allowRegistration: true,
  requireInstagram: false,
  requirePhone: true,
  prizeSummary: '',
  startsAt: '',
  endsAt: '',
};

export function AdminCampaignsView() {
  const { currentUser, showToast } = useStore();
  const isAdmin = currentUser?.role === 'admin';

  const [banners, setBanners] = useState<HeroBannerDto[]>([]);
  const [campaigns, setCampaigns] = useState<SiteCampaignDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Banner modal
  const [isBannerModalOpen, setIsBannerModalOpen] = useState(false);
  const [bannerForm, setBannerForm] = useState(EMPTY_BANNER_FORM);
  const [isSavingBanner, setIsSavingBanner] = useState(false);
  const [isUploadingBannerImg, setIsUploadingBannerImg] = useState(false);

  // Campaign modal
  const [isCampaignModalOpen, setIsCampaignModalOpen] = useState(false);
  const [campaignForm, setCampaignForm] = useState(EMPTY_CAMPAIGN_FORM);
  const [isSavingCampaign, setIsSavingCampaign] = useState(false);
  const [isUploadingCampaignImg, setIsUploadingCampaignImg] = useState(false);

  // Registrations modal
  const [activeRegistrationsCampaign, setActiveRegistrationsCampaign] =
    useState<SiteCampaignDto | null>(null);
  const [registrations, setRegistrations] = useState<RegistrationRow[]>([]);
  const [isLoadingRegs, setIsLoadingRegs] = useState(false);
  const [isPickingWinner, setIsPickingWinner] = useState(false);

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    try {
      const [bRes, cRes] = await Promise.all([
        fetch('/api/admin/banners', { cache: 'no-store' }),
        fetch('/api/admin/campaigns', { cache: 'no-store' }),
      ]);
      const bJson = (await bRes.json()) as { ok: boolean; banners?: HeroBannerDto[] };
      const cJson = (await cRes.json()) as { ok: boolean; campaigns?: SiteCampaignDto[] };
      if (bRes.ok && bJson.ok && bJson.banners) setBanners(bJson.banners);
      if (cRes.ok && cJson.ok && cJson.campaigns) setCampaigns(cJson.campaigns);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      loadAll();
    }
  }, [isAdmin, loadAll]);

  const uploadImage = async (
    file: File,
    onUrl: (url: string) => void,
    setBusy: (v: boolean) => void
  ) => {
    setBusy(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = (await res.json()) as { ok: boolean; url?: string; message?: string };
      if (!res.ok || !data.ok || !data.url) {
        showToast(data.message || 'No se pudo subir la imagen');
        return;
      }
      onUrl(data.url);
      showToast('Imagen subida correctamente');
    } catch {
      showToast('Error al subir imagen');
    } finally {
      setBusy(false);
    }
  };

  // --- BANNERS HANDLERS ---
  const openCreateBanner = () => {
    setBannerForm({ ...EMPTY_BANNER_FORM, sortOrder: banners.length });
    setIsBannerModalOpen(true);
  };

  const openEditBanner = (b: HeroBannerDto) => {
    setBannerForm({
      id: b.id,
      kicker: b.kicker,
      headline: b.headline,
      subheadline: b.subheadline,
      ctaLabel: b.ctaLabel,
      filterCategory: b.filterCategory,
      targetUrl: b.targetUrl,
      imageUrl: b.imageUrl,
      accentColor: b.accentColor,
      sortOrder: b.sortOrder,
      isActive: b.isActive,
      startsAt: b.startsAt ? b.startsAt.slice(0, 16) : '',
      endsAt: b.endsAt ? b.endsAt.slice(0, 16) : '',
    });
    setIsBannerModalOpen(true);
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingBanner(true);
    try {
      const isEdit = Boolean(bannerForm.id);
      const url = isEdit
        ? `/api/admin/banners/${encodeURIComponent(bannerForm.id)}`
        : '/api/admin/banners';
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...bannerForm,
          startsAt: bannerForm.startsAt ? new Date(bannerForm.startsAt).toISOString() : null,
          endsAt: bannerForm.endsAt ? new Date(bannerForm.endsAt).toISOString() : null,
        }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !data.ok) {
        showToast(data.message || 'Error guardando banner');
        return;
      }
      showToast(isEdit ? 'Banner actualizado' : 'Banner creado en el Hero');
      setIsBannerModalOpen(false);
      loadAll();
    } finally {
      setIsSavingBanner(false);
    }
  };

  const toggleBannerActive = async (b: HeroBannerDto) => {
    const res = await fetch(`/api/admin/banners/${encodeURIComponent(b.id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !b.isActive }),
    });
    if (res.ok) {
      showToast(!b.isActive ? 'Banner activado' : 'Banner pausado');
      loadAll();
    }
  };

  const deleteBanner = async (id: string) => {
    if (!window.confirm('¿Eliminar este banner de forma permanente?')) return;
    try {
      const res = await fetch(`/api/admin/banners/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        showToast('Banner eliminado');
        loadAll();
      } else {
        showToast('No pudimos eliminar el banner');
      }
    } catch {
      showToast('Error de conexión al eliminar el banner');
    }
  };

  // --- CAMPAIGNS HANDLERS ---
  const openCreateCampaign = (presetType: 'modal' | 'alert' | 'raffle' = 'raffle') => {
    setCampaignForm({
      ...EMPTY_CAMPAIGN_FORM,
      type: presetType,
      badge:
        presetType === 'raffle'
          ? 'SORTEO OFICIAL'
          : presetType === 'alert'
            ? 'AVISO IMPORTANTE'
            : 'PROMO ESPECIAL',
      ctaLabel:
        presetType === 'raffle'
          ? 'Participar del sorteo'
          : presetType === 'alert'
            ? 'Ver ofertas'
            : 'Aprovechar ahora',
      allowRegistration: presetType === 'raffle',
    });
    setIsCampaignModalOpen(true);
  };

  const openEditCampaign = (c: SiteCampaignDto) => {
    setCampaignForm({
      id: c.id,
      type: c.type,
      badge: c.badge,
      title: c.title,
      subtitle: c.subtitle,
      bodyText: c.bodyText,
      imageUrl: c.imageUrl,
      ctaLabel: c.ctaLabel,
      ctaUrl: c.ctaUrl,
      accentColor: c.accentColor,
      isActive: c.isActive,
      showOnce: c.showOnce,
      allowRegistration: c.allowRegistration,
      requireInstagram: c.requireInstagram,
      requirePhone: c.requirePhone,
      prizeSummary: c.prizeSummary,
      startsAt: c.startsAt ? c.startsAt.slice(0, 16) : '',
      endsAt: c.endsAt ? c.endsAt.slice(0, 16) : '',
    });
    setIsCampaignModalOpen(true);
  };

  const handleSaveCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingCampaign(true);
    try {
      const isEdit = Boolean(campaignForm.id);
      const url = isEdit
        ? `/api/admin/campaigns/${encodeURIComponent(campaignForm.id)}`
        : '/api/admin/campaigns';
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...campaignForm,
          startsAt: campaignForm.startsAt ? new Date(campaignForm.startsAt).toISOString() : null,
          endsAt: campaignForm.endsAt ? new Date(campaignForm.endsAt).toISOString() : null,
        }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !data.ok) {
        showToast(data.message || 'Error guardando campaña');
        return;
      }
      showToast(isEdit ? 'Campaña actualizada' : 'Campaña creada');
      setIsCampaignModalOpen(false);
      loadAll();
    } finally {
      setIsSavingCampaign(false);
    }
  };

  const toggleCampaignActive = async (c: SiteCampaignDto) => {
    const res = await fetch(`/api/admin/campaigns/${encodeURIComponent(c.id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !c.isActive }),
    });
    if (res.ok) {
      showToast(!c.isActive ? 'Campaña activada en el sitio' : 'Campaña pausada');
      loadAll();
    }
  };

  const deleteCampaign = async (id: string) => {
    if (!window.confirm('¿Eliminar esta campaña y sus datos asociados?')) return;
    try {
      const res = await fetch(`/api/admin/campaigns/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        showToast('Campaña eliminada');
        loadAll();
      } else {
        showToast('No pudimos eliminar la campaña');
      }
    } catch {
      showToast('Error de conexión al eliminar la campaña');
    }
  };

  // --- REGISTRATIONS / RAFFLE WINNER ---
  const openRegistrations = async (c: SiteCampaignDto) => {
    setActiveRegistrationsCampaign(c);
    setIsLoadingRegs(true);
    try {
      const res = await fetch(`/api/admin/campaigns/${encodeURIComponent(c.id)}/registrations`, {
        cache: 'no-store',
      });
      const data = (await res.json()) as { ok: boolean; registrations?: RegistrationRow[] };
      if (res.ok && data.ok && data.registrations) {
        setRegistrations(data.registrations);
      }
    } finally {
      setIsLoadingRegs(false);
    }
  };

  const pickRandomWinner = async () => {
    if (!activeRegistrationsCampaign) return;
    setIsPickingWinner(true);
    try {
      const res = await fetch(
        `/api/admin/campaigns/${encodeURIComponent(activeRegistrationsCampaign.id)}/registrations`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'pick-winner' }),
        }
      );
      const data = (await res.json()) as { ok: boolean; winner?: RegistrationRow; message?: string };
      if (!res.ok || !data.ok || !data.winner) {
        showToast(data.message || 'No se pudo sortear ganador');
        return;
      }
      showToast(`¡Ganador elegido: ${data.winner.name}!`);
      openRegistrations(activeRegistrationsCampaign);
    } finally {
      setIsPickingWinner(false);
    }
  };

  const exportRegistrationsCsv = () => {
    if (!activeRegistrationsCampaign || registrations.length === 0) return;
    const header = 'Nombre,Email,WhatsApp,Instagram,Departamento,Ganador,Fecha\n';
    const rows = registrations
      .map((r) =>
        [
          csvCell(r.name),
          csvCell(r.email),
          csvCell(r.phone),
          csvCell(r.instagram),
          csvCell(r.department),
          r.isWinner ? 'SI' : 'NO',
          new Date(r.createdAt).toLocaleDateString('es-UY'),
        ].join(',')
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inscriptos_${activeRegistrationsCampaign.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminPageShell
      title="Banners Dinámicos, Alertas y Sorteos"
      subtitle="Controlá los banners del Hero principal, barras de alerta, ventanas emergentes y sorteos con registro en la web pública."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={openCreateBanner}>
            <Plus className="w-4 h-4" />
            Nuevo Banner Hero
          </Button>
          <Button type="button" variant="celeste" size="sm" onClick={() => openCreateCampaign('raffle')}>
            <Gift className="w-4 h-4" />
            Nuevo Sorteo / Ventana
          </Button>
        </div>
      }
    >
      {isLoading ? (
        <div className="bg-white rounded-[10px] p-12 text-center text-sm text-[#52606D] flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-[#0284C7]" />
          Cargando configuración de banners y campañas...
        </div>
      ) : (
        <Tabs defaultValue="banners" className="space-y-4">
          <TabsList>
            <TabsTrigger value="banners">
              <Layers className="w-3.5 h-3.5" />
              Banners del Hero ({banners.length})
            </TabsTrigger>
            <TabsTrigger value="campaigns">
              <Gift className="w-3.5 h-3.5" />
              Alertas, Ventanas y Sorteos ({campaigns.length})
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: HERO BANNERS */}
          <TabsContent value="banners" className="space-y-4">
            {banners.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center space-y-3">
                  <ImageIcon className="w-10 h-10 text-[#CBD5E1] mx-auto" />
                  <p className="text-sm font-semibold text-[#0B0D10]">
                    Aún no cargaste banners dinámicos en la base de datos
                  </p>
                  <p className="text-xs text-[#52606D] max-w-[48ch] mx-auto">
                    Mientras tanto la tienda muestra los banners por defecto. Agregá uno para controlar imagen, textos, botón y orden desde acá.
                  </p>
                  <Button type="button" size="sm" onClick={openCreateBanner}>
                    <Plus className="w-4 h-4" />
                    Crear primer banner del Hero
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {banners.map((b) => (
                  <Card key={b.id} className="overflow-hidden">
                    <div className="relative h-40 bg-[#0B0D10]">
                      {sanitizeImageUrl(b.imageUrl) && (
                        <img
                          src={sanitizeImageUrl(b.imageUrl)}
                          alt={b.headline}
                          className="w-full h-full object-cover opacity-80"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                      <div className="absolute top-3 left-3 flex items-center gap-2">
                        <Badge variant={b.isActive ? 'success' : 'outline'}>
                          {b.isActive ? 'Activo en Hero' : 'Pausado'}
                        </Badge>
                        <Badge variant="dark">Orden #{b.sortOrder}</Badge>
                      </div>
                      <div className="absolute bottom-3 left-3 right-3 text-white">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#24B3F0]">
                          {b.kicker}
                        </p>
                        <p className="font-display text-lg font-bold leading-tight truncate">
                          {b.headline}
                        </p>
                      </div>
                    </div>
                    <CardContent className="p-4 flex items-center justify-between gap-3">
                      <div className="text-xs text-[#52606D] min-w-0">
                        <p className="truncate font-medium text-[#0B0D10]">{b.subheadline || 'Sin subtítulo'}</p>
                        <p className="text-[11px]">
                          Botón: <strong>{b.ctaLabel}</strong> · Categoría: <strong>{b.filterCategory}</strong>
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => toggleBannerActive(b)}
                          title={b.isActive ? 'Pausar banner' : 'Activar banner'}
                        >
                          {b.isActive ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => openEditBanner(b)}
                          title="Editar banner"
                        >
                          <Edit3 className="w-4 h-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => deleteBanner(b.id)}
                          title="Eliminar banner"
                          className="text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* TAB 2: ALERTS, MODALS & RAFFLES */}
          <TabsContent value="campaigns" className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" size="sm" variant="celeste" onClick={() => openCreateCampaign('raffle')}>
                <Gift className="w-4 h-4" />
                + Crear Sorteo con Registro
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => openCreateCampaign('modal')}>
                <Sparkles className="w-4 h-4" />
                + Crear Ventana Emergente
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => openCreateCampaign('alert')}>
                <Bell className="w-4 h-4" />
                + Crear Alerta Superior
              </Button>
            </div>

            {campaigns.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center space-y-3">
                  <Gift className="w-10 h-10 text-[#CBD5E1] mx-auto" />
                  <p className="text-sm font-semibold text-[#0B0D10]">
                    No hay alertas, ventanas ni sorteos configurados todavía
                  </p>
                  <p className="text-xs text-[#52606D] max-w-[50ch] mx-auto">
                    Creá un sorteo para que los visitantes se anoten con su email, WhatsApp e Instagram, o una barra de alerta superior para avisar promos del día.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {campaigns.map((c) => (
                  <Card key={c.id}>
                    <CardHeader className="pb-2">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={c.isActive ? 'success' : 'outline'}>
                            {c.isActive ? 'Activa' : 'Pausada'}
                          </Badge>
                          <Badge variant="default">
                            {c.type === 'raffle'
                              ? 'Sorteo con registro'
                              : c.type === 'alert'
                                ? 'Alerta superior'
                                : 'Ventana emergente'}
                          </Badge>
                          <span className="text-xs font-bold text-[#0284C7]">{c.badge}</span>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {c.allowRegistration && (
                            <Button
                              type="button"
                              size="sm"
                              variant="secondary"
                              onClick={() => openRegistrations(c)}
                            >
                              <Users className="w-3.5 h-3.5" />
                              Inscriptos ({c.registrationsCount ?? 0})
                            </Button>
                          )}
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            onClick={() => toggleCampaignActive(c)}
                            title={c.isActive ? 'Pausar' : 'Activar'}
                          >
                            {c.isActive ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </Button>
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            onClick={() => openEditCampaign(c)}
                            title="Editar"
                          >
                            <Edit3 className="w-4 h-4" />
                          </Button>
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            onClick={() => deleteCampaign(c.id)}
                            title="Eliminar"
                            className="text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      <CardTitle className="text-base pt-1">{c.title}</CardTitle>
                      {c.subtitle && <CardDescription>{c.subtitle}</CardDescription>}
                    </CardHeader>
                    <CardContent className="flex flex-col sm:flex-row gap-4 items-start">
                      {c.imageUrl && sanitizeImageUrl(c.imageUrl) && (
                        <img
                          src={sanitizeImageUrl(c.imageUrl)}
                          alt={c.title}
                          className="w-28 h-20 object-cover rounded-[6px] border border-[#E2E8F0] shrink-0"
                        />
                      )}
                      <div className="text-xs text-[#52606D] space-y-1 flex-1">
                        {c.prizeSummary && (
                          <p className="text-[#0B0D10] font-semibold">
                            Premio: {c.prizeSummary}
                          </p>
                        )}
                        {c.bodyText && <p className="line-clamp-2">{c.bodyText}</p>}
                        <p className="text-[11px]">
                          Botón: <strong>{c.ctaLabel}</strong> ·{' '}
                          {c.showOnce ? 'Se muestra 1 vez por visitante' : 'Se muestra siempre que esté activa'}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}

      {/* BANNER MODAL */}
      <Dialog open={isBannerModalOpen} onOpenChange={setIsBannerModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogTitle className="mb-3">
            {bannerForm.id ? 'Editar Banner del Hero' : 'Nuevo Banner del Hero'}
          </DialogTitle>
          <form onSubmit={handleSaveBanner} className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 block">
                <span className="font-semibold text-[#0B0D10]">Kicker (texto superior)</span>
                <input
                  type="text"
                  value={bannerForm.kicker}
                  onChange={(e) => setBannerForm((p) => ({ ...p, kicker: e.target.value }))}
                  className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1]"
                />
              </label>
              <label className="space-y-1 block">
                <span className="font-semibold text-[#0B0D10]">Orden en el carrusel</span>
                <input
                  type="number"
                  value={bannerForm.sortOrder}
                  onChange={(e) => setBannerForm((p) => ({ ...p, sortOrder: Number(e.target.value) }))}
                  className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1]"
                />
              </label>
            </div>

            <label className="space-y-1 block">
              <span className="font-semibold text-[#0B0D10]">Título principal (Headline) *</span>
              <input
                type="text"
                required
                value={bannerForm.headline}
                onChange={(e) => setBannerForm((p) => ({ ...p, headline: e.target.value }))}
                placeholder="Ej: CAMISETAS DE FÚTBOL · HASTA 25% OFF"
                className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1]"
              />
            </label>

            <label className="space-y-1 block">
              <span className="font-semibold text-[#0B0D10]">Subtítulo</span>
              <textarea
                rows={2}
                value={bannerForm.subheadline}
                onChange={(e) => setBannerForm((p) => ({ ...p, subheadline: e.target.value }))}
                placeholder="Ej: Versión Jugador, Hincha y Retro. Stock en Montevideo · Envío por DAC"
                className="w-full p-2.5 rounded-[6px] border border-[#CBD5E1]"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 block">
                <span className="font-semibold text-[#0B0D10]">Texto del botón (CTA)</span>
                <input
                  type="text"
                  value={bannerForm.ctaLabel}
                  onChange={(e) => setBannerForm((p) => ({ ...p, ctaLabel: e.target.value }))}
                  className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1]"
                />
              </label>
              <label className="space-y-1 block">
                <span className="font-semibold text-[#0B0D10]">Categoría al hacer clic</span>
                <select
                  value={bannerForm.filterCategory}
                  onChange={(e) => setBannerForm((p) => ({ ...p, filterCategory: e.target.value }))}
                  className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] bg-white"
                >
                  <option value="todos">Todas / Ofertas</option>
                  <option value="futbol-uruguayo">Fútbol Uruguayo</option>
                  <option value="selecciones">Selecciones</option>
                  <option value="clubes-europeos">Clubes Europeos</option>
                  <option value="retro">Retro</option>
                </select>
              </label>
            </div>

            <div className="space-y-1.5">
              <span className="font-semibold text-[#0B0D10] block">Imagen del Banner *</span>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  required
                  value={bannerForm.imageUrl}
                  onChange={(e) => setBannerForm((p) => ({ ...p, imageUrl: e.target.value }))}
                  placeholder="/images/... o https://..."
                  className="flex-1 h-9 px-3 rounded-[6px] border border-[#CBD5E1]"
                />
                <label className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-[6px] border border-[#CBD5E1] bg-[#F8FAFC] hover:bg-[#F1F5F9] cursor-pointer font-semibold">
                  {isUploadingBannerImg ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5 text-[#0284C7]" />
                  )}
                  Subir foto
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        uploadImage(
                          f,
                          (url) => setBannerForm((p) => ({ ...p, imageUrl: url })),
                          setIsUploadingBannerImg
                        );
                      }
                    }}
                  />
                </label>
              </div>
            </div>

            <label className="flex items-center gap-2 pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={bannerForm.isActive}
                onChange={(e) => setBannerForm((p) => ({ ...p, isActive: e.target.checked }))}
              />
              <span className="font-semibold text-[#0B0D10]">Mostrar este banner activo en el Hero</span>
            </label>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
              <Button type="button" variant="outline" onClick={() => setIsBannerModalOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isSavingBanner}>
                {isSavingBanner && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Guardar Banner
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* CAMPAIGN / RAFFLE MODAL */}
      <Dialog open={isCampaignModalOpen} onOpenChange={setIsCampaignModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogTitle className="mb-3">
            {campaignForm.id ? 'Editar Alerta / Ventana / Sorteo' : 'Nueva Alerta, Ventana o Sorteo'}
          </DialogTitle>
          <form onSubmit={handleSaveCampaign} className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 block">
                <span className="font-semibold text-[#0B0D10]">Tipo de elemento</span>
                <select
                  value={campaignForm.type}
                  onChange={(e) => {
                    const t = e.target.value as 'modal' | 'alert' | 'raffle';
                    setCampaignForm((p) => ({
                      ...p,
                      type: t,
                      allowRegistration: t === 'raffle' ? true : p.allowRegistration,
                    }));
                  }}
                  className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] bg-white"
                >
                  <option value="raffle">Sorteo (ventana con formulario de registro)</option>
                  <option value="modal">Ventana emergente (promo / aviso)</option>
                  <option value="alert">Barra de alerta superior</option>
                </select>
              </label>
              <label className="space-y-1 block">
                <span className="font-semibold text-[#0B0D10]">Etiqueta / Badge</span>
                <input
                  type="text"
                  value={campaignForm.badge}
                  onChange={(e) => setCampaignForm((p) => ({ ...p, badge: e.target.value }))}
                  placeholder="Ej: SORTEO OFICIAL"
                  className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1]"
                />
              </label>
            </div>

            <label className="space-y-1 block">
              <span className="font-semibold text-[#0B0D10]">Título *</span>
              <input
                type="text"
                required
                value={campaignForm.title}
                onChange={(e) => setCampaignForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="Ej: ¡Ganá la nueva camiseta de Uruguay 2026!"
                className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1]"
              />
            </label>

            <label className="space-y-1 block">
              <span className="font-semibold text-[#0B0D10]">Subtítulo</span>
              <input
                type="text"
                value={campaignForm.subtitle}
                onChange={(e) => setCampaignForm((p) => ({ ...p, subtitle: e.target.value }))}
                placeholder="Ej: Anotate gratis en 15 segundos"
                className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1]"
              />
            </label>

            <label className="space-y-1 block">
              <span className="font-semibold text-[#0B0D10]">Descripción / Bases / Texto</span>
              <textarea
                rows={3}
                value={campaignForm.bodyText}
                onChange={(e) => setCampaignForm((p) => ({ ...p, bodyText: e.target.value }))}
                placeholder="Detalles del sorteo, fecha límite, condiciones o promo..."
                className="w-full p-2.5 rounded-[6px] border border-[#CBD5E1]"
              />
            </label>

            {campaignForm.type === 'raffle' && (
              <label className="space-y-1 block">
                <span className="font-semibold text-[#0B0D10]">Premio del sorteo</span>
                <input
                  type="text"
                  value={campaignForm.prizeSummary}
                  onChange={(e) => setCampaignForm((p) => ({ ...p, prizeSummary: e.target.value }))}
                  placeholder="Ej: 1 Camiseta Uruguay Titular 2026 (talle a elección)"
                  className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1]"
                />
              </label>
            )}

            <div className="space-y-1.5">
              <span className="font-semibold text-[#0B0D10] block">Imagen (opcional, recomendada para ventanas/sorteos)</span>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={campaignForm.imageUrl}
                  onChange={(e) => setCampaignForm((p) => ({ ...p, imageUrl: e.target.value }))}
                  placeholder="/images/... o https://..."
                  className="flex-1 h-9 px-3 rounded-[6px] border border-[#CBD5E1]"
                />
                <label className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-[6px] border border-[#CBD5E1] bg-[#F8FAFC] hover:bg-[#F1F5F9] cursor-pointer font-semibold">
                  {isUploadingCampaignImg ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5 text-[#0284C7]" />
                  )}
                  Subir foto
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        uploadImage(
                          f,
                          (url) => setCampaignForm((p) => ({ ...p, imageUrl: url })),
                          setIsUploadingCampaignImg
                        );
                      }
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 block">
                <span className="font-semibold text-[#0B0D10]">Texto del botón</span>
                <input
                  type="text"
                  value={campaignForm.ctaLabel}
                  onChange={(e) => setCampaignForm((p) => ({ ...p, ctaLabel: e.target.value }))}
                  className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1]"
                />
              </label>
              <label className="space-y-1 block">
                <span className="font-semibold text-[#0B0D10]">Link opcional (si no usa registro)</span>
                <input
                  type="text"
                  value={campaignForm.ctaUrl}
                  onChange={(e) => setCampaignForm((p) => ({ ...p, ctaUrl: e.target.value }))}
                  placeholder="/#catalogo-camisetas"
                  className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1]"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[#F1F5F9]">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={campaignForm.isActive}
                  onChange={(e) => setCampaignForm((p) => ({ ...p, isActive: e.target.checked }))}
                />
                <span>Activa en el sitio público</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={campaignForm.showOnce}
                  onChange={(e) => setCampaignForm((p) => ({ ...p, showOnce: e.target.checked }))}
                />
                <span>Recordar si el usuario la cerró</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={campaignForm.allowRegistration}
                  onChange={(e) =>
                    setCampaignForm((p) => ({ ...p, allowRegistration: e.target.checked }))
                  }
                />
                <span>Incluir formulario de registro</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={campaignForm.requireInstagram}
                  onChange={(e) =>
                    setCampaignForm((p) => ({ ...p, requireInstagram: e.target.checked }))
                  }
                />
                <span>Pedir Instagram obligatorio</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
              <Button type="button" variant="outline" onClick={() => setIsCampaignModalOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isSavingCampaign}>
                {isSavingCampaign && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Guardar Campaña
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* REGISTRATIONS & RAFFLE WINNER MODAL */}
      <Dialog
        open={Boolean(activeRegistrationsCampaign)}
        onOpenChange={(open) => {
          if (!open) setActiveRegistrationsCampaign(null);
        }}
      >
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogTitle className="pr-8">
            Participantes: {activeRegistrationsCampaign?.title}
          </DialogTitle>
          <div className="flex flex-wrap items-center justify-between gap-2 my-3">
            <span className="text-xs text-[#52606D]">
              Total registrados: <strong className="text-[#0B0D10]">{registrations.length}</strong>
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={exportRegistrationsCsv}
                disabled={registrations.length === 0}
              >
                <Download className="w-3.5 h-3.5" />
                Exportar CSV
              </Button>
              <Button
                type="button"
                size="sm"
                variant="celeste"
                onClick={pickRandomWinner}
                disabled={isPickingWinner || registrations.length === 0}
              >
                {isPickingWinner ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Award className="w-3.5 h-3.5" />
                )}
                Elegir Ganador al Azar
              </Button>
            </div>
          </div>

          {isLoadingRegs ? (
            <div className="py-10 text-center text-xs text-[#52606D] flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#0284C7]" />
              Cargando inscriptos...
            </div>
          ) : registrations.length === 0 ? (
            <p className="py-10 text-center text-xs text-[#52606D]">
              Todavía no hay personas registradas en esta campaña.
            </p>
          ) : (
            <div className="overflow-x-auto border border-[#E2E8F0] rounded-[8px]">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#52606D]">
                    <th className="px-3 py-2 font-bold">Nombre</th>
                    <th className="px-3 py-2 font-bold">Email</th>
                    <th className="px-3 py-2 font-bold">WhatsApp</th>
                    <th className="px-3 py-2 font-bold">Instagram</th>
                    <th className="px-3 py-2 font-bold">Depto.</th>
                    <th className="px-3 py-2 font-bold">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {registrations.map((r) => (
                    <tr key={r.id} className={r.isWinner ? 'bg-[#DCFCE7]/50' : ''}>
                      <td className="px-3 py-2 font-semibold text-[#0B0D10]">{r.name}</td>
                      <td className="px-3 py-2 text-[#52606D]">{r.email}</td>
                      <td className="px-3 py-2 tabular-nums">{r.phone || '—'}</td>
                      <td className="px-3 py-2 text-[#0284C7]">{r.instagram || '—'}</td>
                      <td className="px-3 py-2">{r.department}</td>
                      <td className="px-3 py-2">
                        {r.isWinner ? (
                          <Badge variant="success">Ganador/a</Badge>
                        ) : (
                          <span className="text-[#64748B]">Participante</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminPageShell>
  );
}
