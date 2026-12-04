// Blog articles: data, not pages. One row per article in its own Postgres table, created on first
// use. An article is live when publish_date <= today in America/Chicago, so a week can be loaded
// ahead of time through /api/blog and each one appears on its own date with no deploy.
import pg from "pg";

export const BLOG_ORIGIN = "https://stevenjamesconsulting.com";
export const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_HTML = 400_000;
const MAX_BATCH = 50;

export type BlogSource = { n?: number; title: string; publisher?: string; url: string };
export type BlogArticle = {
  slug: string;
  title: string;
  meta_description: string;
  primary_keyword: string;
  secondary_keywords: string[];
  answer_html: string;
  sources: BlogSource[];
  related: string[];
  publish_date: string;
  series: string;
  hero_image: string;
  video_url: string;
  video_poster: string;
  video_captions: string;
  created_at: string;
  updated_at: string;
};

export function chicagoToday(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "America/Chicago" });
}

let _pool: pg.Pool | null = null;
let _ready: Promise<void> | null = null;

async function pool(): Promise<pg.Pool | null> {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) return null;
  if (!_pool) {
    _pool = new pg.Pool({ connectionString: url, max: 2, idleTimeoutMillis: 10_000 });
    _pool.on("error", (e) => console.error("[blogStore] idle client error", e.message));
  }
  _ready ??= _pool
    .query(
      `create table if not exists blog_articles (
         slug text primary key,
         title text not null,
         meta_description text not null,
         primary_keyword text not null,
         secondary_keywords jsonb not null default '[]',
         answer_html text not null,
         sources jsonb not null default '[]',
         related jsonb not null default '[]',
         publish_date date not null,
         series text not null default '',
         hero_image text not null default '',
         created_at timestamptz not null default now(),
         updated_at timestamptz not null default now())`
    )
    .then(() =>
      _pool!.query(
        `alter table blog_articles add column if not exists video_url text not null default '',
           add column if not exists video_poster text not null default '',
           add column if not exists video_captions text not null default ''`
      )
    )
    .then(() =>
      _pool!.query(`create index if not exists blog_articles_publish_date on blog_articles (publish_date desc)`)
    )
    .then(() => {})
    .catch((e) => {
      _ready = null;
      throw e;
    });
  await _ready;
  return _pool;
}

const COLS = `slug, title, meta_description, primary_keyword, secondary_keywords, answer_html, sources, related,
  to_char(publish_date, 'YYYY-MM-DD') as publish_date, series, hero_image, video_url, video_poster, video_captions, created_at, updated_at`;

// ── validation ────────────────────────────────────────────────────────────────────────────────
const strs = (v: unknown) => (Array.isArray(v) ? v.map((x) => String(x).trim()).filter(Boolean) : null);

function unsafeHtml(html: string): string | null {
  if (/<\s*script/i.test(html)) return "answer_html contains <script>";
  if (/<\s*(iframe|object|embed|style)\b/i.test(html)) return "answer_html contains a disallowed tag";
  if (/\son[a-z]+\s*=/i.test(html)) return "answer_html contains an inline event handler";
  if (/(href|src)\s*=\s*["']?\s*javascript:/i.test(html)) return "answer_html contains a javascript: URL";
  return null;
}

export function validateArticle(raw: unknown): { ok: true; value: Omit<BlogArticle, "created_at" | "updated_at"> } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") return { ok: false, error: "article must be an object" };
  const a = raw as Record<string, unknown>;
  const slug = String(a.slug ?? "").trim();
  const bad = (m: string) => ({ ok: false as const, error: `${slug || "(no slug)"}: ${m}` });
  if (!SLUG_RE.test(slug) || slug.length > 120) return bad("slug must be lowercase letters, numbers and hyphens, max 120");
  const title = String(a.title ?? a.question ?? "").trim();
  if (!title || title.length > 300) return bad("title required, max 300");
  const meta = String(a.meta_description ?? "").trim();
  if (!meta || meta.length > 300) return bad("meta_description required, max 300");
  const pk = String(a.primary_keyword ?? "").trim();
  if (!pk) return bad("primary_keyword required");
  const html = String(a.answer_html ?? "");
  if (html.trim().length < 20) return bad("answer_html required");
  if (html.length > MAX_HTML) return bad("answer_html too large");
  const u = unsafeHtml(html);
  if (u) return bad(u);
  const date = String(a.publish_date ?? "").trim();
  if (!DATE_RE.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`)) || new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) !== date)
    return bad("publish_date must be a real date, YYYY-MM-DD");
  const sk = a.secondary_keywords === undefined ? [] : strs(a.secondary_keywords);
  if (!sk) return bad("secondary_keywords must be an array");
  const related = a.related === undefined ? [] : strs(a.related);
  if (!related || related.some((r) => !SLUG_RE.test(r))) return bad("related must be an array of blog slugs");
  const srcRaw = a.sources === undefined ? [] : a.sources;
  if (!Array.isArray(srcRaw)) return bad("sources must be an array");
  const sources: BlogSource[] = [];
  for (const s of srcRaw as Record<string, unknown>[]) {
    const url = String(s?.url ?? "").trim();
    const st = String(s?.title ?? "").trim();
    if (!/^https?:\/\//i.test(url) || !st) return bad("each source needs a title and an http(s) url");
    sources.push({
      ...(s.n !== undefined && Number.isFinite(Number(s.n)) ? { n: Number(s.n) } : {}),
      title: st,
      ...(s.publisher ? { publisher: String(s.publisher).trim() } : {}),
      url,
    });
  }
  const hero = String(a.hero_image ?? "").trim();
  if (hero && !/^(https:\/\/|\/)/.test(hero)) return bad("hero_image must be an https URL or a site path");
  const media = (k: string) => String(a[k] ?? "").trim();
  const video_url = media("video_url"), video_poster = media("video_poster"), video_captions = media("video_captions");
  for (const [k, v] of [["video_url", video_url], ["video_poster", video_poster], ["video_captions", video_captions]])
    if (v && !/^(https:\/\/|\/(?!\/))/.test(v)) return bad(`${k} must be an https URL or a site path`);
  if ((video_poster || video_captions) && !video_url) return bad("video_poster/video_captions need a video_url");
  const series = String(a.series ?? a.category ?? "").trim().slice(0, 80);
  return {
    ok: true,
    value: { slug, title, meta_description: meta, primary_keyword: pk, secondary_keywords: sk, answer_html: html, sources, related, publish_date: date, series, hero_image: hero, video_url, video_poster, video_captions },
  };
}

export function parseBatch(body: unknown): { ok: true; items: unknown[] } | { ok: false; error: string } {
  const items = Array.isArray(body)
    ? body
    : body && typeof body === "object" && Array.isArray((body as { articles?: unknown }).articles)
      ? (body as { articles: unknown[] }).articles
      : body && typeof body === "object"
        ? [body]
        : null;
  if (!items || !items.length) return { ok: false, error: "send an article object, an array, or { articles: [...] }" };
  if (items.length > MAX_BATCH) return { ok: false, error: `max ${MAX_BATCH} articles per request` };
  return { ok: true, items };
}

// ── queries ───────────────────────────────────────────────────────────────────────────────────
export async function upsertArticles(items: Omit<BlogArticle, "created_at" | "updated_at">[]) {
  const p = await pool();
  if (!p) throw new Error("database not configured");
  const c = await p.connect();
  try {
    await c.query("begin");
    for (const a of items) {
      await c.query(
        `insert into blog_articles (slug, title, meta_description, primary_keyword, secondary_keywords, answer_html, sources, related, publish_date, series, hero_image, video_url, video_poster, video_captions)
         values ($1,$2,$3,$4,$5::jsonb,$6,$7::jsonb,$8::jsonb,$9,$10,$11,$12,$13,$14)
         on conflict (slug) do update set title=excluded.title, meta_description=excluded.meta_description,
           primary_keyword=excluded.primary_keyword, secondary_keywords=excluded.secondary_keywords,
           answer_html=excluded.answer_html, sources=excluded.sources, related=excluded.related,
           publish_date=excluded.publish_date, series=excluded.series, hero_image=excluded.hero_image, video_url=excluded.video_url,
           video_poster=excluded.video_poster, video_captions=excluded.video_captions, updated_at=now()`,
        [a.slug, a.title, a.meta_description, a.primary_keyword, JSON.stringify(a.secondary_keywords), a.answer_html,
         JSON.stringify(a.sources), JSON.stringify(a.related), a.publish_date, a.series, a.hero_image, a.video_url, a.video_poster, a.video_captions]
      );
    }
    await c.query("commit");
  } catch (e) {
    await c.query("rollback").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

export async function deleteArticle(slug: string): Promise<boolean> {
  const p = await pool();
  if (!p) throw new Error("database not configured");
  const r = await p.query(`delete from blog_articles where slug = $1`, [slug]);
  return (r.rowCount ?? 0) > 0;
}

/** Published only unless `all`. Newest first. Pass full to include answer_html. */
export async function listArticles(opts: { all?: boolean; limit?: number; offset?: number; full?: boolean } = {}) {
  const p = await pool();
  if (!p) return { rows: [] as BlogArticle[], total: 0 };
  const where = opts.all ? "" : "where publish_date <= $1::date";
  const args: unknown[] = opts.all ? [] : [chicagoToday()];
  const cols = opts.full ? COLS : COLS.replace("answer_html", "'' as answer_html");
  const total = Number((await p.query(`select count(*)::int as n from blog_articles ${where}`, args)).rows[0].n);
  const lim = Math.min(Math.max(opts.limit ?? 24, 1), 500);
  const rows = (
    await p.query(
      `select ${cols} from blog_articles ${where} order by publish_date desc, slug asc limit ${lim} offset ${Math.max(opts.offset ?? 0, 0)}`,
      args
    )
  ).rows as BlogArticle[];
  return { rows, total };
}

export async function getArticle(slug: string, opts: { all?: boolean } = {}): Promise<BlogArticle | null> {
  if (!SLUG_RE.test(slug)) return null;
  const p = await pool();
  if (!p) return null;
  const r = await p.query(
    `select ${COLS} from blog_articles where slug = $1 ${opts.all ? "" : "and publish_date <= $2::date"}`,
    opts.all ? [slug] : [slug, chicagoToday()]
  );
  return (r.rows[0] as BlogArticle) || null;
}

export async function titlesFor(slugs: string[]): Promise<Record<string, string>> {
  if (!slugs.length) return {};
  const p = await pool();
  if (!p) return {};
  const r = await p.query(
    `select slug, title from blog_articles where slug = any($1::text[]) and publish_date <= $2::date`,
    [slugs, chicagoToday()]
  );
  return Object.fromEntries(r.rows.map((x) => [x.slug, x.title]));
}
