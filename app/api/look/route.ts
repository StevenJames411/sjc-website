// The light look for one page, written from that page's own styles (lib/look.ts). Kept at the edge for ten minutes, and served stale
// while it refreshes, so a studio edit reaches the light page on its own.
import { NextRequest } from "next/server";
import { LOOK } from "@/lib/look";
import { lookCss, readPage } from "@/lib/lookgen.mjs";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const css = (body: string, status = 200) => new Response(body, { status, headers: { "content-type": "text/css; charset=utf-8",
    "cache-control": status === 200 ? "public, max-age=300, s-maxage=600, stale-while-revalidate=86400" : "no-store" } });
  const p = req.nextUrl.searchParams.get("p") || "/";
  if (!/^\/[\w\-/]*$/.test(p) || p.startsWith("//") || /^\/(api|edit|account)\b/.test(p)) return css("", 400);
  const host = req.headers.get("host") || "", origin = `${/^(localhost|127\.)/.test(host) ? "http" : "https"}://${host}`;
  if (!/^(localhost(:\d+)?|([\w-]+\.)?stevenjamesconsulting\.com|[\w-]+\.vercel\.app)$/.test(host)) return css("", 400);
  const page = await fetch(origin + p, { cache: "no-store" });
  if (!page.ok) return css("", 404);
  const read = await readPage(await page.text(), async (href: string) => {
    const u = new URL(href, origin);
    if (u.origin !== origin) return "";
    const r = await fetch(u, { cache: "force-cache" });
    return r.ok ? r.text() : "";
  });
  return css(lookCss({ ...LOOK, ...read } as never));
}
