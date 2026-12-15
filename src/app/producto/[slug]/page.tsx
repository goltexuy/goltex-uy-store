// ./src/app/producto/[slug]/page.tsx
import type { Metadata } from 'next';
import { JERSEY_CATALOG } from '../../../services/catalogService';
import { ProductDetailView } from '../../../components/ProductDetailView';
import { formatUYU } from '../../../utils/formatters';

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return JERSEY_CATALOG.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const product = JERSEY_CATALOG.find((p) => p.slug === decodedSlug);

  if (!product) {
    return {
      title: 'Camiseta oficial GOLTEX.uy',
      description: 'Descubrí camisetas oficiales con cuotas sin recargo y Envío Full a todo Uruguay.',
    };
  }

  return {
    title: product.title,
    description: `${product.title} a ${formatUYU(product.price)} en GOLTEX.uy. Hasta ${product.installments} cuotas sin recargo y envío a todo Uruguay.`,
    openGraph: {
      title: `${product.title} | GOLTEX.uy`,
      description: product.description,
      images: product.imageUrl ? [{ url: product.imageUrl }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const initialProduct = JERSEY_CATALOG.find((p) => p.slug === decodedSlug) ?? null;

  return <ProductDetailView slug={decodedSlug} initialProduct={initialProduct} />;
}
