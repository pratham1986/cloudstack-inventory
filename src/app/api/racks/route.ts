import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { racks } from '@/lib/schema';
import { eq, like, or, and, sql, asc } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const conditions: ReturnType<typeof eq>[] = [];

  if (params.get('region')) conditions.push(eq(racks.region, params.get('region')!));
  if (params.get('site_id')) conditions.push(eq(racks.site_id, params.get('site_id')!));
  if (params.get('status')) conditions.push(eq(racks.status, params.get('status')!));
  if (params.get('q')) {
    const q = `%${params.get('q')}%`;
    conditions.push(
      or(
        like(racks.rack_id, q),
        like(racks.cloud_name, q),
        like(racks.room_hall, q),
      )!
    );
  }

  const rows = await db.select().from(racks)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(asc(racks.rack_id));

  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body.rack_id) {
    const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(racks);
    body.rack_id = `RACK-${String(Number(count) + 1).padStart(3, '0')}`;
  }
  await db.insert(racks).values(body);
  return NextResponse.json({ success: true, rack_id: body.rack_id }, { status: 201 });
}
