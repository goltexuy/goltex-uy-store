// ./src/utils/instagramImport.ts

export interface ParsedInstagramFollower {
  username: string;
  followedAtLabel: string;
  followedAt: Date | null;
}

export interface InstagramImportSummary {
  totalFollowers: number;
  newLast7Days: number;
  newLast30Days: number;
  periodLabel: string;
  sourceFormat: 'html' | 'json' | 'txt';
  sampleFollowers: ParsedInstagramFollower[];
  summaryNote: string;
}

const MONTH_MAP: Record<string, number> = {
  ene: 0,
  jan: 0,
  feb: 1,
  mar: 2,
  abr: 3,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  ago: 7,
  aug: 7,
  sep: 8,
  set: 8,
  oct: 9,
  nov: 10,
  dic: 11,
  dec: 11,
};

const MONTH_NAMES_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const DATE_LINE_RE =
  /^([a-záéíóú]{3})\s+(\d{1,2}),\s+(\d{4})(?:\s+(\d{1,2}):(\d{2})\s*(am|pm)?)?$/i;

const USERNAME_RE = /^[a-zA-Z0-9._]{1,40}$/;

function parseInstagramDateLabel(raw: string): Date | null {
  const cleaned = raw.trim().replace(/\s+/g, ' ');
  const m = DATE_LINE_RE.exec(cleaned);
  if (!m) {
    const fallback = new Date(cleaned);
    return Number.isNaN(fallback.getTime()) ? null : fallback;
  }

  const monthKey = m[1].toLowerCase().slice(0, 3);
  const month = MONTH_MAP[monthKey];
  if (month === undefined) return null;

  const day = Number(m[2]);
  const year = Number(m[3]);
  let hour = m[4] ? Number(m[4]) : 12;
  const minute = m[5] ? Number(m[5]) : 0;
  const ampm = m[6]?.toLowerCase();

  if (ampm === 'pm' && hour < 12) hour += 12;
  if (ampm === 'am' && hour === 12) hour = 0;

  const d = new Date(year, month, day, hour, minute);
  return Number.isNaN(d.getTime()) ? null : d;
}

function buildSummary(
  followers: ParsedInstagramFollower[],
  sourceFormat: 'html' | 'json' | 'txt',
  referenceDate = new Date()
): InstagramImportSummary {
  // Deduplicate by username while preserving order
  const seen = new Set<string>();
  const unique: ParsedInstagramFollower[] = [];
  for (const f of followers) {
    const key = f.username.toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    unique.push(f);
  }

  const nowMs = referenceDate.getTime();
  const dayMs = 1000 * 60 * 60 * 24;
  let newLast7Days = 0;
  let newLast30Days = 0;
  let latestDate: Date | null = null;

  for (const f of unique) {
    if (!f.followedAt) continue;
    if (!latestDate || f.followedAt > latestDate) latestDate = f.followedAt;
    const diffDays = (nowMs - f.followedAt.getTime()) / dayMs;
    if (diffDays >= -1 && diffDays <= 7) newLast7Days += 1;
    if (diffDays >= -1 && diffDays <= 30) newLast30Days += 1;
  }

  const refForPeriod = latestDate ?? referenceDate;
  const periodLabel = `${MONTH_NAMES_ES[refForPeriod.getMonth()]} ${refForPeriod.getFullYear()}`;
  const totalFollowers = unique.length;

  const parts = [
    `Importado (${sourceFormat.toUpperCase()}): ${totalFollowers.toLocaleString('es-UY')} seguidores`,
  ];
  if (newLast30Days > 0) parts.push(`${newLast30Days} nuevos en 30 días`);
  if (newLast7Days > 0) parts.push(`${newLast7Days} en los últimos 7 días`);

  return {
    totalFollowers,
    newLast7Days,
    newLast30Days,
    periodLabel,
    sourceFormat,
    sampleFollowers: unique.slice(0, 5),
    summaryNote: parts.join(' · '),
  };
}

function parseJsonFollowers(content: string): ParsedInstagramFollower[] {
  const parsed = JSON.parse(content) as unknown;
  const list = Array.isArray(parsed)
    ? parsed
    : typeof parsed === 'object' &&
        parsed !== null &&
        'relationships_followers' in parsed &&
        Array.isArray((parsed as { relationships_followers: unknown }).relationships_followers)
      ? (parsed as { relationships_followers: unknown[] }).relationships_followers
      : [];

  const results: ParsedInstagramFollower[] = [];
  for (const entry of list) {
    if (typeof entry !== 'object' || entry === null) continue;
    const dataArr = (entry as { string_list_data?: unknown[] }).string_list_data;
    if (!Array.isArray(dataArr)) continue;
    for (const item of dataArr) {
      if (typeof item !== 'object' || item === null) continue;
      const val = String((item as { value?: string }).value || '').trim();
      const ts = Number((item as { timestamp?: number }).timestamp || 0);
      if (val && USERNAME_RE.test(val)) {
        const dt = ts > 0 ? new Date(ts * 1000) : null;
        results.push({
          username: val,
          followedAtLabel: dt ? dt.toLocaleDateString('es-UY') : '',
          followedAt: dt,
        });
      }
    }
  }
  return results;
}

function parseHtmlFollowers(content: string): ParsedInstagramFollower[] {
  if (typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(content, 'text/html');
    const anchors = Array.from(doc.querySelectorAll('a[href*="instagram.com"]'));
    const results: ParsedInstagramFollower[] = [];

    for (const a of anchors) {
      const username = (a.textContent || '').trim().replace(/^@/, '');
      if (!username || !USERNAME_RE.test(username)) continue;
      const parentText = (a.parentElement?.parentElement?.textContent || '').trim();
      const lines = parentText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      const dateLine = lines.find((l) => DATE_LINE_RE.test(l)) || '';
      results.push({
        username,
        followedAtLabel: dateLine,
        followedAt: dateLine ? parseInstagramDateLabel(dateLine) : null,
      });
    }

    if (results.length > 0) return results;
    // Fallback to plain text extraction from HTML body if anchors weren't structured normally
    return parseTxtFollowers(doc.body?.textContent || content);
  }

  // Regex fallback for non-DOM environments (safe: does not execute HTML)
  const results: ParsedInstagramFollower[] = [];
  const linkRe = /<a\b[^>]*href=["']https?:\/\/(?:www\.)?instagram\.com\/[^"']+["'][^>]*>([^<]+)<\/a>/gi;
  let match: RegExpExecArray | null;
  while ((match = linkRe.exec(content)) !== null) {
    const username = match[1].trim().replace(/^@/, '');
    if (USERNAME_RE.test(username)) {
      results.push({ username, followedAtLabel: '', followedAt: null });
    }
  }
  return results.length > 0 ? results : parseTxtFollowers(content);
}

function parseTxtFollowers(content: string): ParsedInstagramFollower[] {
  const lines = content
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const results: ParsedInstagramFollower[] = [];
  const ignoredHeadings = new Set(['seguidores', 'followers', 'seguidos', 'following']);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lower = line.toLowerCase();

    if (
      ignoredHeadings.has(lower) ||
      lower.startsWith('generado por ') ||
      lower.startsWith('generated by ') ||
      lower.startsWith('contiene la información') ||
      lower.startsWith('contains the information')
    ) {
      continue;
    }

    // If this line is a username followed by a date line, or a standalone @username
    const nextLine = lines[i + 1] || '';
    if (DATE_LINE_RE.test(nextLine) && USERNAME_RE.test(line.replace(/^@/, ''))) {
      results.push({
        username: line.replace(/^@/, ''),
        followedAtLabel: nextLine,
        followedAt: parseInstagramDateLabel(nextLine),
      });
      i += 1;
      continue;
    }

    // Also support lines with just "@username" or valid single-token username if no date line
    if (!DATE_LINE_RE.test(line) && !line.includes(' ') && USERNAME_RE.test(line.replace(/^@/, ''))) {
      results.push({
        username: line.replace(/^@/, ''),
        followedAtLabel: '',
        followedAt: null,
      });
    }
  }

  return results;
}

export function parseInstagramFollowersExport(
  content: string,
  fileName = ''
): InstagramImportSummary {
  const trimmed = content.trim();
  const lowerName = fileName.toLowerCase();

  if (lowerName.endsWith('.json') || trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const followers = parseJsonFollowers(trimmed);
      return buildSummary(followers, 'json');
    } catch {
      // fall through to txt/html
    }
  }

  if (
    lowerName.endsWith('.html') ||
    lowerName.endsWith('.htm') ||
    /<html[\s>]|<body[\s>]|<a\s+[^>]*instagram\.com/i.test(trimmed)
  ) {
    const followers = parseHtmlFollowers(trimmed);
    return buildSummary(followers, 'html');
  }

  const followers = parseTxtFollowers(trimmed);
  return buildSummary(followers, 'txt');
}
