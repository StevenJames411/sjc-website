"use client";
// THE TALK BAND (Steven, 2026-11-29; mockup C): on the six system pages, just above the footer, the same incoming-call
// card as /contact — live dot, his face in a copper ring, Answer. Answer starts the real call RIGHT HERE (the same
// Twilio relay + brain as /contact), so the "Got a question? Tap and ask me" in each video has somewhere to land
// without leaving the page. Mounted once in the layout; it only appears on a page that carries one of the six videos.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTwilioRelay } from "@/lib/useTwilioRelay";
import CallCard, { CallCardData } from "@/components/blocks/CallCard";
import { AGENT_PREFIX } from "@/lib/useAgentThread";

const AGENT_API = process.env.NEXT_PUBLIC_AGENT_API || "";
const ROLEPLAY = `${AGENT_API}/${AGENT_PREFIX}/roleplay`;
const MEDIA = "https://agent-sjc.onrender.com/sjc/roleplay/media/";
const SIX = /\/sites\/sjc-website\/video\/2026-11-28-(content-engine|websites|speed-to-lead|crm-mastery|five-star-reviews|paid-ads)(?:-tall)?\.mp4$/;
const PHONE_ICON =
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" /></svg>;

type Phase = "idle" | "connecting" | "listening" | "speaking";
const LABEL: Record<Phase, string> = { idle: "Click to Talk", connecting: "Connecting…", listening: "Hang up", speaking: "Hang up" };
const HINT: Record<Phase, string> = {
  idle: "Talk out loud, like a phone call. Book 15 minutes when you’re ready.",
  connecting: "Connecting you to Steven…",
  listening: "I’m listening. Go ahead.",
  speaking: "Talking… tap Hang up to end the call.",
};

function videoExt(): string {
  if (typeof navigator === "undefined") return ".webm";
  const ua = navigator.userAgent;
  return /Safari/.test(ua) && !/Chrome|Chromium|Android|CriOS|FxiOS|Edg/.test(ua) ? ".mov" : ".webm";
}

export default function TalkBand() {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => {
    if (!AGENT_API) return; // no call engine on this build (previews): never leave an empty strip
    let tries = 0;
    const find = () => {
      const has = [...document.querySelectorAll("video")].some((v) => SIX.test(v.dataset.wideSrc || v.getAttribute("src") || ""));
      const footer = document.querySelector("footer");
      if (has && footer) {
        let el = document.querySelector("[data-sjc-talkband]") as HTMLElement | null;
        if (!el) {
          el = document.createElement("section");
          el.setAttribute("data-sjc-talkband", "");
          el.id = "talk";
          footer.parentElement!.insertBefore(el, footer);
        }
        setSlot(el);
        return;
      }
      if (tries++ < 40) window.setTimeout(find, 150);
    };
    find();
  }, []);
  if (!slot || !AGENT_API) return null;
  return createPortal(<Band />, slot);
}

function Band() {
  const relay = useTwilioRelay();
  const ext = useRef(videoExt());
  // the "Talk to me now" button on the video answers here (components/VideoExtras.tsx)
  const startRef = useRef(relay.start);
  startRef.current = relay.start;
  useEffect(() => {
    const on = () => { startRef.current(); };
    window.addEventListener("sjc:talk-answer", on);
    return () => window.removeEventListener("sjc:talk-answer", on);
  }, []);

  // is he talking right now (same signal as /contact's twin: the call's output volume, held 300ms)
  const [engaged, setEngaged] = useState(false);
  useEffect(() => {
    if (relay.state !== "live") { setEngaged(false); return; }
    let raf = 0; let until = 0; let cur = false;
    const tick = () => {
      const now = performance.now();
      if (relay.outputVolume.current > 0.05) until = now + 300;
      const next = now < until;
      if (next !== cur) { cur = next; setEngaged(next); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [relay.state]); // eslint-disable-line react-hooks/exhaustive-deps

  // the live call card (name, times, confirm) — polled like /contact's
  const [card, setCard] = useState<CallCardData | null>(null);
  const [tapStatus, setTapStatus] = useState("");
  const lastSid = useRef("");
  useEffect(() => {
    if (relay.state === "connecting") { setCard(null); setTapStatus(""); return; }
    const sid = relay.callSid;
    if (relay.state !== "live" || !sid) {
      if (lastSid.current) {
        const s = lastSid.current; lastSid.current = "";
        const a = window.setTimeout(async () => {
          try { const d = await (await fetch(`${ROLEPLAY}/callcard?sid=${encodeURIComponent(s)}`)).json(); if (d?.card && Object.keys(d.card).length) setCard(d.card); } catch { /* clears below */ }
        }, 400);
        const b = window.setTimeout(() => setCard(null), 6000);
        return () => { window.clearTimeout(a); window.clearTimeout(b); };
      }
      return;
    }
    lastSid.current = sid;
    let stopped = false;
    const poll = async () => {
      try { const d = await (await fetch(`${ROLEPLAY}/callcard?sid=${encodeURIComponent(sid)}`)).json(); if (!stopped && d?.card && Object.keys(d.card).length) setCard(d.card); } catch { /* next tick */ }
    };
    poll();
    const id = window.setInterval(poll, 600);
    return () => { stopped = true; window.clearInterval(id); };
  }, [relay.state, relay.callSid]);

  async function tap(t: Parameters<React.ComponentProps<typeof CallCard>["onTap"]>[0]) {
    if (!relay.callSid) return;
    setTapStatus("");
    try {
      const r = await fetch(`${ROLEPLAY}/calltap`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ sid: relay.callSid, ...t }) });
      const d = await r.json().catch(() => ({}));
      if (d?.reason) setTapStatus(d.reason);
    } catch { /* his voice still works */ }
  }

  const phase: Phase = relay.state === "connecting" ? "connecting" : relay.state === "live" ? (engaged ? "speaking" : "listening") : "idle";
  const denied = /permission|denied|allow|microphone/i.test(relay.error || "");
  const hint = phase === "idle" && relay.error ? (denied ? "Your microphone is off. Allow it and tap again." : "Couldn’t connect. Tap to try again.") : HINT[phase];
  const poster = MEDIA + "twin-cutout.webp";

  return (
    <div className="sjc-tb-wrap" data-call={phase}>
      <div className="sjc-tb-copy">
        <p className="sjc-tb-pill">STILL HAVE A QUESTION?</p>
        <h2 className="sjc-tb-h">Ask me what I&rsquo;d fix first in your company.</h2>
        <p className="sjc-tb-p">Talk out loud, like a phone call. Ask anything about your company, or the one you are buying. When you&rsquo;re ready, pick 15 minutes on my calendar.</p>
      </div>
      <div className="sjc-tb-card">
        <span className="sjc-callstatus"><i></i>Steven is available</span>
        <div className="sjc-tb-ring">
          <img src={poster} alt="Steven James" />
          <video className={phase === "listening" ? "on" : ""} muted loop playsInline autoPlay preload="auto" poster={poster} src={MEDIA + "listening-cutout" + ext.current} />
          <video className={phase === "speaking" ? "on" : ""} muted loop playsInline autoPlay preload="auto" poster={poster} src={MEDIA + "talking-cutout" + ext.current} />
        </div>
        <div className="sjc-callname">Steven James</div>
        <button type="button" className="sjc-tb-answer" data-phase={phase} onClick={relay.toggle} aria-label={phase === "idle" ? "Click to talk to Steven" : "Hang up"}>
          {PHONE_ICON}<span>{LABEL[phase]}</span>
        </button>
        <div className="sjc-tb-hint">{hint}</div>
        <CallCard card={card} onTap={tap} status={tapStatus} />
      </div>
    </div>
  );
}
