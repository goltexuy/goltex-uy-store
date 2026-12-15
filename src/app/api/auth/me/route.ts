// ./src/app/api/auth/me/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { getSessionUserId, toAuthUserDto } from '../../../../lib/auth';

export async function GET() {
  try {
    const userId = await getSessionUserId();
    if (!userId) {
      return NextResponse.json({ ok: true, user: null });
    }
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return NextResponse.json({ ok: true, user: null });
    }
    return NextResponse.json({ ok: true, user: toAuthUserDto(user) });
  } catch {
    return NextResponse.json({ ok: true, user: null });
  }
}
