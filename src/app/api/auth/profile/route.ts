// ./src/app/api/auth/profile/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { getSessionUserId, toAuthUserDto } from '../../../../lib/auth';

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

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(body.name !== undefined ? { name: body.name.trim() } : {}),
        ...(body.phone !== undefined ? { phone: body.phone.trim() } : {}),
        ...(body.documentId !== undefined ? { documentId: body.documentId?.trim() || null } : {}),
        ...(body.department !== undefined ? { department: body.department } : {}),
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
