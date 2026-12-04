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
        <h1>The software you already pay for can do far more than it does today. Here is why that matters.</h1>
        <div className="why">
          <p className="lede">
            Every business owner I know pays for a website, a phone system, a booking calendar, a customer list and a
            Google profile. Most of it sits there half used. Not because the software is bad, but because the work
            inside it takes people, and people cost money.
          </p>
          <p>
            <strong>Somebody has to answer every call and every form, fast.</strong> Somebody has to follow up until
            the customer decides. Somebody has to ask every happy customer for a review, call last year's customers
            back, and post something useful every day so people remember your name. That is the same sales and
            marketing playbook that has worked for a hundred years. The only thing that ever stopped a small business
            from running it every day was the payroll.
          </p>
          <p>
            <strong>That just changed.</strong> The newest AI, the same kind you have heard about in the news, can now
            do that work for you. We call them AI employees. They do not replace your software and they do not
            replace your people. They sit on top of the tools you already have and do the work nobody has time for:
            they answer in seconds, day or night, book the appointment, ask for the review and bring old customers
            back. Nothing gets ripped out and nobody on your team has to learn a new program.
          </p>
          <p>
            <strong>Why it matters to you:</strong> you will not be replaced by AI. You will be replaced by the
            company down the street that uses it. Because of AI, you can run the same playbook that has worked for a
            hundred years, at scale, for a fraction of what a new hire costs.
          </p>
          <p>
            <strong>That is what this blog is for.</strong> A new article every day, in plain English, on one piece
            of that playbook: your website, answering leads, reviews, your customer list, daily content and paid ads.
            What works, why it works, and how AI makes it affordable for a business your size. My team and I build
            this for a living. Here we show you the why, for free.
          </p>
        </div>
        {rows.length === 0 ? (
          <p className="empty">The first articles are on their way.</p>
        ) : (
          <div className="grid">
            {rows.map((a) => (
              <a key={a.slug} className="card" href={`/blog/${a.slug}`}>
                {a.hero_image || a.video_poster ? (
                  <span className="pic">
                    <img src={a.hero_image || a.video_poster} alt="" loading="lazy" />
                    {a.video_url ? (
                      <span className="sjc-midplay" aria-hidden="true">
                        <span style={{ display: "block", width: 0, height: 0, borderTop: "16px solid transparent", borderBottom: "16px solid transparent", borderLeft: "26px solid #DE8634", marginLeft: 7 }} />
                      </span>
                    ) : null}
                  </span>
                ) : null}
                <div className="in">
                  <span className="meta">{[a.series, fmtDate(a.publish_date)].filter(Boolean).join(" · ")}</span>
                  <h2>{a.title}</h2>
                  <p>{a.meta_description}</p>
                  <span className="more">Read More &rarr;</span>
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
