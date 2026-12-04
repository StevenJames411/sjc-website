// Serves /llms.txt — the emerging standard (llmstxt.org) that hands any AI assistant a clean,
// curated summary + map of the site in plain markdown, so it understands who SJC is and what we do
// without wading through rendered HTML. Aligned with the site's committed metadata + JSON-LD in
// app/layout.tsx. Public-facing (AI-implementation) lane only. Goes live when the password wall
// comes off at launch.
//
// ⛔ THE "NO PRICES" RULE THAT USED TO BE HERE IS DEAD (2026-09-01), AND LEAVING IT WOULD NOW BE
// THE MISTAKE. It said a number here hands the price over before the discovery call. That was true
// when nothing published one. Since then every service page publishes a RANGE above its calendar
// and the home page publishes the build range and all three monthlies — Steven's rule is that the
// site publishes the range and the CALL sets the number.
//
// So withholding them here no longer protects anything; it just makes an assistant answer "they
// don't publish pricing" about a site that plainly does, and hands the enquiry to whoever does.
// The ranges below are the published ones and nothing more precise. → the-live-site-is-the-price
import { resolveHost } from "@/lib/host";
import { SJC_HOST, normalizeHost } from "@/lib/hostShared";
import { BLOG_ORIGIN, listArticles } from "@/lib/blogStore";

// The blog section: the index plus the newest published articles, so an assistant can find the answers.
async function blogSection(): Promise<string> {
  try {
    const { rows } = await listArticles({ limit: 100 });
    if (!rows.length) return "";
    const lines = rows.map((a) => `- [${a.title}](${BLOG_ORIGIN}/blog/${a.slug}): ${a.meta_description}`);
    return `## Blog\n- [All articles](${BLOG_ORIGIN}/blog): a new answer every day on AI employees working on top of the software a business already runs.\n${lines.join("\n")}\n\n`;
  } catch {
    return "";
  }
}

// force-dynamic, not static: the body depends on which domain asked.
export const dynamic = "force-dynamic";

const BODY = `# Steven James Consulting

> Steven James Consulting is an AI implementation company for investors who buy home service companies. We install the website, the marketing and the AI employees in every company they buy, so the team they inherited books more work and the company they sell is worth more. Done for you by Steven James and his team.

Because of AI and technology, a business can use the same sales and marketing advice that has worked for the last hundred years, but now at scale and at a quarter of the price. This is how any real business should run; home service is where we start.

Thousands of home service owners who ran their companies for thirty or forty years are retiring, and most of their kids don't want the business. Investors are buying these mom-and-pop HVAC, plumbing and home service companies one to five at a time, stitching them together and selling to private equity. What those companies are missing is systems: the old owner was the system. The difference between a small company and a big one is systems and processes, and that is what we install, with AI as the layer that connects them. Six business systems run as one Revenue Engine (Six Business Systems = One Revenue Engine), built in fifteen stages, with AI employees running beside the team the investor already has. Steven James has run five businesses over forty years (a restaurant, mortgage, roofing, trucking and now technology) and built the systems in every one.

## Who it is for
- [Home Service Acquisitions](https://stevenjamesconsulting.com/home-service-acquisitions): investors buying one to five HVAC, plumbing and home service companies who want every one of them tech-enabled.
- Home service owners who are not selling and want the same systems can apply too.
- We work with a handful of investors at a time.

## The six business systems
- [Premium Smart Websites](https://stevenjamesconsulting.com/premium-smart-websites): the website under the new name, fast on a phone, found on Google, with booking right on the page. Every other system connects to it.
- [Speed to Lead](https://stevenjamesconsulting.com/speed-to-lead): every call, text and form answered in seconds, day or night, by AI employees who book the job on the calendar.
- [Automated Five Star Reviews](https://stevenjamesconsulting.com/automated-five-star-reviews): every customer asked for a review after every job, every time.
- [CRM Mastery](https://stevenjamesconsulting.com/crm-mastery): the old customer list put back to work: summer and winter tune-ups, maintenance plans, replacements, cross-sells and upsells.
- [Automated Organic Content Engine](https://stevenjamesconsulting.com/automated-organic-content-engine): the team's daily work turned into content on every channel, every piece sending people back to the website the company owns.
- [Paid Ads = Booked Appointments](https://stevenjamesconsulting.com/booked-appointments): last, once the other systems are in place; ads that put jobs on the calendar.
- [AI Implementation](https://stevenjamesconsulting.com/ai-implementation): not a seventh service. The layer that connects the other six inside the software the company already runs.

## Proof: two working models
- [Case Study: Real Estate](https://stevenjamesconsulting.com/real-estate-teams): the system running for a real estate agent.
- [Case Study: Med Spa](https://stevenjamesconsulting.com/clinics-and-med-spas): the system running for a med spa.

## Other pages
- [Home](https://stevenjamesconsulting.com/): Grow the company you bought and make it tech-enabled: seen every day on social media, paid ads that fill the calendar, every call answered and booked.
- [Done For You](https://stevenjamesconsulting.com/done-for-you): the fifteen-stage system my team installs, stage by stage.
- [Funnel Hack Live](https://stevenjamesconsulting.com/funnel-hack-live): live every weekday, taking apart home service companies and showing what a new owner should fix first.
- [Podcast](https://stevenjamesconsulting.com/podcast): conversations with operators who built and sold home service companies, and the investors buying them.
- [About](https://stevenjamesconsulting.com/about): Steven James, forty years and five businesses.
- [Portfolio](https://stevenjamesconsulting.com/portfolio): live websites we built.

## What it costs
- A build fee for each company and a monthly management fee, priced against the hire you would make next. The price is set on a discovery call.

## About Steven James
Steven James has owned and run five businesses over forty years (restaurant, mortgage, roofing, trucking, and now technology) and was the person responsible for the systems in every one. Steven James Consulting is a team, with Steven personally on every account.

## Contact
- Website: https://stevenjamesconsulting.com
- Apply to work with us: https://stevenjamesconsulting.com/apply-done-for-you
`;

// A client's own site gets NO llms.txt. There is nothing curated to serve, and inventing a summary
// of someone else's business is how a machine ends up quoting something they never said.
//
// ⛔ THERE WAS A SECOND DOCUMENT HERE — A STEVEN JAMES DESIGNS ONE — AND IT WAS THE ONE BEING
// SERVED ON THE APEX (removed 2026-08-13, live wrong since 08-11).
//
// It existed because the studio was a separate brand on its own domain, and the branch that chose
// it read `site.domain === STUDIO_HOST`. When STUDIO_HOST moved to stevenjamesconsulting.com on
// 08-11, that condition started matching SJC's OWN site — so stevenjamesconsulting.com/llms.txt
// handed every AI assistant a document titled "# Steven James Designs" describing a website studio,
// while the SJC document below sat unserved. Nothing errored; the wrong file simply won.
//
// The two-document design is gone rather than repaired: website sales folded into an SJC offering,
// so there is one company, one document, and no host-dependent choice left to drift. The websites
// offer is covered inside BODY under `## Related`.
//
// ⚠️ SJC'S OWN SITE ARRIVES AS `client`, NOT `sjc` — the registry claims the apex now (see
// lib/host.ts). Matching on the DOMAIN rather than the kind is what keeps this file answering
// there; checking `kind === "sjc"` alone would 404 it on the one domain it is written for.
export async function GET() {
  const h = await resolveHost();
  if (h.kind === "gone") return new Response("Not found", { status: 404 });

  const onSJC =
    h.kind === "sjc" ||
    h.kind === "studio" ||
    (h.kind === "client" && normalizeHost(h.site.domain || "") === normalizeHost(SJC_HOST));

  if (!onSJC) return new Response("Not found", { status: 404 });
  const body = BODY.replace("## Contact", `${await blogSection()}## Contact`);
  return new Response(body, {
    headers: { "content-type": "text/markdown; charset=utf-8" },
  });
}
