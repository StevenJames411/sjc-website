// @ts-nocheck
// LIGHT OR DARK, IN THE MENU BAR OF EVERY PAGE (Steven, 2026-12-30: "Let's do the light and dark mode for my website and Alamo
// Slim Clinic, just like you did my mom's website. That's a nice little feature in the navigation.")
// The site is dark. The light look is not a second design: /api/look reads the finished page and lib/lookgen.mjs writes its colors
// again, so an edit in the studio is light the moment it is published. Only a visitor who picks light ever downloads it.
// SJC only: a client's website never gets the button, the script or the styles.
import { hsl } from "./lookgen.mjs";

const INK = [26, 20, 14], PAPER = [250, 247, 240];
const copper = (c) => { const [h, s, l] = hsl(c); return s > 0.45 && h > 8 && h < 62 && l > 0.2 && l < 0.88; };
// The few looks the tool cannot work out by itself. Fix one here, never in the output.
const OVER = `html.light{color-scheme:light;background:#faf7f0}
html.light .sjc-look{color:#1a140e}html.light .sjc-look svg{stroke:#8f4515}html.light .sjc-look:hover{color:#8f4515}
`;
/** What stays exactly as it is in both looks: the black and copper buttons, the video player, the talking twin. */
export const LOOK = {look:'light',keep:s=>/\.sjc-cta|\.sjc-talknow|\.sjc-drop\)? (a|span)|\.sjc-layer-sub|\.rrow--ai|form button\[|\.btn--primary|a\.ghost|a\.primary|\.card \.more|type="?submit|data-sjc-vsl-player|\.sjc-twin-orb/.test(s),over:OVER,
  map:{
 text:c=>{const [h,s,l]=hsl(c);return copper(c)&&l>.4?[143,69,21,c[3]]:l>.55?[...INK,c[3]<1?Math.max(c[3],.78):1]:c},
 bg:c=>{const [,,l]=hsl(c);if(copper(c))return c;if(l>.8&&c[3]<.5)return[143,95,45,c[3]];if(l<.45)return c[3]<.5?[...INK,c[3]*.12]:l<.075?[...PAPER,c[3]]:[241,233,217,c[3]];return c},
 line:c=>{const [,,l]=hsl(c);if(copper(c))return l>.6?[176,96,34,c[3]]:c;return l>.7?[...INK,Math.min(1,c[3]*1.3)]:l<.3?[214,201,176,c[3]]:c},
 shadow:c=>copper(c)?[...c.slice(0,3),c[3]*.5]:[60,40,15,c[3]*.35]}};

const SVG = `<svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>`;
const button = (cls) => `<button class="sjc-look ${cls}" type="button" aria-label="Switch between light and dark">${SVG}<span class="w-l">Light</span><span class="w-d">Dark</span></button>`;

export const LOOK_CSS = `
.sjc-look{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-width:40px;min-height:44px;padding:0 4px;background:none;border:0;cursor:pointer;color:#fff;font:inherit;font-weight:700}
.sjc-look svg{width:20px;height:20px;flex:none;fill:none;stroke:#F6BC76;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.sjc-look:hover{color:#F6BC76}.sjc-look:focus-visible{outline:2px solid #DE8634;outline-offset:2px;border-radius:8px}
html:not(.light) .sjc-look .moon,html:not(.light) .sjc-look .w-d,html.light .sjc-look .sun,html.light .sjc-look .w-l{display:none}
@media(max-width:1279px){html .sjc-look .w-l,html .sjc-look .w-d{display:none}}
.sjc-look-phone{margin:0 2px 0 auto}
@media(min-width:1024px){.sjc-look-phone{display:none}}
#global-header .sjc-look span{font-size:16px;font-weight:700!important}
/* the button needs room on a small phone: the ring and the name give up a little */
@media(max-width:400px){header#global-header#global-header img[data-logo]{height:50px!important;width:50px!important}header#global-header a[data-sjc-link="h1"]{gap:8px}#global-header .sjc-look-phone{min-width:36px;padding:0 2px}}
@media(max-width:374px){header#global-header#global-header img[data-logo]{height:44px!important;width:44px!important}#global-header .sjc-mark{zoom:.95}}
@media(max-width:345px){header#global-header#global-header img[data-logo]{height:38px!important;width:38px!important}header#global-header a[data-sjc-link="h1"]{gap:6px}#global-header .sjc-mark{zoom:.88}#global-header .sjc-look-phone{min-width:32px}
/* the name in the footer ran 18 pixels off a 320 phone */
body :not(#global-header *).sjc-mark{zoom:.86}}`;

/** Runs in the head, before anything is drawn, so a visitor who picked light never sees the dark page first. */
export const lookScript = (v) => `(function(){var d=document.documentElement,K='sjc-look',u='/api/look?v=${v}&p='+encodeURIComponent(location.pathname),L;
function on(){try{return localStorage.getItem(K)==='light'}catch(e){return false}}
if(on()){d.classList.add('light');document.write('<link rel="stylesheet" id="sjc-look-css" href="'+u.replace(/&/g,'&amp;')+'">')}
function css(f){if(document.getElementById('sjc-look-css'))return f();if(!L){L=document.createElement('link');L.rel='stylesheet';L.media='not all';L.href=u;document.head.appendChild(L)}if(L.dataset.ok)return f();L.addEventListener('load',function(){L.dataset.ok=1;f()},{once:true})}
function hit(e){return e.target.closest&&e.target.closest('.sjc-look')}
document.addEventListener('pointerover',function(e){if(hit(e))css(function(){})});
document.addEventListener('click',function(e){if(!hit(e))return;var l=!d.classList.contains('light');try{localStorage.setItem(K,l?'light':'dark')}catch(x){}
if(!l)return d.classList.remove('light');css(function(){if(L)L.media='all';d.classList.add('light')})})})()`;

const put = (html) => {
  if (!html.includes('id="global-header"') || html.includes("sjc-look")) return html;
  const nav = html.indexOf("</nav>"), burger = html.search(/<button[^>]*data-landingsite-mobile-menu-toggle/);
  if (nav < 0 || burger < nav) return html;
  return html.slice(0, nav) + button("sjc-look-bar") + html.slice(nav, burger) + button("sjc-look-phone") + html.slice(burger);
};
/** The saved header, with the button added on its way to the page. The stored copy is never touched. */
export function withLook(node) {
  if (typeof node === "string") return put(node);
  if (Array.isArray(node)) return node.map(withLook);
  if (node && typeof node === "object") return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, withLook(v)]));
  return node;
}
