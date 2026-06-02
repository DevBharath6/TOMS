import { useCallback, useEffect, useState } from "react";
import {
  COLUMN_STORAGE_KEY,
  DEFAULT_VISIBLE_COLUMN_KEYS,
  RUNBOOK_ITEM_COLUMNS,
} from "@/modules/runbooks/constants/runbookItemColumns";

const loadStored = () => {
  try {
    const raw = localStorage.getItem(COLUMN_STORAGE_KEY);
    if (!raw) return DEFAULT_VISIBLE_COLUMN_KEYS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_VISIBLE_COLUMN_KEYS;
    const validKeys = new Set(RUNBOOK_ITEM_COLUMNS.map((c) => c.key));
    const filtered = parsed.filter((k) => validKeys.has(k));
    return filtered.length ? filtered : DEFAULT_VISIBLE_COLUMN_KEYS;
  } catch {
    return DEFAULT_VISIBLE_COLUMN_KEYS;
  }
};

export function useRunbookColumnVisibility() {
  const [visibleKeys, setVisibleKeys] = useState(loadStored);

  useEffect(() => {
    localStorage.setItem(COLUMN_STORAGE_KEY, JSON.stringify(visibleKeys));
  }, [visibleKeys]);

  const toggleColumn = useCallback((key) => {
    setVisibleKeys((prev) => {
      if (prev.includes(key)) {
        if (prev.length <= 1) return prev;
        return prev.filter((k) => k !== key);
      }
      const next = [...prev, key];
      next.sort(
        (a, b) =>
          RUNBOOK_ITEM_COLUMNS.findIndex((c) => c.key === a) -
          RUNBOOK_ITEM_COLUMNS.findIndex((c) => c.key === b)
      );
      return next;
    });
  }, []);

  const resetColumns = useCallback(() => {
    setVisibleKeys(DEFAULT_VISIBLE_COLUMN_KEYS);
  }, []);

  const visibleColumns = RUNBOOK_ITEM_COLUMNS.filter((c) => visibleKeys.includes(c.key));

  return { visibleKeys, visibleColumns, toggleColumn, resetColumns, setVisibleKeys };
}
