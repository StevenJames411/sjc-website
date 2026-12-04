"""distribute.py - every SJC blog article gets its social posts, scheduled in SJC's GoHighLevel Social Planner, each with a tracked smart link.

Per article (blog/articles/<slug>.json), written from the article itself, never by hand:
  every video platform (Facebook, Instagram, TikTok, YouTube Shorts, LinkedIn, Threads) posts the article's own AI-twin clip
  (public/blog-video/<slug>.mp4, the video_url field); an article with no video_url gets no video posts.
  Caption = the title as the hook + the bold opening answer, trimmed per platform. Instagram and TikTok say "Link in bio".
  Google Business Profile gets the 1080x1080 title card + Learn more. Pinterest is skipped for SJC.
Live: uploads the clip INTO GHL media (TikTok rejects video from outside domains, 11-11), makes one smart link per platform
(b-<code>-<fb|ig|tt|yt|li|th|gbp> -> /blog/<slug>), and schedules one post per connected account on publish_date 11:30 AM Central
(Google Business 1:00 PM) and a second post 10 days later. A time already past moves to tomorrow 12:30 PM Central, never the past.
Idempotent via blog/distribute_state.json.

usage: python3 blog/distribute.py --dry <slug>...      plan only, no upload, no links, no scheduling (no slug = every article)
       python3 blog/distribute.py <slug>...            the real thing
       --articles DIR  read articles from another folder (testing)
"""
import hashlib, html, json, os, re, sys
from datetime import datetime, timedelta
from html.parser import HTMLParser
from zoneinfo import ZoneInfo
import requests
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ARGS = sys.argv[1:]
DRY = "--dry" in ARGS
ARTDIR = ARGS[ARGS.index("--articles") + 1] if "--articles" in ARGS else os.path.join(HERE, "articles")
SAMPLE = "--sample" in ARGS
VERBOSE = "--verbose" in ARGS
SLUGS = [a for i, a in enumerate(ARGS) if not a.startswith("--") and (i == 0 or ARGS[i - 1] != "--articles")]
OUT = "/Users/stevenbarchetti/Desktop/SJC WORK/SJC - Blog Articles - Social Posts"
STATE = os.path.join(HERE, "distribute_state.json")
SITE = "https://stevenjamesconsulting.com"
B = "https://services.leadconnectorhq.com"
GO = "https://agent-sjc.onrender.com/go-admin/api/links?c=sjc"
CT, UTC = ZoneInfo("America/Chicago"), ZoneInfo("UTC")
AT, GBP_AT, LATE_AT = "11:30", "13:00", "12:30"
SIG = "Steven\nSteven James Consulting"   # public name rule 10-09: never his last name; sign-off like his email (11-29)
USER_FALLBACK = "aGWUixCwl0AQAFkFNU9Q"   # the agency user that creates SJC's posts (realtor-content-engine agents/sjc/agent.json)

env = dict(l.strip().split("=", 1) for l in open(os.path.expanduser("~/SJC/AI-Employee-Dashboard/.env")) if "=" in l and not l.startswith("#"))
TOK, LOC = env["GHL_PIT_SJC"].strip('"'), env["GHL_LOCATION_ID_SJC"].strip('"')
GO_KEY = env["DASHBOARD_PASSWORD_AGENT_SJC"].strip('"')
H = {"Authorization": f"Bearer {TOK}", "Version": "2021-07-28", "Accept": "application/json"}

# platform key -> (abbrev, label); keys come from the accounts GHL lists at run time
PLAT = {"facebook": ("fb", "Facebook"), "instagram": ("ig", "Instagram"), "tiktok": ("tt", "TikTok"), "youtube": ("yt", "YouTube"),
        "linkedin": ("li", "LinkedIn"), "linkedin_page": ("lipg", "LinkedIn page"),
        "threads": ("th", "Threads"), "google": ("gbp", "Google Business Profile")}
SERIES = {"speed-to-lead": "Speed to Lead", "websites": "Websites", "reviews": "Five Star Reviews", "crm-mastery": "CRM Mastery",
          "content": "Content Engine", "paid-ads": "Paid Ads", "ai-this-week": "AI this week", "the-playbook": "The playbook",
          "legacy-software": "Legacy software"}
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


BAD = re.compile(r"\$|\b(fuck|shit|damn|bitch|ass(hole)?)\b|AI agents?", re.I)
LIMIT = {"threads": 460, "instagram": 1500, "tiktok": 1500, "facebook": 1500, "linkedin": 1500, "linkedin_page": 1500, "youtube": 1500}


def answer_of(a):
    p = P(); p.feed(a["answer_html"])
    answer = clean(p.first_strong or "")
    if not answer: raise ValueError(f"{a['slug']}: no bold opening answer in answer_html")
    ss = [x for x in sentences(answer) if not BAD.search(x)]
    if not ss: raise ValueError(f"{a['slug']}: every opening sentence trips the caption laws")
    return ss


def caption(a, plat, n, link_line):
    ss = answer_of(a); title = a["title"]
    head = title if n == 1 else ss[0]
    rest = ss if n == 1 else ss[1:] + [title]
    tail = f"\n\n{SIG}\n{link_line}"
    room = LIMIT.get(plat, 1500) - len(head) - len(tail) - 4
    body = ""
    for x in rest:
        if len(body) + len(x) + 1 <= room: body = (body + " " + x).strip()
    return f"{head}\n\n{body}{tail}" if body else f"{head}{tail}"


def video_path(a):
    v = a.get("video_url")
    return os.path.join(HERE, "..", "public", v.lstrip("/")) if v else None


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


def render_card(a):
    os.makedirs(OUT, exist_ok=True)
    kick = SERIES.get(a.get("series"), "Steven James Consulting")
    slide("dark", {"kicker": kick, "big": a["title"]}, 1080, 1080).save(f"{OUT}/{a['slug']}-card.jpg", quality=92)


# ---------- GHL ----------
def utc(day, hm):
    t = datetime.strptime(f"{day} {hm}", "%Y-%m-%d %H:%M").replace(tzinfo=CT)
    if t.astimezone(UTC) < datetime.now(UTC) + timedelta(minutes=30):
        t = datetime.strptime(f"{(datetime.now(CT) + timedelta(days=1)).strftime('%Y-%m-%d')} {LATE_AT}", "%Y-%m-%d %H:%M").replace(tzinfo=CT)
    return t.astimezone(UTC).strftime("%Y-%m-%dT%H:%M:%S.000Z")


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


def body(plat, acct, user, cap, hook, video, card, at):
    if plat == "google":
        return {"accountIds": [acct["id"]], "userId": user, "type": "post", "status": "scheduled", "summary": cap,
                "scheduleDate": at, "media": [{"url": card, "type": "image/jpeg"}],
                "gmbPostDetails": {"gmbEventType": "STANDARD", "actionType": "learn_more", "url": cap.rsplit("Full answer: ", 1)[-1].strip()}}
    b = {"accountIds": [acct["id"]], "userId": user, "type": "post", "status": "scheduled", "scheduleDate": at, "summary": cap,
         "media": [{"url": video, "type": "video/mp4"}], "mediaOptimization": True}
    if plat == "facebook": b["facebookPostDetails"] = {"type": "reel"}
    if plat == "instagram": b["instagramPostDetails"] = {"type": "reel"}
    if plat == "youtube": b["youtubePostDetails"] = {"privacyLevel": "public", "type": "short", "title": hook[:100]}
    if plat == "tiktok": b["tiktokPostDetails"] = {"privacyLevel": "PUBLIC_TO_EVERYONE", "promoteOtherBrand": False, "enableComment": True,
                                                   "enableDuet": True, "enableStitch": True, "videoDisclosure": False, "promoteYourBrand": False}
    return b


# ---------- main ----------
def code_for(slug): return "".join("abcdefghjkmnpqrstuvwxyz23456789"[b % 31] for b in hashlib.sha256(slug.encode()).digest()[:4])


def main():
    arts = {}
    for f in sorted(os.listdir(ARTDIR)) if os.path.isdir(ARTDIR) else []:
        if f.endswith(".json"): a = json.load(open(os.path.join(ARTDIR, f))); arts[a["slug"]] = a
    todo = [arts[s] for s in (SLUGS or sorted(arts, key=lambda k: arts[k].get("promote_on") or arts[k]["publish_date"])) if s in arts]
    for s in SLUGS:
        if s not in arts: print(f"NOT FOUND: {s}")
    if not todo: print(f"no articles in {ARTDIR}"); return
    accts = accounts()
    print("connected accounts:", {k: f"{PLAT[k][0]} ({v.get('name') or v.get('type')})" for k, v in accts.items()})
    print("not connected:", [PLAT[k][1] for k in PLAT if k not in accts])
    user = USER_FALLBACK
    if not DRY:
        user = next((p["createdBy"] for p in recent_posts() if p.get("createdBy")), USER_FALLBACK)
    failed, n = [], 0
    for a in todo:
        slug, url_dest = a["slug"], f"{SITE}/blog/{a['slug']}"
        code = f"b-{code_for(slug)}"
        vp = video_path(a); has_video = bool(vp and os.path.exists(vp))
        pd = a.get("promote_on") or a["publish_date"]
        days = [pd, (datetime.strptime(pd, "%Y-%m-%d") + timedelta(days=10)).strftime("%Y-%m-%d")]
        print(f"\n=== {slug}  ({a.get('series')})  publish {days[0]}, second post {days[1]}")
        if not has_video: print("    NO video_url / file missing: video posts skipped, Google Business post only")
        plats = {k: v for k, v in accts.items() if k == "google" or has_video}
        s = state.setdefault(slug, {}) if not DRY else state.get(slug, {})
        render_card(a)
        for plat in plats:
            ab = PLAT[plat][0]; lslug = f"{code}-{ab}"
            print(f"    {PLAT[plat][1]:24s} link /go/{lslug}  " + "  ".join(f"p{i+1} {days[i]} {GBP_AT if plat == 'google' else AT} CT -> {utc(days[i], GBP_AT if plat == 'google' else AT)}" for i in range(2)))
        def cap(plat, k):
            ab = PLAT[plat][0]
            line = "Link in bio" if plat in ("instagram", "tiktok") else f"Full answer: {SITE}/go/{code}-{ab}"
            return caption(a, plat, k, line)
        if DRY:
            for plat in plats:
                if SAMPLE and a is todo[0] or plat in ("instagram", "threads", "google", "linkedin") and VERBOSE: print(f"    --- {PLAT[plat][1]} caption 1 ({len(cap(plat, 1))} chars):\n" + cap(plat, 1).replace("\n", "\n      "))
            continue
        for plat in plats:
            ab = PLAT[plat][0]
            if not s.get("links", {}).get(ab):
                try: link(f"{code}-{ab}", url_dest, f"Blog - {a['title'][:60]} - {PLAT[plat][1]}"); s.setdefault("links", {})[ab] = True; save()
                except Exception as e: failed.append(f"{slug} link {ab}: {e}")
        try:
            if has_video and not s.get("video"): s["video"] = upload(vp, "video/mp4"); save()
            if "google" in plats and not s.get("card"): s["card"] = upload(f"{OUT}/{slug}-card.jpg", "image/jpeg"); save()
        except Exception as e: failed.append(f"{slug} upload: {e}"); continue
        for i in range(2):
            k = i + 1
            for plat, acct in plats.items():
                key = f"o{k}:{PLAT[plat][0]}"
                if s.get(key) or not s.get("links", {}).get(PLAT[plat][0]): continue
                try:
                    at = utc(days[i], GBP_AT if plat == "google" else AT)
                    s[key] = post(body(plat, acct, user, cap(plat, k), a["title"], s.get("video"), s.get("card"), at)); save(); n += 1
                except Exception as e: failed.append(f"{slug} p{k} {plat}: {e}")
        if not s.get("verified") and s.get("links", {}).get("fb"):
            r = requests.get(f"{SITE}/go/{code}-fb", allow_redirects=False, timeout=30)
            s["verified"] = r.status_code; save(); print(f"    redirect check /go/{code}-fb -> {r.status_code} {r.headers.get('location', '')[:120]}")
    if not DRY: print("RESULT", json.dumps({"posts_scheduled": n, "failed": failed}))
    else: print("\nDRY RUN: card rendered to", OUT, "- nothing uploaded, no links, nothing scheduled")


if __name__ == "__main__":
    main()
