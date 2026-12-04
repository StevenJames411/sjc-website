// THE TALK CARD ON EVERY INNER HERO (Steven, 2026-12-04): the small photo + "Apply To Work With Us" on the right
// of a page's hero becomes the SAME card /contact carries (lib/twinColSsr builds it, HomeTwinOrb wires Click to Talk).
// This only rewrites the hero's saved markup on the way to the page: it marks the photo's wrapper as the twin
// column, names the page's one line, and moves Apply to the small line under the words, as /contact has it.
// The twin already receives the page slug on every call (lib/useTwilioRelay), so it opens on that page's own opener.

const FALLBACK = "Ask me what I&rsquo;d fix first in your company.";

const LINES: Record<string, string> = {
  "done-for-you": "Ask me how the fifteen stages work in your company.",
  "about": "Ask me about forty years and five businesses.",
  "ai-implementation": "Ask me where AI fits in the software you already use.",
  "home-service-acquisitions": "Ask me what I&rsquo;d fix first in your company.",
  "real-estate-teams": "Ask me how to fill your team&rsquo;s calendar.",
  "clinics-and-med-spas": "Ask me how to book every consult.",
  "for-coaches-authors-and-influencers": FALLBACK,
  "revenue-share": FALLBACK,
};

const POSTER = "https://agent-sjc.onrender.com/sjc/roleplay/media/twin-cutout.webp";

function applyLine(href: string): string {
  return `<p class="font-[var(--font-family-body)]" style="margin:22px 0 0">Rather fill out an application? <a href="${href}" data-sjc-link="h1" class="sjc-card-link" style="font-weight:800;text-decoration:underline;text-underline-offset:4px">Apply instead</a></p>`;
}

function cardHero(html: string, line: string): string {
  if (html.includes("data-sjc-twin-col")) return html;
  let out = html;
  const attrs = `data-sjc-twin-col data-sjc-callsub="${line}"`;

  if (out.includes("data-sjc-hero-split") && /<div class="relative py-4">\s*<img[^>]*data-sjc-img="i1"/.test(out)) {
    let href = "/apply";
    out = out.replace(/<div class="relative py-4">(\s*<img[^>]*data-sjc-img="i1")/, `<div class="relative py-4" ${attrs}>$1`);
    out = out.replace(/\s*<div class="mt-4">\s*<a href="([^"]*)"[^>]*>[\s\S]*?<\/a>\s*<\/div>/, (_m, h: string) => { href = h; return ""; });
    out = out.replace(/\sdata-sjc-hero-split/, "").replace("gap-4 lg:gap-12", "gap-8 lg:gap-16");
    const right = out.indexOf('<div class="order-2');
    const close = right < 0 ? -1 : out.lastIndexOf("</div>", right);
    if (close < 0) return html;
    out = out.slice(0, close) + applyLine(href) + out.slice(close);
  } else if (/grid-template-columns:1fr;text-align:center/.test(out) && !out.includes("data-sjc-vsl-row")) {
    const m = out.match(/<div style="margin-top:26px"><a href="([^"]*)"[^>]*>[\s\S]*?<\/a><\/div>/);
    if (!m) return html;
    out = out.replace(m[0], applyLine(m[1]));
    out = out.replace(/<div class="grid grid-cols-1 gap-2 mx-auto" style="[^"]*">/, '<div class="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">');
    const card = `<div class="order-2 lg:order-2 pt-8 lg:pt-0"><div class="relative py-4" ${attrs}><img width="450" height="450" src="${POSTER}" alt="Steven James" class="relative w-1/2 mx-auto" data-sjc-img="i1"></div></div>`;
    const end = out.indexOf("</section>");
    const gridClose = out.lastIndexOf("</div>", out.lastIndexOf("</div>", end) - 1);
    out = out.slice(0, gridClose) + card + out.slice(gridClose);
  } else return html;

  return out.replace("<section ", "<section data-sjc-herocard ");
}

type Block = { type?: string; props?: Record<string, unknown> };

export function withHeroTalkCard<T>(data: T, page: string | undefined): T {
  const key = page || "";
  if (!(key in LINES)) return data;
  const d = data as { content?: Block[] };
  const content = d?.content;
  if (!Array.isArray(content)) return data;
  const i = content.findIndex((b) => b?.type === "DesignSection" && typeof b.props?.html === "string");
  if (i < 0) return data;
  const html = content[i].props!.html as string;
  const next = cardHero(html, LINES[key]);
  if (next === html) return data;
  const copy = content.slice();
  copy[i] = { ...content[i], props: { ...content[i].props, html: next } };
  return { ...d, content: copy } as T;
}
