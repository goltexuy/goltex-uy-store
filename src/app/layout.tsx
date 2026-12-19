// ./src/app/layout.tsx
import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Barlow_Condensed } from 'next/font/google';
import './globals.css';
import { StoreShell } from '../components/layout';
import { getCatalogProducts } from '../lib/products';
import { getActiveSiteCampaigns } from '../lib/campaigns';

export const dynamic = 'force-dynamic';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const barlowCondensed = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['700', '800'],
  variable: '--font-barlow-condensed',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'GOLTEX.uy — Tienda de Camisetas Deportivas en Uruguay',
    template: '%s | GOLTEX.uy',
  },
  description:
    'Tienda online de camisetas deportivas con fútbol uruguayo, selecciones y clubes europeos. Precios en $U, pago con Mercado Pago o transferencia, envío a 19 departamentos por DAC.',
  icons: {
    icon: '/assets/aistudio/Meta_AI_goltex_circular_celeste_blanco_20261201_052548_6e077757.png',
  },
  openGraph: {
    title: 'GOLTEX.uy — Tienda de Camisetas Deportivas en Uruguay',
    description:
      'Tienda online de camisetas deportivas con fútbol uruguayo, selecciones y clubes europeos. Precios en $U, pago con Mercado Pago o transferencia, envío a 19 departamentos por DAC.',
    type: 'website',
    locale: 'es_UY',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [initialProducts, initialCampaigns] = await Promise.all([
    getCatalogProducts(),
    getActiveSiteCampaigns(),
  ]);

  return (
    <html
      lang="es"
      className={`${plusJakartaSans.variable} ${barlowCondensed.variable}`}
    >
      <body className="font-sans antialiased bg-[#EEF2F6] text-[#0B0D10]">
        <StoreShell initialProducts={initialProducts} initialCampaigns={initialCampaigns}>
          {children}
        </StoreShell>
      </body>
    </html>
  );
}
