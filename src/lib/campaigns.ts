// ./src/lib/campaigns.ts
import { prisma } from './prisma';

export interface HeroBannerDto {
  id: string;
  kicker: string;
  headline: string;
  subheadline: string;
  ctaLabel: string;
  filterCategory: string;
  targetUrl: string;
  imageUrl: string;
  accentColor: string;
  sortOrder: number;
  isActive: boolean;
  startsAt: string | null;
  endsAt: string | null;
}

export interface SiteCampaignDto {
  id: string;
  type: 'modal' | 'alert' | 'raffle';
  badge: string;
  title: string;
  subtitle: string;
  bodyText: string;
  imageUrl: string;
  ctaLabel: string;
  ctaUrl: string;
  accentColor: string;
  isActive: boolean;
  showOnce: boolean;
  allowRegistration: boolean;
  requireInstagram: boolean;
  requirePhone: boolean;
  prizeSummary: string;
  startsAt: string | null;
  endsAt: string | null;
  registrationsCount?: number;
}

export async function getActiveHeroBanners(): Promise<HeroBannerDto[]> {
  try {
    const now = new Date();
    const rows = await prisma.heroBanner.findMany({
      where: {
        isActive: true,
        AND: [
          { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
          { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
        ],
      },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    });

    return rows.map((b) => ({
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
      startsAt: b.startsAt ? b.startsAt.toISOString() : null,
      endsAt: b.endsAt ? b.endsAt.toISOString() : null,
    }));
  } catch (err) {
    console.error('[GOLTEX campaigns] Error cargando banners del hero:', err);
    return [];
  }
}

export async function getActiveSiteCampaigns(): Promise<SiteCampaignDto[]> {
  try {
    const now = new Date();
    const rows = await prisma.siteCampaign.findMany({
      where: {
        isActive: true,
        AND: [
          { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
          { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
        ],
      },
      orderBy: { createdAt: 'desc' },
    });

    return rows.map((c) => ({
      id: c.id,
      type: (c.type === 'alert' || c.type === 'raffle' ? c.type : 'modal') as 'modal' | 'alert' | 'raffle',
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
      startsAt: c.startsAt ? c.startsAt.toISOString() : null,
      endsAt: c.endsAt ? c.endsAt.toISOString() : null,
    }));
  } catch (err) {
    console.error('[GOLTEX campaigns] Error cargando campañas activas:', err);
    return [];
  }
}
