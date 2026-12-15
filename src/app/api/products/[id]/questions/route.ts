// ./src/app/api/products/[id]/questions/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '../../../../../lib/prisma';

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: productId } = await context.params;
    const body = (await req.json()) as { question?: string };
    const clean = (body.question || '').trim();

    if (!clean) {
      return NextResponse.json(
        { ok: false, message: 'Escribí una pregunta válida.' },
        { status: 400 }
      );
    }

    const answer =
      '¡Hola! Gracias por tu consulta. Confirmamos stock, medidas reales y fotos por WhatsApp o Instagram @goltex.uy.';

    const created = await prisma.productQuestion.create({
      data: {
        productId,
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
