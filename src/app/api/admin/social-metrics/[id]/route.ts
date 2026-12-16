// ./src/app/api/admin/social-metrics/[id]/route.ts
import { NextResponse } from 'next/server';
import { withAdminParamsRoute } from '../../../../../lib/adminRoute';
import { prisma } from '../../../../../lib/prisma';

export const DELETE = withAdminParamsRoute<{ id: string }>(
  async (_req, { id }) => {
    await prisma.socialMetric.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  },
  { errorMessage: 'No pudimos eliminar el registro de red social.' }
);
