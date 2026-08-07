import { XMLParser } from 'fast-xml-parser';

export interface ParsedBurnedEntry {
  date: string; // YYYY-MM-DD
  activityType: string;
  calories: number;
  durationMinutes: number | null;
}

interface JsonImportRow {
  date: string;
  activityType?: string;
  calories: number;
  durationMinutes?: number;
}

/**
 * Parses a companion-app / Shortcuts JSON export: an array of workout
 * summaries. This is the recommended path since Apple HealthKit is only
 * reachable from a native iOS app — see README for the Shortcuts recipe.
 */
export function parseJsonImport(raw: string): ParsedBurnedEntry[] {
  const data = JSON.parse(raw);
  if (!Array.isArray(data)) throw new Error('Expected a JSON array of workout entries');

  return (data as JsonImportRow[]).map((row) => {
    if (!row.date || typeof row.calories !== 'number') {
      throw new Error('Each entry needs at least { date, calories }');
    }
    return {
      date: row.date.slice(0, 10),
      activityType: row.activityType ?? 'Apple Health Workout',
      calories: Math.round(row.calories),
      durationMinutes: row.durationMinutes ?? null,
    };
  });
}

/**
 * Parses the "Export.xml" produced by the iOS Health app
 * (Health app -> profile icon -> Export All Health Data), aggregating
 * HKQuantityTypeIdentifierActiveEnergyBurned records per day.
 */
export function parseAppleHealthXml(xml: string): ParsedBurnedEntry[] {
  const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '' });
  const doc = parser.parse(xml);
  const records = doc?.HealthData?.Record ?? [];
  const list = Array.isArray(records) ? records : [records];

  const byDay = new Map<string, number>();

  for (const record of list) {
    if (record?.type !== 'HKQuantityTypeIdentifierActiveEnergyBurned') continue;
    const startDate: string | undefined = record.startDate;
    const value = parseFloat(record.value);
    if (!startDate || Number.isNaN(value)) continue;
    const day = startDate.slice(0, 10);
    byDay.set(day, (byDay.get(day) ?? 0) + value);
  }

  return Array.from(byDay.entries()).map(([date, calories]) => ({
    date,
    activityType: 'Apple Health Active Energy',
    calories: Math.round(calories),
    durationMinutes: null,
  }));
}
