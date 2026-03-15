import Papa from "papaparse";
import { z } from "zod";

const previewRowSchema = z.object({
  timestamp: z.date(),
  rawValue: z.number(),
  normalizedKw: z.number(),
});

export const intervalMappingSchema = z.object({
  timestampColumn: z.string().min(1),
  valueColumn: z.string().min(1),
  unit: z.enum(["KW", "KWH_INTERVAL"]),
  intervalMinutes: z.number().min(1).max(60).default(15),
});

export type IntervalMapping = z.infer<typeof intervalMappingSchema>;
export type IntervalPreviewRow = z.infer<typeof previewRowSchema>;

function parseTimestamp(value: string) {
  const timestamp = new Date(value);

  if (Number.isNaN(timestamp.getTime())) {
    throw new Error(`Unable to parse timestamp "${value}".`);
  }

  return timestamp;
}

function parseValue(value: string) {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    throw new Error(`Unable to parse numeric value "${value}".`);
  }

  return numericValue;
}

export function normalizeIntervalValue(
  value: number,
  unit: "KW" | "KWH_INTERVAL",
  intervalMinutes: number,
) {
  return unit === "KW" ? value : value * (60 / intervalMinutes);
}

export function parseIntervalCsvPreview(csv: string, mapping: IntervalMapping) {
  const parsed = Papa.parse<Record<string, string>>(csv, {
    header: true,
    skipEmptyLines: true,
  });

  if (parsed.errors.length) {
    throw new Error(parsed.errors[0]?.message ?? "Unable to parse CSV.");
  }

  return parsed.data.slice(0, 20).map((row) => {
    const timestamp = parseTimestamp(String(row[mapping.timestampColumn] ?? ""));
    const rawValue = parseValue(String(row[mapping.valueColumn] ?? ""));

    return previewRowSchema.parse({
      timestamp,
      rawValue,
      normalizedKw: normalizeIntervalValue(
        rawValue,
        mapping.unit,
        mapping.intervalMinutes,
      ),
    });
  });
}

export function extractColumns(csv: string) {
  const parsed = Papa.parse<Record<string, string>>(csv, {
    header: true,
    preview: 1,
  });

  return parsed.meta.fields ?? [];
}
