import * as XLSX from "xlsx";

export const STUDENT_TEMPLATE_HEADERS = [
  "Full Name",
  "Email",
  "Phone",
  "WhatsApp Number",
  "Client Code",
  "Program Code",
  "Batch",
  "Status",
];

const normalizeHeader = (h) => String(h).trim().toLowerCase().replace(/\s+/g, " ");

const headerMap = new Map(
  [
    ["full name", "fullName"],
    ["email", "email"],
    ["phone", "phone"],
    ["whatsapp number", "whatsappNumber"],
    ["client code", "clientCode"],
    ["program code", "programCode"],
    ["batch", "batch"],
    ["status", "status"],
  ].map(([k, v]) => [k, v])
);

export const parseStudentWorkbook = (buffer) => {
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) return { error: "Workbook has no sheets", rows: [] };

  const raw = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: "" });
  if (!raw.length) return { error: null, rows: [] };

  const rows = [];
  raw.forEach((rawRow, index) => {
    const mapped = { rowNumber: index + 2 };
    let hasData = false;
    Object.entries(rawRow).forEach(([header, value]) => {
      const key = headerMap.get(normalizeHeader(header));
      if (!key) return;
      const trimmed = typeof value === "string" ? value.trim() : String(value ?? "").trim();
      if (trimmed) hasData = true;
      mapped[key] = trimmed;
    });
    if (!hasData || !mapped.fullName) return;
    if (mapped.status) mapped.status = mapped.status.toLowerCase();
    rows.push(mapped);
  });

  return { error: null, rows };
};
