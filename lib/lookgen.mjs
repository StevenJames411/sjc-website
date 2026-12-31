/* THE OTHER LOOK, WRITTEN FROM A PAGE'S OWN STYLES (Steven 12-30: "Let's do the light and dark mode for my website and Alamo Slim Clinic, just like you did my mom's website").
   Same tool in two repos: sjc-website/lib/lookgen.mjs (a dark site gets a light look) and alamo-site/tools/lookgen.mjs (a light site gets a dark one). Keep them the same.
   How it works: every line that carries a color is written again under :root.<look> with its new color. ALL of them are copied, changed or not, so every copy
   gains the same weight and the order the page already relies on still decides who wins. Layers stay in their layers. Nothing is painted by hand:
   a new section is right the day it is built, and anything this gets wrong is fixed in the site's own `over`, never in the output. */
const NAMED = {white:[255, 255, 255, 1], black:[0, 0, 0, 1], gold:[255, 215, 0, 1]};
const num = (x, of = 1) => /%$/.test(x) ? parseFloat(x) / 100 * of : parseFloat(x);
const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
export function parse(c){ c = c.trim().toLowerCase(); if (NAMED[c]) return [...NAMED[c]]; let m = c.match(/^#([0-9a-f]{3,8})$/);
  if (m){ let h = m[1]; if (h.length < 5) h = [...h].map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).concat(h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1); }
  m = c.match(/^(rgba?|oklch|oklab|lab|lch|hsla?)\(([^)]*)\)$/); if (!m) return null; const p = m[2].split(/[ ,/]+/).filter(Boolean); if (p.length < 3) return null; const a = p[3] == null ? 1 : num(p[3]);
  if (p.slice(0, 4).some(x => isNaN(parseFloat(x)))) return null;
  if (m[1][0] === 'r') return [...p.slice(0, 3).map(x => clamp(num(x, 255))), a];
  if (m[1][0] === 'h'){ const h = parseFloat(p[0]), s = num(p[1]), l = num(p[2]); return rgb(h, s, l, a); }
  if (m[1] === 'lab' || m[1] === 'lch'){ const L = parseFloat(p[0]); let a1 = parseFloat(p[1]), b1 = parseFloat(p[2]); if (m[1] === 'lch'){ const H = b1 * Math.PI / 180, C = a1; a1 = C * Math.cos(H); b1 = C * Math.sin(H); }
    const fy = (L + 16) / 116, inv = t => t ** 3 > .008856 ? t ** 3 : (116 * t - 16) / 903.3, X = .96422 * inv(fy + a1 / 500), Y = L > 8 ? fy ** 3 : L / 903.3, Z = .82521 * inv(fy - b1 / 200), g = v => clamp(255 * (v <= .0031308 ? 12.92 * v : 1.055 * Math.max(v, 0) ** (1 / 2.4) - .055));
    return [g(3.1338561 * X - 1.6168667 * Y - .4906146 * Z), g(-.9787684 * X + 1.9161415 * Y + .033454 * Z), g(.0719453 * X - .2289914 * Y + 1.4052427 * Z), a]; }
  let L = num(p[0]), A, B; if (m[1] === 'oklch'){ const C = parseFloat(p[1]), H = parseFloat(p[2]) * Math.PI / 180; A = C * Math.cos(H); B = C * Math.sin(H); } else { A = parseFloat(p[1]); B = parseFloat(p[2]); }
  const l = (L + .3963377774 * A + .2158037573 * B) ** 3, n = (L - .1055613458 * A - .0638541728 * B) ** 3, s = (L - .0894841775 * A - 1.291485548 * B) ** 3;
  const g = v => clamp(255 * (v <= .0031308 ? 12.92 * v : 1.055 * Math.max(v, 0) ** (1 / 2.4) - .055));
  return [g(4.0767416621 * l - 3.3077115913 * n + .2309699292 * s), g(-1.2684380046 * l + 2.6097574011 * n - .3413193965 * s), g(-.0041960863 * l - .7034186147 * n + 1.707614701 * s), a]; }
export const hsl = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; if (!d) return [32, 0, l];
  return [((M === r ? (g - b) / d + 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60) % 360, d / (1 - Math.abs(2 * l - 1)), l]; };
export const rgb = (h, s, l, a = 1) => { const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, i = Math.floor(h / 60) % 6;
  return [...[[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][i].map(v => clamp((v + m) * 255)), a]; };
const out = ([r, g, b, a]) => a < 1 ? `rgba(${r},${g},${b},${+a.toFixed(3)})` : '#' + [r, g, b].map(v => clamp(v).toString(16).padStart(2, '0')).join('');
const lum = c => { const f = c.slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
const con = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const ROLE = p => /^(color|caret-color|-webkit-text-fill-color|text-decoration(-color)?|--tw-prose[\w-]*)$/.test(p) ? 'text' : /^(background(-|$)|--tw-gradient-(from|via|to|stops)$)/.test(p) ? 'bg'
  : /^((border|outline)(-|$)|--tw-ring-color$)/.test(p) && !/radius|collapse|spacing/.test(p) ? 'line' : /^(box|text)-shadow$/.test(p) ? 'shadow' : /^(fill|stroke)$/.test(p) ? 'text' : '';
const COL = /url\([^)]*\)|#[0-9a-f]{3,8}\b|(?:rgba?|oklch|oklab|lab|lch|hsla?)\([^()]*\)|(?<![-\w])(?:white|black|gold)(?![-\w])/gi;
export const split = (s, ch) => { const o = []; let d = 0, q = '', b = ''; for (const c of s){ if (q){ if (c === q) q = ''; } else if (c === '"' || c === "'") q = c; else if (c === '(' || c === '[') d++; else if (c === ')' || c === ']') d--;
  if (c === ch && !d && !q){ o.push(b); b = ''; } else b += c; } if (b.trim()) o.push(b); return o; };
/** look: 'light' | 'dark' · map: {text, bg, line, shadow}(color) → color · keep(selector): true = this one looks the same in both · css: the page's styles in order · inline: its style="" values */
export function lookCss({look, map, keep = () => false, css, inline = [], over = ''}){
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const V = {}, imp = {}; for (const m of css.matchAll(/(?:^|[{};,\s])(?::root|:host|html|\.sjc-design-\w+)[^{}]*\{([^{}]*)\}/g)) for (const d of split(m[1], ';')){ const i = d.indexOf(':'), k = d.slice(0, i).trim(); if (!k.startsWith('--')) continue;
    const v = d.slice(i + 1).trim(), im = /!important$/.test(v); if (imp[k] && !im) continue; imp[k] = im; V[k] = v.replace(/\s*!important$/, ''); }
  /* colors named on one section (#chloe-page{--ink:#e9dccb}) count inside that section, and anywhere the page itself has no color by that name */
  const SC = [], ANY = {}; for (const m of css.matchAll(/([^{}]*)\{([^{}]*--[\w-]+\s*:[^{}]*)\}/g)){ const v = {}; for (const d of split(m[2], ';')){ const i = d.indexOf(':'), k = d.slice(0, i).trim(), x = d.slice(i + 1).trim().replace(/\s*!important$/, ''); if (k.startsWith('--') && !k.startsWith('--tw-') && /^(#|rgb|hsl|oklch|lab|white|black)/i.test(x)){ v[k] = x; ANY[k] ??= x; } }
    if (Object.keys(v).length) for (const s of split(m[1].split(';').pop(), ',')) if (/^\s*[#.][\w-]+\s*$/.test(s)) SC.push([s.trim(), v]); }
  const scope = head => Object.assign({}, ...SC.filter(([s]) => new RegExp(s.replace(/[.#]/g, '\\$&') + '(?![\\w-])').test(head)).map(x => x[1]));
  const colorish = v => /^(#|rgb|oklch|oklab|lab|lch|hsl|white\b|black\b|color-mix)/i.test(v);
  const deref = (v, own = {}, n = 0) => { if (n > 6 || !/var\(/.test(v)) return v;
    const w = v.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*((?:[^()]|\([^()]*\))*))?\)/g, (m, k, fb) => /opacity$|alpha$/.test(k) ? (own[k] || '1') : own[k] != null && !/^--(tw|m|cta)/.test(k) && colorish(own[k]) ? own[k] : V[k] == null && ANY[k] && !/^--(m|cta)/.test(k) ? ANY[k] : V[k] != null && colorish(V[k]) ? V[k] : V[k] != null && /^var\(/.test(V[k]) ? V[k] : V[k] == null && fb && colorish(fb.trim()) && !/^--tw/.test(k) ? fb.trim() : m); return w === v ? w : deref(w, own, n + 1); };
  const mix = v => v.replace(/color-mix\(in \w+,\s*(#[0-9a-f]{3,8}|\w+\([^()]*\)|white|black)\s+([\d.]+)%,\s*transparent\)/gi, (m, c, p) => { const x = parse(c); return x ? out([x[0], x[1], x[2], x[3] * p / 100]) : m; });
  const flat = (v, own) => mix(deref(v, own));
  const conv = (v, r) => v.replace(COL, c => { if (/^url/i.test(c)) return c; const p = parse(c); return p ? out(map[r](p)) : c; });
  const colors = v => (v.match(COL) || []).filter(c => !/^url/i.test(c)).map(parse).filter(Boolean);
  const decls = (body, same, sc = {}) => { const D = split(body, ';').map(d => { const i = d.indexOf(':'); return [d.slice(0, i).trim(), d.slice(i + 1).trim()]; }).filter(([p, v]) => p && v).map(([p, v]) => [p.startsWith('--') ? p : p.toLowerCase(), v]);
    const own = {...sc, ...Object.fromEntries(D.filter(([p]) => p.startsWith('--')))}, A = D.filter(([p]) => ROLE(p)); if (!A.length) return []; if (same) return A;
    const bgs = A.filter(([p]) => /^background(-color|-image)?$/.test(p)).flatMap(([, v]) => colors(flat(v, own))).filter(c => c[3] > .5), b0 = bgs[0], b1 = b0 && map.bg(b0);
    const tri = A.some(([p, v]) => /^border/.test(p) && /transparent/.test(v)) && A.some(([p, v]) => /^border/.test(p) && colors(flat(v, own)).length);   // a triangle drawn with borders (a play button) is a picture
    return A.map(([p, v]) => { const r = ROLE(p), f = flat(v, own); if (tri && r === 'line') return [p, v]; const n = conv(f, r); if (n === f) return [p, v];
      if (r === 'text' && b1){ const o = colors(f)[0], m = colors(n)[0]; if (o && m && con(o, b1) >= con(m, b1)) return [p, v]; }   // dark words on a copper button stay dark
      return [p, n]; }); };
  const pre = s => { s = s.trim(); const m = s.match(/^(:root|:host|html)(?![\w-])/); return m ? `${m[1] === 'html' ? 'html' : ''}:root.${look}` + s.slice(m[0].length) : `:root.${look} ` + s; };   // every copy gains the same weight: (0,2,0)
  const rule = (head, body) => { const S = split(head, ','); let o = ''; for (const same of [true, false]){ const l = S.filter(s => !!keep(s.replace(/:not\((?:[^()]|\([^()]*\))*\)/g, '')) === same); if (!l.length) continue; const D = decls(body, same, SC.length ? scope(head) : {}); if (D.length) o += `${l.map(pre).join(',')}{${D.map(d => d.join(':')).join(';')}}\n`; } return o; };
  const walk = s => { let o = '', i = 0; while (i < s.length){ const b = s.indexOf('{', i); if (b < 0) break; let head = s.slice(i, b).trim(); const c = split(head, ';'); head = (c.pop() || '').trim();
      let d = 1, j = b + 1, q = ''; while (j < s.length && d){ const ch = s[j]; if (q){ if (ch === q) q = ''; } else if (ch === '"' || ch === "'") q = ch; else if (ch === '{') d++; else if (ch === '}') d--; j++; } const body = s.slice(b + 1, j - 1); i = j;
      if (/^@(media|supports|layer|container)/.test(head)){ const w = walk(body); if (w) o += `${head}{${w}}\n`; }
      else if (head[0] !== '@'){ if (body.includes('{')) o += nest(head, body); else o += rule(head, body); } } return o; };
  /* Tailwind 4 nests: .x{&:hover{@media(hover:hover){color:red}}} */
  const nest = (head, body) => { let o = '', own = '', i = 0; while (i < body.length){ const b = body.indexOf('{', i); if (b < 0){ own += body.slice(i); break; } const cut = body.lastIndexOf(';', b), from = cut >= i ? cut + 1 : i; own += body.slice(i, from); const h = body.slice(from, b).trim();
      let d = 1, j = b + 1; while (j < body.length && d){ if (body[j] === '{') d++; else if (body[j] === '}') d--; j++; } const inn = body.slice(b + 1, j - 1); i = j;
      const go = (sel, x) => x.includes('{') ? nest(sel, x) : rule(sel, x);
      if (h[0] === '@'){ const w = go(head, inn); if (w) o += `${h}{${w}}\n`; } else o += go(split(head, ',').map(a => split(h, ',').map(k => k.includes('&') ? k.replace(/&/g, a.trim()) : a.trim() + ' ' + k.trim()).join(',')).join(','), inn); }
    return (own.trim() ? rule(head, own) : '') + o; };
  let inl = ''; for (const st of new Set(inline)){ const D = decls(st).filter(([p, v]) => !split(st, ';').some(d => { const i = d.indexOf(':'); return d.slice(0, i).trim().toLowerCase() === p && d.slice(i + 1).trim() === v; }));
    if (D.length) inl += `:where(html.${look} [style="${st.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"]){${D.map(([p, v]) => p + ':' + v.replace(/\s*!important$/, '') + '!important').join(';')}}\n`; }
  const layers = [...css.matchAll(/@layer\s+([\w\s,-]+);/g)].map(m => `@layer ${m[1].trim()};`).join('');
  return layers + '\n' + inl + walk(css) + over; }
/** the styles and style="" values of a finished page, in the order the browser reads them; get(href) returns a stylesheet's text */
export async function readPage(html, get){ html = html.split('self.__next_f')[0].replace(/<script\b[\s\S]*?<\/script>/gi, ''); const css = []; const un = s => s.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  for (const m of html.matchAll(/<link\b[^>]*>|<style\b[^>]*>([\s\S]*?)<\/style>/gi)){ if (m[1] != null){ css.push(m[1]); continue; } if (!/rel="stylesheet"/i.test(m[0])) continue; const h = (m[0].match(/href="([^"]*)"/) || [])[1]; const t = h && await get(un(h)); if (t) css.push(t); }
  const inline = [...html.replace(/<style\b[\s\S]*?<\/style>/gi, '').matchAll(/\sstyle="([^"]*)"/g)].map(m => un(m[1])).filter(s => /#[0-9a-f]{3}|rgb|hsl|oklch|var\(--|white|black/i.test(s)); return {css:css.join('\n'), inline}; }
