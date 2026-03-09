import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { servers } from '@/lib/schema';
import { eq, like, or, and, sql, asc } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const conditions: ReturnType<typeof eq>[] = [];

  if (params.get('region')) conditions.push(eq(servers.region, params.get('region')!));
  if (params.get('site_id')) conditions.push(eq(servers.site_id, params.get('site_id')!));
  if (params.get('node_type')) conditions.push(eq(servers.node_type, params.get('node_type')!));
  if (params.get('status')) conditions.push(eq(servers.status, params.get('status')!));
  if (params.get('q')) {
    const q = `%${params.get('q')}%`;
    conditions.push(
      or(
        like(servers.server_id, q),
        like(servers.host_name, q),
        like(servers.cloud_name, q),
        like(servers.product_id, q),
        like(servers.serial_number, q),
      )!
    );
  }

  const rows = await db.select().from(servers)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(asc(servers.server_id));

  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body.server_id) {
    const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(servers);
    body.server_id = `SRV-${String(Number(count) + 1).padStart(3, '0')}`;
  }
  await db.insert(servers).values(body);
  return NextResponse.json({ success: true, server_id: body.server_id }, { status: 201 });
}
