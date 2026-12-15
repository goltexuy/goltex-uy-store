// ./src/app/api/auth/profile/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { getSessionUserId, toAuthUserDto } from '../../../../lib/auth';
import { URUGUAY_DEPARTMENTS } from '../../../../services/catalogService';

export async function PATCH(req: Request) {
  try {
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

    const trimmedName = body.name !== undefined ? body.name.trim() : undefined;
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
        ...(body.phone !== undefined ? { phone: body.phone.trim() } : {}),
        ...(body.documentId !== undefined ? { documentId: body.documentId?.trim() || null } : {}),
        ...(validDepartment !== undefined ? { department: validDepartment } : {}),
        ...(body.locality !== undefined ? { locality: body.locality.trim() } : {}),
        ...(body.streetAddress !== undefined ? { streetAddress: body.streetAddress.trim() } : {}),
        ...(body.postalCode !== undefined ? { postalCode: body.postalCode.trim() } : {}),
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
