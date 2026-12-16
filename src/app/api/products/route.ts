// ./src/app/api/products/route.ts
import { NextResponse } from 'next/server';
import { loadCatalogProducts } from '../../../lib/products';

export async function GET() {
  try {
    const products = await loadCatalogProducts();
    return NextResponse.json({ ok: true, products });
  } catch (err) {
    console.error('[GOLTEX /api/products] Error cargando catálogo:', err);
    return NextResponse.json(
      { ok: false, message: 'No pudimos cargar el catálogo de productos.' },
      { status: 500 }
    );
  }
}
