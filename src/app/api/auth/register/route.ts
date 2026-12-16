// ./src/app/api/auth/register/route.ts
import { NextResponse } from 'next/server';
import { UserRole } from '@prisma/client';
import { prisma } from '../../../../lib/prisma';
import {
  hashPassword,
  isValidEmail,
  setSessionCookie,
  signSessionToken,
  toAuthUserDto,
} from '../../../../lib/auth';
import { checkRateLimit, verifySameOrigin } from '../../../../lib/rateLimit';
import { URUGUAY_DEPARTMENTS } from '../../../../services/catalogService';
import { sanitizeTextInput } from '../../../../utils/security';

export async function POST(req: Request) {
  try {
    const originErr = verifySameOrigin(req);
    if (originErr) return originErr;

    const rateErr = checkRateLimit(req, 'auth:register', 5, 60_000);
    if (rateErr) return rateErr;

    const body = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
      phone?: string;
      documentId?: string;
      department?: string;
      locality?: string;
      streetAddress?: string;
      postalCode?: string;
    };

    const email = sanitizeTextInput(body.email || '', 120).toLowerCase();
    const name = sanitizeTextInput(body.name || '', 120);
    const password = body.password || '';

    if (!name || !isValidEmail(email) || password.length < 6 || password.length > 128) {
      return NextResponse.json(
        {
          ok: false,
          message: 'Completá tu nombre, email válido y una contraseña entre 6 y 128 caracteres.',
        },
        { status: 400 }
      );
    }

    const department =
      body.department && URUGUAY_DEPARTMENTS.includes(body.department)
        ? body.department
        : 'Montevideo';

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { ok: false, message: 'Ya existe una cuenta registrada con ese correo electrónico.' },
        { status: 409 }
      );
    }

    const created = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: hashPassword(password),
        mustChangePassword: false,
        role: UserRole.USER,
        phone: sanitizeTextInput(body.phone || '', 40),
        documentId: body.documentId ? sanitizeTextInput(body.documentId, 24) || null : null,
        department,
        locality: sanitizeTextInput(body.locality || '', 80),
        streetAddress: sanitizeTextInput(body.streetAddress || '', 200),
        postalCode: sanitizeTextInput(body.postalCode || '', 12),
      },
    });

    const dto = toAuthUserDto(created);
    const token = signSessionToken(dto);
    const res = NextResponse.json({ ok: true, user: dto });
    setSessionCookie(res, token);
    return res;
  } catch {
    return NextResponse.json(
      { ok: false, message: 'No pudimos crear tu cuenta en este momento.' },
      { status: 500 }
    );
  }
}
