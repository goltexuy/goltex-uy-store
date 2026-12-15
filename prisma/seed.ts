import 'dotenv/config';
import {
  JerseyCategory as PrismaCategory,
  JerseySize as PrismaSize,
  JerseyVersion as PrismaVersion,
  Prisma,
} from '@prisma/client';
import { prisma } from '../src/lib/prisma';
import { ALL_SIZES, JERSEY_CATALOG, JerseyCategory, JerseyVersion } from '../src/services/catalogService';

function mapCategory(cat: Exclude<JerseyCategory, 'todos'>): PrismaCategory {
  const map: Record<Exclude<JerseyCategory, 'todos'>, PrismaCategory> = {
    'futbol-uruguayo': PrismaCategory.FUTBOL_URUGUAYO,
    selecciones: PrismaCategory.SELECCIONES,
    'clubes-europeos': PrismaCategory.CLUBES_EUROPEOS,
    retro: PrismaCategory.RETRO,
  };
  return map[cat];
}

function mapVersion(version: JerseyVersion): PrismaVersion {
  return version === 'Jugador (Authentic)' ? PrismaVersion.JUGADOR : PrismaVersion.HINCHA;
}

async function main() {
  for (const item of JERSEY_CATALOG) {
    await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        title: item.title,
        team: item.team,
        league: item.league,
        category: mapCategory(item.category),
        season: item.season,
        brand: item.brand,
        version: mapVersion(item.version),
        price: item.price,
        originalPrice: item.originalPrice ?? null,
        installments: item.installments,
        interestFree: item.interestFree,
        freeShipping: item.freeShipping,
        isFull: item.isFull,
        rating: item.rating,
        reviewCount: item.reviewCount,
        soldCount: item.soldCount,
        imageUrl: item.imageUrl ?? null,
        visualSpec: item.visualSpec as unknown as Prisma.InputJsonValue,
        specs: item.specs as unknown as Prisma.InputJsonValue,
        featured: Boolean(item.featured),
        dealOfDay: Boolean(item.dealOfDay),
        description: item.description,
      },
      create: {
        id: item.id,
        slug: item.slug,
        title: item.title,
        team: item.team,
        league: item.league,
        category: mapCategory(item.category),
        season: item.season,
        brand: item.brand,
        version: mapVersion(item.version),
        price: item.price,
        originalPrice: item.originalPrice ?? null,
        installments: item.installments,
        interestFree: item.interestFree,
        freeShipping: item.freeShipping,
        isFull: item.isFull,
        rating: item.rating,
        reviewCount: item.reviewCount,
        soldCount: item.soldCount,
        imageUrl: item.imageUrl ?? null,
        visualSpec: item.visualSpec as unknown as Prisma.InputJsonValue,
        specs: item.specs as unknown as Prisma.InputJsonValue,
        featured: Boolean(item.featured),
        dealOfDay: Boolean(item.dealOfDay),
        description: item.description,
        sizes: {
          create: ALL_SIZES.map((sz) => ({
            size: sz as PrismaSize,
            stock: item.sizesStock[sz] ?? 0,
          })),
        },
        questions: {
          create: item.questions.map((q) => ({
            question: q.question,
            answer: q.answer,
          })),
        },
      },
    });
  }

  const count = await prisma.product.count();
  console.log(`Seed completado: ${count} camisetas en Prisma Postgres.`);
}

main()
  .catch((err) => {
    console.error('Error ejecutando seed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
