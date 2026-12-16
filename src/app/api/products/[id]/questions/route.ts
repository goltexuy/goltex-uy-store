// ./src/app/api/products/[id]/questions/route.ts
import { NextResponse } from 'next/server';
import { getSessionUserId } from '../../../../../lib/auth';
import { prisma } from '../../../../../lib/prisma';
import { checkRateLimit, verifySameOrigin } from '../../../../../lib/rateLimit';
import { sanitizeTextInput } from '../../../../../utils/security';

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const originErr = verifySameOrigin(req);
    if (originErr) return originErr;

    const rateErr = checkRateLimit(req, 'products:questions', 10, 60_000);
    if (rateErr) return rateErr;

    const { id: productId } = await context.params;
    const body = (await req.json()) as { question?: string };
    const clean = sanitizeTextInput(body.question || '', 500);

    if (!clean) {
      return NextResponse.json(
        { ok: false, message: 'Escribí una pregunta válida (máximo 500 caracteres).' },
        { status: 400 }
      );
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true },
    });
    if (!product) {
      return NextResponse.json(
        { ok: false, message: 'Producto no encontrado.' },
        { status: 404 }
      );
    }

    const userId = await getSessionUserId();
    const answer =
      '¡Hola! Gracias por tu consulta. Confirmamos stock, medidas reales y fotos por WhatsApp o Instagram @goltex.uy.';

    const created = await prisma.productQuestion.create({
      data: {
        productId,
        userId: userId ?? null,
        question: clean,
        answer,
        answeredAt: new Date(),
      },
    });

    return NextResponse.json({
      ok: true,
      question: {
        id: created.id,
        question: created.question,
        answer: created.answer || answer,
        date: created.createdAt.toLocaleDateString('es-UY'),
      },
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: 'No pudimos guardar la pregunta.' },
      { status: 500 }
    );
  }
}
