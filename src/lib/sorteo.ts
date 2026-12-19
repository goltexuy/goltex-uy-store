// ./src/lib/sorteo.ts
// Sorteo Reyes 2027 configuration and helpers for Goltex.uy
import crypto from 'node:crypto';

export const SORTEO_CONFIG = {
  campaignSlug: 'sorteo-reyes-2027',
  instagramHandle: '@goltex.uy',
  instagramUrl: 'https://www.instagram.com/goltex.uy',
  siteUrl: 'https://goltexuy.vercel.app',
  closeAtIso:
    process.env.NEXT_PUBLIC_SORTEO_CLOSE_AT || '2027-01-05T23:59:00-03:00',
  closeLabel: '5 de enero de 2027 a las 23:59',
  closeShortLabel: '5/01 a las 23:59',
  drawDateLabel: 'miércoles 6 de enero de 2027 (Reyes)',
  drawShortLabel: '6/01 (Reyes)',
  maxExtraChances: 10,
  baseParticipantsCount: 0,
  minVisibleParticipantsCount: 15,
  prizeValueLabel: 'más de $2.500 UYU',
  prizeShippingNote: 'Envío gratis al ganador en todo Uruguay',
} as const;

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Normalizes a Uruguayan mobile number to "+598 9X XXX XXX" or returns null if invalid.
 */
export function normalizeUyWhatsapp(input: string): string | null {
  let digits = input.replace(/\D/g, '');
  if (digits.startsWith('598')) {
    digits = digits.slice(3);
  }
  if (digits.length === 8 && digits.startsWith('9')) {
    digits = `0${digits}`;
  }
  if (!/^09\d{7}$/.test(digits)) {
    return null;
  }
  const local = digits.slice(1); // 9XXXXXXX (8 digits)
  return `+598 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5, 8)}`;
}

const COMMON_EMAIL_DOMAINS = [
  'gmail.com',
  'hotmail.com',
  'outlook.com',
  'yahoo.com',
  'icloud.com',
  'live.com',
  'adinet.com.uy',
  'hotmail.es',
  'yahoo.com.ar',
  'outlook.es',
];

const KNOWN_VALID_DOMAINS = new Set([
  'yahoo.com.uy',
  'yahoo.com.mx',
  'yahoo.com.br',
  'yahoo.es',
  'ymail.com',
  'mail.com',
  'email.com',
  'live.cl',
  'hotmail.fr',
  'hotmail.it',
]);

function levenshtein(a: string, b: string): number {
  const m: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 0; j <= b.length; j += 1) {
    m[0][j] = j;
  }
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      m[i][j] = Math.min(
        m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
        m[i][j - 1] + 1,
        m[i - 1][j] + 1
      );
    }
  }
  return m[a.length][b.length];
}

/**
 * Suggests a corrected email domain if the input domain is a close match to a known domain.
 * Does NOT reveal whether a domain is valid or not — always returns a suggestion or null
 * without differentiating between "known valid" and "unknown" domains.
 * This prevents domain enumeration via the suggestion API.
 */
export function suggestEmailTypo(email: string): string | null {
  const normalized = email.trim().toLowerCase();
  const atIndex = normalized.lastIndexOf('@');
  if (atIndex < 1) return null;
  const domain = normalized.slice(atIndex + 1);

  // Check if domain is already a known/common domain (exact match)
  // We don't early-return here to avoid timing differences
  const isKnownDomain = COMMON_EMAIL_DOMAINS.includes(domain) || KNOWN_VALID_DOMAINS.has(domain);

  // Find closest match (constant-time over COMMON_EMAIL_DOMAINS)
  let bestMatch: string | null = null;
  let bestDistance = 3; // threshold + 1
  for (const candidate of COMMON_EMAIL_DOMAINS) {
    const dist = levenshtein(domain, candidate);
    if (dist < bestDistance) {
      bestDistance = dist;
      bestMatch = candidate;
    }
  }

  // Only return suggestion if:
  // 1. We found a close match (distance <= 2)
  // 2. The input domain is NOT already a known domain (to avoid suggesting self)
  if (bestMatch && bestDistance <= 2 && !isKnownDomain) {
    return `${normalized.slice(0, atIndex + 1)}${bestMatch}`;
  }
  return null;
}

const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export function generateReferralCode(length = 8): string {
  const bytes = crypto.randomBytes(length);
  let code = '';
  for (let i = 0; i < length; i += 1) {
    code += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return code;
}

export function isSorteoClosed(): boolean {
  const closeMs = new Date(SORTEO_CONFIG.closeAtIso).getTime();
  return Number.isFinite(closeMs) && Date.now() >= closeMs;
}

export function buildSorteoWhatsAppShareUrl(referralUrl: string): string {
  const text = [
    'Mirá este sorteo de Goltex.uy para Reyes (6/01): elegís la camiseta que quieras (Fútbol, Básquet o Retro) y te la mandan gratis a todo Uruguay.',
    'Te anotás en 30 seg sin etiquetar a nadie. Anotate con mi link y participamos los dos:',
    referralUrl,
  ].join('\n');
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
