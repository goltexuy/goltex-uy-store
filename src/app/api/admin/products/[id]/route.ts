// ./src/app/api/admin/products/[id]/route.ts
import { NextResponse } from 'next/server';
import { requireAdminUser } from '../../../../../lib/auth';
import { prisma } from '../../../../../lib/prisma';

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authError = await requireAdminUser();
    if (authError) return authError;

    const { id } = await context.params;
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, message: 'No pudimos eliminar el producto de la base de datos.' },
      { status: 500 }
    );
  }
}
