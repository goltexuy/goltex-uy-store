// ./src/app/api/auth/setup-password/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import {
  hashPassword,
  setSessionCookie,
  signSessionToken,
  toAuthUserDto,
} from '../../../../lib/auth';

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      email?: string;
      newPassword?: string;
      confirmPassword?: string;
    };
    const email = (body.email || '').trim().toLowerCase();
    const newPassword = body.newPassword || '';
    const confirmPassword = body.confirmPassword || '';

    if (!email || newPassword.length < 6) {
      return NextResponse.json(
        { ok: false, message: 'La nueva contraseña debe tener al menos 6 caracteres.' },
        { status: 400 }
      );
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        { ok: false, message: 'Las contraseñas no coinciden.' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json(
        { ok: false, message: 'Cuenta no encontrada.' },
        { status: 404 }
      );
    }

    if (!user.mustChangePassword && user.passwordHash !== '') {
      return NextResponse.json(
        { ok: false, message: 'Esta cuenta ya tiene una contraseña configurada.' },
        { status: 409 }
      );
    }

    const updated = await prisma.user.update({
      where: { email },
      data: {
        passwordHash: hashPassword(newPassword),
        mustChangePassword: false,
      },
    });

    const dto = toAuthUserDto(updated);
    const token = signSessionToken(dto);
    const res = NextResponse.json({ ok: true, user: dto });
    setSessionCookie(res, token);
    return res;
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Error al guardar la contraseña.' },
      { status: 500 }
    );
  }
}
