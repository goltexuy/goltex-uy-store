// ./src/app/api/products/[id]/questions/route.ts
import { NextResponse } from 'next/server';
import { getSessionUserId } from '../../../../../lib/auth';
import { prisma } from '../../../../../lib/prisma';
import {
  DEFAULT_PRODUCT_QUESTION_ANSWER,
  mapProductQuestionToDto,
} from '../../../../../lib/products';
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

    const { id: rawProductId } = await context.params;
    const productId = sanitizeTextInput(rawProductId || '', 64);
    if (!productId) {
      return NextResponse.json(
        { ok: false, message: 'Identificador de producto inválido.' },
        { status: 400 }
      );
    }

    let body: { question?: unknown };
    try {
      body = (await req.json()) as { question?: unknown };
    } catch {
      return NextResponse.json(
        { ok: false, message: 'Formato de solicitud inválido.' },
        { status: 400 }
      );
    }

    const clean = sanitizeTextInput(typeof body.question === 'string' ? body.question : '', 500);
    if (!clean) {
      return NextResponse.json(
        { ok: false, message: 'Escribí una pregunta válida (máximo 500 caracteres).' },
        { status: 400 }
      );
    }

    const [product, userId] = await Promise.all([
      prisma.product.findUnique({
        where: { id: productId },
        select: { id: true },
      }),
      getSessionUserId(),
    ]);

    if (!product) {
      return NextResponse.json(
        { ok: false, message: 'Producto no encontrado.' },
        { status: 404 }
      );
    }

    const created = await prisma.productQuestion.create({
      data: {
        productId,
        userId: userId ?? null,
        question: clean,
        answer: DEFAULT_PRODUCT_QUESTION_ANSWER,
        answeredAt: new Date(),
      },
    });

    return NextResponse.json({
      ok: true,
      question: mapProductQuestionToDto(created),
    });
  } catch (err) {
    console.error('[GOLTEX /api/products/questions] Error guardando pregunta:', err);
    return NextResponse.json(
      { ok: false, message: 'No pudimos guardar la pregunta.' },
      { status: 500 }
    );
  }
}
