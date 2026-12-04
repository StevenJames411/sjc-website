"use client";
import { useRef, useState } from "react";

const FACE = "https://agent-sjc.onrender.com/sjc/roleplay/media/twin-cutout.webp";

type FsVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

export default function BlogVideo({ src, poster, captions, title }: { src: string; poster?: string; captions?: string; title: string }) {
  const ref = useRef<FsVideo>(null);
  const [started, setStarted] = useState(false);

  const go = () => {
    const v = ref.current;
    if (!v) return;
    v.muted = false;
    setStarted(true);
    v.play().catch(() => {});
    // Steven 12-04: full screen on a PHONE only; on a laptop/desktop it plays right there on the page.
    const phone = window.matchMedia("(pointer: coarse)").matches && Math.min(window.innerWidth, window.innerHeight) < 820;
    if (!phone) return;
    if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
    else if (v.requestFullscreen) v.requestFullscreen().catch(() => {});
  };

  return (
    <div className="bv" data-sjc-talk data-sjc-playing={started ? "" : undefined} onClick={go}>
      <video
        ref={ref}
        src={src}
        poster={poster || undefined}
        playsInline
        preload="metadata"
        controls={started}
        aria-label={title}
      >
        {captions ? <track kind="captions" srcLang="en" label="English" src={captions} /> : null}
      </video>
      {!started ? (
        <button type="button" className="sjc-midplay" aria-label="Play the video" onClick={(e) => { e.stopPropagation(); go(); }}>
          <div style={{ width: 0, height: 0, borderTop: "16px solid transparent", borderBottom: "16px solid transparent", borderLeft: "26px solid #DE8634", marginLeft: 7 }} />
        </button>
      ) : null}
      <a className="sjc-talknow" href="/contact" onClick={(e) => e.stopPropagation()}>
        <span className="sjc-talknow-face"><img src={FACE} alt="" /></span>Talk to me now
      </a>
    </div>
  );
}
