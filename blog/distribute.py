"""distribute.py - every SJC blog article gets its social posts, scheduled in SJC's GoHighLevel Social Planner, each with a tracked smart link.

Per article (blog/articles/<slug>.json), the slides come from the article itself, never hand-written:
  slide 1 the title as the hook, slide 2 the bold opening answer, slides 3-4 the first two H2 headings, last slide the pointer to the site.
  A second opening (answer first, headings reversed) runs 10 days later.
Renders 1080x1920 video + 1080x1350 swipe stills + 1080x1080 card -> Desktop/SJC WORK/SJC - Blog Articles - Social Posts.
Live: uploads each video INTO GHL media (TikTok rejects video from outside domains, 11-11), makes one smart link per platform
(b-<code>-<fb|ig|tt|yt|li|pin|th|gbp> -> /blog/<slug>), and schedules one post per connected account on publish_date 11:30 AM Central
(Google Business 1:00 PM, card + Learn more) and again 10 days later. Idempotent via blog/distribute_state.json.

usage: python3 blog/distribute.py --dry <slug>...      plan + render, no upload, no links, no scheduling (no slug = every article)
       python3 blog/distribute.py <slug>...            the real thing
       --articles DIR  read articles from another folder (testing)
"""
import hashlib, html, json, os, re, subprocess, sys
from datetime import datetime, timedelta
from html.parser import HTMLParser
from zoneinfo import ZoneInfo
import requests
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ARGS = sys.argv[1:]
DRY = "--dry" in ARGS
ARTDIR = ARGS[ARGS.index("--articles") + 1] if "--articles" in ARGS else os.path.join(HERE, "articles")
SLUGS = [a for i, a in enumerate(ARGS) if not a.startswith("--") and (i == 0 or ARGS[i - 1] != "--articles")]
OUT = "/Users/stevenbarchetti/Desktop/SJC WORK/SJC - Blog Articles - Social Posts"
STATE = os.path.join(HERE, "distribute_state.json")
SITE = "https://stevenjamesconsulting.com"
B = "https://services.leadconnectorhq.com"
GO = "https://agent-sjc.onrender.com/go-admin/api/links?c=sjc"
CT, UTC = ZoneInfo("America/Chicago"), ZoneInfo("UTC")
AT, GBP_AT = "11:30", "13:00"
SIG = "Steven Barchetti, Steven James Consulting"
USER_FALLBACK = "aGWUixCwl0AQAFkFNU9Q"   # the agency user that creates SJC's posts (realtor-content-engine agents/sjc/agent.json)

env = dict(l.strip().split("=", 1) for l in open(os.path.expanduser("~/SJC/AI-Employee-Dashboard/.env")) if "=" in l and not l.startswith("#"))
TOK, LOC = env["GHL_PIT_SJC"].strip('"'), env["GHL_LOCATION_ID_SJC"].strip('"')
GO_KEY = env["DASHBOARD_PASSWORD_AGENT_SJC"].strip('"')
H = {"Authorization": f"Bearer {TOK}", "Version": "2021-07-28", "Accept": "application/json"}

# platform key -> (abbrev, label); keys come from the accounts GHL lists at run time
PLAT = {"facebook": ("fb", "Facebook"), "instagram": ("ig", "Instagram"), "tiktok": ("tt", "TikTok"), "youtube": ("yt", "YouTube"),
        "linkedin": ("li", "LinkedIn"), "linkedin_page": ("lipg", "LinkedIn page"), "pinterest": ("pin", "Pinterest"),
        "threads": ("th", "Threads"), "google": ("gbp", "Google Business Profile")}
SERIES = {"speed-to-lead": "Speed to Lead", "websites": "Websites", "reviews": "Five Star Reviews", "crm-mastery": "CRM Mastery",
          "content": "Content Engine", "paid-ads": "Paid Ads", "ai-this-week": "AI this week", "the-playbook": "The playbook",
          "legacy-software": "Legacy software"}
MUSIC = {"speed-to-lead": "buyer-bright-pop", "reviews": "buyer-bright-pop", "paid-ads": "buyer-bright-pop",
         "websites": "own-numbers-corporate-warm", "crm-mastery": "own-numbers-corporate-warm", "legacy-software": "own-numbers-corporate-warm"}
state = json.load(open(STATE)) if os.path.exists(STATE) else {}
def save(): json.dump(state, open(STATE, "w"), indent=1)


# ---------- article -> pieces ----------
class P(HTMLParser):
    def __init__(s): super().__init__(); s.stack, s.first_strong, s.h2, s.cur, s.in_first_p, s.seen_p = [], None, [], None, False, False; s.buf = ""
    def handle_starttag(s, t, a):
        s.stack.append(t)
        if t == "p" and not s.seen_p: s.seen_p, s.in_first_p = True, True
        if t == "strong" and s.in_first_p and s.first_strong is None: s.buf = ""
        if t == "h2": s.cur = ""
    def handle_endtag(s, t):
        if t == "strong" and s.in_first_p and s.first_strong is None: s.first_strong = s.buf.strip()
        if t == "p": s.in_first_p = False
        if t == "h2" and s.cur is not None: s.h2.append(s.cur.strip()); s.cur = None
        if s.stack: s.stack.pop()
    def handle_data(s, d):
        if "sup" in s.stack: return
        if s.cur is not None: s.cur += d
        if s.in_first_p and "strong" in s.stack and s.first_strong is None: s.buf += d


def clean(t): return re.sub(r"\s+", " ", html.unescape(t)).strip()


def sentences(t): return re.split(r"(?<=[.!?])\s+(?=[A-Z\"'])", t)


def pieces(a):
    p = P(); p.feed(a["answer_html"])
    answer = clean(p.first_strong or "")
    heads = [clean(h) for h in p.h2 if not re.match(r"(frequently|sources|faq)", clean(h), re.I) and clean(h)][:2]
    if not answer: raise ValueError(f"{a['slug']}: no bold opening answer in answer_html")
    ss = sentences(answer); short = ss[0]
    for s_ in ss[1:]:
        if len(short) + len(s_) < 260: short += " " + s_
    kick = SERIES.get(a.get("series"), "Steven James Consulting")
    last = ("dark", {"kicker": "Steven James Consulting", "big": "Full answer on stevenjamesconsulting.com"})
    hs = lambda hh: [("dark" if i % 2 == 0 else "tan", {"kicker": "Inside", "big": h}) for i, h in enumerate(hh)]
    o1 = [("dark", {"kicker": kick, "big": a["title"]}), ("light", {"kicker": "The short answer", "mid": short})] + hs(heads) + [last]
    o2 = [("dark", {"kicker": kick, "big": ss[0]}), ("light", {"kicker": "The question", "mid": a["title"]})] + hs(heads[::-1]) + [last]
    caption = short if len(short) <= 300 else ss[0]
    return [{"n": 1, "slides": o1}, {"n": 2, "slides": o2}], caption


# ---------- render (look copied from realtor-content-engine/engine/sjc_render.py) ----------
BLACK, COPPER, COPPER_HI, PAPER, TAN, WHITE = (14, 12, 10), (184, 115, 51), (222, 150, 88), (244, 238, 228), (222, 200, 160), (255, 255, 255)
F = "/System/Library/Fonts/Supplemental/"
SERIF, SANS, SANSR = F + "Charter.ttc", F + "Arial Bold.ttf", F + "Arial.ttf"
def font(p, s): return ImageFont.truetype(p, s, index=3) if p.endswith("Charter.ttc") else ImageFont.truetype(p, s)


def wrap(d, text, f, width):
    lines, cur = [], ""
    for w in text.split():
        t = (cur + " " + w).strip()
        if d.textlength(t, font=f) <= width: cur = t
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines


def slide(st, s, W, Ht):
    bg = {"dark": BLACK, "light": PAPER, "tan": TAN}[st]; dark = st == "dark"
    fg = WHITE if dark else BLACK; kick = COPPER_HI if dark else ((110, 60, 20) if st == "tan" else (150, 85, 30))
    img = Image.new("RGB", (W, Ht), bg); k = W / 1080; pad = int(96 * k)
    top, bottom = int(110 * k), Ht - int(190 * k); avail = bottom - top; scale = 1.0
    while True:
        layer = Image.new("RGBA", (W, Ht * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(layer); y = 0; kk = k * scale; over = [False]
        if s.get("kicker"):
            f = font(SANS, int(38 * kk)); d.text((pad, y), s["kicker"].upper(), font=f, fill=kick); y += int(90 * kk)
        if s.get("big"):
            n = len(s["big"]); f = font(SERIF, int((96 if n <= 38 else 84 if n <= 52 else 72 if n <= 80 else 62 if n <= 130 else 54) * kk))
            for ln in wrap(d, s["big"], f, W - 2 * pad): over[0] |= d.textlength(ln, font=f) > W - 2 * pad; d.text((pad, y), ln, font=f, fill=fg); y += int(f.size * 1.18)
            y += int(30 * kk)
        if s.get("mid"):
            f = font(SERIF, int(64 * kk))
            for ln in wrap(d, s["mid"], f, W - 2 * pad): over[0] |= d.textlength(ln, font=f) > W - 2 * pad; d.text((pad, y), ln, font=f, fill=fg); y += int(f.size * 1.25)
            y += int(24 * kk)
        wide = over[0]
        if (y <= avail and not wide) or scale < 0.45: break
        scale -= 0.05
    block = layer.crop((0, 0, W, max(1, y))); img.paste(block, (0, top + max(0, (avail - y) // 2)), block)
    d = ImageDraw.Draw(img)
    if dark: d.rectangle([0, 0, int(16 * k), Ht], fill=COPPER)
    fy = Ht - int(130 * k); d.line([pad, fy - int(24 * k), W - pad, fy - int(24 * k)], fill=COPPER if dark else (200, 150, 100), width=max(2, int(3 * k)))
    r = int(26 * k); cx, cy = pad + r, fy + int(18 * k)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=COPPER_HI if dark else COPPER, width=max(3, int(5 * k)))
    d.text((cx, cy), "S", font=font(SERIF, int(30 * k)), fill=COPPER_HI if dark else COPPER, anchor="mm")
    d.text((pad + 2 * r + int(24 * k), fy), "Steven James Consulting  ·  stevenjamesconsulting.com", font=font(SANSR, int(30 * k)), fill=fg)
    return img


def render(name, sl, series):
    os.makedirs(OUT, exist_ok=True); tmp = os.path.join(OUT, f".{name}"); os.makedirs(tmp, exist_ok=True)
    for i, (st, s) in enumerate(sl, 1):
        slide(st, s, 1080, 1350).save(f"{OUT}/{name}-slide-{i}.jpg", quality=92)
        slide(st, s, 1080, 1920).save(f"{tmp}/v{i}.png")
    slide(*sl[0], 1080, 1080).save(f"{OUT}/{name}-card.jpg", quality=92)
    durs = [4.2] + [4.2] * (len(sl) - 1); ins, flt = [], []
    for i, dur in enumerate(durs, 1):
        ins += ["-loop", "1", "-t", str(dur), "-i", f"{tmp}/v{i}.png"]; fr = int(dur * 30)
        flt.append(f"[{i-1}:v]scale=1188:2112,zoompan=z='1+0.06*on/{fr}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={fr}:s=1080x1920:fps=30,format=yuv420p,setsar=1[s{i}]")
    chain, last, t = [], "s1", durs[0]
    for i in range(2, len(durs) + 1):
        chain.append(f"[{last}][s{i}]xfade=transition=fade:duration=0.5:offset={t - 0.5:.2f}[x{i}]"); last, t = f"x{i}", t + durs[i - 1] - 0.5
    track = os.path.join(HERE, "music", MUSIC.get(series, "backyard-cinematic-calm") + ".mp3")
    fc = ";".join(flt + chain) + f";[{len(durs)}:a]atrim=0:{t:.2f},volume=0.55,afade=t=in:d=0.6,afade=t=out:st={max(0, t - 1.5):.2f}:d=1.5[aud]"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *ins, "-i", track, "-filter_complex", fc, "-map", f"[{last}]", "-map", "[aud]",
                    "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-c:a", "aac", "-shortest", "-movflags", "+faststart", f"{OUT}/{name}.mp4"], check=True)
    for f_ in os.listdir(tmp): os.remove(os.path.join(tmp, f_))
    os.rmdir(tmp)


# ---------- GHL ----------
def utc(day, hm):
    t = datetime.strptime(f"{day} {hm}", "%Y-%m-%d %H:%M").replace(tzinfo=CT).astimezone(UTC)
    t = max(t, datetime.now(UTC) + timedelta(minutes=15))   # GHL refuses past times
    return t.strftime("%Y-%m-%dT%H:%M:%S.000Z")


def accounts():
    accts = requests.get(f"{B}/social-media-posting/{LOC}/accounts", headers=H, timeout=60).json()["results"]["accounts"]
    out = {}
    for a in accts:
        if a["platform"] == "facebook" and a["type"] != "page": continue
        k = "linkedin" if a["platform"] == "linkedin" and a["type"] == "profile" else "linkedin_page" if a["platform"] == "linkedin" else a["platform"]
        if k in PLAT: out.setdefault(k, a)
    return out


def recent_posts():
    now, got = datetime.now(UTC), []
    for skip in range(0, 2000, 100):   # GHL returns 100 at most
        r = requests.post(f"{B}/social-media-posting/{LOC}/posts/list", headers={**H, "Content-Type": "application/json"}, timeout=60,
                          json={"type": "all", "skip": str(skip), "limit": "100", "fromDate": "2026-01-01T00:00:00Z",
                                "toDate": (now + timedelta(days=60)).strftime("%Y-%m-%dT00:00:00Z"), "includeUsers": "false"}).json()["results"]["posts"]
        got += r
        if len(r) < 100: break
    return got


def upload(path, mime):
    with open(path, "rb") as f:
        r = requests.post(f"{B}/medias/upload-file", headers=H, timeout=600, files={"file": (os.path.basename(path), f, mime)},
                          data={"hosted": "false", "name": os.path.basename(path)})
    r.raise_for_status(); return r.json()["url"]


def link(slug, dest, name):
    r = requests.post(GO, headers={"X-Dashboard-Token": GO_KEY}, timeout=60, json={"slug": slug, "destination": dest, "name": name, "note": "SJC blog article (auto)"})
    if r.status_code not in (200, 201, 409): raise RuntimeError(f"link {slug}: {r.status_code} {r.text[:200]}")


def post(body):
    r = requests.post(f"{B}/social-media-posting/{LOC}/posts", headers={**H, "Content-Type": "application/json"}, json=body, timeout=60)
    if r.status_code >= 300: raise RuntimeError(f"{r.status_code} {r.text[:300]}")
    return ((r.json().get("results") or {}).get("post") or {}).get("_id") or "ok"


def body(plat, acct, user, pin, caption, hook, url, video, card, at, art_url):
    if plat == "google":
        return {"accountIds": [acct["id"]], "userId": user, "type": "post", "status": "scheduled", "summary": f"{caption}\n\n{SIG}",
                "scheduleDate": at, "media": [{"url": card, "type": "image/jpeg"}],
                "gmbPostDetails": {"gmbEventType": "STANDARD", "actionType": "learn_more", "url": url}}
    b = {"accountIds": [acct["id"]], "userId": user, "type": "post", "status": "scheduled", "scheduleDate": at,
         "summary": f"{caption}\n\n{SIG}\nFull answer: {url}",
         "media": [{"url": video, "type": "video/mp4"}], "mediaOptimization": True}
    if plat == "facebook": b["facebookPostDetails"] = {"type": "reel"}
    if plat == "instagram": b["instagramPostDetails"] = {"type": "reel"}
    if plat == "youtube": b["youtubePostDetails"] = {"privacyLevel": "public", "type": "short", "title": hook[:100]}
    if plat == "tiktok": b["tiktokPostDetails"] = {"privacyLevel": "PUBLIC_TO_EVERYONE", "promoteOtherBrand": False, "enableComment": True,
                                                   "enableDuet": True, "enableStitch": True, "videoDisclosure": False, "promoteYourBrand": False}
    if plat == "pinterest":
        if not pin: raise RuntimeError("no Pinterest board found on an earlier pin; make one pin by hand so the board can be copied")
        b["pinterestPostDetails"] = {"link": url, "title": hook[:100], "pinterestBoards": pin["pinterestBoards"], "boardIds": pin["boardIds"]}
    if plat == "threads": b["media"] = [{"url": card, "type": "image/jpeg"}]
    return b


# ---------- main ----------
def code_for(slug): return "".join("abcdefghjkmnpqrstuvwxyz23456789"[b % 31] for b in hashlib.sha256(slug.encode()).digest()[:4])


def main():
    arts = {}
    for f in sorted(os.listdir(ARTDIR)) if os.path.isdir(ARTDIR) else []:
        if f.endswith(".json"): a = json.load(open(os.path.join(ARTDIR, f))); arts[a["slug"]] = a
    todo = [arts[s] for s in (SLUGS or arts) if s in arts]
    for s in SLUGS:
        if s not in arts: print(f"NOT FOUND: {s}")
    if not todo: print(f"no articles in {ARTDIR}"); return
    accts = accounts()
    print("connected accounts:", {k: f"{PLAT[k][0]} ({v.get('name') or v.get('type')})" for k, v in accts.items()})
    user = USER_FALLBACK; pin = None
    if not DRY:
        rp = recent_posts()
        user = next((p["createdBy"] for p in rp if p.get("createdBy")), USER_FALLBACK)
        pin = next((p["pinterestPostDetails"] for p in rp if p["platform"] == "pinterest" and p.get("pinterestPostDetails")), None)
    failed, n = [], 0
    for a in todo:
        slug, url_dest = a["slug"], f"{SITE}/blog/{a['slug']}"
        code = f"b-{code_for(slug)}"
        pcs, caption = pieces(a)
        days = [a["publish_date"], (datetime.strptime(a["publish_date"], "%Y-%m-%d") + timedelta(days=10)).strftime("%Y-%m-%d")]
        print(f"\n=== {slug}  ({a.get('series')})  publish {days[0]}, second opening {days[1]}\n    caption: {caption}")
        for pc in pcs: print(f"    opening {pc['n']} slides:", " | ".join((s.get('big') or s.get('mid'))[:60] for _, s in pc["slides"]))
        s = state.setdefault(slug, {}) if not DRY else state.get(slug, {})
        for pc in pcs:
            name = f"{slug}-o{pc['n']}"
            if not os.path.exists(f"{OUT}/{name}.mp4") or DRY or not s.get(f"video{pc['n']}"): render(name, pc["slides"], a.get("series"))
        for plat in accts:
            ab = PLAT[plat][0]; lslug = f"{code}-{ab}"
            print(f"    {PLAT[plat][1]:24s} link /go/{lslug}  " + "  ".join(f"o{pc['n']} {days[i]} {GBP_AT if plat == 'google' else AT} CT -> {utc(days[i], GBP_AT if plat == 'google' else AT)}" for i, pc in enumerate(pcs)))
        if DRY: continue
        for plat, acct in accts.items():
            ab = PLAT[plat][0]; lslug = f"{code}-{ab}"
            if not s.get("links", {}).get(ab):
                try: link(lslug, url_dest, f"Blog - {a['title'][:60]} - {PLAT[plat][1]}"); s.setdefault("links", {})[ab] = True; save()
                except Exception as e: failed.append(f"{slug} link {ab}: {e}"); continue
        for i, pc in enumerate(pcs):
            k = pc["n"]; name = f"{slug}-o{k}"
            try:
                if not s.get(f"video{k}"): s[f"video{k}"] = upload(f"{OUT}/{name}.mp4", "video/mp4"); save()
                if "google" in accts and not s.get(f"card{k}"): s[f"card{k}"] = upload(f"{OUT}/{name}-card.jpg", "image/jpeg"); save()
            except Exception as e: failed.append(f"{name} upload: {e}"); continue
            hook = (pc["slides"][0][1].get("big") or a["title"])
            for plat, acct in accts.items():
                key = f"o{k}:{PLAT[plat][0]}"
                if s.get(key) or not s.get("links", {}).get(PLAT[plat][0]): continue
                try:
                    at = utc(days[i], GBP_AT if plat == "google" else AT)
                    s[key] = post(body(plat, acct, user, pin, caption, hook, f"{SITE}/go/{code}-{PLAT[plat][0]}", s[f"video{k}"], s.get(f"card{k}"), at, url_dest)); save(); n += 1
                except Exception as e: failed.append(f"{name} {plat}: {e}")
        if not s.get("verified") and s.get("links", {}).get("fb"):
            r = requests.get(f"{SITE}/go/{code}-fb", allow_redirects=False, timeout=30)
            s["verified"] = r.status_code; save(); print(f"    redirect check /go/{code}-fb -> {r.status_code} {r.headers.get('location', '')[:120]}")
    if not DRY: print("RESULT", json.dumps({"posts_scheduled": n, "failed": failed}))
    else: print("\nDRY RUN: rendered to", OUT, "- nothing uploaded, no links, nothing scheduled")


if __name__ == "__main__":
    main()
