// ./src/app/api/auth/register/route.ts
import { NextResponse } from 'next/server';
import { UserRole } from '@prisma/client';
import { prisma } from '../../../../lib/prisma';
import {
  hashPassword,
  SESSION_COOKIE_NAME,
  signSessionToken,
  toAuthUserDto,
} from '../../../../lib/auth';

export async function POST(req: Request) {
  try {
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

    const email = (body.email || '').trim().toLowerCase();
    const name = (body.name || '').trim();
    const password = body.password || '';

    if (!name || !email || password.length < 6) {
      return NextResponse.json(
        {
          ok: false,
          message: 'Completá tu nombre, email válido y una contraseña de al menos 6 caracteres.',
        },
        { status: 400 }
      );
    }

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
        phone: (body.phone || '').trim(),
        documentId: body.documentId?.trim() || null,
        department: body.department || 'Montevideo',
        locality: (body.locality || '').trim(),
        streetAddress: (body.streetAddress || '').trim(),
        postalCode: (body.postalCode || '').trim(),
      },
    });

    const dto = toAuthUserDto(created);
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
      { ok: false, message: 'No pudimos crear tu cuenta en este momento.' },
      { status: 500 }
    );
  }
}
