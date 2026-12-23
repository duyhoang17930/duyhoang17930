// Shared pieces: loads farmfx, bakes its sprites into PNG sheets, and assembles animated SVGs.
// GitHub shows SVGs as plain images (no scripts, no external files), so art is embedded and motion is CSS only.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '../..');
const FARMFX = path.resolve(process.env.FARMFX ?? path.join(ROOT, '.farmfx'));
if (!fs.existsSync(path.join(FARMFX, 'src/core/index.js'))) {
  throw new Error(`farmfx not found at ${FARMFX}. Clone https://github.com/duyhoang17930/farmfx there or set FARMFX.`);
}
const load = (p) => import(pathToFileURL(path.join(FARMFX, 'src', p)).href);
export const core = await load('core/index.js');
const { createFrame, createFx, composite, painterFor, hex, textWidth, FONTS } = core;

// "mid" (4x6, M and W 5 wide): farmfx's 3x5 "mini" squeezes M, W and N into blocks, too hard to read for labels and
// running text. Registered next to farmfx's fonts so p.text(..., { font: 'mid' }) works everywhere.
const MID = {
  A: '.##.|#..#|#..#|####|#..#|#..#', B: '###.|#..#|###.|#..#|#..#|###.', C: '.##.|#..#|#...|#...|#..#|.##.',
  D: '###.|#..#|#..#|#..#|#..#|###.', E: '####|#...|###.|#...|#...|####', F: '####|#...|###.|#...|#...|#...',
  G: '.##.|#..#|#...|#.##|#..#|.###', H: '#..#|#..#|####|#..#|#..#|#..#', I: '###|.#.|.#.|.#.|.#.|###',
  J: '..##|...#|...#|...#|#..#|.##.', K: '#..#|#.#.|##..|#.#.|#..#|#..#', L: '#...|#...|#...|#...|#...|####',
  M: '#...#|##.##|#.#.#|#...#|#...#|#...#', N: '#..#|##.#|#.##|#..#|#..#|#..#', O: '.##.|#..#|#..#|#..#|#..#|.##.',
  P: '###.|#..#|#..#|###.|#...|#...', Q: '.##.|#..#|#..#|#..#|#.#.|.#.#', R: '###.|#..#|#..#|###.|#.#.|#..#',
  S: '.###|#...|.##.|...#|...#|###.', T: '###|.#.|.#.|.#.|.#.|.#.', U: '#..#|#..#|#..#|#..#|#..#|.##.',
  V: '#...#|#...#|#...#|.#.#.|.#.#.|..#..', W: '#...#|#...#|#...#|#.#.#|##.##|#...#', X: '#..#|#..#|.##.|.##.|#..#|#..#',
  Y: '#.#|#.#|#.#|.#.|.#.|.#.', Z: '####|...#|..#.|.#..|#...|####',
  0: '.##.|#..#|#.##|##.#|#..#|.##.', 1: '.#.|##.|.#.|.#.|.#.|###', 2: '.##.|#..#|..#.|.#..|#...|####',
  3: '###.|...#|.##.|...#|...#|###.', 4: '#..#|#..#|####|...#|...#|...#', 5: '####|#...|###.|...#|...#|###.',
  6: '.##.|#...|###.|#..#|#..#|.##.', 7: '####|...#|..#.|.#..|.#..|.#..', 8: '.##.|#..#|.##.|#..#|#..#|.##.',
  9: '.##.|#..#|#..#|.###|...#|.##.',
  '.': '.|.|.|.|.|#', ',': '..|..|..|..|.#|#.', ':': '.|#|.|.|#|.', '!': '#|#|#|#|.|#', "'": '#|#|.|.|.|.',
  '?': '.##.|#..#|..#.|.#..|....|.#..', '+': '...|.#.|###|.#.|...|...', '-': '...|...|###|...|...|...',
  '/': '...#|..#.|..#.|.#..|.#..|#...', '(': '.#|#.|#.|#.|#.|.#', ')': '#.|.#|.#|.#|.#|#.',
};
FONTS.mid ??= {
  h: 6, space: 3, gap: 1,
  glyphs: Object.fromEntries(Object.entries(MID).map(([ch, src]) => {
    const rows = src.split('|');
    return [ch, { w: rows[0].length, rows: rows.map((r) => [...r].map((q) => q === '#')) }];
  })),
};

const mods = new Map();
export async function use(...ids) {
  for (const id of ids) {
    // farmfx's NOTICE.md lists these as having unverified redistribution rights
    if (/^(characters|portraits|farming)\//.test(id)) throw new Error(`${id} is not cleared for publishing`);
    if (!mods.has(id)) mods.set(id, await load(`fx/${id}.js`));
  }
}

// ------------------------------------------------------------------ palette (farmfx UI colors)
export const C = Object.fromEntries(Object.entries({
  ink: '#2a2133', plum: '#473149', mauve: '#7a5468', rose: '#b67c72', tan: '#dcb48c', paper: '#f0d9b5', cream: '#fff1cf',
  soft: '#8a6a62', brown: '#5a3d3a', gold: '#ebbd58', amber: '#c08c46', red: '#c8504f', green: '#5f9a4c', leaf: '#9ccb5c',
  blue: '#4a8fa8', sky: '#8fd0d8', violet: '#805e85', white: '#ffffff', night: '#1b1c3a',
}).map(([k, v]) => [k, hex(v)]));

// ------------------------------------------------------------------ PNG (indexed when it fits in 256 colors)
const CRC = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  let c = 0xffffffff;
  for (const x of body) c = CRC[(c ^ x) & 255] ^ (c >>> 8);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE((c ^ 0xffffffff) >>> 0, body.length + 4);
  return out;
}
export function png(w, h, rgba) {
  const n = w * h, idx = new Uint8Array(n), seen = new Map();
  let indexed = true;
  for (let i = 0; i < n; i++) {
    const a = rgba[i * 4 + 3];
    const key = a === 0 ? 0 : ((rgba[i * 4] << 24) | (rgba[i * 4 + 1] << 16) | (rgba[i * 4 + 2] << 8) | a) >>> 0;
    if (!seen.has(key)) {
      if (seen.size === 256) { indexed = false; break; }
      seen.set(key, seen.size);
    }
    idx[i] = seen.get(key);
  }
  const bpp = indexed ? 1 : 4, raw = Buffer.alloc((w * bpp + 1) * h);
  for (let y = 0; y < h; y++) {
    const src = indexed ? idx.subarray(y * w, (y + 1) * w) : rgba.subarray(y * w * 4, (y + 1) * w * 4);
    raw.set(src, y * (w * bpp + 1) + 1);
  }
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head[8] = 8;
  head[9] = indexed ? 3 : 6;
  const parts = [Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', head)];
  if (indexed) {
    const keys = [...seen.keys()];
    parts.push(chunk('PLTE', Buffer.from(keys.flatMap((k) => [k >>> 24, (k >>> 16) & 255, (k >>> 8) & 255]))));
    parts.push(chunk('tRNS', Buffer.from(keys.map((k) => k & 255))));
  }
  parts.push(chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)));
  return Buffer.concat(parts);
}

// ------------------------------------------------------------------ canvas
export class Canvas {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.frame = createFrame(w, h);
  }
  /** Painter in canvas coordinates. */
  get p() { return painterFor(this.frame); }
  /** Draw a farmfx asset with its pivot at (x, y), t seconds into its clip. */
  stamp(id, x, y, opts = {}, t = 0) {
    const fx = createFx(mods.get(id), { ...opts, x, y });
    if (t) fx.update(t);
    fx.draw(this.frame);
    return this;
  }
  text(s, x, y, c = C.ink, o = {}) {
    this.p.text(s, x, y, c, { font: 'big', ...o });
    return this;
  }
  rgba() { return composite(this.frame, new Uint8ClampedArray(this.w * this.h * 4), null); }
  uri() { return dataUri(this.w, this.h, this.rgba()); }
}
/**
 * Light pools in hard steps. A painter circle at low alpha fades by ordered dither, which reads as a grid of dots
 * over the scene; here every step is solid pixels on its own layer, and the SVG fades the layer, so the pool is a
 * few clean translucent rings that brighten where they overlap.
 */
export class Glow {
  constructor(w, h, levels = [[1, 0.1], [0.68, 0.12], [0.4, 0.16]]) {
    this.levels = levels;
    this.layers = levels.map(() => new Canvas(w, h));
  }
  /** A pool at (x, y), rx by ry (ry defaults to rx), in color. */
  add(x, y, rx, color, ry = rx) {
    this.levels.forEach(([k], i) => this.layers[i].p.ellipse(x, y, rx * k, ry * k, typeof color === 'string' ? hex(color) : color));
    return this;
  }
  svg(s, x = 0, y = 0) {
    return this.layers.map((c, i) => `<g opacity="${this.levels[i][1]}">${s.img(c, x, y)}</g>`).join('');
  }
}
export const dataUri = (w, h, rgba) => `data:image/png;base64,${png(w, h, rgba).toString('base64')}`;
export const width = (s, font = 'big') => textWidth(s, font);

/** Keep words whole, at most `max` pixels a line. */
export function wrapText(s, max, font = 'big') {
  const lines = [];
  for (const word of s.split(' ')) {
    const next = lines.length ? `${lines.at(-1)} ${word}` : word;
    if (lines.length && width(next, font) <= max) lines[lines.length - 1] = next;
    else lines.push(word);
  }
  return lines;
}

/** The game window: dark outline, warm rim, paper inside, notched corners. */
export function panel(p, x, y, w, h, fill = C.paper) {
  p.rect(x + 2, y, w - 4, h, C.ink);
  p.rect(x, y + 2, w, h - 4, C.ink);
  p.rect(x + 1, y + 1, w - 2, h - 2, C.ink);
  p.rect(x + 2, y + 2, w - 4, h - 4, C.mauve);
  p.rect(x + 2, y + 2, w - 4, 1, C.rose);
  p.rect(x + 4, y + 4, w - 8, h - 8, C.plum);
  p.rect(x + 5, y + 5, w - 10, h - 10, fill);
}
/** An inset area inside a panel. */
export function inset(p, x, y, w, h, fill = C.tan) {
  p.rect(x, y, w, h, C.brown);
  p.rect(x + 1, y + 1, w - 2, h - 2, fill);
}
/** Section title on a wooden tab. */
export function tab(p, x, y, label) {
  const w = width(label) + 16;
  p.rect(x + 1, y, w - 2, 15, C.ink);
  p.rect(x, y + 1, w, 13, C.ink);
  p.rect(x + 1, y + 1, w - 2, 13, C.amber);
  p.rect(x + 1, y + 1, w - 2, 1, C.gold);
  p.rect(x + 1, y + 13, w - 2, 1, C.brown);
  p.text(label, x + 8, y + 4, C.cream, { font: 'big', shadow: C.brown });
  return w;
}

// ------------------------------------------------------------------ SVG
const n2 = (v) => String(Math.round(v * 1000) / 1000);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export class Svg {
  constructor(w, h, title, loop = 24) {
    Object.assign(this, { w, h, title, loop, css: [], defs: [], body: [], sheets: new Map(), n: 0 });
  }
  id(k = 'a') { return `${k}${(this.n++).toString(36)}`; }
  add(...s) { this.body.push(...s); return this; }
  img(canvas, x = 0, y = 0, attr = '') {
    return `<image x="${n2(x)}" y="${n2(y)}" width="${canvas.w}" height="${canvas.h}" href="${canvas.uri()}"${attr && ` ${attr}`}/>`;
  }

  /** Bake a clip into a horizontal strip, cropped to what the clip covers. Same clip twice = one strip. */
  sheet(id, opts = {}, { fps = 8, scale = 1, frames, paint } = {}) {
    const key = JSON.stringify([id, opts, fps, frames, paint?.name]);
    if (this.sheets.has(key)) return this.sheets.get(key);
    const { meta } = mods.get(id), [w, h] = meta.size, [ox, oy] = meta.origin;
    const list = frames ?? Array.from({ length: Math.max(1, Math.round(meta.duration * fps)) }, (_, i) => ({ t: (i * meta.duration) / Math.max(1, Math.round(meta.duration * fps)) }));
    const shots = list.map(({ t = 0, ...more }) => {
      const c = new Canvas(w, h).stamp(id, ox, oy, { ...opts, ...more }, t);
      return (paint ? paint(c) : c).rgba();
    });
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (const s of shots) for (let i = 0; i < w * h; i++) if (s[i * 4 + 3]) {
      const x = i % w, y = (i / w) | 0;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
    }
    const cw = x1 - x0, ch = y1 - y0, N = shots.length, strip = new Uint8ClampedArray(cw * N * ch * 4);
    shots.forEach((s, f) => {
      for (let y = 0; y < ch; y++) strip.set(s.subarray(((y + y0) * w + x0) * 4, ((y + y0) * w + x1) * 4), (y * cw * N + f * cw) * 4);
    });
    const ref = this.id('s');
    this.defs.push(`<image id="${ref}" width="${cw * N}" height="${ch}" href="${dataUri(cw * N, ch, strip)}"/>`);
    // snapped so every clip repeats a whole number of times in the scene's loop
    const dur = this.loop / Math.max(1, Math.round(this.loop / (frames ? N / fps : meta.duration)));
    if (N > 1) this.css.push(`@keyframes ${ref}{to{transform:translateX(${-cw * N}px)}}.${ref}{animation:${ref} ${n2(dur)}s steps(${N}) infinite}`);
    const out = { ref, cw, ch, N, dur, dx: x0 - ox, dy: y0 - oy };
    this.sheets.set(key, out);
    return out;
  }
  /** Place a clip with its pivot at (x, y). `at` = the scene time its first frame should land on. */
  sprite(id, x, y, { opts, fps, frames, paint, scale = 1, at = 0, cls, attr = '' } = {}) {
    const s = this.sheet(id, opts, { fps, frames, paint });
    const delay = at ? ` style="animation-delay:${n2(at - this.loop)}s"` : '';
    const use = `<use href="#${s.ref}" class="${cls ?? (s.N > 1 ? s.ref : '')}"${delay}/>`;
    return `<svg x="${n2(x + s.dx * scale)}" y="${n2(y + s.dy * scale)}" width="${n2(s.cw * scale)}" height="${n2(s.ch * scale)}" viewBox="0 0 ${s.cw} ${s.ch}"${attr && ` ${attr}`}>${use}</svg>`;
  }

  /** Scene-long keyframes from [[seconds, css], ...]; returns a class name. */
  track(keys, timing = 'linear', loop = this.loop, delay = 0) {
    const k = this.id('k');
    this.css.push(`@keyframes ${k}{${keys.map(([t, css]) => `${n2((Math.min(t, loop) / loop) * 100)}%{${css}}`).join('')}}` +
      `.${k}{animation:${k} ${n2(loop)}s ${timing} ${n2(delay)}s infinite}`);
    return k;
  }
  /** Class that shows something only during [from, to) of the loop. */
  during(from, to, loop = this.loop) {
    const keys = [[0, `opacity:${from <= 0 ? 1 : 0}`]];
    if (from > 0) keys.push([from, 'opacity:1']);
    if (to < loop) keys.push([to, 'opacity:0']);
    return this.track(keys, 'step-end', loop);
  }
  /**
   * A character following a script: [{ id, from, to, x, y, x2, y2, opts, fps }]. Each step is its own clip, shown
   * for its time slot and moved from (x, y) to (x2, y2).
   */
  actor(steps, { still = 0 } = {}) {
    return steps.map((s, i) => {
      const { id, from, to, x, y, x2 = x, y2 = y, opts, fps } = s;
      const show = this.during(from, to);
      const clip = this.sprite(id, x, y, { opts, fps, at: from });
      const moving = x2 !== x || y2 !== y;
      const move = moving ? this.track([[0, 'transform:none'], [from, 'transform:none'], [to, `transform:translate(${n2(x2 - x)}px,${n2(y2 - y)}px)`], [this.loop, `transform:translate(${n2(x2 - x)}px,${n2(y2 - y)}px)`]]) : '';
      return `<g class="${show}" opacity="${i === still ? 1 : 0}">${moving ? `<g class="${move}">${clip}</g>` : clip}</g>`;
    }).join('');
  }

  toString() {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.w} ${this.h}" width="${this.w * 2}" height="${this.h * 2}" role="img" aria-label="${esc(this.title)}">` +
      `<title>${esc(this.title)}</title><style>image,use{image-rendering:pixelated}` +
      `${this.css.join('')}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>` +
      `<defs>${this.defs.join('')}</defs>${this.body.join('')}</svg>\n`;
  }
  save(name) {
    const out = path.join(process.env.FARM_OUT ?? path.join(ROOT, 'assets/farm'), `${name}.svg`), s = this.toString();
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, s);
    console.log(`${name}.svg`.padEnd(24), `${(s.length / 1024).toFixed(0)} KB`);
  }
}
