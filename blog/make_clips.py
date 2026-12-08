#!/usr/bin/env python3
"""make_clips.py - render the AI-twin video for every blog article that has a video_script and no video_url (HeyGen).

Steven 2026-12-04: no approval step, ever. Runs in GitHub Actions (blog-clips.yml); locally reads HEYGEN_API_KEY from env or
~/SJC/AI-Employee-Dashboard/.env. Never prints the key.
Per article: POST /v3/videos (Avatar 6 Turbo, 1080p, 9:16, standard tier) -> poll -> download mp4 + poster ->
Vercel Blob sites/sjc/blog-video/<slug>.mp4 + .jpg (client-sites store, BLOB_READ_WRITE_TOKEN) -> video_url/video_poster
written into blog/articles/<slug>.json. State in blog/clips_state.json: a slug already submitted is never submitted twice.
Wallet empty -> one-line message, exit 0.

usage: python3 blog/make_clips.py --dry      resolve ids, show request bodies, no spend
       python3 blog/make_clips.py            the real thing
"""
import json, os, pathlib, re, shutil, subprocess, sys, tempfile, time
import requests

HERE = pathlib.Path(__file__).parent
ROOT = HERE.parent
ART, STATE, OUT = HERE / "articles", HERE / "clips_state.json", pathlib.Path(tempfile.mkdtemp())
DRY = "--dry" in sys.argv
API = "https://api.heygen.com"
# Steven's digital twin look + his instant voice clone "Steven James Consulting", found 2026-12-04 via
# GET /v3/avatars/looks?avatar_type=digital_twin&ownership=private and GET /v3/models/audio/voices?type=private.
# Steven 12-04: the look on his website videos = "Smiling professional in white polo" (office). NOT the digital_twin 7ceca49a (recorded in his RV).
AVATAR_ID = "a062d4692850478a879f66b559d44860"  # White polo - TALL 9x16 (blog clips), Look Studio Portrait, 12-04
VOICE_ID = "9f2959fafe54431ba06be1cb642fbc90"
# Coordinator 2026-12-04: Avatar 6 Turbo, 1080p, standard tier = $0.05/sec. Never service_tier fast, never 2k. About 30s each (Steven 12-04), warn over 40s.
ENGINE, RES, MAX_SEC = "heygen-avatar-6-turbo", "1080p", 40

def blob_put(path, name, ctype):
    r = requests.put(f"https://blob.vercel-storage.com/sites/sjc/blog-video/{name}", data=path.read_bytes(), timeout=300,
        headers={"authorization": "Bearer " + os.environ["BLOB_READ_WRITE_TOKEN"], "x-api-version": "7", "x-add-random-suffix": "0",
                 "x-allow-overwrite": "1", "x-content-type": ctype, "x-cache-control-max-age": "31536000"})
    r.raise_for_status()
    return r.json()["url"]
SITE = "https://stevenjamesconsulting.com"

key = os.environ.get("HEYGEN_API_KEY", "")
if not key:
    envf = pathlib.Path.home() / "SJC/AI-Employee-Dashboard/.env"
    if envf.exists():
        for l in envf.read_text().splitlines():
            if l.startswith("HEYGEN_API_KEY="): key = l.split("=", 1)[1].strip().strip('"')
if not key: sys.exit("make_clips: HEYGEN_API_KEY not set")
H = {"x-api-key": key, "Content-Type": "application/json"}


def get(path, **kw):
    r = requests.get(API + path, headers=H, timeout=60, **kw)
    r.raise_for_status()
    return r.json()["data"]


def body(a):
    return {"type": "avatar", "avatar_id": AVATAR_ID, "voice_id": VOICE_ID, "script": a["video_script"].strip(),
            "title": "SJC blog - " + a["slug"], "engine": {"type": ENGINE}, "resolution": RES, "aspect_ratio": "9:16",
            "voice_settings": {"engine_settings": {"engine_type": "heygen_voice", "model": "heygen-voice-1"}},
            "caption": {"file_format": "srt", "style": "default"}}


def download(url, path):
    with requests.get(url, stream=True, timeout=300) as r:
        r.raise_for_status()
        with open(path, "wb") as f:
            for c in r.iter_content(1 << 20): f.write(c)


state = json.load(open(STATE)) if STATE.exists() else {}
def save(): STATE.write_text(json.dumps(state, indent=1) + "\n")

arts = {}
for f in sorted(ART.glob("*.json")):
    a = json.load(open(f))
    if a.get("video_script") and not a.get("video_url"): arts[a["slug"]] = (f, a)
todo = list(arts)[:int(os.environ.get("MAX_CLIPS", "99"))]
print(f"{len(todo)} article(s) need a clip: {', '.join(todo) or '-'}")

me = get("/v3/users/me")
bal = (me.get("wallet") or {}).get("remaining_balance", 0)
est = sum(len(a["video_script"].split()) / 2.7 * 0.05 for _, a in arts.values())
print(f"wallet ${bal:.2f}; estimated cost of the pending clips ~${est:.2f} ({ENGINE}, {RES}, standard tier)")
if DRY:
    print(f"avatar {AVATAR_ID} voice {VOICE_ID}")
    for s in todo:
        b = body(arts[s][1]); b["script"] = b["script"][:60] + "..."
        print(s, json.dumps(b))
    sys.exit(0)
if not todo: sys.exit(0)
if bal <= 0:
    print("make_clips: HeyGen wallet is empty ($0.00), no clips rendered; top up at app.heygen.com and re-run the blog-clips workflow.")
    sys.exit(0)

OUT.mkdir(parents=True, exist_ok=True)
for slug in todo:
    f, a = arts[slug]
    st = state.setdefault(slug, {})
    if "video_id" not in st:
        r = requests.post(API + "/v3/videos", headers={**H, "Idempotency-Key": "sjc-blog-" + slug + "-" + AVATAR_ID[:8] + "-wide"}, json=body(a), timeout=60)
        if r.status_code >= 400:
            msg = r.text[:300]
            if r.status_code == 402 or re.search(r"insufficient|credit|balance|quota", msg, re.I):
                print("make_clips: HeyGen refused for insufficient credit, stopping; top up and re-run.")
                state.pop(slug, None); save(); sys.exit(0)
            state.pop(slug, None); save()
            sys.exit(f"make_clips: HeyGen rejected {slug}: {r.status_code} {msg}")
        st["video_id"] = r.json()["data"]["video_id"]
        st["submitted"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
        save()  # saved before polling: a crash after payment never pays twice
        print(f"{slug}: submitted {st['video_id']}")
    t0 = time.time()
    while True:
        v = get(f"/v3/videos/{st['video_id']}")
        if v["status"] == "completed": break
        if v["status"] == "failed":
            st["failed"] = v.get("failure_message", "")
            save(); sys.exit(f"make_clips: {slug} failed: {v.get('failure_code')} {v.get('failure_message')}")
        if time.time() - t0 > 40 * 60: sys.exit(f"make_clips: {slug} still rendering after 40 min; re-run later (not resubmitted)")
        time.sleep(20)
    dur = v.get("duration") or 0
    if dur > MAX_SEC: print(f"::warning::{slug} clip is {dur:.0f}s (over {MAX_SEC}s); shorten its video_script")
    mp4, jpg = OUT / f"{slug}.mp4", OUT / f"{slug}.jpg"
    # The TALL white-polo look renders a native 9:16 (no bars, no crop); shrink to 720x1280 for the web.
    raw = OUT / f"{slug}.raw.mp4"
    download(v["video_url"], raw)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-vf", "scale=720:-2",
                    "-c:v", "libx264", "-crf", "23", "-preset", "slow", "-c:a", "aac", "-b:a", "128k",
                    "-movflags", "+faststart", str(mp4)], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", "1", "-i", str(mp4), "-frames:v", "1", "-q:v", "3", str(jpg)], check=True)
    raw.unlink()
    # Steven 12-04: captions burned in, inside the social safe zone (blog/caption.py), from HeyGen's own timings.
    if v.get("subtitle_url"):
        srt = OUT / f"{slug}.srt"; download(v["subtitle_url"], srt)
        capd = OUT / f"{slug}.cap.mp4"
        subprocess.run([sys.executable, str(HERE / "caption.py"), str(mp4), str(srt), str(capd)], check=True)
        capd.replace(mp4); srt.unlink()
    a["video_url"] = blob_put(mp4, f"{slug}.mp4", "video/mp4")
    if jpg.exists(): a["video_poster"] = blob_put(jpg, f"{slug}.jpg", "image/jpeg")
    mp4.unlink(); jpg.unlink(missing_ok=True)
    f.write_text(json.dumps(a, indent=1, ensure_ascii=False) + "\n")
    st["done"] = True; st["duration"] = dur; save()
    print(f"{slug}: done {dur:.0f}s {mp4.stat().st_size >> 20} MB -> {a['video_url']}")
