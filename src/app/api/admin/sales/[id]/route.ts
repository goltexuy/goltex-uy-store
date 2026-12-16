// ./src/app/api/admin/sales/[id]/route.ts
import { NextResponse } from 'next/server';
import { withAdminParamsRoute } from '../../../../../lib/adminRoute';
import { prisma } from '../../../../../lib/prisma';
import { sanitizeTextInput } from '../../../../../utils/security';

export const PATCH = withAdminParamsRoute<{ id: string }>(
  async (req, { id }) => {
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
  },
  { errorMessage: 'No pudimos actualizar la venta.' }
);

export const DELETE = withAdminParamsRoute<{ id: string }>(
  async (_req, { id }) => {
    await prisma.adminSale.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  },
  { errorMessage: 'No pudimos eliminar la venta.' }
);
