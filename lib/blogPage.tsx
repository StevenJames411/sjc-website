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

/** "crm-mastery" -> "CRM Mastery" */
export const seriesName = (s: string) =>
  s.split("-").map((w) => (/^(crm|ai|aeo|seo)$/i.test(w) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1))).join(" ");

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
.sjc-blog{background:#0B0906;color:#E9DCCB;font-family:var(--font-ibm-plex),system-ui,sans-serif;padding:clamp(40px,5vw,64px) 0;min-height:60vh}
.sjc-blog a{color:#DE8634}
.sjc-blog a:hover{color:#F6BC76}
.sjc-blog .wrap{max-width:1280px;margin:0 auto;padding:0 18px}
.sjc-blog .eyebrow{width:fit-content;border:solid #DE8634;border-width:0 5px;padding:3px 14px;font-size:15px;font-weight:600;letter-spacing:.12em;color:#F6BC76;margin:0 auto 18px}
.sjc-blog .eyebrow a{color:inherit}
.sjc-blog h1{font-weight:700;font-size:30px;line-height:1.15;color:#fff;margin:0 0 18px;text-wrap:balance}
.sjc-blog .lede{font-size:19px;line-height:1.65;color:rgba(233,220,203,.92);margin:0 0 18px}
.sjc-blog .eyebrow,.sjc-blog .wrap > h1,.sjc-blog .byline{text-align:center}
.sjc-blog .why{margin:0 0 clamp(40px,5vw,64px);border-top:2px solid #DE8634;border-bottom:2px solid #DE8634;padding:26px 0 8px}
.sjc-blog .why .lede{font-size:19px;color:#fff;text-align:center;text-wrap:balance}
.sjc-blog .why p:not(.lede){font-size:18px;line-height:1.7;color:rgba(233,220,203,.85);margin:0 0 18px}
.sjc-blog .why strong{color:#F6BC76}
.sjc-blog .grid{display:grid;gap:26px;grid-template-columns:repeat(auto-fill,minmax(250px,1fr))}
.sjc-blog .card{display:flex;flex-direction:column;background:#1A0E06;border:2px solid #DE8634;box-shadow:0 0 26px rgba(222,134,52,.35);border-radius:12px;overflow:hidden;text-decoration:none;color:inherit;transition:border-color .15s,transform .15s}
.sjc-blog .card:hover{border-color:#F6BC76;box-shadow:0 0 40px rgba(246,188,118,.55);transform:translateY(-2px)}
.sjc-blog .card img{width:100%;aspect-ratio:4/5;object-fit:cover;object-position:center 10%;display:block}
.sjc-blog .card .in p{display:none}
.sjc-blog .card .pic{position:relative;display:block;border-bottom:2px solid #DE8634}
.sjc-blog .card .pic .sjc-midplay{display:flex;align-items:center;justify-content:center;top:62%;pointer-events:none}
.sjc-blog .card .in{padding:20px 22px 24px;display:flex;flex-direction:column;gap:10px;flex:1}
.sjc-blog .card .meta{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#DE8634}
.sjc-blog .card h2{font-size:20px;line-height:1.3;font-weight:600;color:#fff;margin:0}
.sjc-blog .card .more{align-self:flex-start;margin-top:auto;padding:10px 20px;border:1.5px solid #DE8634;border-radius:999px;color:#F6BC76;font-size:13px;font-weight:700;letter-spacing:.16em;text-transform:uppercase}
.sjc-blog .card:hover .more{background:#DE8634;color:#140A03}
.sjc-blog .card p{font-size:15px;line-height:1.6;color:rgba(233,220,203,.72);margin:0}
.sjc-blog .pager{display:flex;justify-content:space-between;gap:16px;margin-top:40px;font-size:15px}
.sjc-blog .empty{padding:40px 0;color:rgba(233,220,203,.7);font-size:17px}
.sjc-blog .byline{font-size:16px;color:rgba(233,220,203,.75);margin:0 0 30px}
.sjc-blog .bv{position:relative;width:min(360px,100%);aspect-ratio:9/16;margin:0 auto;border:2px solid #DE8634;border-radius:18px;overflow:hidden;background:#000;cursor:pointer;box-shadow:0 0 34px rgba(222,134,52,.28)}
.sjc-blog .bv{transition:box-shadow .2s,border-color .2s}
.sjc-blog .bv:hover{border-color:#F6BC76;box-shadow:0 0 48px rgba(246,188,118,.6)}
.sjc-blog .bv video{width:100%;height:100%;object-fit:cover;display:block}
.sjc-blog .bv video:fullscreen,.sjc-blog .bv video:-webkit-full-screen{object-fit:contain;background:#000}
@media (max-width:480px){.sjc-blog .bv{width:100%}}
.sjc-blog .hero{width:100%;border-radius:18px;border:2px solid #DE8634;display:block}
.sjc-blog .lead{display:grid;gap:26px;align-items:center;margin:0 0 34px}
.sjc-blog .lead .body p:last-child{margin-bottom:0}
.sjc-blog .body{font-size:18px;line-height:1.75}
.sjc-blog .body h2,.sjc-blog .block h2,.sjc-blog .cta h2{font-size:24px;line-height:1.25;color:#fff;font-weight:700}
.sjc-blog .body h2{margin:1.7em 0 .5em}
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
.sjc-blog .block h2{margin:0 0 14px}
.sjc-blog .block ol,.sjc-blog .block ul{margin:0;padding-left:1.3em;line-height:1.7;font-size:16px}
.sjc-blog .cta{margin-top:clamp(40px,5vw,64px);background:#1A0E06;border:1px solid rgba(222,134,52,.4);border-radius:14px;padding:clamp(24px,4vw,40px)}
.sjc-blog .cta h2{margin:0 0 10px}
.sjc-blog .cta p{margin:0 0 20px;color:rgba(233,220,203,.78);line-height:1.6}
.sjc-blog .cta .btns{display:flex;flex-wrap:wrap;gap:12px}
.sjc-blog .cta a{display:inline-block;padding:13px 24px;border-radius:999px;font-weight:600;text-decoration:none}
.sjc-blog .cta a.primary{background:#DE8634;color:#0B0906}
.sjc-blog .cta a.primary:hover{background:#F6BC76;color:#0B0906}
.sjc-blog .cta a.ghost{border:1px solid #DE8634;color:#DE8634}
@media (min-width:1024px){
.sjc-blog .lead{gap:56px}
.sjc-blog .lead.pic{grid-template-columns:minmax(0,7fr) minmax(0,5fr)}
.sjc-blog .lead.vid{grid-template-columns:360px minmax(0,1fr)}
.sjc-blog .lead .body{font-size:22px;line-height:1.6;color:#fff}
.sjc-blog .body{font-size:20px}
.sjc-blog .why .lede{font-size:22px}
.sjc-blog .why p:not(.lede){font-size:20px}
.sjc-blog .body h2,.sjc-blog .block h2,.sjc-blog .cta h2{font-size:32px}
}
`;
