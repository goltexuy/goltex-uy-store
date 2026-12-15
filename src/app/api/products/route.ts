// ./src/app/api/products/route.ts
import { NextResponse } from 'next/server';
import { getCatalogProducts } from '../../../lib/products';

export async function GET() {
  const products = await getCatalogProducts();
  return NextResponse.json({ ok: true, products });
}
