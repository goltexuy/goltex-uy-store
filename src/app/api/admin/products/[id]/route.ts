// ./src/app/api/admin/products/[id]/route.ts
import { NextResponse } from 'next/server';
import { withAdminParamsRoute } from '../../../../../lib/adminRoute';
import { prisma } from '../../../../../lib/prisma';

export const DELETE = withAdminParamsRoute<{ id: string }>(
  async (_req, { id }) => {
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  },
  { errorMessage: 'No pudimos eliminar el producto de la base de datos.' }
);
