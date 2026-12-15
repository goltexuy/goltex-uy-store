// ./src/app/api/admin/instagram-ai/route.ts
import { NextResponse } from 'next/server';
import { requireAdminUser } from '../../../../lib/auth';
import { prisma } from '../../../../lib/prisma';
import {
  InstagramAccountSnapshotInput,
  InstagramDailyInput,
  InstagramPostInput,
} from '../../../../utils/instagramImport';
import { sanitizeImageUrl, sanitizeTextInput } from '../../../../utils/security';

export async function GET() {
  try {
    const authError = await requireAdminUser();
    if (authError) return authError;

    const [posts, daily, latestSnapshot] = await Promise.all([
      prisma.instagramPostStat.findMany({
        orderBy: { publishedAt: 'desc' },
        take: 250,
      }),
      prisma.instagramDailyStat.findMany({
        orderBy: { fecha: 'asc' },
        take: 180,
      }),
      prisma.socialMetric.findFirst({
        where: { platform: 'Instagram' },
        orderBy: [{ recordedAt: 'desc' }, { createdAt: 'desc' }],
      }),
    ]);

    return NextResponse.json({
      ok: true,
      posts: posts.map((p) => ({
        postId: p.postId,
        publishedAt: p.publishedAt.toISOString(),
        tipoPost: p.tipoPost,
        tipoMedia: p.tipoMedia,
        link: p.link,
        captionSummary: p.captionSummary,
        likes: p.likes,
        comentarios: p.comentarios,
        alcance: p.alcance,
        vistas: p.vistas,
        impresiones: p.impresiones,
        interacciones: p.interacciones,
        seguidoresNuevos: p.seguidoresNuevos,
        guardados: p.guardados,
        compartidos: p.compartidos,
        visitasPerfil: p.visitasPerfil,
        engagementRate: p.engagementRate,
      })),
      daily: daily.map((d) => ({
        fecha: d.fecha,
        accountsReached: d.accountsReached,
        views: d.views,
        viewers: d.viewers,
        profileVisits: d.profileVisits,
        contentInteractions: d.contentInteractions,
        follows: d.follows,
        unfollows: d.unfollows,
        activeFollowers: d.activeFollowers,
      })),
      accountSnapshot: latestSnapshot
        ? {
            periodLabel: latestSnapshot.periodLabel,
            followers: latestSnapshot.followers,
            reach: latestSnapshot.reach,
            nonFollowerReach: latestSnapshot.nonFollowerReach,
            views: latestSnapshot.views,
            profileVisits: latestSnapshot.profileVisits,
            interactions: latestSnapshot.interactions,
            engagementRate: latestSnapshot.engagementRate,
          }
        : null,
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: 'No pudimos cargar los datos de Instagram para el análisis IA.' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const authError = await requireAdminUser();
    if (authError) return authError;

    const body = (await req.json()) as {
      posts?: InstagramPostInput[];
      daily?: InstagramDailyInput[];
      accountSnapshot?: InstagramAccountSnapshotInput | null;
    };

    const posts = Array.isArray(body.posts) ? body.posts.slice(0, 300) : [];
    const daily = Array.isArray(body.daily) ? body.daily.slice(0, 180) : [];
    const snap = body.accountSnapshot ?? null;

    if (posts.length > 0) {
      await Promise.all(
        posts.map((p) => {
          const parsedDate = new Date(p.publishedAt);
          const publishedAt = Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;
          const postId = sanitizeTextInput(p.postId, 120);
          const safeLink = sanitizeImageUrl(p.link);
          return prisma.instagramPostStat.upsert({
            where: { postId },
            update: {
              publishedAt,
              tipoPost: sanitizeTextInput(p.tipoPost, 30) || 'post',
              tipoMedia: sanitizeTextInput(p.tipoMedia, 30) || 'CAROUSEL',
              link: safeLink,
              captionSummary: sanitizeTextInput(p.captionSummary, 600),
              likes: Math.max(0, Math.round(p.likes || 0)),
              comentarios: Math.max(0, Math.round(p.comentarios || 0)),
              alcance: Math.max(0, Math.round(p.alcance || 0)),
              vistas: Math.max(0, Math.round(p.vistas || 0)),
              impresiones: Math.max(0, Math.round(p.impresiones || 0)),
              interacciones: Math.max(0, Math.round(p.interacciones || 0)),
              seguidoresNuevos: Math.max(0, Math.round(p.seguidoresNuevos || 0)),
              guardados: Math.max(0, Math.round(p.guardados || 0)),
              compartidos: Math.max(0, Math.round(p.compartidos || 0)),
              visitasPerfil: Math.max(0, Math.round(p.visitasPerfil || 0)),
              engagementRate: Number.isFinite(p.engagementRate) ? p.engagementRate : 0,
            },
            create: {
              postId,
              publishedAt,
              tipoPost: sanitizeTextInput(p.tipoPost, 30) || 'post',
              tipoMedia: sanitizeTextInput(p.tipoMedia, 30) || 'CAROUSEL',
              link: safeLink,
              captionSummary: sanitizeTextInput(p.captionSummary, 600),
              likes: Math.max(0, Math.round(p.likes || 0)),
              comentarios: Math.max(0, Math.round(p.comentarios || 0)),
              alcance: Math.max(0, Math.round(p.alcance || 0)),
              vistas: Math.max(0, Math.round(p.vistas || 0)),
              impresiones: Math.max(0, Math.round(p.impresiones || 0)),
              interacciones: Math.max(0, Math.round(p.interacciones || 0)),
              seguidoresNuevos: Math.max(0, Math.round(p.seguidoresNuevos || 0)),
              guardados: Math.max(0, Math.round(p.guardados || 0)),
              compartidos: Math.max(0, Math.round(p.compartidos || 0)),
              visitasPerfil: Math.max(0, Math.round(p.visitasPerfil || 0)),
              engagementRate: Number.isFinite(p.engagementRate) ? p.engagementRate : 0,
            },
          });
        })
      );
    }

    if (daily.length > 0) {
      await Promise.all(
        daily.map((d) => {
          const fecha = sanitizeTextInput(d.fecha, 20);
          return prisma.instagramDailyStat.upsert({
            where: { fecha },
            update: {
              accountsReached: Math.max(0, Math.round(d.accountsReached || 0)),
              views: Math.max(0, Math.round(d.views || 0)),
              viewers: Math.max(0, Math.round(d.viewers || 0)),
              profileVisits: Math.max(0, Math.round(d.profileVisits || 0)),
              contentInteractions: Math.max(0, Math.round(d.contentInteractions || 0)),
              follows: Math.max(0, Math.round(d.follows || 0)),
              unfollows: Math.max(0, Math.round(d.unfollows || 0)),
              activeFollowers: Math.max(0, Math.round(d.activeFollowers || 0)),
            },
            create: {
              fecha,
              accountsReached: Math.max(0, Math.round(d.accountsReached || 0)),
              views: Math.max(0, Math.round(d.views || 0)),
              viewers: Math.max(0, Math.round(d.viewers || 0)),
              profileVisits: Math.max(0, Math.round(d.profileVisits || 0)),
              contentInteractions: Math.max(0, Math.round(d.contentInteractions || 0)),
              follows: Math.max(0, Math.round(d.follows || 0)),
              unfollows: Math.max(0, Math.round(d.unfollows || 0)),
              activeFollowers: Math.max(0, Math.round(d.activeFollowers || 0)),
            },
          });
        })
      );
    }

    if (snap) {
      const safePeriod = sanitizeTextInput(snap.periodLabel || 'Últimos 28 días', 60);
      const existingSnap = await prisma.socialMetric.findFirst({
        where: { platform: 'Instagram', periodLabel: safePeriod },
      });

      const snapData = {
        platform: 'Instagram',
        periodLabel: safePeriod,
        followers: Math.max(0, Math.round(snap.followers || 0)),
        reach: Math.max(0, Math.round(snap.reach || 0)),
        nonFollowerReach: Math.max(0, Math.round(snap.nonFollowerReach || 0)),
        views: Math.max(0, Math.round(snap.views || 0)),
        profileVisits: Math.max(0, Math.round(snap.profileVisits || 0)),
        interactions: Math.max(0, Math.round(snap.interactions || 0)),
        engagementRate: sanitizeTextInput(snap.engagementRate || '', 20),
        notes: `Importación IA (${posts.length} posts · ${daily.length} días)`,
      };

      if (existingSnap) {
        await prisma.socialMetric.update({
          where: { id: existingSnap.id },
          data: snapData,
        });
      } else {
        await prisma.socialMetric.create({ data: snapData });
      }
    }

    return NextResponse.json({
      ok: true,
      savedPosts: posts.length,
      savedDaily: daily.length,
      savedSnapshot: Boolean(snap),
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: 'No pudimos guardar los datos de Instagram en Postgres.' },
      { status: 500 }
    );
  }
}
