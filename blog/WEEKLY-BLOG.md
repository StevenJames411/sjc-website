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
⭐ JANUARY THROUGH MARCH 2027: EVERY ARTICLE TALKS TO HEALTH AND WELLNESS PRACTICE OWNERS WHO WANT TO EXPLODE THEIR PRACTICE (Steven, 2026-12-26). They have a staff, a payroll and ads already running, and they are stuck because they are the bottleneck and the business has no systems to catch, book and keep customers. A med spa owner reading it should see where to go next: they started small and never added more products and services to offer the customers they already have. Women only, men only or both is the owner's choice; never tell them who to serve, and write customers as "people" and "they". No medical promises. Never name or hint at a client. Link to /clinics-and-med-spas. End every article with an action: call, message, or fill out the application (/apply).
The three doors on the website (examples again from April 2027): home service companies and the investors who buy
them (/home-service-acquisitions), real estate teams (/real-estate-teams), med spas (/clinics-and-med-spas).

## Series (one per article)
`speed-to-lead` · `websites` · `reviews` · `crm-mastery` · `content` · `paid-ads` · `the-playbook` (the
100-year-old sales and marketing principles and how AI makes them affordable) · `legacy-software` (the CRM, phone,
booking and review tools owners already pay for, and how AI improves them instead of replacing them).
A week: 7 different series, never two from the same series on back-to-back days.

## ⛔ Voice and fact laws
- "AI employees", never "AI agents". "Tech-enabled", "the playbook", "your customers".
- **NO OUTSIDE SOURCES (Steven, 2026-12-26):** "Everything that I write about is a 100 year old playbook. The only
  difference is the amount of technology that we could execute against. So now it's cheaper and easier and faster."
  He teaches what he knows from forty years in business. No web research, no citations, no Sources section, no
  fact-check step. Nothing may hold the articles up.
- So: no statistics, studies, quotes or survey numbers at all, and no made-up story presented as something that
  happened to Steven or a client. Explain it, use everyday examples ("picture a Saturday night...") and give the steps.
- NO results numbers about SJC clients (no "we doubled", no client revenue, no guarantees).
- No compliance, HIPAA or legal-risk talk. No prices for SJC services (prices are said on the discovery call).
- Never "solo", "one-man shop". Never name, count or describe SJC clients, and never say "two working models".
- Order of everything: new customers first (paid ads, organic), then the foundation, speed to lead, then the customers they already have (reviews, CRM Mastery, the customer hub). From April 2027 on, med spas, real estate teams and home service companies get equal weight as examples; rotate them.
- Never "clinic" for a med spa. Never "nothing gets ripped out".
- **2027 (Steven, 12-26):** lead generation gets the attention, the foundation captures it, and the business's OWN APP in the customer's pocket is the Trojan weapon ("the website is just window dressing, you still have to have it"). Every week: at least 3 of the 7 are about getting customers and at least 1 is about the business having its own app. Take a side, controversial, in his voice. Never knock coaches.
- **The website is always needed** (Steven, 12-26): people check it before they buy; the app comes after they buy. Never make it sound optional. Call out the business built only on social media: a house on somebody else's land.
- **Dumb it down:** say "somebody who called" and "the guy down the street", not "lead" and "competitor", wherever a search phrase does not need the word. Never "local", never "leak(s)" about money or business.
- No closing call-to-action and no phone number: the page adds the Apply / Contact block.

## Each article: `blog/articles/<slug>.json`
```
{ "slug", "title" (the H1, phrased the way a searcher asks it), "meta_description" (<=155 chars, has the primary
  keyword), "primary_keyword", "secondary_keywords" (8-15 real search phrases), "answer_html",
  "sources": [] (always empty), "related": ["<blog slug>", ...] (only slugs already in blog/articles),
  "series", "publish_date": "YYYY-MM-DD" (the load day, same for all 7), "promote_on": "YYYY-MM-DD" (one per day),
  "video_script" (see below), "video_url", "video_poster", "video_captions" (these three optional: set by the video step, never by the writer) }
```
answer_html: a direct 2-3 sentence answer first (`<p><strong>..</strong>..</p>`) so an AI answer engine can lift it;
then 1,300-2,200 words of real substance in `<h2>`/`<h3>`, lists and at least one `<table>`; at least two internal links to the system/door pages above (relative,
e.g. `<a href="/speed-to-lead">`); one natural line in the body on what the discovery call covers
(link `/apply`); then `<h2>Frequently asked questions</h2>` (5-7 `<h3>` + `<p>`). No `<script>`, `<style>`, `<iframe>`, inline handlers.

`video_script`: plain text Steven's AI twin speaks, 55-80 words (a clip is about 30 seconds; Steven 2026-12-04: 30s keeps the API near $45/month), drawn ONLY from
that article's own text (nothing new; the same voice and fact laws apply). Short spoken
lines, a hook first, no HTML, no stage directions. It must end with exactly: `The full answer is on my website,
stevenjamesconsulting.com.` Example: `blog/articles/how-fast-should-you-respond-to-a-new-lead.json`. Never write
`video_url`: the cloud job `blog/make_clips.py` (Action `blog-clips.yml`, runs after the load) renders it with HeyGen
(Avatar 6 Turbo, 1080p, 9:16) with no approval step and fills `video_url`/`video_poster`.

## The job, in order (every Thursday)
1. `git pull`. Read every file in `blog/articles/`: the last `promote_on` (or `publish_date` if none) and every slug and title (never repeat a
   topic; a topic may come back only from a clearly new angle).
2. Pick 7 topics, `promote_on` = the 7 days after that last date or after today, whichever is later, one a day; `publish_date` = today for all 7, 7 different series.
3. Write all 7 (parallel subagents). Read each once against the voice laws above. No web lookups.
4. `python3 blog/check.py` must print OK (schema, dates, laws, video_script length and closing line, no duplicate slugs).
5. `git add blog/articles && git commit -m "SJC blog: 7 articles <first> to <last>" && git pull --rebase && git push`.
