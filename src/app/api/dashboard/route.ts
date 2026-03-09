import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { cloudSites, servers, networkDevices, racks, software } from '@/lib/schema';
import { sql, eq, count, sum } from 'drizzle-orm';

export async function GET() {
  const [totalSites] = await db.select({ count: count() }).from(cloudSites);
  const [liveSites] = await db.select({ count: count() }).from(cloudSites).where(eq(cloudSites.status, 'Live'));

  const byRegion = await db.select({
    region: cloudSites.region,
    count: count(),
    servers: sum(cloudSites.total_servers),
  }).from(cloudSites).groupBy(cloudSites.region);

  const byOem = await db.select({
    oem: cloudSites.oem,
    count: count(),
  }).from(cloudSites).groupBy(cloudSites.oem);

  const byStatus = await db.select({
    status: cloudSites.status,
    count: count(),
  }).from(cloudSites).groupBy(cloudSites.status);

  const [siteTotals] = await db.select({
    servers: sum(cloudSites.total_servers),
    switches: sum(cloudSites.total_switches),
    racks: sum(cloudSites.total_racks),
  }).from(cloudSites);

  const [serverCount] = await db.select({ count: count() }).from(servers);
  const [networkCount] = await db.select({ count: count() }).from(networkDevices);
  const [rackCount] = await db.select({ count: count() }).from(racks);
  const [softwareCount] = await db.select({ count: count() }).from(software);

  const eosRisk = await db.execute(sql`
    SELECT risk_level, COUNT(*)::int as count FROM (
      SELECT CASE
        WHEN eol_date::date < CURRENT_DATE THEN 'EXPIRED'
        WHEN (eol_date::date - CURRENT_DATE) < 90 THEN 'CRITICAL'
        WHEN (eol_date::date - CURRENT_DATE) < 180 THEN 'HIGH'
        WHEN (eol_date::date - CURRENT_DATE) < 365 THEN 'MEDIUM'
        ELSE 'LOW'
      END as risk_level
      FROM servers WHERE eol_date IS NOT NULL AND eol_date != ''
      UNION ALL
      SELECT CASE
        WHEN eol_date::date < CURRENT_DATE THEN 'EXPIRED'
        WHEN (eol_date::date - CURRENT_DATE) < 90 THEN 'CRITICAL'
        WHEN (eol_date::date - CURRENT_DATE) < 180 THEN 'HIGH'
        WHEN (eol_date::date - CURRENT_DATE) < 365 THEN 'MEDIUM'
        ELSE 'LOW'
      END as risk_level
      FROM network_devices WHERE eol_date IS NOT NULL AND eol_date != ''
      UNION ALL
      SELECT CASE
        WHEN eol_date::date < CURRENT_DATE THEN 'EXPIRED'
        WHEN (eol_date::date - CURRENT_DATE) < 90 THEN 'CRITICAL'
        WHEN (eol_date::date - CURRENT_DATE) < 180 THEN 'HIGH'
        WHEN (eol_date::date - CURRENT_DATE) < 365 THEN 'MEDIUM'
        ELSE 'LOW'
      END as risk_level
      FROM software WHERE eol_date IS NOT NULL AND eol_date != ''
    ) AS risk_data
    GROUP BY risk_level
  `);

  return NextResponse.json({
    sites: { total: totalSites.count, live: liveSites.count, byRegion, byOem, byStatus },
    servers: { total: siteTotals?.servers || 0, inDb: serverCount.count },
    network: { total: siteTotals?.switches || 0, inDb: networkCount.count },
    racks: { total: siteTotals?.racks || 0, inDb: rackCount.count },
    software: { inDb: softwareCount.count },
    eosEol: eosRisk,
  });
}
