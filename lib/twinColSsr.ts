// THE TWIN'S HERO, BUILT ON THE SERVER (2026-09-27). Steven's Loom: on every refresh the page painted
// the ORIGINAL imported hero — his old white-cap headshot, no orb, the headline jammed against the list
// — and half a second later HomeTwinOrb rebuilt it in the browser. Every visitor saw the old page flash.
//
// So the first paint is now the finished layout: the orb slot (orb + tagline) sits in the HTML, and the
// column photo already IS the twin's cutout poster at its final shape. HomeTwinOrb finds the slot, wires
// the orb it already holds, and overlays the films on the same poster — nothing moves, nothing swaps.
// A section without data-sjc-twin-col passes through untouched.

import { preload } from "react-dom";

const POSTER = "https://agent-sjc.onrender.com/sjc/roleplay/media/twin-cutout.webp";

// THE INCOMING CALL (Steven, 2026-11-29: the orb + tagline were "uninspiring", and the idle icon read as a muted
// speaker). The column is now one card: a live dot ("Steven is available"), his face in a copper ring (the films
// still play over it), his name, one line, a big Answer button, the hint line, and the card a real call ends with.
// The Answer button IS the old orb (same data-sjc-orb-ssr hook), so HomeTwinOrb wires it exactly as before.
export const PHONE_SVG =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg>';

const SLOT =
  '<div data-sjc-orb-slot="" class="sjc-callhead"><span class="sjc-callstatus"><i></i>Steven is available</span></div>';

const FOOT =
  '<div class="sjc-callfoot" data-sjc-callfoot="">' +
  '<div class="sjc-callname">Steven James</div>' +
  '<p class="sjc-callsub">Ask me what I&rsquo;d fix first in your company.</p>' +
  `<button type="button" class="sjc-twin-orb sjc-answer" data-sjc-orb-ssr="" aria-label="Click to talk to Steven">${PHONE_SVG}<span>Click to Talk</span></button>` +
  '<div class="sjc-twin-tagline">Talk out loud, like a phone call. Book 15 minutes when you&rsquo;re ready.</div>' +
  '<div class="sjc-callbooked"><div class="t">What a call ends with</div>' +
  '<div class="l"><span>Booked</span><b>Your pick, on Steven&rsquo;s calendar</b></div>' +
  '<div class="l"><span>Text sent</span><b class="ok">&#10003;</b></div>' +
  '<div class="l"><span>Email sent</span><b class="ok">&#10003;</b></div></div>' +
  '</div>';

function withStyle(tag: string, css: string): string {
  if (/\sstyle="/.test(tag)) return tag.replace(/\sstyle="([^"]*)"/, (_m, s: string) => ` style="${s}${s && !s.trim().endsWith(";") ? ";" : ""}${css}"`);
  return tag.replace(/^<(\w+)/, `<$1 style="${css}"`);
}

export function prepTwinCol(html: string): string {
  const col = html.indexOf("data-sjc-twin-col");
  if (col < 0 || html.includes("data-sjc-orb-slot")) return html;
  const imgAt = html.indexOf('data-sjc-img="i1"', col);
  if (imgAt < 0) return html;
  const imgStart = html.lastIndexOf("<img", imgAt);
  const imgEnd = html.indexOf(">", imgAt) + 1;
  const wrapStart = html.lastIndexOf("<div", imgStart);
  // On home the photo's wrapper IS the twin column (the attribute sits on it); on the system pages the
  // wrapper is inside the column. Either is fine — it only has to start at or after the column's tag.
  if (imgStart < 0 || imgEnd <= 0 || wrapStart < html.lastIndexOf("<", col)) return html;
  const wrapEnd = html.indexOf(">", wrapStart) + 1;

  let img = html.slice(imgStart, imgEnd).replace(/\s(?:srcset|sizes)="[^"]*"/g, "");
  img = /\ssrc="/.test(img) ? img.replace(/\ssrc="[^"]*"/, ` src="${POSTER}"`) : img.replace("<img", `<img src="${POSTER}"`);
  img = withStyle(img, "aspect-ratio:10/9;height:auto;object-fit:cover");
  // his public name (Steven James, never his last name) — the saved design still carries the old alt text
  img = /\salt="/.test(img) ? img.replace(/\salt="[^"]*"/, ' alt="Steven James"') : img.replace("<img", '<img alt="Steven James"');
  // FIRST PAINT, NOT 1.5-3s LATER (09-27 audit): the imported photo carried loading="lazy", so the
  // poster waited for layout and popped in under the orb. Eager + high priority, and a preload hint
  // so the fetch starts with the HTML instead of after it.
  img = img.replace(/\s(?:loading|decoding|fetchpriority)="[^"]*"/g, "").replace("<img", '<img loading="eager" fetchpriority="high" decoding="sync"');
  try { preload(POSTER, { as: "image", fetchPriority: "high" }); } catch { /* not in a render pass */ }
  const wrap = withStyle(html.slice(wrapStart, wrapEnd), "width:100%;padding-top:0;padding-bottom:0");

  // The card's foot goes right after the photo's wrapper closes.
  const rest = html.slice(imgEnd);
  const close = rest.indexOf("</div>");
  const tail = close < 0 ? rest : rest.slice(0, close + 6) + FOOT + rest.slice(close + 6);
  return html.slice(0, wrapStart) + SLOT + wrap + html.slice(wrapEnd, imgStart) + img + tail;
}
