import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { cloudSites } from '@/lib/schema';
import { eq, like, or, and, sql, asc } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const conditions: ReturnType<typeof eq>[] = [];

  if (params.get('region')) conditions.push(eq(cloudSites.region, params.get('region')!));
  if (params.get('oem')) conditions.push(eq(cloudSites.oem, params.get('oem')!));
  if (params.get('status')) conditions.push(eq(cloudSites.status, params.get('status')!));
  if (params.get('q')) {
    const q = `%${params.get('q')}%`;
    conditions.push(
      or(
        like(cloudSites.site_id, q),
        like(cloudSites.city, q),
        like(cloudSites.cloud_name, q),
        like(cloudSites.location_idc, q),
        like(cloudSites.oem, q),
      )!
    );
  }

  const rows = await db.select().from(cloudSites)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(asc(cloudSites.site_id));

  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const body = await req.json();

  if (!body.site_id) {
    const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(cloudSites);
    body.site_id = `SITE-${String(Number(count) + 1).padStart(3, '0')}`;
  }

  await db.insert(cloudSites).values(body);
  return NextResponse.json({ success: true, site_id: body.site_id }, { status: 201 });
}
