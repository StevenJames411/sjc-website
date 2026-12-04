import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { resolveHost } from "@/lib/host";
import { SitePageBody, SJC } from "@/lib/publicSitePage";
import { BLOG_ORIGIN } from "@/lib/blogStore";

/** The blog answers on SJC's own domain only; any other host's /blog is theirs, never ours. */
export async function onSjcHost(): Promise<boolean> {
  const h = await resolveHost();
  return h.kind === "sjc" || (h.kind === "client" && h.site.id === SJC);
}

export async function BlogShell({ children }: { children: ReactNode }) {
  if (!(await onSjcHost())) notFound();
  return (
    <SitePageBody
      data={{ content: [], root: { props: {} } }}
      siteId={SJC}
      page="blog"
      bodyOverride={
        <div className="sjc-blog">
          <style dangerouslySetInnerHTML={{ __html: BLOG_CSS }} />
          {children}
        </div>
      }
    />
  );
}

export const fmtDate = (d: string) =>
  new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

const stripTags = (s: string) =>
  s.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, " ").trim();

/** The h3/p pairs under the "Frequently asked questions" h2, for FAQPage JSON-LD. */
export function extractFaq(html: string): { q: string; a: string }[] {
  const start = html.search(/<h2[^>]*>\s*Frequently asked questions\s*<\/h2>/i);
  if (start < 0) return [];
  const rest = html.slice(start).replace(/^<h2[^>]*>[\s\S]*?<\/h2>/i, "");
  const end = rest.search(/<h2[\s>]/i);
  const block = end < 0 ? rest : rest.slice(0, end);
  const out: { q: string; a: string }[] = [];
  for (const part of block.split(/<h3[^>]*>/i).slice(1)) {
    const [h, ...after] = part.split(/<\/h3>/i);
    const q = stripTags(h);
    const a = stripTags(after.join(""));
    if (q && a) out.push({ q, a });
  }
  return out;
}

export const articleUrl = (slug: string) => `${BLOG_ORIGIN}/blog/${slug}`;

const BLOG_CSS = `
.sjc-blog{background:#0B0906;color:#E9DCCB;font-family:var(--font-body,var(--font-sans),system-ui,sans-serif);padding:clamp(40px,6vw,88px) clamp(18px,5vw,48px);min-height:60vh}
.sjc-blog a{color:#DE8634}
.sjc-blog a:hover{color:#F6BC76}
.sjc-blog .wrap{max-width:1120px;margin:0 auto}
.sjc-blog .narrow{max-width:760px;margin:0 auto}
.sjc-blog .eyebrow{font-size:12px;letter-spacing:.28em;text-transform:uppercase;color:#DE8634;margin:0 0 14px}
.sjc-blog h1{font-family:var(--font-heading,inherit);font-weight:600;font-size:clamp(30px,4.6vw,52px);line-height:1.12;color:#fff;margin:0 0 18px}
.sjc-blog .lede{font-size:18px;line-height:1.65;color:rgba(233,220,203,.78);max-width:62ch;margin:0 0 clamp(32px,4vw,52px)}
.sjc-blog .grid{display:grid;gap:22px;grid-template-columns:repeat(auto-fill,minmax(290px,1fr))}
.sjc-blog .card{display:flex;flex-direction:column;background:#1A0E06;border:1px solid rgba(222,134,52,.22);border-radius:12px;overflow:hidden;text-decoration:none;color:inherit;transition:border-color .15s,transform .15s}
.sjc-blog .card:hover{border-color:#DE8634;transform:translateY(-2px)}
.sjc-blog .card img{width:100%;aspect-ratio:16/9;object-fit:cover;object-position:center 8%;display:block}
.sjc-blog .vthumb{position:relative;display:block;aspect-ratio:4/5;overflow:hidden;background:#000;border-bottom:2px solid #DE8634}
.sjc-blog .vthumb img{width:100%;height:100%;aspect-ratio:auto;object-fit:cover;object-position:center 12%;display:block}
.sjc-blog .vthumb .sjc-midplay{top:66%;display:flex;align-items:center;justify-content:center;pointer-events:none}
.sjc-blog .vbadge{position:absolute;left:14px;bottom:14px;z-index:3;background:#DE8634;color:#140A03;font-weight:700;font-size:14px;letter-spacing:.02em;padding:8px 14px;border-radius:999px;box-shadow:0 4px 18px rgba(0,0,0,.45)}
.sjc-blog .card.has-video{border:2px solid #DE8634;box-shadow:0 0 30px rgba(222,134,52,.28)}
@media (max-width:640px){.sjc-blog .card.has-video .in p{display:none}.sjc-blog .card.has-video .in{padding:16px 18px 20px}}
.sjc-blog .card .in{padding:20px 22px 24px;display:flex;flex-direction:column;gap:10px;flex:1}
.sjc-blog .card .meta{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#DE8634}
.sjc-blog .card h2{font-size:20px;line-height:1.3;font-weight:600;color:#fff;margin:0}
.sjc-blog .card p{font-size:15px;line-height:1.6;color:rgba(233,220,203,.72);margin:0}
.sjc-blog .pager{display:flex;justify-content:space-between;gap:16px;margin-top:40px;font-size:15px}
.sjc-blog .empty{padding:40px 0;color:rgba(233,220,203,.7);font-size:17px}
.sjc-blog .byline{font-size:14px;color:rgba(233,220,203,.62);margin:0 0 30px}
.sjc-blog .bv{position:relative;width:min(360px,100%);aspect-ratio:9/16;margin:0 auto 34px;border:2px solid #DE8634;border-radius:18px;overflow:hidden;background:#000;cursor:pointer;box-shadow:0 0 34px rgba(222,134,52,.28)}
.sjc-blog .bv video{width:100%;height:100%;object-fit:cover;display:block}
.sjc-blog .bv video:fullscreen,.sjc-blog .bv video:-webkit-full-screen{object-fit:contain;background:#000}
@media (max-width:480px){.sjc-blog .bv{width:100%}}
.sjc-blog .hero{width:100%;border-radius:12px;margin:0 0 34px;display:block}
.sjc-blog .body{font-size:18px;line-height:1.75}
.sjc-blog .body h2{font-family:var(--font-heading,inherit);font-size:clamp(23px,3vw,30px);line-height:1.25;color:#fff;margin:2.1em 0 .6em;font-weight:600}
.sjc-blog .body h3{font-size:20px;line-height:1.35;color:#F6BC76;margin:1.6em 0 .4em;font-weight:600}
.sjc-blog .body p{margin:0 0 1.1em}
.sjc-blog .body ul,.sjc-blog .body ol{margin:0 0 1.2em;padding-left:1.4em}
.sjc-blog ol{list-style:decimal}
.sjc-blog ul{list-style:disc}
.sjc-blog li::marker{color:#DE8634}
.sjc-blog .body li{margin:0 0 .45em}
.sjc-blog .body table{width:100%;border-collapse:collapse;margin:1.4em 0;font-size:16px;display:block;overflow-x:auto}
.sjc-blog .body th,.sjc-blog .body td{border:1px solid rgba(222,134,52,.3);padding:10px 12px;text-align:left;vertical-align:top}
.sjc-blog .body th{background:#1A0E06;color:#F6BC76}
.sjc-blog .body blockquote{border-left:3px solid #DE8634;margin:1.4em 0;padding:.2em 0 .2em 1.1em;color:rgba(233,220,203,.85)}
.sjc-blog .body img{max-width:100%;height:auto;border-radius:8px}
.sjc-blog .body sup a{text-decoration:none}
.sjc-blog .block{margin-top:clamp(36px,5vw,56px);padding-top:28px;border-top:1px solid rgba(222,134,52,.25)}
.sjc-blog .block h2{font-size:22px;color:#fff;margin:0 0 14px;font-weight:600}
.sjc-blog .block ol,.sjc-blog .block ul{margin:0;padding-left:1.3em;line-height:1.7;font-size:16px}
.sjc-blog .cta{margin-top:clamp(40px,5vw,64px);background:#1A0E06;border:1px solid rgba(222,134,52,.4);border-radius:14px;padding:clamp(24px,4vw,40px)}
.sjc-blog .cta h2{font-size:clamp(22px,3vw,28px);color:#fff;margin:0 0 10px;font-weight:600}
.sjc-blog .cta p{margin:0 0 20px;color:rgba(233,220,203,.78);line-height:1.6}
.sjc-blog .cta .btns{display:flex;flex-wrap:wrap;gap:12px}
.sjc-blog .cta a{display:inline-block;padding:13px 24px;border-radius:999px;font-weight:600;text-decoration:none}
.sjc-blog .cta a.primary{background:#DE8634;color:#0B0906}
.sjc-blog .cta a.primary:hover{background:#F6BC76;color:#0B0906}
.sjc-blog .cta a.ghost{border:1px solid #DE8634;color:#DE8634}
`;
