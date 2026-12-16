"use client";

// Every section uses the whole screen (Steven, 2026-10-03).
//
// "It's horrible when you have a section, and 25% of the section is above or below the fold."
// His rule, in his order: readability first, more screens to scroll is fine, never shrink type to
// make something fit. So this touches PADDING ONLY — never a font size, never the content.
//
// On a laptop-or-wider screen it walks the page's sections top to bottom:
//   · short sections are grouped until the group would pass one screen, then the group is given
//     exactly one screen (the spare height is shared out as padding above and below each one);
//   · a section a little over one screen (up to 15%) gives up padding until it fits, down to a
//     floor — the same trim that was done by hand on the home page;
//   · a section genuinely longer than a screen is left alone and simply scrolls.
//
// ⛔ NOTHING IS EVER SPLIT ACROSS SCREENS. That was built and removed the same day (2026-10-03): rows
// of steps, then rows of cards, were moved down to the next screen so the fold landed in a gap.
// Steven, looking at both: "it just looks like we have too much padding on the page for no reason"
// and "it's just too much dead space." A long section either gets its content compacted to fit one
// screen (in that section's own markup, never by shrinking type) or it scrolls.
//
// ⚠️ WHY A SCRIPT AND NOT CSS. A stylesheet can say "at least one screen tall", but it cannot pair
// two half-screen sections into one screen, and a height tuned for one laptop is wrong on the next.
// This measures the screen it is actually on.
//
// ⚠️ PHONES AND UPRIGHT TABLETS ARE NOT TOUCHED (below 1024px). One column stacks taller than any
// phone screen; that canvas gets its own pass.
//
// The header's real height is published as --sjc-hdr at every width, so the hero rules in
// globals.css stop hardcoding a number that went stale when the logo grew (76px → 97px).

import { useEffect } from "react";

const MIN_WIDTH = 1024;
const MIN_USABLE = 520; // a very short window: fitting to it would crush everything
const TRIM_LIMIT = 0.15; // how far over one screen a section may be and still get trimmed to fit
const PAD_FLOOR = 16;

type Saved = { pt: string; ptP: string; pb: string; pbP: string };
const saved = new WeakMap<HTMLElement, Saved>();

function restore(s: HTMLElement) {
  const o = saved.get(s);
  if (!o) return;
  s.style.setProperty("padding-top", o.pt, o.ptP);
  s.style.setProperty("padding-bottom", o.pb, o.pbP);
  if (!o.pt) s.style.removeProperty("padding-top");
  if (!o.pb) s.style.removeProperty("padding-bottom");
}

function fit() {
  const header = document.querySelector<HTMLElement>("#global-header, header");
  const hdr = header ? header.offsetHeight : 0;
  document.documentElement.style.setProperty("--sjc-hdr", `${hdr}px`);

  const sections = Array.from(document.querySelectorAll<HTMLElement>("main section")).filter(
    (s) => !s.parentElement?.closest("section")
  );
  for (const s of sections) {
    if (!saved.has(s)) {
      saved.set(s, {
        pt: s.style.getPropertyValue("padding-top"),
        ptP: s.style.getPropertyPriority("padding-top"),
        pb: s.style.getPropertyValue("padding-bottom"),
        pbP: s.style.getPropertyPriority("padding-bottom"),
      });
    }
    restore(s);
  }

  const usable = window.innerHeight - hdr;
  if (window.innerWidth < MIN_WIDTH || usable < MIN_USABLE) return;

  const live = sections.filter((s) => s.offsetHeight > 40);
  const m = live.map((s) => {
    const cs = getComputedStyle(s);
    return { s, h: s.getBoundingClientRect().height, pt: parseFloat(cs.paddingTop) || 0, pb: parseFloat(cs.paddingBottom) || 0 };
  });
  const pad = (x: (typeof m)[number], top: number, bottom: number) => {
    x.s.style.setProperty("padding-top", `${Math.max(0, top)}px`, "important");
    x.s.style.setProperty("padding-bottom", `${Math.max(0, bottom)}px`, "important");
  };

  let i = 0;
  while (i < m.length) {
    const x = m[i];
    if (x.h > usable + 1) {
      const over = x.h - usable;
      const room = Math.max(0, x.pt - PAD_FLOOR) + Math.max(0, x.pb - PAD_FLOOR);
      // ⛔ A HERO'S TOP PADDING IS NEVER TRIMMED (Steven, 2026-10-05): "they should have the same padding
      // from the navigation, and they don't." Trimming top and bottom together put the name tag 30px
      // higher on the two pages whose paragraph ran a little over one screen. A twin hero gives up
      // bottom padding only; whatever is still over simply scrolls.
      if (x.s.querySelector("[data-sjc-twin-col]")) {
        // ...but never tighter than 96px: the /contact call card sat on the footer (Steven 11-29: "add some padding
        // to the bottom of the page"). It is taller than a screen anyway, so the trim bought nothing.
        pad(x, x.pt, Math.max(96, x.pb - over));
      } else if (over <= usable * TRIM_LIMIT && room >= over) {
        const fromTop = (over * Math.max(0, x.pt - PAD_FLOOR)) / room;
        pad(x, x.pt - fromTop, x.pb - (over - fromTop));
      }
      i += 1;
      continue;
    }
    let j = i;
    let sum = x.h;
    while (j + 1 < m.length && sum + m[j + 1].h <= usable) {
      j += 1;
      sum += m[j].h;
    }
    const each = (usable - sum) / (j - i + 1) / 2;
    if (each > 0.5) for (let k = i; k <= j; k += 1) pad(m[k], m[k].pt + each, m[k].pb + each);
    i = j + 1;
  }
}

// Steven 12-04: a numbered pill on a system page stays on ONE line; if its words do not fit, the text
// steps down a pixel at a time (never below 14px) instead of leaving one word alone on a second line.
function fitPills() {
  document.querySelectorAll<HTMLElement>('.rounded-full[data-sjc-ownbg][style*="text-wrap"]').forEach((pill) => {
    const sp = pill.querySelector<HTMLElement>(":scope > span:last-child");
    if (!sp) return;
    sp.style.removeProperty("font-size");
    const one = () => sp.getClientRects().length <= 1;
    let fs = parseFloat(getComputedStyle(sp).fontSize);
    while (!one() && fs > 14) { fs -= 1; sp.style.setProperty("font-size", fs + "px", "important"); }
  });
}

export default function FoldFit() {
  useEffect(() => {
    let t = 0;
    let first = true;
    const run = () => {
      fit();
      fitPills();
      // The page was opened on an anchor (#apply): the browser jumped before the heights settled.
      if (first && window.location.hash.length > 1) {
        document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.scrollIntoView();
      }
      first = false;
    };
    const later = () => {
      window.clearTimeout(t);
      t = window.setTimeout(() => { fit(); fitPills(); }, 150);
    };
    run();
    // A video-sales-letter frame draws its own big play button over the poster. Once the video has
    // started, mark the frame so globals.css takes the button away (Chrome has no :playing selector).
    const started = (e: Event) => {
      const v = e.target as HTMLElement | null;
      if (v?.tagName === "VIDEO") v.closest("[data-sjc-vsl-player]")?.setAttribute("data-started", "");
    };
    document.addEventListener("play", started, true);
    // The whole frame plays and pauses the video, not only the small button in the control bar
    // (Steven, 2026-10-05: "have the whole damn video player clickable"). The bottom strip is left to
    // the browser's own controls so the seek bar, volume, captions and full screen still work.
    // ⚠️ A FINGER TAP IS LEFT TO THE PHONE (2026-10-06). On a phone the browser's own play button answers
    // the same tap, so the video was told to play and pause in the same instant and never started.
    // ⚠️ Safari reports a finger tap's click as pointerType "mouse", so the click itself cannot be asked.
    // A touch screen, or a touch in the last second, means the browser's own controls own this tap.
    let lastTouch = 0;
    const touched = () => {
      lastTouch = Date.now();
    };
    document.addEventListener("touchstart", touched, { capture: true, passive: true });
    document.addEventListener("touchend", touched, { capture: true, passive: true });
    const clickPlay = (e: MouseEvent) => {
      if (Date.now() - lastTouch < 1000 || window.matchMedia("(hover: none), (pointer: coarse)").matches) return;
      // A link or button sitting on the video (the "Talk to me now" button) keeps its own click (Steven 11-30: it never left the page).
      if ((e.target as HTMLElement | null)?.closest?.("a, button:not([data-sjc-vsl-play])")) return;
      const box =(e.target as HTMLElement | null)?.closest?.("[data-sjc-vsl-player]");
      const v = box?.querySelector("video");
      if (!v) return;
      const pb = box?.querySelector("[data-sjc-vsl-play]")?.getBoundingClientRect();
      const onDrawnPlay = !!pb && e.clientX >= pb.left && e.clientX <= pb.right && e.clientY >= pb.top && e.clientY <= pb.bottom;
      // The drawn play button sits low on the home hero, on top of the browser's own control bar where it is dead space.
      if (!onDrawnPlay && e.clientY > v.getBoundingClientRect().bottom - 56) return;
      e.preventDefault();
      if (v.paused) void v.play();
      else v.pause();
    };
    document.addEventListener("click", clickPlay, true);
    // PHONES: the home hero shows the wide poster in place; a tap opens the TALL video in a full-screen overlay
    // (Steven 2026-12-16). An overlay with playsinline is the one thing that behaves the same on iPhone Safari and Android.
    const openTall = (e: Event) => {
      const btn = (e.target as HTMLElement | null)?.closest?.("[data-sjc-fs-open]") as HTMLElement | null;
      if (!btn || !window.matchMedia("(max-width: 767px)").matches) return;
      const src = btn.getAttribute("data-sjc-fs-src");
      if (!src || document.getElementById("sjc-fs-overlay")) return;
      e.preventDefault();
      const wrap = document.createElement("div");
      wrap.id = "sjc-fs-overlay";
      wrap.setAttribute("data-sjc-vsl-player", "");
      wrap.style.cssText = "position:fixed;inset:0;z-index:2147483000;background:#000;display:flex;align-items:center;justify-content:center";
      const v = document.createElement("video");
      v.src = src; v.controls = true; v.autoplay = true; v.playsInline = true;
      v.setAttribute("playsinline", ""); v.setAttribute("webkit-playsinline", "");
      v.setAttribute("controlslist", "nodownload noplaybackrate");
      v.style.cssText = "width:100%;height:100%;object-fit:contain;background:#000";
      const x = document.createElement("button");
      x.type = "button"; x.setAttribute("aria-label", "Close the video"); x.textContent = "\u00d7";
      x.style.cssText = "position:absolute;top:max(14px,env(safe-area-inset-top));right:14px;width:44px;height:44px;border-radius:999px;border:2px solid #F6BC76;background:rgba(11,9,6,.78);color:#F6BC76;font-size:30px;line-height:38px;padding:0;z-index:2";
      const close = () => { try { v.pause(); } catch { /* closing */ } wrap.remove(); document.documentElement.style.overflow = ""; };
      x.addEventListener("click", close);
      v.addEventListener("ended", close);
      wrap.append(v, x);
      document.body.appendChild(wrap);
      document.documentElement.style.overflow = "hidden";
      void v.play().catch(() => {});
    };
    document.addEventListener("click", openTall, true);
    // Welcome-video counters: counts only, no cookies, no ids. Each event once per video per page load.
    const sent = new Set<string>();
    const beacon = (v: HTMLVideoElement, event: string) => {
      const src = v.currentSrc || v.getAttribute("src") || v.querySelector("source")?.getAttribute("src") || "";
      const video = decodeURIComponent(src.split("?")[0].split("/").pop() || "");
      const key = `${video}|${event}`;
      if (!video || sent.has(key)) return;
      sent.add(key);
      const body = JSON.stringify({ video, event, page: location.pathname });
      try {
        if (!navigator.sendBeacon?.("/api/video-event", new Blob([body], { type: "application/json" }))) throw 0;
      } catch {
        fetch("/api/video-event", { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => {});
      }
    };
    const players = () => Array.from(document.querySelectorAll<HTMLVideoElement>("[data-sjc-vsl-player] video"));
    players().forEach((v) => beacon(v, "view"));
    const inPlayer = (e: Event) => {
      const v = e.target as HTMLVideoElement | null;
      return v?.tagName === "VIDEO" && v.closest("[data-sjc-vsl-player]") ? v : null;
    };
    const vPlay = (e: Event) => {
      const v = inPlayer(e);
      if (v) beacon(v, "play");
    };
    const vTime = (e: Event) => {
      const v = inPlayer(e);
      if (!v || !(v.duration > 0)) return;
      const f = v.currentTime / v.duration;
      if (f >= 0.25) beacon(v, "p25");
      if (f >= 0.5) beacon(v, "p50");
      if (f >= 0.75) beacon(v, "p75");
    };
    const vEnd = (e: Event) => {
      const v = inPlayer(e);
      if (v) beacon(v, "done");
    };
    document.addEventListener("play", vPlay, true);
    document.addEventListener("timeupdate", vTime, true);
    document.addEventListener("ended", vEnd, true);
    window.addEventListener("load", later);
    window.addEventListener("resize", later);
    document.fonts?.ready.then(later).catch(() => {});
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("play", started, true);
      document.removeEventListener("click", clickPlay, true);
      document.removeEventListener("click", openTall, true);
      document.removeEventListener("touchstart", touched, true);
      document.removeEventListener("touchend", touched, true);
      document.removeEventListener("play", vPlay, true);
      document.removeEventListener("timeupdate", vTime, true);
      document.removeEventListener("ended", vEnd, true);
      window.removeEventListener("load", later);
      window.removeEventListener("resize", later);
    };
  }, []);
  return null;
}
