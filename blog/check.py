#!/usr/bin/env python3
"""Check every blog/articles/*.json against WEEKLY-BLOG.md before it is pushed. Prints OK or the problems."""
import json, re, sys, datetime, pathlib

D = pathlib.Path(__file__).parent / "articles"
REQ = ["slug", "title", "meta_description", "primary_keyword", "answer_html", "publish_date", "series"]
SERIES = {"speed-to-lead", "websites", "reviews", "crm-mastery", "content", "paid-ads", "ai-this-week",
          "the-playbook", "legacy-software"}
BANNED = [r"\bAI agents?\b", r"\bHIPAA\b", r"\bone-man\b", r"\bsolo (operator|founder)\b", r"<script", r"<style",
          r"<iframe", r"\son\w+=", r"javascript:"]
probs, slugs, arts = [], set(), []
for f in sorted(D.glob("*.json")):
    try:
        a = json.load(open(f))
    except Exception as e:
        probs.append(f"{f.name}: bad JSON {e}"); continue
    arts.append(a)
    for k in REQ:
        if not a.get(k):
            probs.append(f"{f.name}: missing {k}")
    s = a.get("slug", "")
    if f.stem != s: probs.append(f"{f.name}: file name != slug")
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", s or "x"): probs.append(f"{f.name}: bad slug")
    if s in slugs: probs.append(f"{f.name}: duplicate slug")
    slugs.add(s)
    try: datetime.date.fromisoformat(a.get("publish_date", ""))
    except Exception: probs.append(f"{f.name}: bad publish_date")
    if a.get("series") not in SERIES: probs.append(f"{f.name}: unknown series {a.get('series')}")
    for k in ("video_url", "video_poster", "video_captions"):
        if a.get(k) and not re.match(r"(https://|/(?!/))", a[k]): probs.append(f"{f.name}: {k} must be https URL or /path")
    vs = a.get("video_script")
    if vs is not None:
        n = len(vs.split())
        if not 55 <= n <= 80: probs.append(f"{f.name}: video_script is {n} words (need 55-80, clips are about 30s)")
        if not vs.rstrip().endswith("The full answer is on my website, stevenjamesconsulting.com."): probs.append(f"{f.name}: video_script must end with the closing line")
    if len(a.get("meta_description", "")) > 160: probs.append(f"{f.name}: meta_description too long")
    h = a.get("answer_html", "")
    for b in BANNED:
        if re.search(b, h, re.I) or re.search(b, a.get("title", ""), re.I): probs.append(f"{f.name}: banned /{b}/")
    if a.get("publish_date", "") >= "2026-12-26":
        for b in (r"\blocal\b", r"\bclinic\b", r"business leaks|money leaks|foundation leaks"):
            if re.search(b, re.sub(r"<[^>]+>", " ", h) + a.get("title", "") + (a.get("video_script") or ""), re.I): probs.append(f"{f.name}: banned /{b}/")
    words = len(re.sub(r"<[^>]+>", " ", h).split())
    if words < 1200: probs.append(f"{f.name}: only {words} words")
    if "Frequently asked questions" not in h: probs.append(f"{f.name}: no FAQ section")
    if "<table" not in h: probs.append(f"{f.name}: no table")
    for n in set(re.findall(r'href="#src-(\d+)"', h)):
        if f'id="src-{n}"' not in h: probs.append(f"{f.name}: cite [{n}] has no source")
for a in arts:
    for r in a.get("related", []) or []:
        if r not in slugs: probs.append(f"{a.get('slug')}: related '{r}' not in blog/articles")
dates = [a.get("promote_on") or a.get("publish_date") for a in arts]
for d in set(dates):
    if dates.count(d) > 1: probs.append(f"two articles promoted on {d}")
print("OK" if not probs else "PROBLEMS:\n" + "\n".join(probs))
sys.exit(1 if probs else 0)
