"use client";
import { useEffect } from "react";

// Serve the video that fits the device (Steven, 2026-11-28): on a phone, the home hero and the six system videos
// play their tall version (the same speaker crop as the social clips, captions on, a true 9:16 that fills the
// phone when played full screen; on the page it sits in a smaller 4:5 box (cover) so the page stays readable, Steven
// 11-28); on a computer they keep the wide 16:9. On a phone, pressing play takes the video full screen (iPhone: no
// playsinline, so Safari opens its own full-screen player; Android: requestFullscreen on play); closing it returns to
// the page with the navigation. A wide file <name>.mp4 has its phone twin at <name>-tall.mp4 and
// <name>-tall-poster.jpg on the same Blob path. Only the names listed here have a twin.
const TALL = new Set([
  "2026-11-28-home-hero", "2026-11-28-content-engine", "2026-11-28-websites", "2026-11-28-speed-to-lead",
  "2026-11-28-crm-mastery", "2026-11-28-five-star-reviews", "2026-11-28-paid-ads",
  "2026-12-16-sys1-content-engine", "2026-12-16-sys2-websites", "2026-12-16-sys3-speed-to-lead",
  "2026-12-16-sys4-crm-mastery", "2026-12-16-sys5-five-star-reviews", "2026-12-16-sys6-paid-ads",
  // -b: 12-26, the company name on a dark strip
  "2026-12-26-sys1-paid-ads-b", "2026-12-26-sys2-organic-b", "2026-12-26-sys3-websites-b", "2026-12-26-sys4-speed-to-lead-b", "2026-12-26-sys5-five-star-reviews-b", "2026-12-26-sys6-crm-mastery-b",
  "2026-12-26-sys1-paid-ads", "2026-12-26-sys2-organic", "2026-12-26-sys3-websites", "2026-12-26-sys4-speed-to-lead",
  "2026-12-26-sys5-five-star-reviews", "2026-12-26-sys6-crm-mastery",
]);
const RE = /\/sites\/sjc-website\/video\/([a-z0-9-]+)\.mp4$/;

export default function DeviceVideo() {
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const apply = () => {
      // 12-26 (Steven): the rule for EVERY video: in place on a laptop, full screen on a phone. The podcast and /watch
      // players have no tall twin, so they only need the full-screen half (iPhone: no playsinline; Android: on play).
      document.querySelectorAll<HTMLVideoElement>("video.vid__player, video[data-phone-full]").forEach((v) => {
        if (mq.matches) v.removeAttribute("playsinline"); else v.setAttribute("playsinline", "");
        if (v.dataset.fsWired) return;
        v.dataset.fsWired = "1";
        v.addEventListener("play", () => {
          if (!mq.matches || document.fullscreenElement) return;
          const el = v as HTMLVideoElement & { webkitEnterFullscreen?: () => void };
          if (v.requestFullscreen) v.requestFullscreen().catch(() => el.webkitEnterFullscreen?.());
          else el.webkitEnterFullscreen?.();
        });
      });
      document.querySelectorAll<HTMLVideoElement>("video").forEach((v) => {
        const wide = v.dataset.wideSrc || v.getAttribute("src") || "";
        const m = wide.match(RE);
        if (!m || !TALL.has(m[1])) return;
        if (!v.dataset.wideSrc) { v.dataset.wideSrc = wide; v.dataset.widePoster = v.getAttribute("poster") || ""; }
        const base = wide.slice(0, -4);
        const src = mq.matches ? `${base}-tall.mp4` : wide;
        const poster = mq.matches ? `${base}-tall-poster.jpg` : v.dataset.widePoster || "";
        if (mq.matches) v.removeAttribute("playsinline"); else v.setAttribute("playsinline", "");
        if (!v.dataset.fsWired) {
          v.dataset.fsWired = "1";
          v.addEventListener("play", () => {
            if (!mq.matches || document.fullscreenElement) return;
            const el = v as HTMLVideoElement & { webkitEnterFullscreen?: () => void };
            if (v.requestFullscreen) v.requestFullscreen().catch(() => el.webkitEnterFullscreen?.());
            else el.webkitEnterFullscreen?.();
          });
        }
        if (v.getAttribute("src") === src) return;
        if (!v.paused) v.pause();
        v.setAttribute("src", src);
        if (poster) v.setAttribute("poster", poster);
        const box = v.parentElement;
        if (box && getComputedStyle(box).aspectRatio !== "auto") box.style.aspectRatio = mq.matches ? "4 / 5" : "16 / 9";
        v.load();
      });
    };
    apply();
    mq.addEventListener("change", apply);
    const mo = new MutationObserver(() => apply());
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { mq.removeEventListener("change", apply); mo.disconnect(); };
  }, []);
  return null;
}
