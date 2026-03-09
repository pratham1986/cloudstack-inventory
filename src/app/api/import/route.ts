import { NextRequest, NextResponse } from 'next/server';
import { importExcel } from '@/lib/excel';

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get('file') as File;

  if (!file) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const result = await importExcel(buffer);

  return NextResponse.json(result);
}
