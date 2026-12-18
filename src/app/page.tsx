// ./src/app/page.tsx
import { HeroCarousel, BenefitsStrip, CatalogSection } from '../components/home';
import { getActiveHeroBanners } from '../lib/campaigns';
import { HomeSorteoModal } from '../components/sorteo/HomeSorteoModal';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const initialBanners = await getActiveHeroBanners();

  return (
    <main>
      <HeroCarousel initialBanners={initialBanners} />
      <BenefitsStrip />
      <CatalogSection />
      <HomeSorteoModal sorteoCount={0} sorteoClosed={false} />
    </main>
  );
}
