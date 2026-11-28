// One-off (2026-11-28): upload rewrite maps so the signed-in editor tab can fetch and apply them.
import { put } from "@vercel/blob";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
const DIR = process.argv[2];
const token = readFileSync(process.env.HOME + "/SJC/AI-Employee-Dashboard/projects/sjc-website/.env.development.local", "utf8")
  .split("\n").find(l => l.startsWith("BLOB_READ_WRITE_TOKEN="))?.split("=").slice(1).join("=").trim().replace(/^["']|["']$/g,"");
const out = {};
for (const f of readdirSync(DIR).filter(f => f.endsWith(".json"))) {
  const { url } = await put(`tmp/rewrite-2026-11-28/${f}`, readFileSync(path.join(DIR, f)), {
    access: "public", token, addRandomSuffix: true, contentType: "application/json", cacheControlMaxAge: 60 });
  out[f.replace(".json","")] = url;
}
console.log(JSON.stringify(out));
