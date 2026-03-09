import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { software } from '@/lib/schema';
import { eq, like, or, and, sql, asc } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const conditions: ReturnType<typeof eq>[] = [];

  if (params.get('region')) conditions.push(eq(software.region, params.get('region')!));
  if (params.get('site_id')) conditions.push(eq(software.site_id, params.get('site_id')!));
  if (params.get('vendor')) conditions.push(eq(software.vendor, params.get('vendor')!));
  if (params.get('status')) conditions.push(eq(software.status, params.get('status')!));
  if (params.get('q')) {
    const q = `%${params.get('q')}%`;
    conditions.push(
      or(
        like(software.sw_id, q),
        like(software.component_name, q),
        like(software.cloud_name, q),
        like(software.vendor, q),
      )!
    );
  }

  const rows = await db.select().from(software)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(asc(software.sw_id));

  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body.sw_id) {
    const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(software);
    body.sw_id = `SW-${String(Number(count) + 1).padStart(3, '0')}`;
  }
  await db.insert(software).values(body);
  return NextResponse.json({ success: true, sw_id: body.sw_id }, { status: 201 });
}
