import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { JerseySize, UserRole } from '@prisma/client';
import { prisma } from '../src/lib/prisma';
import { ALL_SIZES, JERSEY_CATALOG } from '../src/services/catalogService';
import { IMPORTED_PRODUCTS } from './catalog-import';

const ADMIN_ACCOUNTS = [
  {
    email: 'profematiasprestes@gmail.com',
    name: 'Matías Prestes',
    phone: '099 884 120',
  },
  {
    email: 'goltexuy@gmail.com',
    name: 'GOLTEX.uy Admin',
    phone: '099 000 000',
  },
];

function normalizeFolderToSlug(folderName: string): string {
  const cleaned = folderName
    .replace(/^\d+_/, '')
    .replace(/_post\d+_\d+$/i, '')
    .replace(/_entrega-inmediata/gi, '')
    .replace(/_version-[a-z0-9-]+/gi, '')
    .replace(/_ultima-talle-[a-z0-9-]+/gi, '')
    .replace(/-v\d+/gi, '')
    .replace(/_/g, '-')
    .toLowerCase();

  if (cleaned === 'penarol-2026-curcc-aniversario-1891') {
    return 'penarol-curcc-2026-aniversario-1891';
  }
  return cleaned;
}

function buildNuevasImageMap(): Map<string, string[]> {
  const baseDir = path.join(process.cwd(), 'public', 'nuevas');
  const map = new Map<string, string[]>();
  if (!fs.existsSync(baseDir)) return map;

  const folders = fs
    .readdirSync(baseDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  for (const folder of folders) {
    const slugKey = normalizeFolderToSlug(folder);
    const folderPath = path.join(baseDir, folder);
    const files = fs
      .readdirSync(folderPath)
      .filter((f) => /\.(webp|jpe?g|png|avif)$/i.test(f))
      .sort()
      .map((f) => `/nuevas/${folder}/${f}`);

    if (files.length > 0) {
      const existing = map.get(slugKey) || [];
      map.set(slugKey, [...existing, ...files]);
    }
  }
  return map;
}

async function main() {
  const nuevasMap = buildNuevasImageMap();

  const importedIds = new Set(IMPORTED_PRODUCTS.map((p) => p.id));
  const legacyDemoIds = JERSEY_CATALOG.map((p) => p.id).filter((id) => !importedIds.has(id));
  if (legacyDemoIds.length > 0) {
    await prisma.product.deleteMany({
      where: { id: { in: legacyDemoIds } },
    });
  }

  for (const admin of ADMIN_ACCOUNTS) {
    await prisma.user.upsert({
      where: { email: admin.email },
      update: {
        role: UserRole.ADMIN,
      },
      create: {
        email: admin.email,
        name: admin.name,
        passwordHash: '',
        mustChangePassword: true,
        role: UserRole.ADMIN,
        phone: admin.phone,
        department: 'Montevideo',
        locality: 'Centro',
        streetAddress: 'Av. 18 de Julio 1450',
        postalCode: '11100',
      },
    });
  }

  for (const item of IMPORTED_PRODUCTS) {
    const matchedImages = nuevasMap.get(item.slug) || [];
    const resolvedCover = matchedImages[0] ?? item.imageUrl ?? null;

    const product = await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        title: item.title,
        team: item.team,
        league: item.league,
        category: item.category,
        season: item.season,
        brand: item.brand,
        version: item.version,
        price: item.price,
        originalPrice: item.originalPrice ?? null,
        isFull: item.isFull,
        dealOfDay: item.dealOfDay,
        imageUrl: resolvedCover,
        visualSpec: item.visualSpec,
        specs: item.specs,
        description: item.description,
      },
      create: {
        id: item.id,
        slug: item.slug,
        title: item.title,
        team: item.team,
        league: item.league,
        category: item.category,
        season: item.season,
        brand: item.brand,
        version: item.version,
        price: item.price,
        originalPrice: item.originalPrice ?? null,
        isFull: item.isFull,
        dealOfDay: item.dealOfDay,
        imageUrl: resolvedCover,
        visualSpec: item.visualSpec,
        specs: item.specs,
        description: item.description,
      },
    });

    const allUrls = matchedImages.length > 0 ? matchedImages : resolvedCover ? [resolvedCover] : [];
    await Promise.all([
      ...allUrls.map((imgUrl, idx) =>
        prisma.productImage.upsert({
          where: {
            productId_url: {
              productId: product.id,
              url: imgUrl,
            },
          },
          update: {
            isCover: idx === 0,
            sortOrder: idx,
            source: imgUrl.startsWith('/nuevas/') || imgUrl.startsWith('/images/') ? 'local' : 'remote',
          },
          create: {
            productId: product.id,
            url: imgUrl,
            isCover: idx === 0,
            sortOrder: idx,
            source: imgUrl.startsWith('/nuevas/') || imgUrl.startsWith('/images/') ? 'local' : 'remote',
          },
        })
      ),
      ...ALL_SIZES.map((sz) => {
        const sizeEnum = sz as JerseySize;
        return prisma.productSizeStock.upsert({
          where: {
            productId_size: {
              productId: product.id,
              size: sizeEnum,
            },
          },
          update: { stock: item.sizesStock[sizeEnum] ?? 0 },
          create: {
            productId: product.id,
            size: sizeEnum,
            stock: item.sizesStock[sizeEnum] ?? 0,
          },
        });
      }),
    ]);
  }

  await prisma.product.count();
  await prisma.productSizeStock.count();

  const existingOwnerCount = await prisma.ownerArticle.count();
  if (existingOwnerCount === 0) {
    const allProducts = await prisma.product.findMany({
      select: { title: true, price: true, costPrice: true },
      orderBy: { createdAt: 'desc' },
    });
    if (allProducts.length > 0) {
      await prisma.ownerArticle.createMany({
        data: allProducts.map((p) => ({
          name: p.title,
          price: Math.max(0, Math.round(p.price)),
          costPrice: Math.max(0, Math.round(p.costPrice)),
          isActive: true,
        })),
      });
    }
  }
}

main()
  .catch((err) => {
    console.error('Error ejecutando seed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
