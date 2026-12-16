// ./src/app/api/auth/login/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import {
  setSessionCookie,
  signSessionToken,
  toAuthUserDto,
  verifyPassword,
} from '../../../../lib/auth';
import { checkRateLimit, verifySameOrigin } from '../../../../lib/rateLimit';

export async function POST(req: Request) {
  try {
    const originErr = verifySameOrigin(req);
    if (originErr) return originErr;

    const rateErr = checkRateLimit(req, 'auth:login', 10, 60_000);
    if (rateErr) return rateErr;

    const body = (await req.json()) as { email?: string; password?: string };
    const email = (body.email || '').trim().toLowerCase().slice(0, 120);
    const password = (body.password || '').slice(0, 128);

    if (!email) {
      return NextResponse.json(
        { ok: false, message: 'Ingresá tu correo electrónico.' },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json(
        { ok: false, message: 'Correo o contraseña incorrectos.' },
        { status: 401 }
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
    setSessionCookie(res, token);
    return res;
  } catch {
    return NextResponse.json(
      { ok: false, message: 'No pudimos validar tu ingreso en este momento.' },
      { status: 500 }
    );
  }
}
