import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogShell, articleUrl, extractFaq, fmtDate, onSjcHost, seriesName } from "@/lib/blogPage";
import BlogVideo from "@/components/BlogVideo";
import { BLOG_ORIGIN, getArticle, titlesFor } from "@/lib/blogStore";

// Dynamic on purpose: an article dated today must appear without a deploy, and a scheduled one
// must 404 until its date.
export const dynamic = "force-dynamic";

type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  if (!(await onSjcHost())) return {};
  const a = await getArticle(slug);
  if (!a) return {};
  const url = articleUrl(a.slug);
  return {
    title: { absolute: `${a.title} | Steven James Consulting` },
    description: a.meta_description,
    keywords: [a.primary_keyword, ...a.secondary_keywords],
    alternates: { canonical: url },
    openGraph: {
      title: a.title,
      description: a.meta_description,
      url,
      siteName: "Steven James Consulting",
      type: "article",
      publishedTime: a.publish_date,
      images: [a.hero_image || "/opengraph-image.png"],
    },
    twitter: { card: "summary_large_image", title: a.title, description: a.meta_description, images: [a.hero_image || "/opengraph-image.png"] },
  };
}

const ld = (o: unknown) => JSON.stringify(o).replace(/</g, "\\u003c");

export default async function BlogArticle({ params }: P) {
  const { slug } = await params;
  if (!(await onSjcHost())) notFound();
  const a = await getArticle(slug);
  if (!a) notFound();

  const relatedTitles = await titlesFor(a.related);
  const related = a.related.filter((r) => relatedTitles[r] && r !== a.slug);
  const faq = extractFaq(a.answer_html);
  // The opening answer sits beside the picture or the video; everything from the first section title runs full width.
  const firstH2 = a.answer_html.search(/<h2[\s>]/i);
  const intro = firstH2 > 0 ? a.answer_html.slice(0, firstH2) : a.answer_html;
  const hasSourcesInBody = /id=["']sources["']/i.test(a.answer_html);
  const image = a.hero_image ? (a.hero_image.startsWith("/") ? `${BLOG_ORIGIN}${a.hero_image}` : a.hero_image) : `${BLOG_ORIGIN}/opengraph-image.png`;

  const posting = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: a.title,
    description: a.meta_description,
    datePublished: a.publish_date,
    dateModified: a.updated_at ? new Date(a.updated_at).toISOString().slice(0, 10) : a.publish_date,
    mainEntityOfPage: articleUrl(a.slug),
    image,
    keywords: [a.primary_keyword, ...a.secondary_keywords].join(", "),
    author: { "@type": "Person", name: "Steven James" },
    publisher: { "@type": "Organization", name: "Steven James Consulting", url: BLOG_ORIGIN },
  };
  const abs = (u: string) => (u.startsWith("/") ? `${BLOG_ORIGIN}${u}` : u);
  const videoLd = a.video_url
    ? {
        "@context": "https://schema.org",
        "@type": "VideoObject",
        name: a.title,
        description: a.meta_description,
        thumbnailUrl: abs(a.video_poster || a.hero_image || "/opengraph-image.png"),
        contentUrl: abs(a.video_url),
        uploadDate: a.publish_date,
      }
    : null;
  const faqLd = faq.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      }
    : null;

  return (
    <BlogShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(posting) }} />
      {videoLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(videoLd) }} /> : null}
      {faqLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld(faqLd) }} /> : null}
      <article className="wrap">
        <p className="eyebrow">
          <a href="/blog" style={{ textDecoration: "none" }}>The Blog</a>
          {a.series ? ` · ${seriesName(a.series)}` : ""}
        </p>
        <h1>{a.title}</h1>
        <p className="byline">
          By Steven James · <time dateTime={a.publish_date}>{fmtDate(a.publish_date)}</time>
        </p>
        <div className={`lead ${a.video_url ? "vid" : a.hero_image ? "pic" : ""}`}>
          {a.video_url ? <BlogVideo src={a.video_url} poster={a.video_poster} captions={a.video_captions} title={a.title} /> : null}
          {a.hero_image && !a.video_url ? <img className="hero" src={a.hero_image} alt="" /> : null}
          <div className="body" dangerouslySetInnerHTML={{ __html: intro }} />
        </div>
        <div className="body" dangerouslySetInnerHTML={{ __html: a.answer_html.slice(intro.length) }} />

        {!hasSourcesInBody && a.sources.length ? (
          <div className="block" id="sources">
            <h2>Sources</h2>
            <ol>
              {a.sources.map((s, i) => (
                <li key={i} id={`src-${s.n ?? i + 1}`}>
                  <a href={s.url} target="_blank" rel="noopener">{s.title}</a>
                  {s.publisher ? `, ${s.publisher}` : ""}
                </li>
              ))}
            </ol>
          </div>
        ) : null}

        {related.length ? (
          <div className="block">
            <h2>Keep reading</h2>
            <ul>
              {related.map((r) => (
                <li key={r}><a href={`/blog/${r}`}>{relatedTitles[r]}</a></li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="cta">
          <h2>Want AI employees working inside your business?</h2>
          <p>Tell us about your company and we will tell you honestly whether we are a fit.</p>
          <div className="btns">
            <a className="primary" href="/apply">Apply To Work With Us</a>
            <a className="ghost" href="/contact">Contact Us</a>
          </div>
        </div>
      </article>
    </BlogShell>
  );
}
