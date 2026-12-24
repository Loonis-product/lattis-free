// Puts one brand color on the whole page: links and accents, icons, moving pictures and pixel backgrounds.
// Usage: npm run recolor -- "#0b6e4f"
// It writes src/styles/brand.css (part 1) and changes the files in public/ and src/. Save your work first.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const STATE = path.join(ROOT, 'scripts/recolor.json'); // the color the pictures have now
const color = (process.argv[2] || '').toLowerCase();
if (!/^#[0-9a-f]{6}$/.test(color)) { console.error('Give one color with six digits, for example: npm run recolor -- "#0b6e4f"'); process.exit(1); }
const now = JSON.parse(fs.readFileSync(STATE, 'utf8'));

// ---------- color math (OKLCH) ----------
const toLinear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toSrgb = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const hex = (c) => '#' + c.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');
function lab(r, g, b) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function linear(L, a, b) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}
const inside = (c) => c.every((v) => v >= -0.0005 && v <= 1.0005);
function fit(L, a, b) { // less color until the screen can show it
  let c = linear(L, a, b);
  for (let k = 0.92; !inside(c) && k > 0.02; k *= 0.92) c = linear(L, a * k, b * k);
  return c;
}
const lch = (h) => { const [L, a, b] = lab(...rgb(h).map(toLinear)); return [L, Math.hypot(a, b), Math.atan2(b, a)]; };
const make = (L, C, H) => hex(fit(L, C * Math.cos(H), C * Math.sin(H)).map((v) => toSrgb(Math.max(0, v))));
const light = (h) => { const [r, g, b] = rgb(h).map(toLinear); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };

// ---------- the six accent values ----------
let [L, C, H] = lch(color);
let accent = color;
while (1.05 / (light(accent) + 0.05) < 4.8 && L > 0.2) { L -= 0.01; accent = make(L, C, H); } // text on white must read
const next = { accent, pale: make(0.79, Math.min(C, 0.11), H) };
const values = `:root {
  --role-accent: ${accent};
  --role-accent-deep: ${make(Math.max(0.2, L - 0.1), C, H)};
  --role-accent-soft: ${make(0.945, Math.min(C, 0.03), H)};
  --role-band-accent: ${next.pale};
  --role-band-accent-deep: ${make(0.88, Math.min(C, 0.07), H)};
  --role-band-accent-soft: ${make(0.31, Math.min(C, 0.06), H)};
}`;
const brand = path.join(ROOT, 'src/styles/brand.css');
const css = fs.readFileSync(brand, 'utf8');
const part = /\/\* accent:start \*\/[\s\S]*?\/\* accent:end \*\//;
if (!part.test(css)) { console.error('src/styles/brand.css has no "accent:start" and "accent:end" marks. Put them back around the accent values.'); process.exit(1); }
fs.writeFileSync(brand, css.replace(part, `/* accent:start */\n${values}\n/* accent:end */`));

// ---------- icons and moving pictures ----------
const files = (dir) => fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const numbers = (h) => rgb(h).map((v) => v.toFixed(3).replace(/0+$/, '').replace(/\.$/, '.0'));
const three = (h) => new RegExp('\\[' + numbers(h).map((n) => n.replace('.', '\\.') + '0*').join(',\\s*') + ',', 'g');
let changed = 0;
for (const f of [...files('src'), ...files('public')].filter((x) => /\.(svg|astro|json)$/.test(x))) {
  const p = path.join(ROOT, f), s = fs.readFileSync(p, 'utf8');
  let t = s.replace(new RegExp(now.accent, 'gi'), accent).replace(new RegExp(now.pale, 'gi'), next.pale);
  if (f.endsWith('.json')) t = t.replace(three(now.accent), `[${numbers(accent).join(',')},`).replace(three(now.pale), `[${numbers(next.pale).join(',')},`);
  if (t !== s) { fs.writeFileSync(p, t); changed += 1; }
}

// ---------- pictures: colors near the old accent turn to the new one, light stays as it was ----------
const [, oldC, oldH] = lch(now.accent);
const ratio = Math.min(1.3, C / oldC), turn = H - oldH;
const LIN = Float64Array.from({ length: 256 }, (_, i) => toLinear(i / 255));
const NEAR = 1.15, FAR = 1.75; // distance in hue, in radians
const out = (v) => Math.round(toSrgb(Math.min(1, Math.max(0, v))) * 255);
for (const f of files('public/images').filter((x) => /\.(webp|png)$/.test(x) && !x.includes('full-template'))) {
  const p = path.join(ROOT, f);
  const { data, info } = await sharp(fs.readFileSync(p)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let last = -1, kept = [0, 0, 0], touched = false;
  for (let i = 0; i < data.length; i += 4) {
    const key = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2];
    if (key !== last) {
      last = key; kept = [data[i], data[i + 1], data[i + 2]];
      const [l, a, b] = lab(LIN[data[i]], LIN[data[i + 1]], LIN[data[i + 2]]);
      const c = Math.hypot(a, b);
      if (c > 0.004) {
        const h = Math.atan2(b, a); let d = Math.abs(h - oldH); if (d > Math.PI) d = 2 * Math.PI - d;
        const w = d <= NEAR ? 1 : d >= FAR ? 0 : (FAR - d) / (FAR - NEAR);
        if (w > 0) {
          const nh = h + turn, nc = c * ratio;
          kept = fit(l, a * (1 - w) + nc * Math.cos(nh) * w, b * (1 - w) + nc * Math.sin(nh) * w).map(out);
          touched = true;
        }
      }
    }
    data[i] = kept[0]; data[i + 1] = kept[1]; data[i + 2] = kept[2];
  }
  if (!touched) continue;
  const img = sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } });
  fs.writeFileSync(p, await (f.endsWith('.png') ? img.png() : img.webp({ quality: 84 })).toBuffer());
  changed += 1;
}
fs.writeFileSync(STATE, JSON.stringify(next, null, 2) + '\n');
console.log(`Accent: ${accent}${accent === color ? '' : ` (${color} is too pale for text on white, so it is a little darker)`}. Dark mode: ${next.pale}. Changed ${changed} files and src/styles/brand.css.\nLook at the page in light and dark mode.`);
