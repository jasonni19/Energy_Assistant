import { describe, expect, it } from "vitest";

import {
  extractColumns,
  parseIntervalCsvPreview,
} from "@/lib/importers/interval-csv";

const csv = `timestamp,kw,kwh_interval
2025-01-01T08:00:00,42,10.5
2025-01-01T08:15:00,56,14
`;

describe("interval CSV parsing", () => {
  it("extracts available columns", () => {
    expect(extractColumns(csv)).toEqual(["timestamp", "kw", "kwh_interval"]);
  });

  it("parses and normalizes preview rows", () => {
    const rows = parseIntervalCsvPreview(csv, {
      timestampColumn: "timestamp",
      valueColumn: "kwh_interval",
      unit: "KWH_INTERVAL",
      intervalMinutes: 15,
    });

    expect(rows[1]?.normalizedKw).toBe(56);
  });
});
