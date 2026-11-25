// Our own video player (Steven 2026-11-25): a Loom recording downloaded and played from our domain,
// so nobody is asked to make a Loom account to watch. Unlisted: noindex, not in the sitemap.
// Add a video: drop <slug>.mp4 (faststart) + <slug>.jpg poster in public/watch/ and a line below.
import { notFound } from "next/navigation";
import type { Metadata } from "next";

const VIDEOS: Record<string, { title: string }> = {
  "google-ad-landing-page": { title: "Google Ad Landing Page" },
};

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(VIDEOS).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const v = VIDEOS[slug];
  if (!v) return {};
  return {
    title: `${v.title} | Steven James Consulting`,
    robots: { index: false, follow: false },
    openGraph: { title: v.title, images: [`/watch/${slug}.jpg`], type: "video.other", videos: [`/watch/${slug}.mp4`] },
  };
}

export default async function Watch({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const v = VIDEOS[slug];
  if (!v) notFound();
  return (
    <main style={{ minHeight: "100vh", background: "#0a0a0a", color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px 16px" }}>
      <h1 style={{ fontSize: "clamp(20px,3vw,30px)", fontWeight: 600, margin: "0 0 18px", textAlign: "center" }}>{v.title}</h1>
      <video
        src={`/watch/${slug}.mp4`}
        poster={`/watch/${slug}.jpg`}
        controls
        playsInline
        preload="metadata"
        style={{ width: "100%", maxWidth: 1200, borderRadius: 12, background: "#000", boxShadow: "0 10px 40px rgba(0,0,0,.5)" }}
      />
      <p style={{ marginTop: 16, fontSize: 14, color: "rgba(255,255,255,.55)" }}>Steven James Consulting</p>
    </main>
  );
}
