// Our own video player (Steven 2026-11-25): a Loom recording downloaded and played from our domain,
// so nobody is asked to make a Loom account to watch. Unlisted: noindex, not in the sitemap.
// Add a video: upload <slug>.mp4 (faststart), <slug>-mobile.mp4 and <slug>.jpg to Blob at sites/sjc/watch/ and add a line below.
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Player from "./Player";

const MEDIA = "https://v7rvru03czhvgn1e.public.blob.vercel-storage.com/sites/sjc/watch";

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
    openGraph: { title: v.title, images: [`${MEDIA}/${slug}.jpg`], type: "video.other", videos: [`${MEDIA}/${slug}.mp4`] },
  };
}

export default async function Watch({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const v = VIDEOS[slug];
  if (!v) notFound();
  return (
    <main style={{ minHeight: "100vh", background: "#0a0a0a", color: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px 16px" }}>
      <h1 style={{ fontSize: "clamp(20px,3vw,30px)", fontWeight: 600, margin: "0 0 18px", textAlign: "center" }}>{v.title}</h1>
      <Player src={`${MEDIA}/${slug}.mp4`} mobileSrc={`${MEDIA}/${slug}-mobile.mp4`} poster={`${MEDIA}/${slug}.jpg`} />
      <p style={{ marginTop: 16, fontSize: 14, color: "rgba(255,255,255,.55)" }}>Steven James Consulting</p>
    </main>
  );
}
