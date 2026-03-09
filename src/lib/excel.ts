import * as XLSX from 'xlsx';
import { db } from './db';
import { cloudSites, servers, networkDevices, racks, software } from './schema';

const SHEET_TABLE_MAP: Record<string, typeof cloudSites | typeof servers | typeof networkDevices | typeof racks | typeof software> = {
  'Cloud Sites': cloudSites,
  'Servers': servers,
  'Network Devices': networkDevices,
  'Racks': racks,
  'Software': software,
};

// Primary key column name per table
const PK_MAP: Record<string, any> = {
  'Cloud Sites': cloudSites.site_id,
  'Servers': servers.server_id,
  'Network Devices': networkDevices.device_id,
  'Racks': racks.rack_id,
  'Software': software.sw_id,
};

export async function importExcel(buffer: Buffer): Promise<{ imported: Record<string, number>; errors: string[] }> {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const result: Record<string, number> = {};
  const errors: string[] = [];

  for (const [sheetName, table] of Object.entries(SHEET_TABLE_MAP)) {
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) continue;

    const rows = XLSX.utils.sheet_to_json<Record<string, any>>(sheet, { defval: '' });
    if (!rows.length) continue;

    let count = 0;
    for (const row of rows) {
      try {
        const cleaned: Record<string, any> = {};
        for (const [key, value] of Object.entries(row)) {
          if (key.startsWith('__') || key === '') continue;
          cleaned[key] = value === '' ? null : value;
        }
        if (!Object.keys(cleaned).length) continue;

        await db.insert(table).values(cleaned as any)
          .onConflictDoUpdate({
            target: PK_MAP[sheetName],
            set: cleaned as any,
          });
        count++;
      } catch (e: any) {
        errors.push(`${sheetName} row: ${e.message}`);
      }
    }
    result[sheetName] = count;
  }

  return { imported: result, errors };
}

export async function exportExcel(): Promise<Buffer> {
  const workbook = XLSX.utils.book_new();

  const tables = {
    'Cloud Sites': cloudSites,
    'Servers': servers,
    'Network Devices': networkDevices,
    'Racks': racks,
    'Software': software,
  };

  for (const [sheetName, table] of Object.entries(tables)) {
    const rows = await db.select().from(table);
    // Remove internal timestamps from export
    const cleanRows = rows.map((r: any) => {
      const { created_at, updated_at, ...rest } = r;
      return rest;
    });
    const sheet = XLSX.utils.json_to_sheet(cleanRows);

    if (cleanRows.length) {
      sheet['!cols'] = Object.keys(cleanRows[0]).map(key => ({
        wch: Math.max(key.length + 2, 15)
      }));
    }

    XLSX.utils.book_append_sheet(workbook, sheet, sheetName);
  }

  return Buffer.from(XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }));
}
