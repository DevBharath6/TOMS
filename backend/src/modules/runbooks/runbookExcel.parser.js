import * as XLSX from "xlsx";
import { headerToKeyMap, normalizeHeader, TEMPLATE_HEADERS } from "./runbookTemplate.config.js";

const isRowEmpty = (row) => {
  const keys = ["topicUid", "topic", "module", "day", "track"];
  return keys.every((k) => {
    const v = row[k];
    return v === undefined || v === null || String(v).trim() === "";
  });
};

export const parseRunbookWorkbook = (buffer) => {
  const workbook = XLSX.read(buffer, { type: "buffer", cellDates: true });
  const sheetName = workbook.SheetNames[0];

  if (!sheetName) {
    return { error: "Workbook has no sheets", rows: [], headers: [], warnings: [] };
  }

  const sheet = workbook.Sheets[sheetName];
  const raw = XLSX.utils.sheet_to_json(sheet, { defval: "", raw: false });

  if (raw.length === 0) {
    return { error: null, rows: [], headers: [], warnings: [] };
  }

  const firstRow = raw[0];
  const fileHeaders = Object.keys(firstRow).map((h) => String(h).trim());
  const keyMap = headerToKeyMap();

  const missingHeaders = TEMPLATE_HEADERS.filter(
    (h) => !fileHeaders.some((fh) => normalizeHeader(fh) === normalizeHeader(h))
  );

  if (missingHeaders.length > 0) {
    return {
      error: `Missing required columns: ${missingHeaders.join(", ")}`,
      rows: [],
      headers: fileHeaders,
      warnings: [],
    };
  }

  const rows = [];

  raw.forEach((rawRow, index) => {
    const mapped = { rowNumber: index + 2 };
    let hasData = false;

    Object.entries(rawRow).forEach(([header, value]) => {
      const key = keyMap.get(normalizeHeader(header));
      if (!key) return;
      const trimmed = typeof value === "string" ? value.trim() : value;
      if (trimmed !== "" && trimmed !== null && trimmed !== undefined) {
        hasData = true;
      }
      mapped[key] = trimmed;
    });

    if (!hasData || isRowEmpty(mapped)) return;
    rows.push(mapped);
  });

  return { error: null, rows, headers: fileHeaders, warnings: [] };
};
