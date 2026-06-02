import * as XLSX from "xlsx";
import { RUNBOOK_TEMPLATE_COLUMNS, TEMPLATE_HEADERS } from "./runbookTemplate.config.js";

export const buildRunbookTemplateBuffer = () => {
  const exampleRow = [
    1,
    "Core",
    "Module 1",
    "Introduction",
    "JV.1.1",
    "Welcome & Setup",
    "Environment setup, IDE install",
    "Learners can run a hello-world program",
    "VS Code, Node.js",
    2,
    "lecture",
    "Basic computer literacy",
    "Install tools locally",
    "Submit setup screenshot",
    "",
    "Course handbook link",
    "Trainer A",
    "High",
    "",
    "2026-06-10",
    "",
    "planned",
    "",
    "No",
  ];

  const ws = XLSX.utils.aoa_to_sheet([TEMPLATE_HEADERS, exampleRow]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Runbook");
  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
};

export const buildErrorReportBuffer = (invalidRows) => {
  const headers = [...TEMPLATE_HEADERS, "Errors"];
  const rows = invalidRows.map((item) => {
    const r = item.raw || {};
    const cells = RUNBOOK_TEMPLATE_COLUMNS.map((col) => r[col.key] ?? "");
    cells.push(item.errors?.join("; ") || "");
    return cells;
  });

  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Errors");
  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
};
