import { Canvas, Glow, Svg, C, core, use, panel, inset, tab, width, wrapText } from './kit.mjs';
import { event, grass, line as hello, look, season, snowy } from './season.mjs';
import { centerpiece, falling, lay, pixmap, repaint, snowcap, treeLights, trim, wavingFlag } from './festive.mjs';
import { NAME, DIALOGUE, INVENTORY, QUESTS, BUTTONS } from './content.mjs';

const { hex, rand } = core;
const W = 420;
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
const turf = { winter: ['#dbe8ef', '#fafdff'], autumn: ['#94803f', '#c9ab58'] }[season]?.map(hex) ?? [C.green, C.leaf];
const PLAYER = ['player/idle', 'player/walk', 'player/celebration', 'player/sleeping'];

// ------------------------------------------------------------------ dialogue: five pages, typed out
export async function dialogue() {
  await use(...PLAYER);
  const LINES = hello ? [hello, ...DIALOGUE] : DIALOGUE;
  const H = 72, PAGE = 5.5, s = new Svg(W, H, `Dialogue box. ${LINES.join(' ')}`, LINES.length * PAGE);
  const c = new Canvas(W, H);
  panel(c.p, 0, 6, W, H - 6);
  c.p.rect(9, 15, 54, 48, C.brown);
  c.p.rect(10, 16, 52, 46, C.sky);
  c.p.rect(10, 50, 52, 12, turf[0]);
  c.p.rect(10, 50, 52, 1, turf[1]);
  const deco = trim(s, c, 4, 6, W - 8, { hang: [128, W - 12] });
  tab(c.p, 70, 0, 'HOÀNG');
  s.add(s.img(c), deco, `<svg x="10" y="16" width="52" height="46" viewBox="0 0 52 46">${s.sprite('player/idle', 26, 62, { scale: 2, fps: 6 })}${falling(s, 52, 46, 0.35)}</svg>`);
  LINES.forEach((line, i) => {
    const t = i * PAGE, rows = wrapText(line, W - 92);
    if (rows.length > 3) throw new Error(`Dialogue line ${i + 1} is too long`);
    let at = t + 0.2, body = '';
    rows.forEach((row, r) => {
      const w = width(row), k = new Canvas(w + 1, 12), end = at + row.length * 0.026;
      k.text(row, 0, 4, C.ink);
      // the reveal edge advances letter by letter
      const type = s.track([[0, 'clip-path:inset(0 100% 0 0)'], [at, `clip-path:inset(0 100% 0 0);animation-timing-function:steps(${row.length})`], [end, 'clip-path:inset(0)'], [s.loop, 'clip-path:inset(0)']]);
      body += `<g class="${type}">${s.img(k, 72, 19 + r * 13)}</g>`;
      at = end;
    });
    s.add(`<g class="${s.during(t, t + PAGE)}" opacity="${i ? 0 : 1}">${body}</g>`);
  });
  s.css.push('@keyframes nod{50%{transform:translateY(2px)}}.nod{animation:nod .8s step-end infinite}');
  s.add(`<path class="nod" fill="#c8504f" d="M402 59h7v1h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1z"/>`);
  s.save('dialogue');
}

// ------------------------------------------------------------------ status: numbers from GitHub
function bar(s, c, x, y, w, ratio, color, light, delay) {
  c.p.rect(x, y, w, 9, C.ink);
  c.p.rect(x + 1, y + 1, w - 2, 7, C.plum);
  const fill = Math.max(1, Math.round((w - 2) * Math.min(1, ratio))), k = new Canvas(fill, 7);
  k.p.rect(0, 0, fill, 7, color);
  k.p.rect(0, 0, fill, 2, light);
  for (let i = 9; i < fill; i += 10) k.p.rect(i, 0, 1, 7, C.plum, 1);
  const grow = s.id('g');
  s.css.push(`@keyframes ${grow}{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}}.${grow}{animation:${grow} 1.4s steps(24) ${delay}s backwards}`);
  return `<g class="${grow}">${s.img(k, x + 1, y + 1)}</g>`;
}

export async function status(d) {
  await use(...PLAYER, 'items/special/coin', 'items/gems/ruby', 'items/special/treasure-map', 'items/consumables/luck-potion', 'items/raw/wood');
  // level n needs 25·n² contributions in total
  const level = Math.max(1, Math.floor(Math.sqrt(d.total / 25))), floor = 25 * level ** 2, next = 25 * (level + 1) ** 2;
  const H = 158, s = new Svg(W, H, `Character status: ${NAME}, level ${level}, ${d.total} contributions, streak ${d.streak} days, best ${d.longest} days.`, 18);
  const c = new Canvas(W, H);
  panel(c.p, 0, 7, W, H - 7);
  const deco = trim(s, c, 4, 7, W - 8, { hang: [78, W - 12] });
  tab(c.p, 14, 0, 'STATUS');

  inset(c.p, 12, 22, 84, 84, C.sky);
  c.p.rect(13, 84, 82, 21, turf[0]);
  c.p.rect(13, 84, 82, 1, turf[1]);
  for (let i = 0; i < 9; i++) c.p.rect(18 + i * 9 - (i % 2) * 3, 90 + (i * 5) % 12, 2, 1, turf[1]);
  c.text(`LV ${level}`, 54, 112, C.red, { align: 'center' });
  const live = [`<svg x="13" y="23" width="82" height="82" viewBox="0 0 82 82">${s.actor([
    { id: 'player/idle', from: 0, to: 12, x: 0, y: 0, fps: 6 }, { id: 'player/celebration', from: 12, to: 18, x: 0, y: 0, fps: 12 }])}</svg>`.replace('viewBox="0 0 82 82"', 'viewBox="-20.5 -32 41 41"')];
  live.push(bar(s, c, 12, 122, 84, (d.total - floor) / (next - floor), C.gold, hex('#ffe68c'), 0.2));
  c.text(`${fmt(next - d.total)} XP TO LV ${level + 1}`, 54, 136, C.soft, { font: 'mid', align: 'center' });

  const X = 108;
  const rows = [['NAME', NAME], ['CLASS', 'SOFTWARE ENGINEER'], ['HOME', 'DA NANG, VIETNAM'], ['GUILD', 'DUT, INFORMATION TECH']];
  rows.forEach(([k, v], i) => {
    const y = 26 + i * 14;
    c.text(k, X, y, C.soft).text(v, X + 40, y, C.ink);
    for (let x = X; x < X + 172; x += 3) c.p.rect(x, y + 10, 1, 1, C.tan);
  });
  c.text('HP', X, 86, C.red);
  live.push(bar(s, c, X + 16, 85, 92, d.longest ? d.streak / d.longest : 0, C.red, hex('#f08a78'), 0.5));
  c.text(`STREAK ${d.streak}/${d.longest}`, X + 113, 87, C.brown, { font: 'mid' });
  c.text('MP', X, 100, C.blue);
  live.push(bar(s, c, X + 16, 99, 92, d.active30 / 30, C.blue, C.sky, 0.8));
  c.text(`ACTIVE ${d.active30}/30`, X + 113, 101, C.brown, { font: 'mid' });

  // skills: commits by each repo's main language
  c.p.rect(290, 24, 1, 88, C.tan);
  c.text('FIELD SKILLS', 298, 26, C.brown);
  const top = d.languages.slice(0, 5), max = top[0]?.[1] ?? 1;
  const tone = { JavaScript: '#e0b13c', TypeScript: '#4a86b8', Python: '#5f9a4c', 'C++': '#b85a86', 'Jupyter Notebook': '#de7b3c', HTML: '#c8504f' };
  top.forEach(([lang, n], i) => {
    const y = 38 + i * 15;
    c.text(lang === 'Jupyter Notebook' ? 'NOTEBOOK' : lang, 298, y, C.ink, { font: 'mid' });
    c.text(`${n}`, 408, y, C.soft, { font: 'mid', align: 'right' });
    c.p.rect(298, y + 8, 110, 4, C.ink);
    c.p.rect(299, y + 9, 108, 2, C.plum);
    const w = Math.max(2, Math.round((108 * n) / max)), k = new Canvas(w, 2), g = s.id('g');
    k.p.rect(0, 0, w, 2, hex(tone[lang] ?? '#805e85'));
    s.css.push(`@keyframes ${g}{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}}.${g}{animation:${g} 1.2s steps(20) ${0.4 + i * 0.2}s backwards}`);
    live.push(`<g class="${g}">${s.img(k, 299, y + 9)}</g>`);
  });

  const chips = [['items/special/coin', d.total, 'CONTRIBS'], ['items/gems/ruby', d.prs, 'PULL REQS'], ['items/special/treasure-map', d.repoCount, 'REPOS'], ['items/consumables/luck-potion', d.year, 'LAST YEAR']];
  chips.forEach(([icon, n, label], i) => {
    const x = X + i * 76;
    inset(c.p, x, 119, 72, 25);
    c.text(fmt(n), x + 21, 123, C.ink).text(label, x + 21, 134, C.brown, { font: 'mid' });
    live.push(`<g class="bob" style="animation-delay:-${i * 0.4}s">${s.sprite(icon, x + 11, 131, { fps: 6 })}</g>`);
  });
  s.css.push('@keyframes bob{50%{transform:translateY(-1px)}}.bob{animation:bob 1.6s step-end infinite}');
  s.add(s.img(c), deco, ...live, `<svg x="13" y="23" width="82" height="82" viewBox="0 0 82 82">${falling(s, 82, 82, 0.4)}</svg>`);
  s.save('status');
}

// ------------------------------------------------------------------ inventory: the cursor walks the tech stack
export async function inventory() {
  await use(...INVENTORY.map(([, id]) => id));
  const COLS = 9, CW = 44, CH = 47, STEP = 2, H = 144, s = new Svg(W, H, `Inventory: ${INVENTORY.map(([n]) => n).join(', ')}`, INVENTORY.length * STEP);
  const c = new Canvas(W, H), cells = INVENTORY.map((_, i) => [12 + (i % COLS) * CW, 21 + Math.floor(i / COLS) * CH]);
  panel(c.p, 0, 7, W, H - 7);
  const deco = trim(s, c, 4, 7, W - 8, { hang: [98, W - 12] });
  tab(c.p, 14, 0, 'INVENTORY');
  inset(c.p, 12, 116, W - 24, 18, C.cream);
  for (const [i, [x, y]] of cells.entries()) {
    c.p.rect(x + 5, y, 34, 34, C.ink);
    c.p.rect(x + 6, y + 1, 32, 32, C.rose);
    c.p.rect(x + 7, y + 2, 30, 30, C.mauve);
    c.p.rect(x + 7, y + 2, 30, 1, C.plum);
    c.text(INVENTORY[i][0], x + 22, y + 37, C.brown, { font: 'mid', align: 'center' });
  }
  s.add(s.img(c), deco);
  INVENTORY.forEach(([, id, note], i) => {
    const [x, y] = cells[i], t = i * STEP, big = id.startsWith('objects/') || id.startsWith('weapons/');
    // center the icon on what it actually draws
    const k = s.sheet(id, {}, { frames: [{ t: 0 }] }), z = big ? 1 : 2;
    const icon = s.sprite(id, x + 22 - (k.dx + k.cw / 2) * z, y + 17 - (k.dy + k.ch / 2) * z, { frames: [{ t: 0 }], scale: z });
    const hop = s.track([[0, 'transform:none'], [t, 'transform:none'], [t + 0.15, 'transform:translateY(-4px)'], [t + 0.3, 'transform:none'], [t + 0.42, 'transform:translateY(-2px)'], [t + 0.54, 'transform:none'], [s.loop, 'transform:none']], 'ease-out');
    s.add(`<g class="${hop}">${icon}</g>`);
    const line = new Canvas(W - 36, 12);
    if (width(note) > line.w) throw new Error(`Inventory note too long: ${note}`);
    line.text(note, 0, 3, C.ink);
    s.add(`<g class="${s.during(t, t + STEP)}" opacity="${i ? 0 : 1}">${s.img(line, 20, 119)}</g>`);
  });
  const move = s.track(cells.map(([x, y], i) => [i * STEP, `transform:translate(${x - 12}px,${y - 21}px)`]), 'step-end');
  s.css.push('@keyframes pulse{50%{opacity:.55}}.pulse{animation:pulse .7s step-end infinite}');
  const cur = new Canvas(40, 40);
  for (const [ax, ay, dx, dy] of [[0, 0, 1, 1], [39, 0, -1, 1], [0, 39, 1, -1], [39, 39, -1, -1]]) {
    for (let k = 0; k < 10; k++) for (let q = 0; q < 3; q++) {
      const col = q === 1 && k > 0 && k < 9 ? C.gold : C.ink;
      cur.p.px(ax + dx * k, ay + dy * q, col);
      cur.p.px(ax + dx * q, ay + dy * k, q === 1 && k > 0 && k < 9 ? C.gold : C.ink);
    }
    cur.p.px(ax + dx, ay + dy, C.gold);
    for (let k = 1; k < 9; k++) { cur.p.px(ax + dx * k, ay + dy, C.gold); cur.p.px(ax + dx, ay + dy * k, C.gold); }
  }
  s.add(`<g class="${move}"><g class="pulse">${s.img(cur, 14, 18)}</g></g>`);
  s.save('inventory');
}

// ------------------------------------------------------------------ quests: one linked card per repo
export async function quests(d) {
  await use(...QUESTS.map((q) => q.building), 'objects/quest-board', 'ui/quest-marker', 'tiles/grass', 'items/special/coin');
  const head = new Svg(W, 26, 'Quest board: featured projects', 12), hc = new Canvas(W, 26);
  hc.p.rect(0, 12, W, 2, C.ink);
  hc.p.rect(0, 12, W, 1, C.amber);
  const tw = width('QUEST BOARD') + 16, tx = Math.round((W - tw) / 2);
  const left = trim(head, hc, 0, 12, tx - 34, { hang: [6, tx - 40] }), right = trim(head, hc, tx + tw + 34, 12, W - tx - tw - 34, { hang: [tx + tw + 40, W - 6] });
  hc.p.rect(tx - 6, 4, tw + 12, 19, C.ink);
  hc.p.rect(tx - 5, 5, tw + 10, 17, C.brown);
  tab(hc.p, tx, 6, 'QUEST BOARD');
  head.css.push('@keyframes bob{50%{transform:translateY(-2px)}}.bob{animation:bob 1s step-end infinite}');
  head.add(head.img(hc), left, right, ...[tx - 22, tx + tw + 22].map((x) => `<g class="bob">${head.sprite('ui/quest-marker', x, 13, { fps: 6 })}</g>`));
  head.save('quests');

  const CW = 206, CH = 96;
  for (const [i, q] of QUESTS.entries()) {
    const r = d.repos[q.repo];
    if (!r) throw new Error(`Repo not found: ${q.repo}`);
    const rank = r.commits >= 100 ? 'S' : r.commits >= 25 ? 'A' : r.commits >= 12 ? 'B' : 'C';
    const s = new Svg(CW, CH, `${q.repo}: ${q.text} ${r.language}, ${r.commits} commits.`, 12), c = new Canvas(CW, CH);
    panel(c.p, 0, 0, CW, CH);
    inset(c.p, 8, 8, 78, 80, C.sky);
    for (let y = 0; y < 2; y++) for (let x = 0; x < 5; x++) {
      const g = new Canvas(16, 16).stamp('tiles/grass', 8, 12, { tileX: x + i * 7, tileY: y, ...grass });
      for (let k = 0; k < 256; k++) { const px = 9 + x * 16 + (k % 16), py = 66 + y * 16 + ((k / 16) | 0); if (px < 85 && py < 87) c.p.put(px, py, g.frame.color[k]); }
    }
    const deco = trim(s, c, 9, 9, 76, { hang: [9, 85], gap: 19, edge: false }); trim(s, c, 3, 1, CW - 6, { hang: null });
    if (!event) { c.p.circle(20, 20, 4, C.cream); c.p.circle(26, 21, 5, C.cream); c.p.circle(33, 21, 3.5, C.cream); }
    const title = (q.title ?? q.repo).replaceAll('-', ' ').toUpperCase(), big = width(title) <= 106;
    if (!big && width(title, 'mid') > 106) throw new Error(`Quest title too long: ${title}`);
    c.text(title, 92, big ? 11 : 12, C.red, { font: big ? 'big' : 'mid' });
    c.p.rect(92, 21, 106, 1, C.tan);
    const lines = wrapText(q.text, 106, 'mid');
    if (lines.length > 5) throw new Error(`Quest text too long: ${q.text}`);
    lines.forEach((l, k) => c.text(l, 92, 26 + k * 8, C.ink, { font: 'mid' }));
    c.text(r.language ?? '', 92, 70, C.brown, { font: 'mid' });
    c.text(`${r.commits} COMMITS`, 92, 79, C.soft, { font: 'mid' });
    // rank stamp
    c.p.circle(187, 76, 10, C.red);
    c.p.circle(187, 76, 8.4, C.paper);
    c.text(rank, 187.5, 73, C.red, { align: 'center' });
    s.add(s.img(c), `<svg x="9" y="9" width="76" height="78" viewBox="9 9 76 78">${s.sprite(q.building, 46, 80, { fps: 6, scale: 1, paint: snowy ? snowcap : null })}${falling(s, 90, 90, 0.4)}</svg>`, deco);
    if (i < 2) { // the two active quests are marked
      s.css.push('@keyframes bob{50%{transform:translateY(-2px)}}.bob{animation:bob 1s step-end infinite}');
      s.add(`<g class="bob">${s.sprite('ui/quest-marker', 75, 21, { fps: 6 })}</g>`);
    }
    s.css.push('@keyframes glint{0%,70%{transform:translateX(0)}100%{transform:translateX(250px)}}.glint{animation:glint 6s linear infinite}');
    s.defs.push('<clipPath id="card"><path d="M5 5h196v86H5z"/></clipPath>');
    s.add(`<g clip-path="url(#card)"><path class="glint" style="animation-delay:${(i * 0.5).toFixed(1)}s" fill="#fff" opacity=".22" d="M-30 91L-10 5h8L-22 91zM-14 91L6 5h3L-11 91z"/></g>`);
    s.save(`quest-${i + 1}`);
  }
}

// ------------------------------------------------------------------ field: a year of contributions as crops
const SOIL = ['#6b4632', '#7a5239', '#5a3a2b'];
function plant(p, x, y, lv, k) {
  const L = [hex('#3f7a3c'), hex('#6aaa45'), hex('#a4d25e')];
  const fruit = [['#c8504f', '#f08a78'], ['#e0922f', '#ffd36a'], ['#8d5aa8', '#caa0dc'], ['#e6c33f', '#fff1a0']][k % 4].map(hex);
  if (lv === 1) { p.px(x + 3, y + 4, L[1]); p.px(x + 2, y + 3, L[2]); p.px(x + 4, y + 3, L[1]); }
  if (lv === 2) { p.rect(x + 3, y + 2, 1, 4, L[0]); p.px(x + 2, y + 2, L[2]); p.px(x + 4, y + 1, L[2]); p.rect(x + 1, y + 3, 2, 1, L[1]); p.rect(x + 4, y + 3, 2, 1, L[1]); }
  if (lv >= 3) {
    p.rect(x + 1, y + 1, 5, 4, L[0]); p.rect(x + 1, y + 1, 4, 3, L[1]); p.px(x + 2, y + 1, L[2]); p.rect(x + 2, y, 3, 1, L[1]);
    p.px(x + 4, y + 3, fruit[0]);
  }
  if (lv === 4) { p.rect(x + 1, y + 2, 2, 2, fruit[0]); p.px(x + 1, y + 2, fruit[1]); p.rect(x + 4, y + 1, 2, 2, fruit[0]); p.px(x + 4, y + 1, fruit[1]); p.rect(x + 3, y + 4, 2, 1, fruit[0]); }
}
export async function field(d) {
  await use('player/walk', 'player/idle', 'player/celebration', 'tiles/grass', 'objects/signpost', 'animals/chicken', 'animals/duck', 'tiles/pond');
  const T = 7, H = 138, GX = 25, GY = 32, WALK = 14, LOOP = 24, n = d.weeks.length;
  const s = new Svg(W, H, `${d.year} contributions in the last year. Each tile of the field is one day.`, LOOP);
  const c = new Canvas(W, H);
  panel(c.p, 0, 7, W, H - 7);
  for (let y = 0; y < 6; y++) for (let x = 0; x < 26; x++) {
    const g = new Canvas(16, 16).stamp('tiles/grass', 8, 12, { tileX: x, tileY: y, ...grass });
    for (let k = 0; k < 256; k++) { const px = 6 + x * 16 + (k % 16), py = 14 + y * 16 + ((k / 16) | 0); if (px < W - 6 && py < 107) c.p.put(px, py, g.frame.color[k]); }
  }
  c.p.rect(6, 107, W - 12, 1, C.brown);
  const deco = trim(s, c, 4, 7, W - 8, { hang: [150, W - 12] });
  tab(c.p, 14, 0, 'CONTRIBUTION FIELD');
  const crops = new Canvas(n * T, 7 * T + 2), LV = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
  let month = -1, lastLabel = -9, best = { contributionCount: 0 };
  c.p.rect(GX - 2, GY - 2, n * T + 3, 7 * T + 4, hex('#3d2a22'));
  c.p.rect(GX - 1, GY - 1, n * T + 1, 7 * T + 2, hex(SOIL[2]));
  d.weeks.forEach((w, i) => {
    const m = Number(w.contributionDays[0].date.slice(5, 7));
    if (m !== month && i - lastLabel > 2 && i < n - 1) {
      c.text(['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][m - 1], GX + i * T, GY - 9, snowy ? C.ink : C.cream, { font: 'mid', ...(!snowy && { shadow: hex(season === 'autumn' ? '#4a3a22' : '#2f4a2c') }) });
      lastLabel = i;
      month = m;
    }
    for (const day of w.contributionDays) {
      const x = i * T, y = day.weekday * T, lv = LV[day.contributionLevel];
      if (day.contributionCount > best.contributionCount) best = { ...day, i };
      c.p.rect(GX + x, GY + y, T - 1, T - 1, hex(lv ? SOIL[1] : SOIL[0]));
      // only tilled days get furrows, so the empty ground stays quiet and the crops stand out
      if (lv) { c.p.rect(GX + x, GY + y + 2, T - 1, 1, hex(SOIL[2]), 1); c.p.rect(GX + x, GY + y + 5, T - 1, 1, hex(SOIL[2]), 1); }
      plant(crops.p, x, y, lv, Math.floor(rand(i, day.weekday, 3) * 4));
    }
  });
  // the farmer walks the year; everything he passes springs up
  const span = n * T, grow = s.track([[0, `clip-path:inset(0 100% 0 0)`], [1, `clip-path:inset(0 100% 0 0);animation-timing-function:steps(${n})`], [1 + WALK, 'clip-path:inset(0)'], [LOOP - 1, 'clip-path:inset(0);opacity:1'], [LOOP - 0.3, 'clip-path:inset(0);opacity:0'], [LOOP, 'clip-path:inset(0);opacity:0']]);
  const FY = GY + 7 * T + 19;
  c.p.rect(6, FY - 4, W - 12, 8, hex('#a5744c'));
  c.p.rect(6, FY - 4, W - 12, 1, hex('#c39564'));
  c.p.rect(6, FY + 3, W - 12, 1, hex('#7d5538'));
  for (let i = 0; i < 40; i++) c.p.rect(8 + rand(i, 8) * (W - 18), FY - 2 + Math.floor(rand(i, 9) * 4), 2, 1, hex('#8c6040'));
  const bx = GX + (best.i ?? 0) * T;
  c.text('LESS', 11, 118, C.soft, { font: 'mid' });
  for (let lv = 0; lv < 5; lv++) { c.p.rect(34 + lv * 10, 116, 8, 8, C.brown); c.p.rect(35 + lv * 10, 117, 6, 6, hex(SOIL[lv ? 1 : 0])); plant(c.p, 34.5 + lv * 10, 117, lv, 1); }
  c.text('MORE', 86, 118, C.soft, { font: 'mid' });
  c.text(`${fmt(d.year)} CONTRIBUTIONS IN THE LAST YEAR`, W - 14, 117, C.ink, { align: 'right' });
  s.add(s.img(c), deco, `<g class="${grow}">${s.img(crops, GX, GY)}</g>`);
  if (best.contributionCount) {
    const label = `BEST HARVEST ${best.contributionCount}`, lw = width(label, 'mid') + 6, f = new Canvas(lw, 13), by = GY + best.weekday * T;
    f.p.rect(0, 0, lw, 10, C.ink); f.p.rect(1, 1, lw - 2, 8, C.cream); f.text(label, 3, 2, C.red, { font: 'mid' });
    const right = bx + lw > W - 12;
    const show = s.track([[0, 'opacity:0'], [1 + (WALK * (best.i + 1)) / n, 'opacity:1'], [LOOP - 1, 'opacity:0']], 'step-end');
    s.css.push('@keyframes blink{50%{opacity:.25}}.blink{animation:blink .8s step-end infinite}');
    s.add(`<g class="${show}"><path class="blink" fill="none" stroke="#fff1cf" d="M${bx - 0.5} ${by - 0.5}h7v7h-7z"/>${s.img(f, right ? bx - lw - 2 : bx + 9, by - 1)}</g>`);
  }
  s.add(s.actor([
    { id: 'player/idle', from: 0, to: 1, x: GX - 4, y: FY, opts: { facing: 'right' } },
    { id: 'player/walk', from: 1, to: 1 + WALK, x: GX - 4, x2: GX + span - 4, y: FY, opts: { facing: 'right' }, fps: 10 },
    { id: 'player/celebration', from: 1 + WALK, to: 1 + WALK + 2.4, x: GX + span - 4, y: FY, fps: 12 },
    { id: 'player/idle', from: 1 + WALK + 2.4, to: 18, x: GX + span - 4, y: FY },
    { id: 'player/walk', from: 18, to: LOOP, x: GX + span - 4, x2: GX - 4, y: FY, opts: { facing: 'left' }, fps: 10 },
  ], { still: 2 }));
  s.save('field');
}

// ------------------------------------------------------------------ contact buttons
// Button icons the asset pack has no match for, 12 to 14 px, outlined in ink.
const INSTA = ['#8a3ab9', '#b8338f', '#e1306c', '#f0603c', '#f7a03c'].map(hex);
const GLYPHS = {
  mail: [['wwwwwwwwwwwwww', 'swwwwwwwwwwwws', 'wswwwwwwwwwwsw', 'wwswwwwwwwwsww', 'wwwsswwwwsswww', 'wwwwwsrrswwwww', 'wwwwwwrrwwwwww', 'wwwwwwwwwwwwww', 'pppppppppppppp'],
    { w: '#fff1cf', s: '#c9a27a', r: '#c8504f', p: '#dcb48c' }],
  facebook: [['.lllllllllll.', 'bbbbbbbbbbbbb', 'bbbbbbbbwwwbb', 'bbbbbbbwwbbbb', 'bbbbbbbwwbbbb', 'bbbbbwwwwwwbb', 'bbbbbbbwwbbbb', 'bbbbbbbwwbbbb', 'bbbbbbbwwbbbb', 'bbbbbbbwwbbbb', 'bbbbbbbwwbbbb', '.bbbbbbwwbbb.'],
    { l: '#6f9be8', b: '#3b6fd4', w: '#ffffff' }],
  instagram: [['.xxxxxxxxxx.', 'xxxxxxxxxxxx', 'xxwwwwwwwwxx', 'xxwxxxxxwwxx', 'xxwxxwwxxwxx', 'xxwxwxxwxwxx', 'xxwxwxxwxwxx', 'xxwxxwwxxwxx', 'xxwxxxxxxwxx', 'xxwwwwwwwwxx', 'xxxxxxxxxxxx', '.xxxxxxxxxx.'],
    { x: (i, j) => INSTA[Math.min(4, Math.floor((j + (11 - i)) / 5))], w: '#ffffff' }],
};
export async function buttons() {
  await use(...BUTTONS.filter((b) => b.icon).map((b) => b.icon));
  for (const [i, b] of BUTTONS.entries()) {
    const w = 101, h = 28, s = new Svg(w, h, b.label, 6), c = new Canvas(w, h), p = c.p;
    p.rect(2, 0, w - 4, h, C.ink); p.rect(0, 2, w, h - 4, C.ink); p.rect(1, 1, w - 2, h - 2, C.ink);
    p.rect(2, 2, w - 4, h - 4, C.amber); p.rect(2, 2, w - 4, 1, C.cream); p.rect(2, h - 5, w - 4, 3, C.brown);
    trim(s, c, 3, 1, w - 6, { hang: null });
    c.text(b.label, 27 + (w - 32) / 2, 10, C.cream, { align: 'center', shadow: C.brown });
    s.css.push('@keyframes hop{0%,20%,100%{transform:none}5%{transform:translateY(-3px)}10%{transform:none}15%{transform:translateY(-1px)}}.hop{animation:hop 4s ease-out infinite}');
    let icon;
    if (b.glyph) {
      const [rows, colors] = GLYPHS[b.glyph], g = new Canvas(18, 16);
      pixmap(g.p, rows, Math.round((18 - rows[0].length) / 2), Math.round((16 - rows.length) / 2), { o: '#2a2133', ...colors });
      icon = s.img(g, 8, 5);
    } else {
      const k = s.sheet(b.icon, {}, { frames: [{ t: 0 }] });
      icon = s.sprite(b.icon, 17 - k.dx - k.cw / 2, 13 - k.dy - k.ch / 2, { frames: [{ t: 0 }] });
    }
    s.add(s.img(c), `<g class="hop" style="animation-delay:${i * 0.4}s">${icon}</g>`);
    s.save(`btn-${b.file}`);
  }
}

// ------------------------------------------------------------------ footer: saved at the campfire
export async function footer() {
  await use('player/sleeping', 'objects/campfire', 'animals/cat', 'animals/dog', 'tiles/grass', 'trees/pine', 'trees/oak', 'emotes/sleeping', 'objects/treasure-chest', 'objects/wood-pile');
  const H = 118, G = 74, s = new Svg(W, H, 'Game saved. Thanks for visiting the farm!', 16), c = new Canvas(W, H);
  const night = ['#12132c', '#1a1d40', '#252b57', '#33406e'].map(hex);
  for (let y = 0; y < G; y++) for (let x = 0; x < W; x++) {
    const v = (y / G) * 3, k = Math.floor(v);
    c.p.px(x, y, v - k > ((x * 7 + y * 11) % 16) / 16 ? night[k + 1] : night[k]);
  }
  for (let i = 0; i < 60; i++) c.p.px(rand(i, 21) * W, rand(i, 22) * 60, hex(i % 4 ? '#8d9ac8' : '#fff1cf'));
  const g = new Canvas(W, H);
  for (let ty = 0; ty < 3; ty++) for (let tx = 0; tx <= W / 16; tx++) g.stamp('tiles/grass', tx * 16 + 8, G + ty * 16 + 12, { tileX: tx, tileY: ty + 9, ...grass });
  const woods = new Canvas(W, H);
  for (let x = 14; x < W; x += 27) if (Math.abs(x - 210) > 66) woods.stamp(x % 2 ? 'trees/pine' : 'trees/oak', x, G + 4 + (x % 5));
  if (look.oak) repaint(woods, look.oak, ([r, g, b]) => g > r && g > b * 1.25);
  woods.stamp('objects/wood-pile', 262, 98).stamp('objects/treasure-chest', 300, 104);
  lay(g, snowy ? snowcap(woods) : woods);
  centerpiece(g, 338, 108);
  // firelight: everything fades to night with distance from the fire
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = g.frame.color[y * W + x];
    if (!v) continue;
    const dist = Math.hypot((x - 210) / 1.7, y - 96), lit = Math.max(0, 1 - dist / 74), step = Math.ceil(lit * 4) / 4; // hard rings, no dither
    c.p.px(x, y, core.mix(hex('#1b1e44'), core.mix(v, hex('#e89a4a'), 0.12 * step), 0.34 + 0.62 * Math.min(1, step)));
  }
  s.add(s.img(c));
  s.css.push('@keyframes flick{0%,100%{opacity:.75}30%{opacity:1}60%{opacity:.6}}.flick{animation:flick .9s steps(3) infinite}@keyframes tw{50%{opacity:.1}}.tw{animation:tw 2.4s steps(3) infinite}@keyframes rise{0%{transform:none;opacity:1}100%{transform:translate(7px,-46px);opacity:0}}.ember{animation:rise 2.6s linear infinite}');
  let extra = '';
  for (let i = 0; i < 14; i++) extra += `<path class="tw" style="animation-delay:-${(i * 0.37).toFixed(2)}s" fill="#fff1cf" d="M${Math.floor(rand(i, 31) * W)} ${Math.floor(rand(i, 32) * 44)}h1v1h-1z"/>`;
  const glow = new Glow(120, 60, [[1, 0.09], [0.66, 0.11], [0.38, 0.14]]).add(60, 34, 56, '#ffb35a', 22);
  extra += `<g class="flick">${glow.svg(s, 150, 66)}</g>`;
  s.add(extra, s.sprite('objects/campfire', 210, 100, { fps: 10 }));
  for (let i = 0; i < 7; i++) s.add(`<path class="ember" style="animation-delay:-${(i * 0.37).toFixed(2)}s" fill="${i % 2 ? '#ffd36a' : '#f08a3c'}" d="M${204 + ((i * 5) % 13)} 84h1v1h-1z"/>`);
  s.add(s.sprite('player/sleeping', 168, 104, { fps: 6 }), s.sprite('emotes/sleeping', 176, 96, { fps: 6 }));
  s.add(s.sprite('animals/cat', 242, 106, { opts: { facing: 'left', anim: 'idle' }, fps: 5 }));
  s.add(falling(s, W, H, 0.5), event === 'christmas' ? treeLights(s, 338, 108) : event === 'flag' ? wavingFlag(s, 338, 108) : '');
  const t = new Canvas(W, 40);
  t.text('GAME SAVED', 210, 5, C.gold, { align: 'center', scale: 2, outline: C.ink });
  t.text('THANKS FOR VISITING. COME BACK NEXT SEASON!', 210, 26, C.cream, { align: 'center', outline: C.ink });
  s.add(s.img(t, 0, 6));
  const rim = new Canvas(W, H), r = rim.p, deco = [[8, 142], [278, W - 8]].map((hang) => trim(s, rim, 3, 2, W - 6, { hang, edge: false })).join('');
  for (const [i, k] of [C.ink, C.mauve, C.ink].entries()) { r.rect(i, i, W - 2 * i, 1, k); r.rect(i, H - 1 - i, W - 2 * i, 1, k); r.rect(i, i, 1, H - 2 * i, k); r.rect(W - 1 - i, i, 1, H - 2 * i, k); }
  for (const cx of [0, W - 6]) for (const cy of [0, H - 6]) { r.rect(cx, cy, 6, 6, C.ink); r.rect(cx + 1, cy + 1, 4, 4, C.gold); r.rect(cx + 2, cy + 2, 2, 2, C.cream); }
  s.add(s.img(rim), deco);
  s.save('footer');
}
