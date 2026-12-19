// ./src/app/api/auth/setup-password/route.ts
import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import {
  hashPassword,
  setSessionCookie,
  signSessionToken,
  toAuthUserDto,
} from '../../../../lib/auth';
import { checkRateLimit, verifySameOrigin } from '../../../../lib/rateLimit';

function verifySetupToken(provided: string): boolean {
  const expected = process.env.ADMIN_SETUP_TOKEN?.trim() || '';
  if (!expected || !provided) return false;
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  try {
    const originErr = verifySameOrigin(req);
    if (originErr) return originErr;

    const rateErr = checkRateLimit(req, 'auth:setup-password', 5, 60_000);
    if (rateErr) return rateErr;

    const body = (await req.json()) as {
      email?: string;
      newPassword?: string;
      confirmPassword?: string;
      setupToken?: string;
    };
    const email = (body.email || '').trim().toLowerCase().slice(0, 120);
    const newPassword = body.newPassword || '';
    const confirmPassword = body.confirmPassword || '';
    const setupToken = (body.setupToken || '').trim();

    if (!verifySetupToken(setupToken)) {
      return NextResponse.json(
        {
          ok: false,
          message:
            'La configuración inicial de contraseña requiere un token válido de activación.',
        },
        { status: 403 }
      );
    }

    if (!email || newPassword.length < 8 || newPassword.length > 128) {
      return NextResponse.json(
        { ok: false, message: 'La nueva contraseña debe tener entre 8 y 128 caracteres.' },
        { status: 400 }
      );
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        { ok: false, message: 'Las contraseñas no coinciden.' },
        { status: 400 }
      );
    }

    const updatedCount = await prisma.user.updateMany({
      where: {
        email,
        OR: [{ mustChangePassword: true }, { passwordHash: '' }],
      },
      data: {
        passwordHash: hashPassword(newPassword),
        mustChangePassword: false,
      },
    });

    if (updatedCount.count === 0) {
      return NextResponse.json(
        {
          ok: false,
          message: 'No es posible configurar la contraseña para esta cuenta.',
        },
        { status: 409 }
      );
    }

    const updated = await prisma.user.findUnique({ where: { email } });
    if (!updated) {
      return NextResponse.json(
        { ok: false, message: 'Cuenta no encontrada.' },
        { status: 404 }
      );
    }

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
