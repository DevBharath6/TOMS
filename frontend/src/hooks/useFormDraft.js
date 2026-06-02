import { useCallback, useEffect, useRef, useState } from "react";

const DRAFT_PREFIX = "toms:draft:";

function readDraft(key) {
  try {
    const raw = localStorage.getItem(`${DRAFT_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.savedAt) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeDraft(key, values) {
  try {
    localStorage.setItem(
      `${DRAFT_PREFIX}${key}`,
      JSON.stringify({ values, savedAt: Date.now() })
    );
  } catch {
    /* storage full or private mode */
  }
}

function removeDraft(key) {
  try {
    localStorage.removeItem(`${DRAFT_PREFIX}${key}`);
  } catch {
    /* ignore */
  }
}

/**
 * Lightweight localStorage draft recovery for long forms.
 */
export function useFormDraft(draftKey, { enabled = true, debounceMs = 800 } = {}) {
  const [pendingDraft, setPendingDraft] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!enabled || !draftKey) return;
    const draft = readDraft(draftKey);
    if (draft?.values) {
      setPendingDraft(draft);
    }
  }, [draftKey, enabled]);

  const persistDraft = useCallback(
    (values) => {
      if (!enabled || !draftKey) return;
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        writeDraft(draftKey, values);
      }, debounceMs);
    },
    [draftKey, debounceMs, enabled]
  );

  const clearDraft = useCallback(() => {
    if (!draftKey) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    removeDraft(draftKey);
    setPendingDraft(null);
  }, [draftKey]);

  const acceptDraft = useCallback(() => {
    const values = pendingDraft?.values ?? null;
    setPendingDraft(null);
    return values;
  }, [pendingDraft]);

  const dismissDraft = useCallback(() => {
    if (draftKey) removeDraft(draftKey);
    setPendingDraft(null);
  }, [draftKey]);

  return {
    hasDraft: Boolean(pendingDraft),
    draftSavedAt: pendingDraft?.savedAt ?? null,
    persistDraft,
    clearDraft,
    acceptDraft,
    dismissDraft,
  };
}
