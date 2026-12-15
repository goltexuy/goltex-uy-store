// ./src/app/api/admin/sales/[id]/route.ts
import { NextResponse } from 'next/server';
import { requireAdminUser } from '../../../../../lib/auth';
import { prisma } from '../../../../../lib/prisma';
import { sanitizeTextInput } from '../../../../../utils/security';

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authError = await requireAdminUser();
    if (authError) return authError;

    const { id } = await context.params;
    const body = (await req.json()) as {
      status?: string;
      buyerInstagram?: string;
      buyerFacebook?: string;
      buyerTiktok?: string;
      buyerNotes?: string;
    };

    const updated = await prisma.adminSale.update({
      where: { id },
      data: {
        ...(body.status !== undefined ? { status: sanitizeTextInput(body.status, 40) } : {}),
        ...(body.buyerInstagram !== undefined
          ? { buyerInstagram: sanitizeTextInput(body.buyerInstagram, 80) }
          : {}),
        ...(body.buyerFacebook !== undefined
          ? { buyerFacebook: sanitizeTextInput(body.buyerFacebook, 80) }
          : {}),
        ...(body.buyerTiktok !== undefined
          ? { buyerTiktok: sanitizeTextInput(body.buyerTiktok, 80) }
          : {}),
        ...(body.buyerNotes !== undefined ? { buyerNotes: sanitizeTextInput(body.buyerNotes, 500) } : {}),
      },
      include: { items: true },
    });

    return NextResponse.json({ ok: true, sale: updated });
  } catch {
    return NextResponse.json(
      { ok: false, message: 'No pudimos actualizar la venta.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authError = await requireAdminUser();
    if (authError) return authError;

    const { id } = await context.params;
    await prisma.adminSale.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, message: 'No pudimos eliminar la venta.' },
      { status: 500 }
    );
  }
}
