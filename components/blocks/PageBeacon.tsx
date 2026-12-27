"use client";
// Counts a page visit in our own counter, the same one Kay's site uses (Steven, 2026-12-26). /hit is rewritten to the
// server in next.config.ts. No cookies. A browser driven by a script (our own page checks) is never counted.
import { useEffect } from "react";

export default function PageBeacon() {
  useEffect(() => {
    if (navigator.webdriver || !/(^|\.)stevenjamesconsulting\.com$/.test(window.location.hostname)) return;
    const body = JSON.stringify({ p: window.location.pathname, r: document.referrer });
    fetch("/hit", { method: "POST", body, keepalive: true }).catch(() => null);
  }, []);
  return null;
}
