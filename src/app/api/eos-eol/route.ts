import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sql } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;

  const baseQuery = sql`
    SELECT * FROM (
      SELECT
        'Server' as asset_type, server_id as asset_id,
        region, city, cloud_name,
        host_name as name, product_id as model, serial_number,
        eos_date, eol_date, warranty_expiry, status,
        (eol_date::date - CURRENT_DATE) as days_until_eol,
        CASE
          WHEN eol_date IS NULL OR eol_date = '' THEN 'UNKNOWN'
          WHEN eol_date::date < CURRENT_DATE THEN 'EXPIRED'
          WHEN (eol_date::date - CURRENT_DATE) < 90 THEN 'CRITICAL'
          WHEN (eol_date::date - CURRENT_DATE) < 180 THEN 'HIGH'
          WHEN (eol_date::date - CURRENT_DATE) < 365 THEN 'MEDIUM'
          ELSE 'LOW'
        END as risk_level
      FROM servers WHERE eol_date IS NOT NULL AND eol_date != ''

      UNION ALL

      SELECT
        'Network' as asset_type, device_id as asset_id,
        region, city, cloud_name,
        device_name as name, model, serial_number,
        eos_date, eol_date, warranty_expiry, status,
        (eol_date::date - CURRENT_DATE) as days_until_eol,
        CASE
          WHEN eol_date IS NULL OR eol_date = '' THEN 'UNKNOWN'
          WHEN eol_date::date < CURRENT_DATE THEN 'EXPIRED'
          WHEN (eol_date::date - CURRENT_DATE) < 90 THEN 'CRITICAL'
          WHEN (eol_date::date - CURRENT_DATE) < 180 THEN 'HIGH'
          WHEN (eol_date::date - CURRENT_DATE) < 365 THEN 'MEDIUM'
          ELSE 'LOW'
        END as risk_level
      FROM network_devices WHERE eol_date IS NOT NULL AND eol_date != ''

      UNION ALL

      SELECT
        'Software' as asset_type, sw_id as asset_id,
        region, city, cloud_name,
        component_name as name, version as model, '' as serial_number,
        eos_date, eol_date, '' as warranty_expiry, status,
        (eol_date::date - CURRENT_DATE) as days_until_eol,
        CASE
          WHEN eol_date IS NULL OR eol_date = '' THEN 'UNKNOWN'
          WHEN eol_date::date < CURRENT_DATE THEN 'EXPIRED'
          WHEN (eol_date::date - CURRENT_DATE) < 90 THEN 'CRITICAL'
          WHEN (eol_date::date - CURRENT_DATE) < 180 THEN 'HIGH'
          WHEN (eol_date::date - CURRENT_DATE) < 365 THEN 'MEDIUM'
          ELSE 'LOW'
        END as risk_level
      FROM software WHERE eol_date IS NOT NULL AND eol_date != ''
    ) AS combined
    WHERE 1=1
    ${params.get('region') ? sql`AND region = ${params.get('region')}` : sql``}
    ${params.get('risk_level') ? sql`AND risk_level = ${params.get('risk_level')}` : sql``}
    ${params.get('asset_type') ? sql`AND asset_type = ${params.get('asset_type')}` : sql``}
    ORDER BY days_until_eol ASC
  `;

  const items = await db.execute(baseQuery);

  return NextResponse.json({ items });
}
