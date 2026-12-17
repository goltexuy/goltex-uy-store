// ./src/app/api/admin/owner-articles/[id]/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '../../../../../lib/prisma';
import { requireAdminUser } from '../../../../../lib/auth';
import { verifySameOrigin } from '../../../../../lib/rateLimit';
import { sanitizeTextInput } from '../../../../../utils/security';

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const authError = await requireAdminUser();
  if (authError) return authError;

  const { id } = await context.params;
  try {
    const body = (await req.json()) as Record<string, unknown>;
    const data: { name?: string; price?: number; costPrice?: number; isActive?: boolean } = {};

    if (body.name !== undefined) {
      const cleanName = sanitizeTextInput(String(body.name), 120);
      if (!cleanName) {
        return NextResponse.json(
          { ok: false, message: 'El nombre no puede quedar vacío.' },
          { status: 400 }
        );
      }
      data.name = cleanName;
    }

    if (body.price !== undefined) {
      const parsed = Number(body.price);
      if (!Number.isFinite(parsed) || parsed < 0) {
        return NextResponse.json(
          { ok: false, message: 'Ingresá un precio válido en $U.' },
          { status: 400 }
        );
      }
      data.price = Math.round(parsed);
    }

    if (body.costPrice !== undefined) {
      const parsedCost = Number(body.costPrice);
      if (!Number.isFinite(parsedCost) || parsedCost < 0) {
        return NextResponse.json(
          { ok: false, message: 'Ingresá un precio de costo válido en $U.' },
          { status: 400 }
        );
      }
      data.costPrice = Math.round(parsedCost);
    }

    if (body.isActive !== undefined) {
      data.isActive = Boolean(body.isActive);
    }

    const article = await prisma.ownerArticle.update({
      where: { id },
      data,
    });

    return NextResponse.json({ ok: true, article });
  } catch (error) {
    console.error('[GOLTEX admin owner-articles PATCH]', error);
    return NextResponse.json(
      { ok: false, message: 'No se pudo actualizar el artículo.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const originErr = verifySameOrigin(req);
  if (originErr) return originErr;

  const authError = await requireAdminUser();
  if (authError) return authError;

  const { id } = await context.params;
  try {
    await prisma.ownerArticle.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[GOLTEX admin owner-articles DELETE]', error);
    return NextResponse.json(
      { ok: false, message: 'No se pudo eliminar el artículo.' },
      { status: 500 }
    );
  }
}
