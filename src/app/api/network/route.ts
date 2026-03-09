import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { networkDevices } from '@/lib/schema';
import { eq, like, or, and, sql, asc } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const conditions: ReturnType<typeof eq>[] = [];

  if (params.get('region')) conditions.push(eq(networkDevices.region, params.get('region')!));
  if (params.get('site_id')) conditions.push(eq(networkDevices.site_id, params.get('site_id')!));
  if (params.get('device_type')) conditions.push(eq(networkDevices.device_type, params.get('device_type')!));
  if (params.get('status')) conditions.push(eq(networkDevices.status, params.get('status')!));
  if (params.get('q')) {
    const q = `%${params.get('q')}%`;
    conditions.push(
      or(
        like(networkDevices.device_id, q),
        like(networkDevices.device_name, q),
        like(networkDevices.cloud_name, q),
        like(networkDevices.model, q),
        like(networkDevices.serial_number, q),
      )!
    );
  }

  const rows = await db.select().from(networkDevices)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(asc(networkDevices.device_id));

  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body.device_id) {
    const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(networkDevices);
    body.device_id = `NET-${String(Number(count) + 1).padStart(3, '0')}`;
  }
  await db.insert(networkDevices).values(body);
  return NextResponse.json({ success: true, device_id: body.device_id }, { status: 201 });
}
