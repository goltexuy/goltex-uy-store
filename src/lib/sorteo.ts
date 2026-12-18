// ./src/lib/sorteo.ts
// Sorteo Reyes 2027 configuration and helpers for Goltex.uy

export const SORTEO_CONFIG = {
  campaignSlug: 'sorteo-reyes-2027',
  closeAtIso: '2027-01-05T23:59:59-03:00',
  drawShortLabel: '6 de enero',
  drawDateLabel: '6 de enero de 2027',
  closeLabel: '5 de enero de 2027 a las 23:59 (hora UY)',
  closeShortLabel: '5 de enero de 2027',
  instagramHandle: '@goltex.uy',
  instagramUrl: 'https://instagram.com/goltex.uy',
  siteUrl: 'https://goltexuy.vercel.app',
  prizeValueLabel: '$U 8.990',
  minVisibleParticipantsCount: 1,
  maxExtraChances: 10,
  baseParticipantsCount: 0,
} as const;

export function isSorteoClosed(): boolean {
  try {
    return Date.now() >= new Date(SORTEO_CONFIG.closeAtIso).getTime();
  } catch {
    return false;
  }
}

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeUyWhatsapp(value: string): string | null {
  const digits = value.replace(/\D/g, '');
  // Uruguayan mobile: 8 digits starting with 9, optionally prefixed with 598 or 0
  let normalized = digits;
  if (normalized.startsWith('598')) normalized = normalized.slice(3);
  if (normalized.startsWith('0')) normalized = normalized.slice(1);
  if (/^9\d{7}$/.test(normalized)) return `+598 ${normalized}`;
  return null;
}

export function suggestEmailTypo(email: string): string | null {
  const trimmed = email.trim().toLowerCase();
  if (!trimmed.includes('@')) return null;
  const [local, domain] = trimmed.split('@');
  const commonDomains: Record<string, string> = {
    'gmail.con': 'gmail.com',
    'gmai.com': 'gmail.com',
    'gmal.com': 'gmail.com',
    'gmail.co': 'gmail.com',
    'gamil.com': 'gmail.com',
    'hotmail.con': 'hotmail.com',
    'hotmail.cmo': 'hotmail.com',
    'outlook.con': 'outlook.com',
    'yahoo.con': 'yahoo.com',
    'yahoo.cm': 'yahoo.com',
  };
  const suggested = commonDomains[domain];
  if (!suggested) return null;
  return `${local}@${suggested}`;
}

export function buildSorteoWhatsAppShareUrl(referralUrl: string): string {
  const text = `¡Quiero participar en el Sorteo Reyes 2027 de Goltex.uy! Anotate gratis y ganá una camiseta a elección con envío gratis a todo Uruguay. Mi link: ${referralUrl}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
