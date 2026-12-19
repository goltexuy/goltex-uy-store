import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { UserRole } from '@prisma/client';
import { prisma } from '../src/lib/prisma';

interface GiveawayEntry {
  id: string;
  campaignSlug: string;
  consentAt: string;
  consentimiento: boolean;
  createdAt: string;
  email: string;
  favorito: string | null;
  ipHash: string;
  mayor18: boolean;
  nombre: string;
  referralCode: string;
  referredByCode: string | null;
  uaHash: string | null;
  updatedAt: string;
  utmCampaign: string | null;
  utmContent: string | null;
  utmMedium: string | null;
  utmSource: string | null;
  whatsapp: string;
}

interface Subscriber {
  id: string;
  consentAt: string;
  consentimiento: boolean;
  createdAt: string;
  email: string;
  favorito: string | null;
  nombre: string;
  origen: string;
  unsubscribedAt: string | null;
  updatedAt: string;
  whatsapp: string;
}

interface UserJson {
  id: string;
  address: string;
  createdAt: string;
  department: string;
  docCi: string;
  email: string;
  emailVerified: string | null;
  image: string | null;
  locality: string;
  name: string;
  passwordChangedAt: string | null;
  passwordHash: string | null;
  phone: string;
  role: string;
  updatedAt: string;
}

function readJson<T>(filename: string): T[] {
  const filePath = path.join(process.cwd(), 'prisma', 'datos', filename);
  const content = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(content) as T[];
}

async function main() {
  console.log('📥 Leyendo archivos JSON...');
  const giveawayEntries = readJson<GiveawayEntry>('public-giveaway_entries-selection.json');
  const subscribers = readJson<Subscriber>('public-subscribers-selection.json');
  const users = readJson<UserJson>('public-users-selection.json');

  console.log(`  - giveaway_entries: ${giveawayEntries.length}`);
  console.log(`  - subscribers: ${subscribers.length}`);
  console.log(`  - users: ${users.length}`);

  // 0. SITE CAMPAIGNS - crear/actualizar campañas referenciadas
  console.log('\n📋 Verificando/creando campañas...');
  const campaignSlugs = [...new Set(giveawayEntries.map(g => g.campaignSlug))];
  for (const slug of campaignSlugs) {
    await prisma.siteCampaign.upsert({
      where: { id: slug },
      update: {},
      create: {
        id: slug,
        type: 'modal',
        badge: 'SORTEO',
        title: slug === 'sorteo-goltex-2026' ? 'Sorteo GOLTEX 2026' : 'Sorteo Reyes 2027',
        subtitle: '',
        bodyText: '',
        imageUrl: '',
        ctaLabel: 'Participar ahora',
        ctaUrl: '',
        accentColor: '#24B3F0',
        isActive: true,
        showOnce: true,
        allowRegistration: true,
        requireInstagram: false,
        requirePhone: true,
        prizeSummary: '',
      },
    });
  }
  console.log(`  ✓ ${campaignSlugs.length} campañas aseguradas`);

  // 1. USERS - upsert por email
  console.log('\n👥 Importando usuarios...');
  for (const u of users) {
    const role = u.role === 'ADMIN' ? UserRole.ADMIN : UserRole.USER;
    await prisma.user.upsert({
      where: { email: u.email },
      update: {
        name: u.name,
        passwordHash: u.passwordHash || '',
        mustChangePassword: false,
        role,
        phone: u.phone,
        department: u.department || 'Montevideo',
        locality: u.locality,
        streetAddress: u.address,
        docCi: u.docCi || null,
      },
      create: {
        id: u.id,
        email: u.email,
        name: u.name,
        passwordHash: u.passwordHash || '',
        mustChangePassword: false,
        role,
        phone: u.phone,
        department: u.department || 'Montevideo',
        locality: u.locality,
        streetAddress: u.address,
        postalCode: '',
        docCi: u.docCi || null,
        createdAt: new Date(u.createdAt),
      },
    });
  }
  console.log(`  ✓ ${users.length} usuarios procesados`);

  // 2. CAMPAIGN_REGISTRATIONS - upsert por referralCode
  console.log('\n🎁 Importando inscripciones a sorteos...');
  for (const g of giveawayEntries) {
    await prisma.campaignRegistration.upsert({
      where: { referralCode: g.referralCode },
      update: {
        name: g.nombre,
        email: g.email,
        phone: g.whatsapp,
        favorito: g.favorito,
        referredByCode: g.referredByCode,
        consentimiento: g.consentimiento,
        consentAt: new Date(g.consentAt),
        mayor18: g.mayor18,
        ipHash: g.ipHash,
        uaHash: g.uaHash,
        utmCampaign: g.utmCampaign,
        utmMedium: g.utmMedium,
        utmSource: g.utmSource,
        utmContent: g.utmContent,
        campaignId: g.campaignSlug,
      },
      create: {
        id: g.id,
        name: g.nombre,
        email: g.email,
        phone: g.whatsapp,
        favorito: g.favorito,
        referralCode: g.referralCode,
        referredByCode: g.referredByCode,
        consentimiento: g.consentimiento,
        consentAt: new Date(g.consentAt),
        mayor18: g.mayor18,
        ipHash: g.ipHash,
        uaHash: g.uaHash,
        utmCampaign: g.utmCampaign,
        utmMedium: g.utmMedium,
        utmSource: g.utmSource,
        utmContent: g.utmContent,
        isWinner: false,
        department: 'Montevideo',
        notes: '',
        campaignId: g.campaignSlug,
        createdAt: new Date(g.createdAt),
      },
    });
  }
  console.log(`  ✓ ${giveawayEntries.length} inscripciones procesadas`);

  // 3. NEWSLETTER_SUBSCRIBERS - upsert por email
  console.log('\n📧 Importando suscriptores...');
  for (const s of subscribers) {
    await prisma.newsletterSubscriber.upsert({
      where: { email: s.email },
      update: {
        name: s.nombre,
        whatsapp: s.whatsapp,
        favorito: s.favorito,
        origen: s.origen,
        consentimiento: s.consentimiento,
        consentAt: new Date(s.consentAt),
        unsubscribedAt: s.unsubscribedAt ? new Date(s.unsubscribedAt) : null,
      },
      create: {
        id: s.id,
        email: s.email,
        name: s.nombre,
        whatsapp: s.whatsapp,
        favorito: s.favorito,
        origen: s.origen,
        consentimiento: s.consentimiento,
        consentAt: new Date(s.consentAt),
        unsubscribedAt: s.unsubscribedAt ? new Date(s.unsubscribedAt) : null,
        createdAt: new Date(s.createdAt),
      },
    });
  }
  console.log(`  ✓ ${subscribers.length} suscriptores procesados`);

  // Verificación final
  console.log('\n🔍 Verificando conteos en base de datos...');
  const userCount = await prisma.user.count();
  const regCount = await prisma.campaignRegistration.count();
  const subCount = await prisma.newsletterSubscriber.count();
  const referredCount = await prisma.campaignRegistration.count({
    where: { referredByCode: { not: null } },
  });

  console.log(`  Users: ${userCount}`);
  console.log(`  CampaignRegistrations: ${regCount}`);
  console.log(`  NewsletterSubscribers: ${subCount}`);
  console.log(`  Registrations con referido: ${referredCount}`);

  console.log('\n✅ Migración completada exitosamente');
}

main()
  .catch((err) => {
    console.error('❌ Error ejecutando seed histórico:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });