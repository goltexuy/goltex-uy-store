// ./src/utils/instagramAiEngine.ts
import {
  InstagramAccountSnapshotInput,
  InstagramDailyInput,
  InstagramPostInput,
} from './instagramImport';

export type PillarStatus = 'Excelente' | 'Bien' | 'A mejorar' | 'Crítico';

export interface TopicBreakdown {
  topic: string;
  postsCount: number;
  avgReach: number;
  avgViews: number;
  avgProfileVisits: number;
  avgSaves: number;
  avgInteractions: number;
  avgNewFollowers: number;
  responseRatePercent: number;
}

export interface FormatBreakdown {
  format: string;
  postsCount: number;
  avgReach: number;
  avgProfileVisits: number;
  avgInteractions: number;
  avgNewFollowers: number;
}

export interface TimeSlotPerformance {
  slotLabel: string;
  postsCount: number;
  avgReach: number;
  avgResponseScore: number;
}

export interface TomorrowRecommendation {
  priority: 'Alta' | 'Media';
  pillar: 'Distribución' | 'Respuesta' | 'Crecimiento';
  title: string;
  action: string;
  reason: string;
}

export interface InstagramAiReport {
  hasData: boolean;
  periodLabel: string;
  postsAnalyzed: number;
  daysAnalyzed: number;
  distribution: {
    score: number;
    status: PillarStatus;
    totalReach: number;
    totalViews: number;
    nonFollowerSharePercent: number;
    viewsPerPerson: number;
    avgReachPerPost: number;
    bestFormatForReach: string;
    bestTimeSlot: string;
    diagnosis: string;
  };
  response: {
    score: number;
    status: PillarStatus;
    totalProfileVisits: number;
    profileVisitRatePercent: number;
    totalInteractions: number;
    totalSaves: number;
    saveRatePercent: number;
    engagementRatePercent: number;
    bestTopicForResponse: string;
    diagnosis: string;
  };
  growth: {
    score: number;
    status: PillarStatus;
    totalFollowers: number;
    netFollowersGained: number;
    totalFollows: number;
    totalUnfollows: number;
    visitToFollowerRatePercent: number;
    followersFromPosts: number;
    bestTopicForGrowth: string;
    diagnosis: string;
  };
  byTopic: TopicBreakdown[];
  byFormat: FormatBreakdown[];
  byTimeSlot: TimeSlotPerformance[];
  topPostsDistribution: InstagramPostInput[];
  topPostsResponse: InstagramPostInput[];
  topPostsGrowth: InstagramPostInput[];
  tomorrowPlan: TomorrowRecommendation[];
}

function classifyTopic(text: string): string {
  const t = text.toLowerCase();
  if (/sorteo|ganá|reyes|participás|gratis|concurso/.test(t)) return 'Sorteos y Promos';
  if (/conjunto|musculosa|short|entrenamiento|training/.test(t)) return 'Conjuntos / Entrenamiento';
  if (/peñarol|nacional|uruguay|celeste|defensor|danubio|decano|tricolor/.test(t))
    return 'Fútbol Uruguayo';
  if (/retro|vintage|199|200|198|clásic|final roma|beckham|valderrama|romário|ronaldinho/.test(t))
    return 'Camisetas Retro';
  if (/argentina|brasil|brazil|portugal|españa|francia|alemania|norway|colombia|selección/.test(t))
    return 'Selecciones';
  if (/real madrid|barcelona|barça|milan|liverpool|arsenal|manchester|chelsea|bayern|psg|boca|river/.test(t))
    return 'Clubes Europeos / Internacionales';
  return 'Catálogo General';
}

function getTimeSlot(dateStr: string): string {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return 'Sin horario';
  const h = d.getHours();
  if (h >= 6 && h < 12) return 'Mañana (06:00 - 12:00)';
  if (h >= 12 && h < 18) return 'Tarde (12:00 - 18:00)';
  if (h >= 18 && h <= 23) return 'Noche (18:00 - 24:00)';
  return 'Madrugada (00:00 - 06:00)';
}

function statusFromScore(score: number): PillarStatus {
  if (score >= 80) return 'Excelente';
  if (score >= 60) return 'Bien';
  if (score >= 40) return 'A mejorar';
  return 'Crítico';
}

export function runInstagramInBrowserAi(
  posts: InstagramPostInput[],
  daily: InstagramDailyInput[],
  snapshot: InstagramAccountSnapshotInput | null
): InstagramAiReport {
  const hasData = posts.length > 0 || daily.length > 0 || Boolean(snapshot);

  // 1. DISTRIBUCIÓN
  const dailyReachSum = daily.reduce((s, d) => s + d.accountsReached, 0);
  const dailyViewsSum = daily.reduce((s, d) => s + d.views, 0);
  const postsReachSum = posts.reduce((s, p) => s + p.alcance, 0);
  const postsViewsSum = posts.reduce((s, p) => s + p.vistas, 0);

  const totalReach = snapshot?.reach || dailyReachSum || postsReachSum;
  const totalViews = snapshot?.views || dailyViewsSum || postsViewsSum;
  const nonFollowerReach = snapshot?.nonFollowerReach || 0;
  const nonFollowerSharePercent =
    totalReach > 0 && nonFollowerReach > 0
      ? Math.min(100, Math.round((nonFollowerReach / totalReach) * 100))
      : 0;
  const viewsPerPerson = totalReach > 0 ? Number((totalViews / totalReach).toFixed(2)) : 0;
  const avgReachPerPost = posts.length > 0 ? Math.round(postsReachSum / posts.length) : 0;

  // 2. RESPUESTA
  const dailyVisitsSum = daily.reduce((s, d) => s + d.profileVisits, 0);
  const dailyInteractionsSum = daily.reduce((s, d) => s + d.contentInteractions, 0);
  const postsVisitsSum = posts.reduce((s, p) => s + p.visitasPerfil, 0);
  const postsInteractionsSum = posts.reduce((s, p) => s + p.interacciones, 0);
  const totalSaves = posts.reduce((s, p) => s + p.guardados, 0);

  const totalProfileVisits = snapshot?.profileVisits || dailyVisitsSum || postsVisitsSum;
  const totalInteractions = snapshot?.interactions || dailyInteractionsSum || postsInteractionsSum;
  const profileVisitRatePercent =
    totalReach > 0 ? Number(((totalProfileVisits / totalReach) * 100).toFixed(2)) : 0;
  const saveRatePercent =
    postsReachSum > 0 ? Number(((totalSaves / postsReachSum) * 100).toFixed(2)) : 0;
  const engagementRatePercent =
    totalReach > 0 ? Number(((totalInteractions / totalReach) * 100).toFixed(2)) : 0;

  // 3. CRECIMIENTO
  const totalFollows = daily.reduce((s, d) => s + d.follows, 0);
  const totalUnfollows = daily.reduce((s, d) => s + d.unfollows, 0);
  const netFollowersGained = totalFollows - totalUnfollows;
  const latestDailyFollowers = daily.reduce((max, d) => Math.max(max, d.activeFollowers), 0);
  const totalFollowers = snapshot?.followers || latestDailyFollowers;
  const followersFromPosts = posts.reduce((s, p) => s + p.seguidoresNuevos, 0);
  const visitToFollowerRatePercent =
    totalProfileVisits > 0
      ? Number((((totalFollows || followersFromPosts) / totalProfileVisits) * 100).toFixed(2))
      : 0;

  // Group by Topic (NLP classification)
  const topicMap = new Map<
    string,
    {
      postsCount: number;
      reach: number;
      views: number;
      visits: number;
      saves: number;
      interactions: number;
      newFollowers: number;
    }
  >();

  const formatMap = new Map<
    string,
    { postsCount: number; reach: number; visits: number; interactions: number; newFollowers: number }
  >();

  const timeMap = new Map<
    string,
    { postsCount: number; reach: number; visits: number; interactions: number }
  >();

  for (const p of posts) {
    const topic = classifyTopic(p.captionSummary);
    const curT = topicMap.get(topic) ?? {
      postsCount: 0,
      reach: 0,
      views: 0,
      visits: 0,
      saves: 0,
      interactions: 0,
      newFollowers: 0,
    };
    curT.postsCount += 1;
    curT.reach += p.alcance;
    curT.views += p.vistas;
    curT.visits += p.visitasPerfil;
    curT.saves += p.guardados;
    curT.interactions += p.interacciones;
    curT.newFollowers += p.seguidoresNuevos;
    topicMap.set(topic, curT);

    const fmt = p.tipoMedia || 'CAROUSEL';
    const curF = formatMap.get(fmt) ?? {
      postsCount: 0,
      reach: 0,
      visits: 0,
      interactions: 0,
      newFollowers: 0,
    };
    curF.postsCount += 1;
    curF.reach += p.alcance;
    curF.visits += p.visitasPerfil;
    curF.interactions += p.interacciones;
    curF.newFollowers += p.seguidoresNuevos;
    formatMap.set(fmt, curF);

    const slot = getTimeSlot(p.publishedAt);
    const curS = timeMap.get(slot) ?? { postsCount: 0, reach: 0, visits: 0, interactions: 0 };
    curS.postsCount += 1;
    curS.reach += p.alcance;
    curS.visits += p.visitasPerfil;
    curS.interactions += p.interacciones;
    timeMap.set(slot, curS);
  }

  const byTopic: TopicBreakdown[] = Array.from(topicMap.entries())
    .map(([topic, t]) => ({
      topic,
      postsCount: t.postsCount,
      avgReach: Math.round(t.reach / t.postsCount),
      avgViews: Math.round(t.views / t.postsCount),
      avgProfileVisits: Number((t.visits / t.postsCount).toFixed(1)),
      avgSaves: Number((t.saves / t.postsCount).toFixed(1)),
      avgInteractions: Number((t.interactions / t.postsCount).toFixed(1)),
      avgNewFollowers: Number((t.newFollowers / t.postsCount).toFixed(1)),
      responseRatePercent:
        t.reach > 0 ? Number((((t.visits + t.interactions + t.saves) / t.reach) * 100).toFixed(2)) : 0,
    }))
    .sort((a, b) => b.responseRatePercent - a.responseRatePercent);

  const byFormat: FormatBreakdown[] = Array.from(formatMap.entries())
    .map(([format, f]) => ({
      format,
      postsCount: f.postsCount,
      avgReach: Math.round(f.reach / f.postsCount),
      avgProfileVisits: Number((f.visits / f.postsCount).toFixed(1)),
      avgInteractions: Number((f.interactions / f.postsCount).toFixed(1)),
      avgNewFollowers: Number((f.newFollowers / f.postsCount).toFixed(1)),
    }))
    .sort((a, b) => b.avgReach - a.avgReach);

  const byTimeSlot: TimeSlotPerformance[] = Array.from(timeMap.entries())
    .map(([slotLabel, s]) => ({
      slotLabel,
      postsCount: s.postsCount,
      avgReach: Math.round(s.reach / s.postsCount),
      avgResponseScore: Number(((s.visits + s.interactions) / s.postsCount).toFixed(1)),
    }))
    .sort((a, b) => b.avgReach - a.avgReach);

  // Scores (0 - 100)
  const distScore = !hasData
    ? 0
    : Math.min(
        100,
        Math.round(
          (nonFollowerSharePercent > 60 ? 45 : Math.round(nonFollowerSharePercent * 0.7)) +
            (avgReachPerPost >= 150 ? 35 : Math.round((avgReachPerPost / 150) * 35)) +
            (viewsPerPerson >= 2 ? 20 : Math.round((viewsPerPerson / 2) * 20))
        )
      );

  const respScore = !hasData
    ? 0
    : Math.min(
        100,
        Math.round(
          (profileVisitRatePercent >= 5 ? 45 : Math.round((profileVisitRatePercent / 5) * 45)) +
            (engagementRatePercent >= 2 ? 35 : Math.round((engagementRatePercent / 2) * 35)) +
            (saveRatePercent >= 1 ? 20 : Math.round((saveRatePercent / 1) * 20))
        )
      );

  const growthScore = !hasData
    ? 0
    : Math.min(
        100,
        Math.round(
          (visitToFollowerRatePercent >= 10
            ? 50
            : Math.round((visitToFollowerRatePercent / 10) * 50)) +
            (netFollowersGained >= 100 ? 50 : Math.round((Math.max(0, netFollowersGained) / 100) * 50))
        )
      );

  const bestFormatForReach = byFormat[0]?.format || 'CAROUSEL';
  const bestTimeSlot = byTimeSlot[0]?.slotLabel || 'Noche (18:00 - 24:00)';
  const bestTopicForResponse = byTopic[0]?.topic || 'Fútbol Uruguayo';
  const bestTopicForGrowth =
    [...byTopic].sort((a, b) => b.avgNewFollowers - a.avgNewFollowers)[0]?.topic ||
    bestTopicForResponse;

  const distDiagnosis =
    nonFollowerSharePercent >= 75
      ? `Excelente llegada a público nuevo (${nonFollowerSharePercent}% no seguidores). Tu contenido está saliendo de tu burbuja.`
      : avgReachPerPost > 0
        ? `Alcance promedio de ${avgReachPerPost} cuentas por post. Probá mejorar los primeros 2 segundos / primera foto de portada.`
        : 'Subí tus CSV de rendimiento para diagnosticar tu distribución.';

  const respDiagnosis =
    profileVisitRatePercent >= 5
      ? `Muy buena intención de compra: ${profileVisitRatePercent}% de quienes te ven entran a tu perfil (promedio alto para ecommerce).`
      : `Solo ${profileVisitRatePercent}% entra a tu perfil tras ver un post. Sumá llamados claros a la acción ("Link en bio / Escribinos talle").`;

  const growthDiagnosis =
    visitToFollowerRatePercent >= 10
      ? `Gran conversión de perfil: ${visitToFollowerRatePercent}% de los visitantes te terminan siguiendo.`
      : `De cada 100 visitas al perfil, te siguen ${visitToFollowerRatePercent}. Reforzá tu bio, destacadas con stock y precios claros.`;

  const topPostsDistribution = [...posts].sort((a, b) => b.alcance - a.alcance).slice(0, 5);
  const topPostsResponse = [...posts]
    .sort((a, b) => b.visitasPerfil + b.guardados - (a.visitasPerfil + a.guardados))
    .slice(0, 5);
  const topPostsGrowth = [...posts]
    .sort((a, b) => b.seguidoresNuevos - a.seguidoresNuevos)
    .slice(0, 5);

  const tomorrowPlan: TomorrowRecommendation[] = [];
  if (hasData) {
    tomorrowPlan.push({
      priority: 'Alta',
      pillar: 'Respuesta',
      title: `Publicá mañana un ${bestFormatForReach} sobre "${bestTopicForResponse}"`,
      action: `Subí un ${bestFormatForReach} mostrando frente, escudo y espalda con dorsal en ${bestTimeSlot}.`,
      reason: `Es la categoría con mayor tasa de respuesta (${byTopic[0]?.responseRatePercent ?? 0}% entre visitas al perfil, guardados e interacciones).`,
    });

    if (profileVisitRatePercent < 6) {
      tomorrowPlan.push({
        priority: 'Alta',
        pillar: 'Respuesta',
        title: 'Agregá CTA de compra en la última foto y en la primera línea del copy',
        action: 'Incluí "Talles S a XXL · Envío a todo Uruguay · Link en bio" visible en la última placa del carrusel.',
        reason: `Tu alcance es alto (${totalReach.toLocaleString('es-UY')}), pero convertir más vistas en visitas al perfil dispara las consultas.`,
      });
    }

    if (visitToFollowerRatePercent < 12) {
      tomorrowPlan.push({
        priority: 'Media',
        pillar: 'Crecimiento',
        title: 'Optimizá la conversión de visitantes a seguidores',
        action: 'Fijá 3 publicaciones arriba: 1) Catálogo/Cómo comprar, 2) Fotos reales de envíos, 3) Fútbol Uruguayo / Retro.',
        reason: `Hoy convertís el ${visitToFollowerRatePercent}% de las visitas al perfil en seguidores; fijar prueba social sube esa tasa.`,
      });
    }

    if (bestTopicForGrowth !== bestTopicForResponse) {
      tomorrowPlan.push({
        priority: 'Media',
        pillar: 'Crecimiento',
        title: `Alterná con "${bestTopicForGrowth}" para sumar seguidores nuevos`,
        action: `Intercalá 2 posts semanales de ${bestTopicForGrowth} para captar audiencia nueva.`,
        reason: `Es el tema que más seguidores nuevos promedio aporta (${[...byTopic].sort((a, b) => b.avgNewFollowers - a.avgNewFollowers)[0]?.avgNewFollowers ?? 0} por post).`,
      });
    }
  }

  return {
    hasData,
    periodLabel: snapshot?.periodLabel || 'Último período importado',
    postsAnalyzed: posts.length,
    daysAnalyzed: daily.length,
    distribution: {
      score: distScore,
      status: statusFromScore(distScore),
      totalReach,
      totalViews,
      nonFollowerSharePercent,
      viewsPerPerson,
      avgReachPerPost,
      bestFormatForReach,
      bestTimeSlot,
      diagnosis: distDiagnosis,
    },
    response: {
      score: respScore,
      status: statusFromScore(respScore),
      totalProfileVisits,
      profileVisitRatePercent,
      totalInteractions,
      totalSaves,
      saveRatePercent,
      engagementRatePercent,
      bestTopicForResponse,
      diagnosis: respDiagnosis,
    },
    growth: {
      score: growthScore,
      status: statusFromScore(growthScore),
      totalFollowers,
      netFollowersGained,
      totalFollows,
      totalUnfollows,
      visitToFollowerRatePercent,
      followersFromPosts,
      bestTopicForGrowth,
      diagnosis: growthDiagnosis,
    },
    byTopic,
    byFormat,
    byTimeSlot,
    topPostsDistribution,
    topPostsResponse,
    topPostsGrowth,
    tomorrowPlan,
  };
}

export function answerOwnerQuestion(question: string, report: InstagramAiReport): string {
  if (!report.hasData) {
    return 'Todavía no tengo datos cargados. Subí tus CSV de Instagram arriba y te respondo con tus números reales.';
  }
  const q = question.toLowerCase();

  if (/mañana|public|subir|contenido|camiseta|tema/.test(q)) {
    const top = report.tomorrowPlan[0];
    if (top) {
      return `Para mañana te recomiendo: ${top.title}. ${top.action} Motivo: ${top.reason}`;
    }
  }

  if (/hora|horario|cuando|cuándo|día/.test(q)) {
    const slots = report.byTimeSlot
      .slice(0, 2)
      .map((s) => `${s.slotLabel} (${s.avgReach} alcance prom.)`)
      .join(' y ');
    return `Tu mejor franja horaria según tus ${report.postsAnalyzed} publicaciones es ${slots || report.distribution.bestTimeSlot}.`;
  }

  if (/crec|seguir|seguidor|bio/.test(q)) {
    return `CRECIMIENTO (${report.growth.status} · ${report.growth.score}/100): Tenés ${report.growth.totalFollowers} seguidores (${report.growth.netFollowersGained >= 0 ? '+' : ''}${report.growth.netFollowersGained} netos). El ${report.growth.visitToFollowerRatePercent}% de quienes visitan tu perfil te siguen. ${report.growth.diagnosis}`;
  }

  if (/distrib|alcance|vista|gente nueva/.test(q)) {
    return `DISTRIBUCIÓN (${report.distribution.status} · ${report.distribution.score}/100): Llegaste a ${report.distribution.totalReach.toLocaleString('es-UY')} cuentas (${report.distribution.totalViews.toLocaleString('es-UY')} vistas, ${report.distribution.nonFollowerSharePercent}% no seguidores). ${report.distribution.diagnosis}`;
  }

  if (/respuest|visit|guardad|interac|venta|compr/.test(q)) {
    return `RESPUESTA (${report.response.status} · ${report.response.score}/100): Lograste ${report.response.totalProfileVisits.toLocaleString('es-UY')} visitas al perfil (${report.response.profileVisitRatePercent}% del alcance) y ${report.response.totalSaves} guardados. El tema con mejor respuesta es "${report.response.bestTopicForResponse}". ${report.response.diagnosis}`;
  }

  return `Resumen rápido: Distribución ${report.distribution.score}/100 (${report.distribution.totalReach.toLocaleString('es-UY')} alcance), Respuesta ${report.response.score}/100 (${report.response.totalProfileVisits.toLocaleString('es-UY')} visitas al perfil) y Crecimiento ${report.growth.score}/100 (${report.growth.totalFollowers} seguidores). Para mañana: publicá un ${report.distribution.bestFormatForReach} de "${report.response.bestTopicForResponse}" en ${report.distribution.bestTimeSlot}.`;
}
