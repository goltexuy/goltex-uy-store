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

export interface InstagramCsvSummary {
  followers: number;
  reach: number;
  interactions: number;
  profileVisits: number;
  views: number;
  postsCount: number;
  engagementRate: string;
  periodLabel: string;
  detectedFiles: string[];
  summaryNote: string;
}

/**
 * RFC-4180 compliant CSV parser supporting quoted fields with embedded newlines and "" escapes.
 */
export function parseCsvRows(content: string): Record<string, string>[] {
  const clean = content.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          currentField += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        currentField += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      currentRow.push(currentField);
      currentField = '';
    } else if (ch === '\r') {
      if (clean[i + 1] === '\n') i += 1;
      currentRow.push(currentField);
      if (currentRow.some((c) => c.trim() !== '')) rows.push(currentRow);
      currentRow = [];
      currentField = '';
    } else if (ch === '\n') {
      currentRow.push(currentField);
      if (currentRow.some((c) => c.trim() !== '')) rows.push(currentRow);
      currentRow = [];
      currentField = '';
    } else {
      currentField += ch;
    }
  }

  if (currentField !== '' || currentRow.length > 0) {
    currentRow.push(currentField);
    if (currentRow.some((c) => c.trim() !== '')) rows.push(currentRow);
  }

  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());
  const records: Record<string, string>[] = [];

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const obj: Record<string, string> = {};
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]] = (row[c] ?? '').trim();
    }
    records.push(obj);
  }
  return records;
}

function toInt(val: string | undefined): number {
  if (!val) return 0;
  const cleaned = val.replace(/[^0-9.-]/g, '');
  const n = Number(cleaned);
  return Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0;
}

export function parseInstagramCsvFiles(
  files: { name: string; content: string }[]
): InstagramCsvSummary {
  let followers = 0;
  let reach = 0;
  let interactions = 0;
  let profileVisits = 0;
  let views = 0;
  let postsCount = 0;
  let engagementRate = '';
  let periodLabel = '';
  const detectedFiles: string[] = [];

  let dailyReach = 0;
  let dailyInteractions = 0;
  let dailyVisits = 0;
  let dailyViews = 0;
  let dailyFollowers = 0;

  let postsReach = 0;
  let postsInteractions = 0;
  let postsViews = 0;
  let postsNewFollowers = 0;

  let interactionsRowsCount = 0;

  for (const file of files) {
    const records = parseCsvRows(file.content);
    if (records.length === 0) continue;
    const keys = Object.keys(records[0]);

    // 1. Account performance summary (04_goltex_rendimiento_cuenta.csv)
    if (keys.includes('clave_metrica') && keys.includes('valor_actual')) {
      detectedFiles.push('Rendimiento cuenta');
      for (const r of records) {
        const key = r.clave_metrica;
        const val = r.valor_actual;
        if (!periodLabel && r.periodo) {
          const match = /\(([^)]+)\)/.exec(r.periodo);
          periodLabel = match ? match[1] : r.periodo;
        }
        if (key === 'instagram_account_follows_count') followers = toInt(val);
        if (key === 'instagram_account_impressions_unique_count') reach = toInt(val);
        if (key === 'ig_total_account_interactions_count') interactions = toInt(val);
        if (key === 'instagram_account_profile_visits_count') profileVisits = toInt(val);
        if (key === 'instagram_organic_account_content_views_count') views = toInt(val);
        if (key === 'ig_account_engagement_rate' && val) engagementRate = val;
      }
      continue;
    }

    // 2. Daily performance (05_goltex_rendimiento_diario.csv)
    if (keys.includes('accounts_reached') && keys.includes('content_interactions')) {
      detectedFiles.push('Rendimiento diario');
      let minDate = '';
      let maxDate = '';
      for (const r of records) {
        if (r.fecha) {
          if (!minDate || r.fecha < minDate) minDate = r.fecha;
          if (!maxDate || r.fecha > maxDate) maxDate = r.fecha;
        }
        dailyReach += toInt(r.accounts_reached);
        dailyViews += toInt(r.views);
        dailyVisits += toInt(r.profile_visits);
        dailyInteractions += toInt(r.content_interactions);
        const activeF = toInt(r.active_followers);
        if (activeF > dailyFollowers) dailyFollowers = activeF;
      }
      if (!periodLabel && minDate && maxDate) {
        periodLabel = `${minDate} a ${maxDate}`;
      }
      continue;
    }

    // 3. Posts report (01_goltex_posts.csv)
    if (keys.includes('alcance_impresiones_unicas') && keys.includes('interacciones_totales')) {
      detectedFiles.push(`Posts (${records.length})`);
      postsCount += records.length;
      for (const r of records) {
        postsReach += toInt(r.alcance_impresiones_unicas);
        postsInteractions += toInt(r.interacciones_totales);
        postsViews += toInt(r.visualizaciones_contenido);
        postsNewFollowers += toInt(r.seguidores_nuevos_por_post);
      }
      continue;
    }

    // 4. Interactions log (03_goltex_interacciones.csv)
    if (keys.includes('tipo_interaccion') && keys.includes('autor_usuario')) {
      detectedFiles.push(`Interacciones (${records.length})`);
      interactionsRowsCount += records.length;
    }
  }

  const finalFollowers = followers || dailyFollowers || postsNewFollowers;
  const finalReach = reach || dailyReach || postsReach;
  const finalInteractions = interactions || dailyInteractions || postsInteractions || interactionsRowsCount;
  const finalVisits = profileVisits || dailyVisits;
  const finalViews = views || dailyViews || postsViews;

  const now = new Date();
  const fallbackPeriod = `${MONTH_NAMES_ES[now.getMonth()]} ${now.getFullYear()}`;
  const finalPeriod = periodLabel || fallbackPeriod;

  const noteParts = [`CSV (${detectedFiles.join(' + ') || 'Instagram'})`];
  if (finalFollowers > 0) noteParts.push(`${finalFollowers.toLocaleString('es-UY')} seg.`);
  if (finalReach > 0) noteParts.push(`${finalReach.toLocaleString('es-UY')} alcance`);
  if (finalVisits > 0) noteParts.push(`${finalVisits.toLocaleString('es-UY')} visitas perfil`);
  if (finalViews > 0) noteParts.push(`${finalViews.toLocaleString('es-UY')} vistas`);
  if (engagementRate) noteParts.push(`Eng. ${engagementRate}`);

  return {
    followers: finalFollowers,
    reach: finalReach,
    interactions: finalInteractions,
    profileVisits: finalVisits,
    views: finalViews,
    postsCount,
    engagementRate,
    periodLabel: finalPeriod,
    detectedFiles,
    summaryNote: noteParts.join(' · ').slice(0, 290),
  };
}

export interface InstagramPostInput {
  postId: string;
  publishedAt: string;
  tipoPost: string;
  tipoMedia: string;
  link: string;
  captionSummary: string;
  likes: number;
  comentarios: number;
  alcance: number;
  vistas: number;
  impresiones: number;
  interacciones: number;
  seguidoresNuevos: number;
  guardados: number;
  compartidos: number;
  visitasPerfil: number;
  engagementRate: number;
}

export interface InstagramDailyInput {
  fecha: string;
  accountsReached: number;
  views: number;
  viewers: number;
  profileVisits: number;
  contentInteractions: number;
  follows: number;
  unfollows: number;
  activeFollowers: number;
}

export interface InstagramAccountSnapshotInput {
  periodLabel: string;
  followers: number;
  reach: number;
  nonFollowerReach: number;
  views: number;
  profileVisits: number;
  interactions: number;
  engagementRate: string;
}

export interface InstagramDetailedDataset {
  posts: InstagramPostInput[];
  daily: InstagramDailyInput[];
  accountSnapshot: InstagramAccountSnapshotInput | null;
  detectedSources: string[];
}

export function extractInstagramDetailedData(
  files: { name: string; content: string }[]
): InstagramDetailedDataset {
  const posts: InstagramPostInput[] = [];
  const daily: InstagramDailyInput[] = [];
  let accountSnapshot: InstagramAccountSnapshotInput | null = null;
  const detectedSources: string[] = [];

  for (const file of files) {
    const records = parseCsvRows(file.content);
    if (records.length === 0) continue;
    const keys = Object.keys(records[0]);

    if (keys.includes('clave_metrica') && keys.includes('valor_actual')) {
      detectedSources.push('Rendimiento cuenta');
      const totalRows = records.filter((r) => /total|last_28d/i.test(r.periodo || ''));
      const targetRows = totalRows.length > 0 ? totalRows : records;

      const snap: InstagramAccountSnapshotInput = {
        periodLabel: '',
        followers: 0,
        reach: 0,
        nonFollowerReach: 0,
        views: 0,
        profileVisits: 0,
        interactions: 0,
        engagementRate: '',
      };
      for (const r of targetRows) {
        if (r.periodo) {
          const match = /\(([^)]+)\)/.exec(r.periodo);
          snap.periodLabel = match ? match[1] : r.periodo;
        }
        if (r.clave_metrica === 'instagram_account_follows_count' && toInt(r.valor_actual) > 0) {
          snap.followers = toInt(r.valor_actual);
        }
        if (r.clave_metrica === 'instagram_account_impressions_unique_count' && toInt(r.valor_actual) > 0) {
          snap.reach = toInt(r.valor_actual);
        }
        if (r.clave_metrica === 'reach_by_follow_type_non_followers' && toInt(r.valor_actual) > 0) {
          snap.nonFollowerReach = toInt(r.valor_actual);
        }
        if (r.clave_metrica === 'instagram_organic_account_content_views_count' && toInt(r.valor_actual) > 0) {
          snap.views = toInt(r.valor_actual);
        }
        if (r.clave_metrica === 'instagram_account_profile_visits_count' && toInt(r.valor_actual) > 0) {
          snap.profileVisits = toInt(r.valor_actual);
        }
        if (r.clave_metrica === 'ig_total_account_interactions_count' && toInt(r.valor_actual) > 0) {
          snap.interactions = toInt(r.valor_actual);
        }
        if (
          r.clave_metrica === 'ig_account_engagement_rate' &&
          r.valor_actual &&
          r.valor_actual.toLowerCase() !== 'sin dato'
        ) {
          snap.engagementRate = r.valor_actual;
        }
      }
      if (!snap.periodLabel) snap.periodLabel = 'Últimos 28 días';
      accountSnapshot = snap;
      continue;
    }

    if (keys.includes('accounts_reached') && keys.includes('content_interactions')) {
      detectedSources.push(`Rendimiento diario (${records.length} días)`);
      for (const r of records) {
        if (!r.fecha) continue;
        daily.push({
          fecha: r.fecha,
          accountsReached: toInt(r.accounts_reached),
          views: toInt(r.views),
          viewers: toInt(r.viewers),
          profileVisits: toInt(r.profile_visits),
          contentInteractions: toInt(r.content_interactions),
          follows: toInt(r.follows),
          unfollows: toInt(r.unfollows),
          activeFollowers: toInt(r.active_followers),
        });
      }
      continue;
    }

    if (keys.includes('alcance_impresiones_unicas') && keys.includes('interacciones_totales')) {
      detectedSources.push(`Publicaciones (${records.length})`);
      for (const r of records) {
        const postId = (r.post_id || r.link || `${r.fecha}-${posts.length}`).trim();
        const cap = r.caption_completo && r.caption_completo.toLowerCase() !== 'sin dato' ? r.caption_completo : '';
        const desc = r.descripcion_contenido && r.descripcion_contenido.toLowerCase() !== 'sin dato' ? r.descripcion_contenido : '';
        const rawText = (cap || desc).trim();
        const eng = Number(r.tasa_engagement || 0);
        posts.push({
          postId,
          publishedAt: r.fecha || new Date().toISOString(),
          tipoPost: (r.tipo_post || 'post').toLowerCase(),
          tipoMedia: (r.tipo_media || 'CAROUSEL').toUpperCase(),
          link: r.link || '',
          captionSummary: rawText.slice(0, 600),
          likes: toInt(r.likes),
          comentarios: toInt(r.comentarios),
          alcance: toInt(r.alcance_impresiones_unicas),
          vistas: toInt(r.visualizaciones_contenido),
          impresiones: toInt(r.impresiones_totales),
          interacciones: toInt(r.interacciones_totales),
          seguidoresNuevos: toInt(r.seguidores_nuevos_por_post),
          guardados: toInt(r.guardados),
          compartidos: toInt(r.compartidos),
          visitasPerfil: toInt(r.vistas_perfil_desde_impresiones),
          engagementRate: Number.isFinite(eng) ? eng : 0,
        });
      }
    }
  }

  return { posts, daily, accountSnapshot, detectedSources };
}
