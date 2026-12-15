// ./src/app/producto/[slug]/page.tsx
import type { Metadata } from 'next';
import { getCatalogProducts, getProductBySlug } from '../../../lib/products';
import { ProductDetailView } from '../../../components/producto';
import { formatUYU } from '../../../utils/formatters';

export const dynamic = 'force-dynamic';

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const products = await getCatalogProducts();
  return products.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const product = await getProductBySlug(decodedSlug);

  if (!product) {
    return {
      title: 'Camiseta deportiva GOLTEX.uy',
      description: 'Descubrí camisetas deportivas con envío a los 19 departamentos de Uruguay.',
    };
  }

  return {
    title: product.title,
    description:
      product.price > 0
        ? `${product.title} a ${formatUYU(product.price)} en GOLTEX.uy. Envíos a todo Uruguay.`
        : `${product.title} en GOLTEX.uy. Consultá precio y talles disponibles.`,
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
  const initialProduct = await getProductBySlug(decodedSlug);

  return <ProductDetailView slug={decodedSlug} initialProduct={initialProduct} />;
}
