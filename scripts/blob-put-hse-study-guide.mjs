// Put the Home Service Edition study guide (three PDFs) in the locked book folder and its three website tiles in uploads.
//   node scripts/blob-put-hse-study-guide.mjs     (re-run after every rebuild; the addresses do not change)
// The PDFs are TEMPLATES like the original guides: the website fills in the buyer's name on download (lib/signedCopy.ts).
// Built in ~/SJC/CEO/build-checklist/study-guide (build_study_guide_hse.py, then make_tappable.py); tiles by
// ~/SJC/CEO/book-build/attention-to-dollars/build_study_guide_tiles_hse.py.
import { put } from "@vercel/blob";
import { readFileSync } from "node:fs";
const HOME = process.env.HOME;
const token = readFileSync(HOME + "/SJC/AI-Employee-Dashboard/projects/sjc-website/.env.development.local", "utf8")
  .split("\n").find(l => l.startsWith("BLOB_READ_WRITE_TOKEN="))?.split("=").slice(1).join("=").trim().replace(/^["']|["']$/g, "");
const SRC = HOME + "/Desktop/SJC WORK/2026-11-28 Attention To Dollars - Home Service Edition/";
const FOLDER = "sites/sjc-website/book/vault-2921e475e79657ae46332ea6c14fc917e0e6d4d9";
for (const size of ["Phone", "Tablet", "Laptop"]) {
  const { url } = await put(`${FOLDER}/Attention-To-Dollars-Home-Service-Edition-Study-Guide-${size}.pdf`, readFileSync(`${SRC}Attention To Dollars - Home Service Edition - The 15-Stage Checklist - ${size}.pdf`), {
    access: "public", token, addRandomSuffix: false, allowOverwrite: true, contentType: "application/pdf", cacheControlMaxAge: 300,
  });
  console.log(url);
}
for (const size of ["phone", "tablet", "laptop"]) {
  const { url } = await put(`sites/sjc-website/uploads/hse-study-guide-tile-${size}.webp`, readFileSync(`${SRC}tiles/hse-study-guide-tile-${size}.webp`), {
    access: "public", token, addRandomSuffix: false, allowOverwrite: true, contentType: "image/webp", cacheControlMaxAge: 31536000,
  });
  console.log(url);
}
