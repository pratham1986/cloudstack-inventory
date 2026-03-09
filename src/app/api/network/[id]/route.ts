import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { networkDevices } from '@/lib/schema';
import { eq } from 'drizzle-orm';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const rows = await db.select().from(networkDevices).where(eq(networkDevices.device_id, id));
  if (!rows.length) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(rows[0]);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  await db.update(networkDevices).set({ ...body, updated_at: new Date() }).where(eq(networkDevices.device_id, id));
  return NextResponse.json({ success: true });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await db.delete(networkDevices).where(eq(networkDevices.device_id, id));
  return NextResponse.json({ success: true });
}
