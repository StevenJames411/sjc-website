"use client";
import { useEffect } from "react";

// THE HERO VIDEOS' THREE EXTRAS (Steven, 2026-11-29), on the home hero and the six system videos:
// 1. A big play button in the MIDDLE of the video. The system pages only played from the tiny control in the
//    bottom-left corner ("we want them to be able to click the middle of the video").
// 2. Captions while he talks, so nobody needs the sound on. The wide (computer) files carry no captions, so a
//    WebVTT track (/captions/<name>.vtt, transcribed from the audio) is shown on top. The phone files have their
//    captions burned in, so on a phone the track stays hidden (it still loads, for #3).
// 3. "Talk to me now": on the six system videos he says "tap to talk to me"; at that second a copper button
//    with his face fades in over the video and stays to the end. It opens the Talk To Us page (/contact).
//    Computers only for now ("laptop first, then we'll worry about the phone").
const NAMES = new Set([
  "2026-11-28-home-hero", "2026-11-28-content-engine", "2026-11-28-websites", "2026-11-28-speed-to-lead",
  "2026-11-28-crm-mastery", "2026-11-28-five-star-reviews", "2026-11-28-paid-ads",
  "2026-12-16-sys1-content-engine", "2026-12-16-sys2-websites", "2026-12-16-sys3-speed-to-lead",
  "2026-12-16-sys4-crm-mastery", "2026-12-16-sys5-five-star-reviews", "2026-12-16-sys6-paid-ads",
  // -b: 12-26, the company name on a dark strip
  "2026-12-26-sys1-paid-ads-b", "2026-12-26-sys2-organic-b", "2026-12-26-sys3-websites-b", "2026-12-26-sys4-speed-to-lead-b", "2026-12-26-sys5-five-star-reviews-b", "2026-12-26-sys6-crm-mastery-b",
  "2026-12-26-sys1-paid-ads", "2026-12-26-sys2-organic", "2026-12-26-sys3-websites", "2026-12-26-sys4-speed-to-lead",
  "2026-12-26-sys5-five-star-reviews", "2026-12-26-sys6-crm-mastery",
  "2026-12-26-hero-new-customers", "2026-12-26-hero-new-customers-b",
]);
// captions already drawn into the picture on the computer file too: no track, or they show twice. He says "Got a question?" in the last 3 seconds.
const BURNED = new Set(["2026-12-26-hero-new-customers", "2026-12-26-hero-new-customers-b"]);
// all seven, the home hero too (Steven 11-29: "add that to the home page video... it jumps them right over to the proper page")
const TALK_ON = NAMES;
const RE = /\/sites\/sjc-website\/video\/([a-z0-9-]+?)(?:-tall)?\.mp4$/;
const FACE = "https://agent-sjc.onrender.com/sjc/roleplay/media/twin-cutout.webp";
// He closes every system video with "Got a question? Tap and ask me." The button arrives on "Got a question".
const TALK_LINE = /\bgot a\b|question\?|tap and ask|talk to me|let's talk/i; // the home hero closes on "Let's talk."

const PLAY_HTML =
  '<div style="width:0;height:0;border-top:16px solid transparent;border-bottom:16px solid transparent;border-left:26px solid #DE8634;margin-left:7px"></div>';

export default function VideoExtras() {
  useEffect(() => {
    const phone = window.matchMedia("(max-width: 767px)");
    const wire = (v: HTMLVideoElement) => {
      if (v.dataset.extras) return;
      const src = v.dataset.wideSrc || v.getAttribute("src") || "";
      const m = src.match(RE);
      if (!m || !NAMES.has(m[1])) return;
      v.dataset.extras = "1";
      const name = m[1];
      const box = v.parentElement as HTMLElement | null;
      if (!box) return;
      if (getComputedStyle(box).position === "static") box.style.position = "relative";

      // 2. captions
      // ⚠️ PHONES GET NO TRACK AT ALL (Steven 11-30: captions showed twice on the phone). The tall files have captions
      // burned in, and the phone's own full-screen player shows any track it finds, whatever its mode says.
      const setMode = () => {
        const has = v.querySelector("track");
        if (phone.matches || BURNED.has(name)) { has?.remove(); return; }
        if (!has) {
          const t = document.createElement("track");
          t.kind = "captions"; t.srclang = "en"; t.label = "English"; t.default = true;
          t.src = `/captions/${name}.vtt`;
          v.appendChild(t);
        }
        const tt = v.textTracks[0]; if (tt) tt.mode = "showing";
      };
      setMode();
      v.addEventListener("loadedmetadata", setMode);
      phone.addEventListener("change", setMode);

      // 1. the middle play button (the home hero already draws its own, [data-sjc-vsl-play])
      if (!box.querySelector("[data-sjc-vsl-play]")) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "sjc-midplay";
        b.setAttribute("aria-label", "Play the video");
        b.innerHTML = PLAY_HTML;
        b.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); v.play().catch(() => {}); });
        box.appendChild(b);
        const sync = () => box.toggleAttribute("data-sjc-playing", !v.paused || v.currentTime > 0.2);
        v.addEventListener("play", sync); v.addEventListener("pause", sync); v.addEventListener("ended", () => box.removeAttribute("data-sjc-playing"));
      }

      // 3. talk to me now
      if (TALK_ON.has(name)) {
        const a = document.createElement("a");
        // ONLY AT THE END (Steven 12-26: "we just don't want it in everybody's face the entire time"; replaces 11-29's
        // "from the start"). It arrives on "Got a question?" and stays after he finishes. A tap goes to Talk To Us, the page built for
        // the call (Steven 11-29: "take them to the Talk to Us page, because it's dedicated for that").
        a.href = "/contact";
        a.addEventListener("click", () => { try { v.pause(); } catch { /* leaving anyway */ } });
        a.className = "sjc-talknow";
        a.innerHTML = `<span class="sjc-talknow-face"><img src="${FACE}" alt=""></span>Talk to me now`;
        box.appendChild(a);
        let at = -1;
        const findLine = () => {
          if (phone.matches) { if (v.duration) at = v.duration - 3; return; } // no caption track on a phone; he asks in the last 3 seconds
          if (BURNED.has(name)) { if (v.duration) at = v.duration - 3; return; }
          const cues = v.textTracks[0]?.cues;
          if (!cues || !cues.length || !v.duration) return;
          for (let i = 0; i < cues.length; i++) {
            const c = cues[i] as VTTCue;
            if (c.startTime < v.duration * 0.75) continue; // only the closing line counts ("now let's talk about..." opens one of them)
            if (TALK_LINE.test(c.text)) { at = c.startTime; return; }
          }
          if (v.duration) at = v.duration * 0.85; // the line isn't in this one: the last stretch of the video
        };
        const tick = () => {
          if (at < 0) findLine();
          const on = at >= 0 && v.currentTime >= at;
          if (!on && v.paused) return; // finished and rewound to the cover: leave it up until he presses play again
          box.toggleAttribute("data-sjc-talk", on);
          box.toggleAttribute("data-sjc-talk-line", on);
        };
        v.addEventListener("timeupdate", tick);
        v.addEventListener("ended", () => {
          box.setAttribute("data-sjc-talk", ""); box.setAttribute("data-sjc-talk-line", "");
          // On a phone the video plays full screen, where the button can't sit. When he finishes, the page comes back with the button on it (12-26).
          if (!phone.matches) return;
          // the home video plays in an overlay that closes itself: put the button on the cover it goes back to
          if (box.id === "sjc-fs-overlay") document.querySelectorAll("[data-sjc-vsl-player][data-sjc-vsl-wide]").forEach((el) => { el.setAttribute("data-sjc-talk", ""); el.setAttribute("data-sjc-talk-line", ""); });
          const el = v as HTMLVideoElement & { webkitExitFullscreen?: () => void; webkitDisplayingFullscreen?: boolean };
          if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
          else if (el.webkitDisplayingFullscreen) el.webkitExitFullscreen?.();
        });
      }
    };
    const scan = () => document.querySelectorAll<HTMLVideoElement>("video").forEach(wire);
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, []);
  return null;
}
