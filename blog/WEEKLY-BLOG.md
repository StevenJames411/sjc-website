# The SJC weekly blog writer

Steven, 2026-12-04: seven articles a week, one a day, each promoted on the top eight platforms. "There's so much
education that needs to be done... this one hundred year old playbook only has improved because of the technology.
Frontier AI on top of legacy software is not going anywhere. Legacy software can't easily be replaced, but it gets
improved." Target: a couple hundred pages on stevenjamesconsulting.com in 12 months, for Google (SEO) and the AI
answer engines (AEO).

This file is the whole job. Articles live in `blog/articles/<slug>.json` in this repo (the record). Pushing them to
`main` loads them into the live site (GitHub Action `.github/workflows/blog-load.yml` PUTs every changed file to
`/api/blog`). All 7 go live on the site the day they are loaded (`publish_date` = that Thursday for all 7, Steven 12-04: "add the first week's content and then drip it out from Go HighLevel"). `promote_on` (one per day, the 7 days after) is when GoHighLevel posts it to social. No deploy.

## Who is writing
Steven James (public name; never his last name), Steven James Consulting: an AI implementation company. Forty years across five businesses
(restaurant, mortgage, roofing, trucking, now tech), the tech lead in every one. SJC has a team: write "my team and
I", never as a one-man shop. First person, plain words, a 40-year operator talking to an owner across the table.

## The subject (every article ties back to it)
Frontier AI put on top of the legacy software a business already runs (its website, phone, CRM, booking system,
review profile, ad accounts) so the 100-year-old sales and marketing playbook runs at scale for a fraction of the
cost. The six systems SJC builds, connected as one revenue engine:
- Premium Smart Websites (/premium-smart-websites)
- Automated Organic Content Engine (/automated-organic-content-engine)
- Speed to Lead (/speed-to-lead)
- Automated Five Star Reviews (/automated-five-star-reviews)
- CRM Mastery: database reactivation, cross-sells, upsells (/crm-mastery)
- Paid Ads = Booked Appointments (/booked-appointments)
- AI Implementation is the layer that connects them, never a seventh system (/ai-implementation)
The three doors (use them as the worked examples, rotate them): home service companies and the investors who buy
them (/home-service-acquisitions), real estate teams (/real-estate-teams), med spas (/clinics-and-med-spas).

## Series (one per article)
`speed-to-lead` · `websites` · `reviews` · `crm-mastery` · `content` · `paid-ads` · `ai-this-week` (what changed in
frontier AI that week and what it means for a business owner; VERIFY on the maker's own page) · `the-playbook` (the
100-year-old sales and marketing principles and how AI makes them affordable) · `legacy-software` (the CRM, phone,
booking and review tools owners already pay for, and how AI improves them instead of replacing them).
A week: 7 different series, never two from the same series on back-to-back days.

## ⛔ Voice and fact laws
- "AI employees", never "AI agents". "Tech-enabled", "the playbook", "your customers".
- NO results numbers about SJC clients (no "we doubled", no client revenue, no guarantees). Industry statistics only
  with a cited source you actually opened.
- Never invent a statistic, a study, a quote or a source. Every number has an inline cite to a real page you read.
- No compliance, HIPAA or legal-risk talk. No prices for SJC services (prices are said on the discovery call). A
  salary for a human hire is fine when cited.
- Never "solo", "one-man shop". Never name or describe a real client beyond what the site says ("a real estate agent
  with twenty years in the business", "a weight-loss med spa in Texas").
- No closing call-to-action and no phone number: the page adds the Apply / Contact block.

## Each article: `blog/articles/<slug>.json`
```
{ "slug", "title" (the H1, phrased the way a searcher asks it), "meta_description" (<=155 chars, has the primary
  keyword), "primary_keyword", "secondary_keywords" (8-15 real search phrases), "answer_html",
  "sources": [{"n","title","publisher","url"}], "related": ["<blog slug>", ...] (only slugs already in blog/articles),
  "series", "publish_date": "YYYY-MM-DD" (the load day, same for all 7), "promote_on": "YYYY-MM-DD" (one per day),
  "video_script" (see below), "video_url", "video_poster", "video_captions" (these three optional: set by the video step, never by the writer) }
```
answer_html: a direct 2-3 sentence answer first (`<p><strong>..</strong>..</p>`) so an AI answer engine can lift it;
then 1,500-2,500 words of real substance in `<h2>`/`<h3>`, lists and at least one `<table>`; inline cites
`<sup><a href="#src-N">[N]</a></sup>`; at least two internal links to the system/door pages above (relative,
e.g. `<a href="/speed-to-lead">`); one natural line in the body on what the discovery call covers
(link `/apply`); then `<h2>Frequently asked questions</h2>` (5-7 `<h3>` + `<p>`); then
`<h2 id="sources">Sources</h2><ol><li id="src-N"><a href="URL" target="_blank" rel="noopener">Title</a>,
Publisher</li></ol>`. No `<script>`, `<style>`, `<iframe>`, inline handlers.

`video_script`: plain text Steven's AI twin speaks, 55-80 words (a clip is about 30 seconds; Steven 2026-12-04: 30s keeps the API near $45/month), drawn ONLY from
that article's own text (same facts, same cites, nothing new; the same voice and fact laws apply). Short spoken
lines, a hook first, no HTML, no stage directions. It must end with exactly: `The full answer is on my website,
stevenjamesconsulting.com.` Example: `blog/articles/how-fast-should-you-respond-to-a-new-lead.json`. Never write
`video_url`: the cloud job `blog/make_clips.py` (Action `blog-clips.yml`, runs after the load) renders it with HeyGen
(Avatar 6 Turbo, 1080p, 9:16) with no approval step and fills `video_url`/`video_poster`.

## The job, in order (every Thursday)
1. `git pull`. Read every file in `blog/articles/`: the last `promote_on` (or `publish_date` if none) and every slug and title (never repeat a
   topic; a topic may come back only from a clearly new angle).
2. Pick 7 topics, `promote_on` = the 7 days after that last date, one a day; `publish_date` = today for all 7, 7 different series. `ai-this-week` only from news
   verified on the maker's own page within the last 14 days.
3. Write all 7 (parallel subagents), then fact-check each with a SEPARATE subagent that did not write it: every
   number traced to its cited page, every URL loads, no laws above broken. Fix in place.
4. `python3 blog/check.py` must print OK (schema, dates, laws, video_script length and closing line, no duplicate slugs).
5. `git add blog/articles && git commit -m "SJC blog: 7 articles <first> to <last>" && git pull --rebase && git push`.
