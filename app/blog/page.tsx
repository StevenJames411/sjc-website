import type { Metadata } from "next";
import { tenantPage, tenantPageMetadata } from "@/lib/sjcRoute";
import { BlogShell, fmtDate } from "@/lib/blogPage";
import { BLOG_ORIGIN, listArticles } from "@/lib/blogStore";

// Looks at the host (it is SJC's page only) and at today's date (an article dated today shows
// without a deploy), so it is never static.
export const dynamic = "force-dynamic";

const PER_PAGE = 24;
const pageNo = (v: string | undefined) => Math.max(1, Math.floor(Number(v)) || 1);

const SJC_METADATA = (page: number): Metadata => ({
  title: page > 1 ? `Blog, page ${page} | Steven James Consulting` : "Blog | Steven James Consulting",
  description:
    "Plain-English answers on putting AI employees on top of the software a business already runs: websites, speed to lead, reviews, CRM, content and paid ads.",
  alternates: { canonical: page > 1 ? `${BLOG_ORIGIN}/blog?page=${page}` : `${BLOG_ORIGIN}/blog` },
  openGraph: { title: "Blog | Steven James Consulting", url: `${BLOG_ORIGIN}/blog`, type: "website", images: ["/opengraph-image.png"] },
});

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ page?: string }> }): Promise<Metadata> {
  const tenant = await tenantPageMetadata("blog", true);
  if (tenant) return tenant;
  return SJC_METADATA(pageNo((await searchParams).page));
}

export default async function BlogIndex({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const tenant = await tenantPage("blog", true);
  if (tenant) return tenant;
  const page = pageNo((await searchParams).page);
  const { rows, total } = await listArticles({ limit: PER_PAGE, offset: (page - 1) * PER_PAGE });
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  return (
    <BlogShell>
      <div className="wrap">
        <p className="eyebrow">The Blog</p>
        <h1>Straight answers on AI employees and the software you already run</h1>
        <p className="lede">
          A new article every day on putting AI employees on top of your website, speed to lead, reviews, CRM,
          content and paid ads.
        </p>
        {rows.length === 0 ? (
          <p className="empty">The first articles are on their way.</p>
        ) : (
          <div className="grid">
            {rows.map((a) => (
              <a key={a.slug} className={a.video_url ? "card has-video" : "card"} href={`/blog/${a.slug}`}>
                {a.video_url && a.video_poster ? (
                  <span className="vthumb">
                    <img src={a.video_poster} alt="" loading="lazy" />
                    <span className="sjc-midplay" aria-hidden="true">
                      <span style={{ display: "block", width: 0, height: 0, borderTop: "16px solid transparent", borderBottom: "16px solid transparent", borderLeft: "26px solid #DE8634", marginLeft: 7 }} />
                    </span>
                    <span className="vbadge">&#9654; Watch the video</span>
                  </span>
                ) : a.hero_image || a.video_poster ? <img src={a.hero_image || a.video_poster} alt="" loading="lazy" /> : null}
                <div className="in">
                  <span className="meta">{[a.series, fmtDate(a.publish_date)].filter(Boolean).join(" · ")}</span>
                  <h2>{a.title}</h2>
                  <p>{a.meta_description}</p>
                </div>
              </a>
            ))}
          </div>
        )}
        {pages > 1 ? (
          <nav className="pager" aria-label="Blog pages">
            {page > 1 ? <a href={page === 2 ? "/blog" : `/blog?page=${page - 1}`} rel="prev">Newer articles</a> : <span />}
            {page < pages ? <a href={`/blog?page=${page + 1}`} rel="next">Older articles</a> : <span />}
          </nav>
        ) : null}
      </div>
    </BlogShell>
  );
}
