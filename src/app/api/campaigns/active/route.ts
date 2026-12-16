// ./src/app/api/campaigns/active/route.ts
import { NextResponse } from 'next/server';
import { getActiveHeroBanners, getActiveSiteCampaigns } from '../../../../lib/campaigns';

export const dynamic = 'force-dynamic';

export async function GET() {
  const [banners, campaigns] = await Promise.all([
    getActiveHeroBanners(),
    getActiveSiteCampaigns(),
  ]);

  return NextResponse.json({
    ok: true,
    banners,
    campaigns,
  });
}
