// /api/blog — the blog's data door.
//   GET    ?limit=&offset=&status=published|scheduled|all&full=1   list (public: published only)
//   GET    ?slug=<slug>                                            one article, with html
//   PUT    one article, an array, or { articles: [...] }           upsert (Bearer SITE_EDIT_TOKEN)
//   DELETE ?slug=<slug>                                            remove (Bearer SITE_EDIT_TOKEN)
//
// Listed PUBLIC in middleware.ts so the reader's GET works without the owner cookie; every write,
// and any read of scheduled articles, is gated HERE by the same SITE_EDIT_TOKEN middleware accepts
// for scripted edits (constant-time compare, 32-char minimum).
import { NextRequest } from "next/server";
import {
  chicagoToday, deleteArticle, getArticle, listArticles, parseBatch, upsertArticles, validateArticle,
} from "@/lib/blogStore";

export const dynamic = "force-dynamic";

function tokenOk(req: NextRequest): boolean {
  const secret = process.env.SITE_EDIT_TOKEN;
  if (!secret || secret.length < 32) return false;
  const header = req.headers.get("authorization") || "";
  if (!header.startsWith("Bearer ")) return false;
  const presented = header.slice(7).trim();
  if (presented.length !== secret.length) return false;
  let diff = 0;
  for (let i = 0; i < secret.length; i++) diff |= presented.charCodeAt(i) ^ secret.charCodeAt(i);
  return diff === 0;
}

const unauthorized = () => Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
const status = (publish_date: string) => (publish_date <= chicagoToday() ? "published" : "scheduled");

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const authed = tokenOk(req);
  const slug = q.get("slug");
  if (slug) {
    const a = await getArticle(slug, { all: authed });
    if (!a) return Response.json({ ok: false, error: "not found" }, { status: 404 });
    return Response.json({ ok: true, article: { ...a, status: status(a.publish_date) } });
  }
  const want = q.get("status") || "published";
  if (want !== "published" && !authed) return unauthorized();
  const { rows, total } = await listArticles({
    all: authed && want !== "published",
    limit: Number(q.get("limit")) || 100,
    offset: Number(q.get("offset")) || 0,
    full: q.get("full") === "1",
  });
  const today = chicagoToday();
  const out = rows
    .map((a) => ({ ...a, status: status(a.publish_date) }))
    .filter((a) => want === "all" || want === "published" || a.status === want);
  return Response.json({ ok: true, today, total, count: out.length, articles: out });
}

export async function PUT(req: NextRequest) {
  if (!tokenOk(req)) return unauthorized();
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "bad json" }, { status: 400 });
  }
  const batch = parseBatch(body);
  if (!batch.ok) return Response.json({ ok: false, error: batch.error }, { status: 400 });
  const good = [];
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const item of batch.items) {
    const v = validateArticle(item);
    if (!v.ok) errors.push(v.error);
    else if (seen.has(v.value.slug)) errors.push(`${v.value.slug}: duplicate slug in request`);
    else {
      seen.add(v.value.slug);
      good.push(v.value);
    }
  }
  if (errors.length) return Response.json({ ok: false, error: "validation failed, nothing saved", errors }, { status: 400 });
  try {
    await upsertArticles(good);
  } catch (e) {
    return Response.json({ ok: false, error: e instanceof Error ? e.message : "save failed" }, { status: 500 });
  }
  return Response.json({
    ok: true,
    upserted: good.map((a) => ({ slug: a.slug, publish_date: a.publish_date, status: status(a.publish_date) })),
  });
}

export async function DELETE(req: NextRequest) {
  if (!tokenOk(req)) return unauthorized();
  const slug = req.nextUrl.searchParams.get("slug") || "";
  if (!slug) return Response.json({ ok: false, error: "slug required" }, { status: 400 });
  try {
    const deleted = await deleteArticle(slug);
    return Response.json({ ok: deleted, deleted }, { status: deleted ? 200 : 404 });
  } catch (e) {
    return Response.json({ ok: false, error: e instanceof Error ? e.message : "delete failed" }, { status: 500 });
  }
}
