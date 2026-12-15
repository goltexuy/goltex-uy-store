// ./src/app/page.tsx
import { HeroCarousel } from '../components/HeroCarousel';
import { BenefitsStrip } from '../components/BenefitsStrip';
import { CatalogSection } from '../components/CatalogSection';

export default function HomePage() {
  return (
    <main>
      <HeroCarousel />
      <BenefitsStrip />
      <CatalogSection />
    </main>
  );
}
