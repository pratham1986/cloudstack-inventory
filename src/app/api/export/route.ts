import { NextResponse } from 'next/server';
import { exportExcel } from '@/lib/excel';

export async function GET() {
  const buffer = await exportExcel();

  return new NextResponse(buffer as unknown as BodyInit, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="CloudStack_Inventory_Export.xlsx"',
    },
  });
}
