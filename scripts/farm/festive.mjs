// Hand-drawn extras for the seasons and special days. Everything is original pixel art or a recolored farmfx sprite.
import { Canvas, Glow, C, core, width } from './kit.mjs';
import { event, look, season, snowy } from './season.mjs';

const { hex, rand } = core;
const rgb = (c) => [c & 255, (c >>> 8) & 255, (c >>> 16) & 255, c >>> 24];

/** Repaint the leafy (green or pink) pixels of a canvas with a dark-to-light ramp. */
export function repaint(c, ramp, leafy = ([r, g, b]) => g >= r && g > b) {
  const cols = ramp.map(hex), lum = ([r, g, b]) => r * 0.3 + g * 0.59 + b * 0.11, hits = [];
  c.frame.color.forEach((v, i) => { const p = rgb(v); if (p[3] > 250 && leafy(p)) hits.push([i, lum(p)]); });
  const lo = Math.min(...hits.map((h) => h[1])), hi = Math.max(...hits.map((h) => h[1])) + 1;
  for (const [i, l] of hits) c.frame.color[i] = cols[Math.floor(((l - lo) / (hi - lo)) * cols.length)];
  return c;
}
/** Settle snow on every upward edge, a little deeper on wide roofs. */
export function snowcap(c) {
  const src = c.frame.color.slice(), solid = (x, y) => y >= 0 && src[y * c.w + x] >>> 24 > 250;
  for (let x = 0; x < c.w; x++) for (let y = 1; y < c.h; y++) if (solid(x, y) && !solid(x, y - 1)) {
    const deep = 2 + (rand(x >> 1, y >> 2) > 0.55 ? 1 : 0);
    for (let k = 0; k < deep && y + k < c.h && solid(x, y + k); k++) c.frame.color[(y + k) * c.w + x] = hex(k === deep - 1 ? '#c5d9e6' : '#fafdff');
  }
  return c;
}
/** Lay one canvas over another of the same size, keeping soft shadows. */
export function lay(to, from) {
  const under = to.frame.color;
  from.frame.color.forEach((v, i) => {
    const a = v >>> 24, solid = (v | 0xff000000) >>> 0;
    if (a) under[i] = a === 255 || !under[i] ? v : core.mix(under[i], solid, a / 255);
  });
  return to;
}

/** The big font has no horn for Ơ and Ư, so add it. */
export function vietnamese(c, text, x, y, color, o) {
  for (const ch of text) {
    const plain = ch.normalize('NFD').replace(/\u031b/, '').normalize('NFC'), w = width(ch === ' ' ? ' ' : plain);
    c.text(plain, x, y, color, o);
    if (plain !== ch) c.p.rect(x + w - 1, y - 1, 2, 1, color);
    x += ch === ' ' ? 4 : w + 1;
  }
  return x;
}
export const vietnameseWidth = (text) => [...text].reduce((n, ch) => n + (ch === ' ' ? 4 : width(ch.normalize('NFD').replace(/\u031b/, '').normalize('NFC')) + 1), -1);

// ------------------------------------------------------------------ things falling through the air
export function falling(s, W, H, count = 1) {
  const kinds = {
    winter: { n: 34, colors: ['#ffffff', '#eaf4fb'], time: [9, 14, 21], shape: (x, y, i, k) => (k === 0 ? `M${x} ${y}h2v2h-2z` : `M${x} ${y}h1v1h-1z`) },
    spring: { n: 7, colors: ['#f7b7c5', '#fbd9dc'], time: [13, 18, 24], shape: (x, y, i) => (i % 2 ? `M${x} ${y}h2v1h-2z` : `M${x} ${y}h1v2h-1z`) },
    autumn: { n: 7, colors: ['#d9692e', '#f0ab42'], time: [11, 16, 22], shape: (x, y, i) => (i % 2 ? `M${x} ${y}h2v1h1v1h-2v-1h-1z` : `M${x} ${y}h1v2h1v1h-1v-1h-1z`) },
  };
  kinds.valentine = { n: 8, colors: ['#e0556a', '#f7a3b2'], time: [12, 17, 23], shape: (x, y) => `M${x} ${y}h2v1h1v-1h2v2h-1v1h-1v1h-1v-1h-1v-1h-1z` };
  const kind = kinds[event] ?? kinds[season];
  if (!kind) return '';
  s.css.push(`@keyframes fall{to{transform:translateY(${H}px)}}@keyframes sway{50%{transform:translateX(12px)}}`);
  return kind.time.map((t, k) => {
    let paths = '';
    kind.colors.forEach((color, j) => {
      let d = '';
      for (let i = 0; i < Math.round((kind.n * count) / 2); i++) {
        const x = Math.floor(rand(i, k * 9 + j, 51) * W), y = Math.floor(rand(i, k * 9 + j, 52) * H);
        d += kind.shape(x, y, i, k) + kind.shape(x, y - H, i, k); // drawn twice, so the loop has no seam
      }
      paths += `<path fill="${color}" d="${d}"/>`;
    });
    return `<g style="animation:sway ${5 + k * 2}s ease-in-out infinite"><g style="animation:fall ${t}s linear infinite">${paths}</g></g>`;
  }).join('');
}
/** Leaves or petals already on the ground. */
export function litter(p, W, y0, y1) {
  const colors = { spring: ['#f3aebd', '#fbd9dc'], autumn: ['#c4552b', '#e79a3a', '#8f3b28'] }[season];
  if (colors) for (let i = 0; i < 130; i++) p.rect(rand(i, 61) * W, y0 + rand(i, 62) * (y1 - y0), i % 3 ? 1 : 2, 1, hex(colors[i % colors.length]));
}

// ------------------------------------------------------------------ props
const box = (p, x, y, w, h, body, light, dark) => { p.rect(x - 1, y - 1, w + 2, h + 2, C.ink); p.rect(x, y, w, h, hex(body)); p.rect(x, y, w, 1, hex(light)); p.rect(x, y + h - 1, w, 1, hex(dark)); };
/**
 * A wrapped present seen from above at the scene's 3/4 angle, its front face w by h with the top-left at (x, y):
 * a lit lid, a front, a shaded side, the ribbon running over the lid and round the side, and a bow with two
 * hollow loops, a knot and two tails. body is [lit, base, shade], ribbon [base, shade].
 */
function gift(p, x, y, w, h, body, ribbon) {
  const d = 4, W = w + d + 12, H = h + d + 8, ox = 6, oy = 6, m = Array.from({ length: H }, () => Array(W).fill('.'));
  const put = (i, j, ch) => { if (m[j]?.[i] !== undefined) m[j][i] = ch; };
  const cx = ox + (w >> 1) - 1;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(ox + i, oy + d + j, i === 0 ? 'l' : j === h - 1 ? 's' : 'b');
  for (let k = 1; k <= d; k++) {
    for (let i = 0; i < w; i++) put(ox + i + k - 1, oy + d - k, 'l'); // lid
    for (let j = 0; j < h; j++) put(ox + w - 1 + k, oy + d + j - k + 1, 's'); // side
    put(cx + k - 1, oy + d - k, 'r'); put(cx + k, oy + d - k, 'r'); // ribbon over the lid
    put(ox + w - 1 + k, oy + d + (h >> 1) - k + 1, 'q'); // and round the side
  }
  for (let j = 0; j < h; j++) { put(cx, oy + d + j, 'r'); put(cx + 1, oy + d + j, 'q'); }
  // the bow, centred on the knot at the middle of the lid: two hollow loops, a knot and two tails
  const BOW = ['.rr.....rr.', 'r..r...r..r', 'r..qr.rq..r', '.rrqkkkqrr.', '....rkq....', '...r...r...'];
  BOW.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') put(cx - 4 + i, oy + d - 5 + j, ch); }));
  pixmap(p, m.map((r) => r.join('')), x - ox, y - oy - d, { o: '#2a2133', l: body[0], b: body[1], s: body[2], r: ribbon[0], q: ribbon[1], k: ribbon[1] });
}
function star(p, cx, cy, r, color, tilt = 0) {
  const at = (i) => { const a = -Math.PI / 2 + tilt + (i * Math.PI) / 5, q = i % 2 ? r * 0.42 : r; return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; };
  const pts = Array.from({ length: 10 }, (_, i) => at(i));
  for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    let inside = false;
    for (let i = 0, j = 9; i < 10; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if (yi > y + 0.01 !== yj > y + 0.01 && x < ((xj - xi) * (y + 0.01 - yi)) / (yj - yi) + xi) inside = !inside; }
    if (inside) p.px(x, y, hex(color));
  }
}
function lantern(p, x, y) { // hangs from (x, y)
  p.rect(x, y, 1, 3, C.ink);
  p.rect(x - 4, y + 4, 9, 7, C.ink); p.rect(x - 3, y + 3, 7, 9, C.ink);
  p.rect(x - 3, y + 5, 7, 5, C.red); p.rect(x - 2, y + 4, 5, 7, C.red);
  p.rect(x - 1, y + 4, 1, 7, hex('#f08a5a')); p.rect(x + 2, y + 5, 1, 5, hex('#97303b'));
  p.rect(x - 2, y + 3, 5, 1, C.gold); p.rect(x - 2, y + 11, 5, 1, C.gold);
  p.rect(x, y + 12, 1, 4, C.gold);
}
function pumpkin(p, x, y, r, face) {
  p.ellipse(x, y, r + 1, r * 0.8 + 1, C.ink); p.ellipse(x, y, r, r * 0.8, hex('#e07b28'));
  p.ellipse(x - 1, y, r * 0.45, r * 0.75, hex('#f39a3d')); p.rect(x - r + 2, y - 1, 1, 3, hex('#b45a1e')); p.rect(x + r - 2, y - 1, 1, 3, hex('#b45a1e'));
  p.rect(x - 1, y - r * 0.8 - 3, 2, 3, hex('#4f7a3a'));
  if (face) { const g = hex('#ffe27a'); p.rect(x - 4, y - 3, 2, 2, g); p.rect(x + 2, y - 3, 2, 2, g); p.rect(x - 4, y + 1, 9, 1, g); p.rect(x - 3, y + 2, 2, 1, g); p.rect(x + 1, y + 2, 2, 1, g); }
}

const blink = (s) => { if (!s.css.some((c) => c.includes('.bulb{'))) s.css.push('@keyframes bulb{50%{opacity:.25}}.bulb{animation:bulb 1.6s step-end infinite}'); };
function bulbs(s, points, colors = ['#ff6b5e', '#ffd75e', '#6fd3ff', '#8ee06a']) {
  blink(s);
  return colors.map((c, k) => `<path class="bulb" style="animation-delay:-${(k * 0.4).toFixed(1)}s" fill="${c}" d="${points.filter((_, i) => i % colors.length === k).map(([x, y]) => `M${x} ${y}h2v2h-2z`).join('')}"/>`).join('');
}

const FX = 200, FY = 153; // the open spot by the fence

function flower(p, x, y, h, color) {
  p.rect(x - 1, y - h, 2, h, hex('#3f7a3c')); p.rect(x - 1, y - h, 1, h, hex('#8cc255')); p.rect(x + 1, y - h * 0.5, 3, 1, C.leaf); p.rect(x - 3, y - h * 0.35, 3, 1, C.leaf);
  p.circle(x, y - h, 4.6, C.ink); for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) p.circle(x + dx, y - h + dy, 1.8, hex(color)); p.rect(x - 1, y - h - 1, 2, 2, hex(color === '#f5c93c' ? '#a5642c' : '#ffe27a'));
}
/** Rows of characters as pixels, top-left at (x, y), with a 1 px outline in colors.o around them. */
export function pixmap(p, rows, x, y, colors) {
  const at = (i, j) => rows[j]?.[i] && rows[j][i] !== '.';
  for (let j = -1; j <= rows.length; j++) for (let i = -1; i <= rows[0].length; i++) {
    if (at(i, j)) { const k = colors[rows[j][i]]; p.px(x + i, y + j, typeof k === 'function' ? k(i, j) : hex(k)); }
    else if (colors.o && (at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1))) p.px(x + i, y + j, hex(colors.o));
  }
}
const PINE = { o: '#16232a', 1: '#1d4b3a', 2: '#2b6b48', 3: '#3f8a55', 4: '#6fb26a', b: '#5a3426', c: '#7a4b34', g: '#f2c14e', w: '#f4f8ff', s: '#b9c9e0', y: '#ffd75e', z: '#fff3b0' };
/** A Christmas pine, 39 by 50: three scalloped tiers lit from the left, snow on the lit slopes, a garland and a star. */
function pine() {
  const W = 39, H = 50, cx = 19, m = Array.from({ length: H }, () => Array(W).fill('.'));
  const put = (x, y, ch) => { if (m[y]?.[x] !== undefined) m[y][x] = ch; };
  for (let y = 44; y < H; y++) for (let x = cx - 2; x <= cx + 2; x++) put(x, y, x < cx ? 'c' : 'b');
  const tiers = [[7, 18, 8], [14, 30, 13], [23, 45, 18]];
  tiers.forEach(([top, bottom, half], t) => {
    const hem = (x) => (x - cx + 64 + t * 2) % 5; // where the boughs droop
    for (let y = top; y <= bottom; y++) {
      const w = Math.round(1 + (half - 1) * Math.pow((y - top) / (bottom - top), 0.9));
      for (let x = cx - w; x <= cx + w; x++) {
        const rel = (x - cx) / Math.max(1, w);
        if ((y === bottom && hem(x) > 2) || (y === bottom - 1 && hem(x) > 3 && Math.abs(rel) > 0.2)) continue;
        let ch = y >= bottom - 1 ? (rel < -0.3 ? '3' : '2') : rel < -0.45 ? '4' : rel < 0.25 ? '3' : '2';
        if (t && y < top + 3 && Math.abs(x - cx) < tiers[t - 1][2] - 1) ch = '1'; // shade under the tier above
        if (ch !== '1' && (x * 3 + y * 5) % 11 === 0) ch = { 4: '3', 3: '2', 2: '1' }[ch]; // needles
        put(x, y, ch);
      }
      if (y < top + (bottom - top) * 0.4) { put(cx - w, y, 'w'); if (y > top + 1) put(cx - w + 1, y, 's'); }
    }
    for (let x = cx - half; x <= cx + half; x++) if (m[bottom][x] !== '.' && hem(x) === 1) put(x, bottom - 2, 'w');
    const gy = Math.round(top + (bottom - top) * 0.42), gw = Math.round(1 + (half - 1) * 0.42);
    for (let x = cx - gw; x <= cx + gw + 2; x++) { const v = (x - cx + gw) / (2 * gw + 2); put(x, gy + Math.round(v * 3 + Math.sin(v * Math.PI) * 2.5), 'g'); }
  });
  for (const [x, y] of [[0, 0], [0, 1], [-1, 2], [0, 2], [1, 2], [-3, 2], [-2, 2], [2, 2], [3, 2], [-1, 3], [0, 3], [1, 3], [-2, 4], [-1, 4], [0, 4], [1, 4], [2, 4], [-2, 5], [2, 5]]) put(cx + x, y + 1, 'y');
  put(cx, 3, 'w'); put(cx - 1, 3, 'z');
  return m.map((r) => r.join(''));
}

/** The day's big decoration, standing at (FX, FY). */
export function centerpiece(c, FX, FY) {
  const p = c.p;
  if (event === 'christmas') {
    p.ellipse(FX, FY, 21, 3, hex('#5b7389'), 0.4);
    pixmap(p, pine(), FX - 19, FY - 49, PINE);
    gift(p, FX - 27, FY - 8, 11, 8, ['#e88672', '#c8504f', '#97303b'], ['#ffe28a', '#d9a640']);
    gift(p, FX + 13, FY - 10, 12, 10, ['#8fd0d8', '#4a8fa8', '#326a80'], ['#fff1cf', '#c9b7a0']);
    gift(p, FX - 13, FY - 5, 9, 6, ['#9ccb5c', '#5f9a4c', '#3f7a3c'], ['#e8504f', '#a8343a']);
  }
  if (event === 'tet') {
    // square cakes, a watermelon and lucky envelopes on a red mat
    p.rect(FX - 27, FY - 3, 54, 6, C.ink); p.rect(FX - 26, FY - 2, 52, 4, C.red); p.rect(FX - 26, FY - 2, 52, 1, C.gold);
    for (const [x, y] of [[-22, -12], [-9, -12], [-15, -22]]) { box(p, FX + x, FY + y, 11, 9, '#4f8a43', '#8abf5a', '#35662f'); p.rect(FX + x + 5, FY + y, 1, 9, C.cream); p.rect(FX + x, FY + y + 4, 11, 1, C.cream); }
    p.circle(FX + 11, FY - 8, 7, C.ink); p.circle(FX + 11, FY - 8, 6, hex('#3f7a3c')); for (const k of [-3, 0, 3]) p.rect(FX + 11 + k, FY - 12, 1, 8, hex('#7fb85a'));
    for (const x of [19, 23]) { box(p, FX + x, FY - 12 + (x - 19), 6, 9, '#d8403f', '#f08a78', '#97303b'); p.rect(FX + x + 2, FY - 9 + (x - 19), 2, 2, C.gold); }
  }
  if (event === 'flag') { p.rect(FX - 25, FY - 52, 3, 53, C.ink); p.rect(FX - 24, FY - 51, 1, 51, C.tan); p.circle(FX - 23.5, FY - 53, 2, C.gold); p.rect(FX - 29, FY - 1, 11, 3, C.ink); p.rect(FX - 28, FY - 1, 9, 2, hex('#a9a3ad')); }
  if (event === 'midautumn') for (const [x, y, color] of [[-24, -26, '#d8403f'], [0, -32, '#e6b63c'], [24, -26, '#4f9a5a']]) {
    p.rect(FX + x, FY + y, 1, -y, C.brown);
    p.circle(FX + x, FY + y, 10, C.ink); p.circle(FX + x, FY + y, 9, hex('#ffe9a8')); star(p, FX + x, FY + y, 9.5, '#2a2133'); star(p, FX + x, FY + y, 8.5, color); p.rect(FX + x, FY + y, 1, 1, C.cream);
    p.rect(FX + x - 1, FY + y + 10, 3, 4, hex(color));
  }
  if (event === 'halloween') { pumpkin(p, FX - 18, FY - 6, 8, true); pumpkin(p, FX + 3, FY - 8, 10, true); pumpkin(p, FX + 22, FY - 5, 6, false); }
  if (event === 'valentine') { // a heart of roses on two posts
    for (const x of [-15, 14]) { p.rect(FX + x - 1, FY - 20, 4, 21, C.ink); p.rect(FX + x, FY - 20, 2, 20, C.amber); }
    for (let i = 0; i < 44; i++) { const t = (i / 44) * Math.PI * 2, x = FX + 17 * Math.sin(t) ** 3, y = FY - 26 - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)); p.circle(x, y, 3, C.ink); }
    for (let i = 0; i < 44; i++) { const t = (i / 44) * Math.PI * 2, x = FX + 17 * Math.sin(t) ** 3, y = FY - 26 - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)); p.circle(x, y, 2, hex(['#d8405a', '#f28a9c', '#b82e4a', '#5f9a4c'][i % 4])); }
  }
  if (event === 'women') for (const [x, h, color] of [[-22, 13, '#e0556a'], [-14, 19, '#f5c93c'], [-6, 24, '#e889b0'], [3, 28, '#d8403f'], [11, 23, '#b98ae0'], [19, 18, '#f09a4a'], [26, 12, '#f28a9c']]) flower(p, FX + x, FY, h, color);
  if (event === 'teacher') { // a stack of books, an apple and flowers in a jar
    box(p, FX - 17, FY - 6, 26, 6, '#4a86b8', '#8fc0e0', '#2f5a80'); box(p, FX - 14, FY - 13, 24, 6, '#c8504f', '#e88672', '#97303b'); box(p, FX - 16, FY - 20, 23, 6, '#5f9a4c', '#9ccb5c', '#3f7a3c');
    for (const y of [-5, -12, -19]) p.rect(FX + 4, FY + y, 4, 4, C.cream);
    p.circle(FX - 5, FY - 26, 5, C.ink); p.circle(FX - 5, FY - 26, 4, hex('#d8403f')); p.rect(FX - 7, FY - 28, 2, 2, hex('#f7a08a')); p.rect(FX - 5, FY - 32, 1, 3, C.brown); p.rect(FX - 4, FY - 32, 3, 1, C.green);
    for (const [x, h, color] of [[17, 22, '#f5c93c'], [21, 27, '#e0556a'], [25, 21, '#e889b0']]) flower(p, FX + x, FY - 4, h, color);
    box(p, FX + 16, FY - 10, 11, 10, '#8fd0d8', '#e2f7ff', '#4a8fa8');
  }
  if (event === 'hung') { // a bronze drum between square and round rice cakes
    p.ellipse(FX, FY, 20, 3, hex('#33401f'), 0.4);
    for (let y = 0; y < 22; y++) { const w = y < 7 ? 15 : y < 14 ? 11 : 11 + (y - 14) * 0.6; p.rect(FX - w - 1, FY - 22 + y, 2 * w + 2, 1, C.ink); p.rect(FX - w, FY - 22 + y, 2 * w, 1, hex(y % 4 === 1 ? '#d9b25a' : '#9a6b34')); p.rect(FX - w, FY - 22 + y, 4, 1, hex('#c39348')); }
    p.rect(FX - 16, FY, 32, 1, C.ink); p.ellipse(FX, FY - 23, 17, 6, C.ink); p.ellipse(FX, FY - 23, 16, 5, hex('#c39348')); p.ellipse(FX, FY - 23, 11, 3.4, hex('#8a5c2c')); p.ellipse(FX, FY - 23, 9, 2.6, hex('#d9b25a')); star(p, FX, FY - 23, 4, '#fff1a8');
    box(p, FX - 32, FY - 9, 11, 9, '#4f8a43', '#8abf5a', '#35662f'); p.rect(FX - 27, FY - 9, 1, 9, C.cream); p.rect(FX - 32, FY - 5, 11, 1, C.cream);
    for (const [x, y] of [[26, -3], [26, -7]]) { p.ellipse(FX + x, FY + y, 7, 3.5, C.ink); p.ellipse(FX + x, FY + y, 6, 2.5, hex('#fbf6e6')); }
  }
  if (event === 'easter') for (const [x, y, z, a, b] of [[-20, -7, 6, '#f28a9c', '#fff1cf'], [-6, -9, 8, '#8fd0d8', '#e0556a'], [9, -7, 6, '#f5c93c', '#805e85'], [21, -8, 7, '#b98ae0', '#fff1a8']]) {
    for (const [grow, color] of [[1, C.ink], [0, null]]) for (let k = -z * 1.35 - grow; k <= z + grow; k++) { const q = k < 0 ? k / (z * 1.35 + grow) : k / (z + grow), w = Math.round((z + grow) * Math.sqrt(Math.max(0, 1 - q * q)) * (k < 0 ? 0.94 : 1)); p.rect(FX + x - w, FY + y + k, 2 * w, 1, color ?? hex(Math.abs(Math.round(k)) % 5 < 2 ? b : a)); }
    p.rect(FX + x - z * 0.5, FY + y - z * 0.6, 2, 2, C.white);
    for (const g of [-6, -2, 3, 6]) p.rect(FX + x + g, FY - 3 + (g & 1), 1, 4, C.leaf);
  }
  if (event === 'children') { // a toy cart full of balloons
    for (const [x, y, color] of [[-13, -36, '#d8403f'], [-2, -43, '#f5c93c'], [10, -37, '#4a9ad0'], [-7, -27, '#5fb04c'], [5, -28, '#b98ae0']]) {
      for (let k = 0; k < 24; k++) p.px(FX + Math.round(x + (0 - x) * (k / 24) ** 0.8), FY + Math.round(y + 7 + (-12 - y - 7) * (k / 24)), C.cream);
      p.ellipse(FX + x, FY + y, 7, 8, C.ink); p.ellipse(FX + x, FY + y, 6, 7, hex(color)); p.rect(FX + x - 3, FY + y - 4, 2, 3, C.white); p.rect(FX + x - 1, FY + y + 8, 2, 1, C.ink);
    }
    box(p, FX - 13, FY - 12, 26, 8, '#c8504f', '#e88672', '#97303b'); for (const x of [-8, 8]) { p.circle(FX + x, FY - 3, 4, C.ink); p.circle(FX + x, FY - 3, 2.4, C.gold); }
  }
  if (event === 'programmer') { // an old computer on a stump
    box(p, FX - 19, FY - 7, 38, 7, '#7a4b34', '#a5744c', '#5a3d3a');
    box(p, FX - 16, FY - 36, 32, 25, '#d9cfb8', '#fff6e0', '#a99f8a'); p.rect(FX - 13, FY - 33, 26, 18, C.ink); p.rect(FX - 12, FY - 32, 24, 16, hex('#10261c'));
    c.text('256', FX - 8, FY - 28, hex('#7dff9a')); p.rect(FX - 8, FY - 19, 5, 1, hex('#7dff9a'));
    box(p, FX - 14, FY - 10, 28, 3, '#d9cfb8', '#fff6e0', '#a99f8a'); for (let i = 0; i < 9; i++) p.rect(FX - 13 + i * 3, FY - 9, 2, 1, C.soft);
  }
}

/** Things standing in the yard, drawn into the land so night falls on them too. */
export function yard(c) {
  centerpiece(c, FX, FY);
  const p = c.p;
  if (snowy) { // a snowman beside the road
    const x = 326, y = 204, white = hex('#fbfdff'), blue = hex('#c2d6e4');
    p.ellipse(x, y + 1, 11, 2.5, hex('#5b7389'), 0.4);
    for (const [dy, r] of [[-6, 8], [-17, 6]]) { p.circle(x, y + dy, r + 1, C.ink); p.circle(x, y + dy, r, blue); p.circle(x - 1, y + dy - 1, r - 1.2, white); }
    p.rect(x - 5, y - 13, 11, 2, C.red); p.rect(x + 3, y - 12, 2, 6, C.red);
    p.rect(x - 3, y - 19, 1, 2, C.ink); p.rect(x + 2, y - 19, 1, 2, C.ink); p.rect(x, y - 17, 4, 1, hex('#f08a3c'));
    p.rect(x, y - 8, 1, 1, C.ink); p.rect(x, y - 5, 1, 1, C.ink);
    p.rect(x - 6, y - 24, 13, 1, C.ink); p.rect(x - 4, y - 30, 9, 6, C.ink); p.rect(x - 4, y - 26, 9, 1, C.red);
    p.rect(x - 14, y - 11, 6, 1, C.brown); p.rect(x - 14, y - 13, 1, 2, C.brown); p.rect(x + 9, y - 12, 6, 1, C.brown); p.rect(x + 14, y - 14, 1, 2, C.brown);
  }
  if (event === 'halloween') { pumpkin(p, 336, 200, 8, true); pumpkin(p, 352, 203, 5, false); }
  if (event === 'tet' || event === 'midautumn') for (const x of [34, 91]) lantern(p, x, 128);
}

/** Vietnam's flag on the pole that centerpiece() draws at (FX, FY). */
export function wavingFlag(s, FX, FY) {
  const w = 42, h = 28, flag = new Canvas(w, h);
  flag.p.rect(0, 0, w, h, hex('#d8302f')); star(flag.p, w / 2, h / 2 + 1, 9, '#ffe14a');
  const frames = Array.from({ length: 6 }, (_, f) => {
    const c = new Canvas(w + 2, h + 6);
    for (let x = 0; x < w; x++) {
      const wave = Math.sin(x / 6 - (f / 6) * Math.PI * 2) * Math.min(1, x / 12), dy = 3 + Math.round(wave * 1.8);
      for (let y = -1; y <= h; y++) c.p.px(x, y + dy, y < 0 || y === h || x === w - 1 ? C.ink : core.mix(flag.frame.color[y * w + x], wave > 0.35 ? hex('#ffffff') : hex('#5a1020'), Math.abs(wave) > 0.35 ? 0.14 : 0));
    }
    return c;
  });
  const out = frames.map((c, i) => `<g opacity="${i ? 0 : 1}" style="animation:flag 1.2s step-end ${(i * 0.2 - 1.2).toFixed(1)}s infinite">${s.img(c, FX - 22, FY - 53)}</g>`).join('');
  s.css.push('@keyframes flag{0%{opacity:1}16.67%,100%{opacity:0}}');
  return out;
}
export const treeLights = (s, x, y) => bulbs(s, [[-3, -38], [2, -36], [-4, -30], [4, -32], [-1, -27], [-8, -23], [-3, -20], [7, -21], [8, -17], [-11, -12], [-6, -9], [2, -12], [9, -8], [12, -11]].map(([dx, dy]) => [x + dx, y + dy]));

/** Small moving parts in front of the land. */
export function lively(s) {
  let out = '';
  const roof = [[38, 126], [43, 122], [48, 118], [53, 114], [58, 110], [64, 110], [69, 113], [74, 117], [79, 121], [84, 125]];
  if (event === 'christmas' || event === 'newyear') out += bulbs(s, roof);
  if (event === 'christmas') out += treeLights(s, FX, FY);
  if (event === 'flag') out += wavingFlag(s, FX, FY);
  return out;
}

/** Shown in the night sky, behind the land. `at` gives a class visible from..to seconds. */
export function nightSky(s, W, NIGHT, DAWN) {
  let out = '';
  if (['newyear', 'tet', 'flag'].includes(event)) {
    s.css.push('@keyframes burst{0%{transform:scale(.05);opacity:1}35%{transform:scale(.85);opacity:1}70%{transform:scale(1) translateY(3px);opacity:.8}100%{transform:scale(1.02) translateY(9px);opacity:0}}');
    const colors = [['#ff6b5e', '#ffd0a8'], ['#ffd75e', '#fff6d0'], ['#6fd3ff', '#e2f7ff'], ['#c98bff', '#f3dcff'], ['#8ee06a', '#efffd8']];
    for (let i = 0; i < 9; i++) {
      const x = [48, 372, 96, 330, 26, 396, 210, 70, 356][i], y = [44, 38, 76, 78, 84, 70, 86, 18, 16][i], [a, b] = colors[i % 5], r = 17 + (i % 3) * 4;
      const ring = (q, n, z) => Array.from({ length: n }, (_, k) => { const t = (k / n) * Math.PI * 2 + i; return `M${Math.round(Math.cos(t) * q)} ${Math.round(Math.sin(t) * q)}h${z}v${z}h-${z}z`; }).join('');
      const t0 = NIGHT - 0.6 + i * 0.55, show = s.during(t0, Math.min(t0 + 1.6, DAWN + 0.4));
      const pop = s.track([[0, 'transform:scale(.05);opacity:0'], [t0, 'transform:scale(.05);opacity:1'], [t0 + 0.5, 'transform:scale(.85);opacity:1'], [t0 + 1.1, 'transform:scale(1) translateY(3px);opacity:.8'], [t0 + 1.6, 'transform:scale(1.03) translateY(9px);opacity:0'], [s.loop, 'transform:scale(1.03);opacity:0']]);
      out += `<g class="${show}" opacity="0"><g transform="translate(${x} ${y})"><g class="${pop}"><path fill="${a}" d="${ring(r, 14, 2)}${ring(r * 0.7, 10, 1)}"/><path fill="${b}" d="${ring(r * 0.42, 8, 1)}M0 0h1v1h-1z"/></g></g></g>`;
    }
  }
  if (event === 'christmas') { // a sleigh crosses the moonlit sky
    const c = new Canvas(74, 20), p = c.p, k = hex('#c39a72'), red = hex('#c8504f'), deer = (x, y) => { p.rect(x, y + 5, 9, 3, k); p.rect(x + 8, y + 2, 3, 4, k); p.rect(x + 10, y + 3, 2, 1, k); p.rect(x + 8, y - 1, 1, 3, k); p.rect(x + 10, y - 1, 1, 3, k); p.rect(x + 7, y, 1, 1, k); p.rect(x + 11, y, 1, 1, k); for (const [dx, dy] of [[0, 8], [2, 8], [7, 8], [9, 7]]) p.rect(x + dx, y + dy, 1, 3, k); };
    deer(58, 1); deer(42, 3); p.rect(24, 9, 34, 1, C.gold);
    p.rect(4, 8, 20, 6, red); p.rect(2, 4, 3, 7, red); p.rect(22, 6, 3, 4, red); p.rect(4, 8, 20, 1, C.gold); p.rect(3, 16, 24, 1, k); p.rect(26, 14, 2, 2, k); p.rect(8, 14, 1, 2, k); p.rect(20, 14, 1, 2, k);
    p.rect(15, 2, 5, 6, hex('#e0605c')); p.rect(16, 3, 3, 2, C.cream); p.rect(15, 0, 4, 2, hex('#c8504f')); p.rect(14, 0, 1, 1, C.cream);
    p.circle(8, 5, 4, hex('#7a4b34')); p.rect(69, 3, 1, 1, hex('#ff5a4a'));
    const fly = s.track([[0, 'transform:translate(-80px,74px)'], [NIGHT, 'transform:translate(-80px,74px)'], [(NIGHT + DAWN) / 2, `transform:translate(${W / 2 - 30}px,58px)`], [DAWN, `transform:translate(${W + 10}px,54px)`], [s.loop, `transform:translate(${W + 10}px,54px)`]]);
    out += `<g class="${fly}" transform="translate(-80 74)">${s.img(c)}</g>`;
  }
  if (event === 'halloween') {
    s.css.push('@keyframes wing{50%{opacity:0}}.w1{animation:wing .36s step-end infinite}.w2{animation:wing .36s step-end -.18s infinite}');
    for (const [i, [y, z]] of [[44, 0], [78, 1.1], [30, 2], [88, 2.8]].entries()) {
      const fly = s.track([[0, `transform:translate(${W}px,${y}px)`], [NIGHT - 1 + z, `transform:translate(${W}px,${y}px)`], [NIGHT + 0.8 + z, `transform:translate(${W / 2}px,${y - 14 + i * 6}px)`], [NIGHT + 2.6 + z, `transform:translate(-20px,${y + 6}px)`], [s.loop, `transform:translate(-20px,${y + 6}px)`]]);
      out += `<g class="${fly}" transform="translate(${W} ${y})" fill="#0b0716"><path d="M6 2h1v1h1v-1h1v4h-3z"/><path class="w1" d="M0 0h2v1h2v1h2v2h-2v-1h-2v-1h-2zM15 0h-2v1h-2v1h-2v2h2v-1h2v-1h2z"/><path class="w2" d="M1 6h2v-2h3v-1h-2v0h-3zM14 6h-2v-2h-3v-1h2v0h3z"/></g>`;
    }
  }
  return out;
}

/** Glows that switch on with the lamps: pools go on g (a Glow), anything solid on the canvas c. */
export function glows(g, c) {
  const glow = (x, y, r, color) => g.add(x, y, r, color);
  if (event === 'christmas') { glow(FX, FY - 46, 10, '#ffe28a'); glow(FX, FY - 22, 26, '#ffd27a'); }
  if (event === 'tet' || event === 'midautumn') for (const x of [34, 91]) glow(x, 135, 12, '#ff8a4a');
  if (event === 'midautumn') for (const [x, y] of [[-24, -26], [0, -32], [24, -26]]) glow(FX + x, FY + y, 17, '#ffd27a');
  if (event === 'halloween') for (const [x, y, r] of [[FX - 18, FY - 6, 14], [FX + 3, FY - 8, 17], [336, 200, 14]]) { glow(x, y, r, '#ffa03a'); const k = hex('#ffe27a'), p = c.p; p.rect(x - 4, y - 3, 2, 2, k); p.rect(x + 2, y - 3, 2, 2, k); p.rect(x - 4, y + 1, 9, 1, k); }
}

/** The centerpiece under its own spotlight, once the farmer has gone home: { c, glow }. */
export function spotlight() {
  if (!event || event === 'newyear') return null;
  const c = new Canvas(420, 210), glow = new Glow(420, 210, [[1, 0.1], [0.66, 0.12]]);
  if (event !== 'christmas' && event !== 'midautumn' && event !== 'halloween') glow.add(FX, FY - 16, 36, '#ffe08a', 30);
  centerpiece(c, FX, FY);
  return { c, glow };
}

/** A Santa hat for the first letter of the name. */
export function hat() {
  const c = new Canvas(24, 16), p = c.p;
  for (let y = 0; y < 9; y++) { const w = 3 + y * 1.5; p.rect(10 - w / 2 - 1 + (8 - y) * 0.6, y + 2, w + 2, 1, C.ink); p.rect(10 - w / 2 + (8 - y) * 0.6, y + 2, w, 1, C.red); }
  p.rect(1, 10, 19, 5, C.ink); p.rect(2, 11, 17, 3, hex('#fbfdff')); p.circle(17, 3.5, 3, C.ink); p.circle(17, 3.5, 2, hex('#fbfdff'));
  return c;
}

// ------------------------------------------------------------------ trimming for the panels under the banner
/** Snow lying along an edge, with a few icicles. */
function drift(p, x, y, w) {
  for (let i = 0; i < w; i++) {
    const edge = Math.min(i, w - 1 - i), up = Math.min(edge, 1 + Math.round(1.1 + 1.3 * core.noise2((x + i) / 9, y, 5))), down = 1 + Math.round(1 + core.noise2((x + i) / 5, y, 8));
    p.rect(x + i, y - up, 1, up + down, hex('#fafdff')); p.rect(x + i, y - up, 1, 1, hex('#8fb2cb')); // a rim, so snow still shows on GitHub's white theme
    p.rect(x + i, y + down, 1, 1, hex('#b5cfe0'));
    if (i % 23 === 11 && edge > 6) { const len = 2 + Math.floor(rand(x + i, y, 71) * 4); p.rect(x + i, y + down + 1, 1, len, hex('#dcedf7')); }
  }
}
/** Petals, leaves or a flowering vine resting on an edge. */
function sprigs(p, x, y, w) {
  const tones = { spring: ['#f3aebd', '#fbd9dc', '#d97f98'], autumn: ['#c4552b', '#e79a3a', '#8f3b28'], summer: ['#5f9a4c', '#9ccb5c', '#ffe27a'] }[season].map(hex);
  for (let i = 0; i < w / 9; i++) {
    const at = x + Math.floor(rand(i, x, 81) * (w - 4)), k = Math.floor(rand(i, x, 82) * 3), dy = Math.floor(rand(i, x, 83) * 3) - 1;
    p.rect(at, y + dy, 3, 2, tones[k]); p.px(at + 1, y + dy - 1, tones[(k + 1) % 3]); p.px(at + 3, y + dy + 1, tones[k]);
  }
}
const ORNAMENTS = {
  tet: (p, x, y, i) => { if (i % 2) { for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) p.rect(x + dx - 1, y + 3 + dy - 1, 2, 2, hex('#f5c93c')); p.rect(x - 1, y + 2, 2, 2, C.red); } else { p.rect(x - 3, y + 1, 6, 6, C.ink); p.rect(x - 2, y + 1, 4, 5, C.red); p.rect(x - 1, y + 1, 1, 5, hex('#f08a5a')); p.rect(x - 1, y + 7, 2, 2, C.gold); } },
  midautumn: (p, x, y, i) => star(p, x, y + 4, 5, ['#d8403f', '#e6a02c', '#4f9a5a'][i % 3]),
  flag: (p, x, y) => { p.rect(x - 5, y, 11, 8, C.ink); p.rect(x - 4, y, 9, 7, hex('#d8302f')); star(p, x, y + 3.5, 3, '#ffe14a'); },
  hung: (p, x, y, i) => { for (let k = 0; k < 7; k++) p.rect(x - 4 + k / 2, y + k, 8 - k, 1, hex(['#c8504f', '#ebbd58'][i % 2])); },
  halloween: (p, x, y, i) => { if (i % 2) for (let k = 0; k < 7; k++) p.rect(x - 4 + k / 2, y + k, 8 - k, 1, C.ink); else { p.ellipse(x, y + 4, 4.5, 3.6, hex('#e07b28')); p.rect(x - 1, y, 2, 1, C.green); p.rect(x - 2, y + 3, 1, 1, C.ink); p.rect(x + 1, y + 3, 1, 1, C.ink); p.rect(x - 1, y + 5, 2, 1, C.ink); } },
  valentine: (p, x, y, i) => { const k = hex(['#d8405a', '#f28a9c'][i % 2]); p.rect(x - 3, y + 1, 3, 3, k); p.rect(x + 1, y + 1, 3, 3, k); p.rect(x - 2, y + 2, 5, 3, k); p.rect(x - 1, y + 5, 3, 1, k); p.rect(x, y + 6, 1, 1, k); },
  women: (p, x, y, i) => { const k = hex(['#e0556a', '#f5a03c', '#b98ae0'][i % 3]); for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) p.rect(x + dx - 1, y + 3 + dy - 1, 2, 2, k); p.rect(x - 1, y + 2, 2, 2, C.gold); },
  easter: (p, x, y, i) => { p.ellipse(x, y + 4, 3.2, 4, hex(['#f28a9c', '#8fd0d8', '#f5c93c', '#b98ae0'][i % 4])); p.rect(x - 2, y + 3, 5, 1, C.white); },
  children: (p, x, y, i) => { p.ellipse(x, y + 4, 3.4, 4, hex(['#d8403f', '#f5c93c', '#4a9ad0', '#5fb04c'][i % 4])); p.rect(x - 2, y + 2, 1, 2, C.white); },
  programmer: (p, x, y, i) => { p.rect(x - 5, y, 10, 9, C.ink); p.rect(x - 4, y + 1, 8, 7, hex('#10261c')); p.text(String([1, 0, 0, 1, 0][i % 5]), x - 1, y + 2, hex('#7dff9a'), { font: 'mini' }); },
  teacher: (p, x, y, i) => { p.rect(x - 4, y, 8, 8, C.ink); p.rect(x - 3, y + 1, 6, 6, hex(['#4a86b8', '#c8504f', '#5f9a4c'][i % 3])); p.rect(x + 2, y + 1, 1, 6, C.cream); },
};
/** Dress the top edge of a panel for the season and hang the day's garland from it. Returns moving parts. */
export function trim(s, c, x, y, w, { hang = [x + 12, x + w - 12], gap = 22, edge = true } = {}) {
  const p = c.p;
  let out = '';
  if (event && hang) {
    const [a, b] = hang, n = Math.max(1, Math.round((b - a) / (gap * 2))), span = (b - a) / n, lights = event === 'christmas' || event === 'newyear', at = [];
    const string = (px) => y + 2 + Math.round(2 * (1 - (((px - a) % span) / span * 2 - 1) ** 2));
    for (let px = Math.round(a); px < b; px++) p.rect(px, string(px), 1, 1, hex(lights ? '#2f6b48' : '#5a3d3a'));
    const step = lights ? 9 : gap;
    for (let i = 0, px = Math.round(a + step / 2); px < b - 3; px += step, i++) { if (lights) at.push([px, string(px) + 1]); else ORNAMENTS[event]?.(p, px, string(px) + 1, i); }
    if (lights) out = bulbs(s, at);
  }
  if (edge) (snowy ? drift : sprigs)(p, x, y, w);
  return out;
}
