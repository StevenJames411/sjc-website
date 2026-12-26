"use client";
// The video with a big play button in the middle (Steven 11-25). Hidden while playing, back on pause.
import { useEffect, useRef, useState } from "react";

export default function Player({ src, mobileSrc, poster }: { src: string; mobileSrc: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [file, setFile] = useState(src);
  useEffect(() => {
    if (window.matchMedia("(max-width: 768px)").matches) setFile(mobileSrc);
  }, [mobileSrc]);
  return (
    <div style={{ position: "relative", width: "100%", maxWidth: 1200 }}>
      <video
        ref={ref}
        src={file}
        poster={poster}
        controls={playing}
        playsInline
        data-phone-full=""
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        style={{ width: "100%", display: "block", borderRadius: 12, background: "#000", boxShadow: "0 10px 40px rgba(0,0,0,.5)" }}
      />
      {!playing && (
        <button
          aria-label="Play video"
          onClick={() => ref.current?.play()}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0, background: "rgba(0,0,0,.18)", borderRadius: 12, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", padding: 0 }}
        >
          <span style={{ width: "clamp(72px,11vw,120px)", height: "clamp(72px,11vw,120px)", borderRadius: "50%", background: "rgba(0,0,0,.65)", border: "3px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 30px rgba(0,0,0,.5)" }}>
            <svg viewBox="0 0 24 24" width="45%" height="45%" fill="#fff" style={{ marginLeft: "8%" }}><path d="M6 4l15 8-15 8z" /></svg>
          </span>
        </button>
      )}
    </div>
  );
}
