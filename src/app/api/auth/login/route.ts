// ./src/app/api/auth/login/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
  toAuthUserDto,
  verifyPassword,
} from '../../../../lib/auth';

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';

    if (!email) {
      return NextResponse.json(
        { ok: false, message: 'Ingresá tu correo electrónico.' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json(
        { ok: false, message: 'Usuario no encontrado.' },
        { status: 404 }
      );
    }

    if (user.mustChangePassword || user.passwordHash === '') {
      return NextResponse.json({
        ok: false,
        requiresPasswordSetup: true,
        email: user.email,
        name: user.name,
        message: 'Es tu primer ingreso. Definí una contraseña nueva para activar tu cuenta.',
      });
    }

    if (!password || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { ok: false, message: 'Correo o contraseña incorrectos.' },
        { status: 401 }
      );
    }

    const dto = toAuthUserDto(user);
    const token = signSessionToken(dto);
    const res = NextResponse.json({ ok: true, user: dto });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json(
      { ok: false, message: 'No pudimos validar tu ingreso en este momento.' },
      { status: 500 }
    );
  }
}
