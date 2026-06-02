import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

function isInternalPath(href) {
  if (!href || href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("#")) {
    return false;
  }
  return href.startsWith("/");
}

/**
 * Unsaved-changes guard for BrowserRouter (no useBlocker / Data Router required).
 * Covers: tab close/refresh, back/forward, internal Link clicks, guarded navigate.
 */
export function useUnsavedChangesGuard(isDirty, { enabled = true, message } = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [pendingPath, setPendingPath] = useState(null);
  const [pendingBack, setPendingBack] = useState(false);
  const historyTrapRef = useRef(false);

  const isBlocked = Boolean(pendingPath || pendingBack);

  const clearPending = useCallback(() => {
    setPendingPath(null);
    setPendingBack(false);
  }, []);

  useEffect(() => {
    if (!enabled || !isDirty) return undefined;

    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = message || "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [enabled, isDirty, message]);

  useEffect(() => {
    if (!enabled || !isDirty) {
      historyTrapRef.current = false;
      return undefined;
    }

    if (!historyTrapRef.current) {
      window.history.pushState({ unsavedGuard: true }, "", window.location.href);
      historyTrapRef.current = true;
    }

    const onPopState = () => {
      window.history.pushState({ unsavedGuard: true }, "", window.location.href);
      setPendingBack(true);
      setPendingPath(null);
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [enabled, isDirty, location.pathname]);

  useEffect(() => {
    if (!enabled || !isDirty) return undefined;

    const onClick = (e) => {
      const anchor = e.target.closest?.("a[href]");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href");
      if (!isInternalPath(href)) return;
      if (href === location.pathname || href === `${location.pathname}${location.search}`) {
        return;
      }

      e.preventDefault();
      e.stopPropagation();
      setPendingPath(href);
      setPendingBack(false);
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [enabled, isDirty, location.pathname, location.search]);

  const confirmLeave = useCallback(() => {
    if (pendingBack) {
      clearPending();
      historyTrapRef.current = false;
      window.history.go(-2);
      return;
    }
    if (pendingPath) {
      const path = pendingPath;
      clearPending();
      historyTrapRef.current = false;
      navigate(path);
    }
  }, [pendingBack, pendingPath, navigate, clearPending]);

  const cancelLeave = useCallback(() => {
    clearPending();
  }, [clearPending]);

  const guardedNavigate = useCallback(
    (to, options) => {
      if (!enabled || !isDirty) {
        navigate(to, options);
        return;
      }
      const path = typeof to === "string" ? to : to?.pathname ?? "/";
      setPendingPath(path);
      setPendingBack(false);
    },
    [enabled, isDirty, navigate]
  );

  return {
    isBlocked,
    confirmLeave,
    cancelLeave,
    guardedNavigate,
  };
}
