// ./src/app/api/auth/profile/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { getSessionUserId, toAuthUserDto } from '../../../../lib/auth';
import { checkRateLimit, verifySameOrigin } from '../../../../lib/rateLimit';
import { URUGUAY_DEPARTMENTS } from '../../../../services/catalogService';
import { sanitizeTextInput } from '../../../../utils/security';

export async function PATCH(req: Request) {
  try {
    const originErr = verifySameOrigin(req);
    if (originErr) return originErr;

    const rateErr = checkRateLimit(req, 'auth:profile', 20, 60_000);
    if (rateErr) return rateErr;

    const userId = await getSessionUserId();
    if (!userId) {
      return NextResponse.json({ ok: false, message: 'Sesión no iniciada.' }, { status: 401 });
    }

    const body = (await req.json()) as {
      name?: string;
      phone?: string;
      documentId?: string;
      department?: string;
      locality?: string;
      streetAddress?: string;
      postalCode?: string;
    };

    const trimmedName = body.name !== undefined ? sanitizeTextInput(body.name, 120) : undefined;
    if (trimmedName !== undefined && !trimmedName) {
      return NextResponse.json(
        { ok: false, message: 'El nombre no puede quedar vacío.' },
        { status: 400 }
      );
    }

    const validDepartment =
      body.department !== undefined && URUGUAY_DEPARTMENTS.includes(body.department)
        ? body.department
        : undefined;

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(trimmedName !== undefined ? { name: trimmedName } : {}),
        ...(body.phone !== undefined ? { phone: sanitizeTextInput(body.phone, 40) } : {}),
        ...(body.documentId !== undefined
          ? { documentId: sanitizeTextInput(body.documentId, 24) || null }
          : {}),
        ...(validDepartment !== undefined ? { department: validDepartment } : {}),
        ...(body.locality !== undefined ? { locality: sanitizeTextInput(body.locality, 80) } : {}),
        ...(body.streetAddress !== undefined
          ? { streetAddress: sanitizeTextInput(body.streetAddress, 200) }
          : {}),
        ...(body.postalCode !== undefined ? { postalCode: sanitizeTextInput(body.postalCode, 12) } : {}),
      },
    });

    return NextResponse.json({ ok: true, user: toAuthUserDto(updated) });
  } catch {
    return NextResponse.json(
      { ok: false, message: 'No pudimos actualizar tu perfil.' },
      { status: 500 }
    );
  }
}
