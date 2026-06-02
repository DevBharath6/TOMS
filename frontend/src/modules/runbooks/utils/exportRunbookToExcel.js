import * as XLSX from "xlsx";
import { RUNBOOK_ITEM_COLUMNS } from "@/modules/runbooks/constants/runbookItemColumns";

export const exportRunbookToExcel = (items, filename = "runbook-export.xlsx") => {
  const headers = RUNBOOK_ITEM_COLUMNS.map((c) => c.label);
  const keys = RUNBOOK_ITEM_COLUMNS.map((c) => c.key);

  const rows = items.map((item) =>
    keys.map((key) => {
      const val = item[key];
      if (val === undefined || val === null) return "";
      if (key === "sessionGenerated") return val ? "Yes" : "No";
      if (key === "plannedDate" || key === "actualDate") {
        if (!val) return "";
        return new Date(val).toISOString().slice(0, 10);
      }
      return val;
    })
  );

  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Runbook");
  XLSX.writeFile(wb, filename);
};
