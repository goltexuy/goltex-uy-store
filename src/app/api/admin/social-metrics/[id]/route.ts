// ./src/app/api/admin/social-metrics/[id]/route.ts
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
    await prisma.socialMetric.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, message: 'No pudimos eliminar el registro de red social.' },
      { status: 500 }
    );
  }
}
