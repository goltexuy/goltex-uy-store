// ./src/app/page.tsx
import { HeroCarousel, BenefitsStrip, CatalogSection } from '../components/home';

export default function HomePage() {
  return (
    <main>
      <HeroCarousel />
      <BenefitsStrip />
      <CatalogSection />
    </main>
  );
}
