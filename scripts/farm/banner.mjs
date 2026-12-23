// One day on the farm, 30 s: sow, water, watch it grow, harvest, level up, walk home, sleep, sunrise.
import { Canvas, Glow, Svg, C, core, use, width } from './kit.mjs';
import { event, grass, greeting, look, season, snowy } from './season.mjs';
import { falling, glows, hat, lay, litter, lively, nightSky, repaint, snowcap, spotlight, vietnamese, vietnameseWidth, yard } from './festive.mjs';

const { hex, mix, noise2, rand, clamp } = core;
const W = 420, H = 210, HORIZON = 106, LOOP = 30;
const CROPS = ['grapes', 'tomatoes', 'corn', 'cabbages', 'wheat', 'watermelons'];
const PRODUCE = ['grape', 'tomato', 'corn', 'cabbage', 'wheat', 'watermelon'];
const plotX = (i) => 146 + i * 30, PLOT_Y = 170, DOOR = [58, 146];
const DUSK = 19.5, NIGHT = 22, DAWN = 27.5;

const SKY = {
  day: ['#4f9fd0', '#6cb7dc', '#8fcfe4', '#b5e2e6', '#dcf0dc'],
  dusk: ['#4a3a72', '#8a4d84', '#cf6a78', '#f09a68', '#fbd083'],
  night: ['#12132c', '#1a1d40', '#252b57', '#33406e', '#4a5c84'],
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
function sky(colors) {
  const c = new Canvas(W, HORIZON + 14), ramp = colors.map(hex);
  c.p.shade(0, 0, W, c.h, (x, y) => {
    const v = (clamp(Math.floor(y) / c.h, 0, 0.999)) * (ramp.length - 1), i = Math.floor(v);
    return v - i > BAYER[(Math.floor(y) & 3) * 4 + (Math.floor(x) & 3)] ? ramp[i + 1] : ramp[i];
  });
  return c;
}

function land() {
  const c = new Canvas(W, H), p = c.p;
  const ridge = (base, amp, wave, seed, top, body) => {
    for (let x = 0; x < W; x++) {
      const y = Math.round(base - amp * noise2(x / wave, 0, seed));
      p.rect(x, y, 1, H - y, hex(body));
      p.rect(x, y, 1, 2, hex(top));
    }
  };
  ridge(96, 26, 62, 4, ...look.far);
  ridge(106, 20, 40, 9, ...look.near);
  for (let ty = 0; ty * 16 + HORIZON < H + 16; ty++) for (let tx = 0; tx <= W / 16; tx++) {
    c.stamp('tiles/grass', tx * 16 + 8, HORIZON + ty * 16 + 12, { tileX: tx, tileY: ty, ...grass });
  }
  // a line of trees softens where the hills meet the grass
  for (let i = 0; i < 26; i++) {
    const x = i * 17 + 4 * rand(i, 3), r = 5 + 3 * rand(i, 1);
    c.p.circle(x, HORIZON - 1, r + 1, hex(look.bush[0]));
    c.p.circle(x, HORIZON - 1, r, hex(look.bush[1]));
    c.p.circle(x - 1, HORIZON - 3, r - 2.5, hex(look.bush[2]));
  }
  c.p.rect(0, HORIZON + 3, W, 1, hex(look.bush[0]), 0.5);
  // dirt road from the front door along the plots
  const road = new Set();
  for (let x = 1; x <= 26; x++) road.add(`${x},11`);
  road.add('3,10'); road.add('3,9');
  for (const k of road) {
    const [tx, ty] = k.split(',').map(Number);
    const edges = [['N', 0, -1], ['E', 1, 0], ['S', 0, 1], ['W', -1, 0]].filter(([, dx, dy]) => road.has(`${tx + dx},${ty + dy}`) || tx + dx > 26).map(([e]) => e).join('');
    c.stamp('tiles/dirt-path', tx * 16 + 8, ty * 16 + 4, { edges, tileX: tx, tileY: ty });
  }
  litter(p, W, HORIZON + 8, H);
  // everything standing on the land; in winter snow settles on top of it
  const put = (draw, paint) => { const t = new Canvas(W, H); draw(t); paint?.(t); lay(c, snowy ? snowcap(t) : t); };
  for (const [tree, x, y] of [['pine', 12, 128], ['oak', 118, 130], ['fruit-tree', 150, 134], ['pine', 246, 126], ['oak', 270, 131], ['birch', 404, 138]]) {
    if (tree === 'pine') put((t) => t.stamp(`trees/${tree}`, x, y));
    else if (tree === 'fruit-tree') {
      // cherry blossom in spring and at Tet, apricot blossom's yellow next to it
      const bare = { winter: look.oak, autumn: ['#7a2b2b', '#b83f38', '#dd6a48', '#f2a06a'] }[season];
      put((t) => t.stamp('trees/fruit-tree', x, y), bare && ((t) => repaint(t, bare, ([r, g, b]) => b > g)));
    } else {
      const ramp = event === 'tet' && tree === 'oak' ? ['#8a5a1c', '#d39a26', '#f5c93c', '#fff08a'] : look[tree];
      put((t) => t.stamp(`trees/${tree}`, x, y), ramp && ((t) => repaint(t, ramp, ([r, g, b]) => g > r && g > b)));
    }
  }
  if (!event || event === 'newyear') put((t) => { for (let x = 176; x <= 224; x += 16) t.stamp('tiles/fence', x, 136, { gate: false }); });
  put((t) => t.stamp('buildings/barn', 354, 146));
  put((t) => t.stamp('buildings/farmhouse', 62, 146));
  for (const [id, x, y] of [['hay-bale', 392, 156], ['barrel', 106, 150], ['mailbox', 26, 160], ['shipping-bin', 110, 164], ['street-lamp', 134, 158]]) put((t) => t.stamp(`objects/${id}`, x, y, { active: false }));
  if (look.flowers) for (const [x, y] of [[132, 146], [230, 148], [292, 144], [18, 202], [170, 204], [262, 203], [128, 200]]) c.stamp('tiles/wildflowers', x, y);
  yard(c);
  return c;
}

export async function banner() {
  await use('tiles/grass', 'tiles/dirt-path', 'tiles/fence', 'tiles/wildflowers', 'tiles/pond', 'trees/pine', 'trees/oak', 'trees/fruit-tree', 'trees/birch',
    'buildings/barn', 'buildings/farmhouse', 'buildings/windmill', 'objects/hay-bale', 'objects/barrel', 'objects/mailbox', 'objects/shipping-bin', 'objects/street-lamp',
    'animals/cow', 'animals/chicken', 'animals/cat', 'animals/dog', 'animals/butterfly', 'animals/duck', 'tools/scarecrow', 'emotes/sleeping', 'emotes/music-note', 'emotes/love',
    'player/walk', 'player/idle', 'player/sowing', 'player/watering', 'player/harvesting', 'player/level-up', 'player/celebration',
    ...CROPS.map((c) => `crops/${c}`), ...PRODUCE.map((c) => `items/produce/${c}`));
  const s = new Svg(W, H, 'Nguyễn Duy Hoàng, software engineer. A pixel farmer sows, waters and harvests a row of crops from sunrise to night.' + ` It is ${season}${greeting ? `: ${greeting}` : ''}.`, LOOP);
  const phase = (day, dusk, night) => [[0, day], [DUSK - 1.5, day], [DUSK + 0.6, dusk], [NIGHT, night], [DAWN, night], [DAWN + 1.2, dusk], [LOOP, day]].map(([t, v]) => [t, `opacity:${v}`]);

  // ------------------------------------------------ sky
  const duskT = s.track(phase(0, 1, 1)), nightT = s.track(phase(0, 0, 1));
  s.add(s.img(sky(SKY.day)), `<g class="${duskT}" opacity="0">${s.img(sky(SKY.dusk))}</g>`);
  let stars = '';
  for (let i = 0; i < 70; i++) {
    const big = rand(i, 5) > 0.86, x = Math.floor(rand(i, 1) * W), y = Math.floor(rand(i, 2) * 84);
    const tw = i % 3 ? '' : ` class="tw" style="animation-delay:-${(rand(i, 7) * 3).toFixed(1)}s"`;
    stars += `<path${tw} fill="${rand(i, 4) > 0.7 ? '#ffe9b0' : '#dfe8ff'}" d="M${x} ${y}h1v1h-1z${big ? `M${x - 1} ${y}h3v1h-3zM${x} ${y - 1}h1v3h-1z` : ''}"/>`;
  }
  s.css.push('@keyframes tw{50%{opacity:.15}}.tw{animation:tw 3s steps(4) infinite}');
  s.css.push('@keyframes shoot{0%,90%{transform:none;opacity:0}91%{opacity:1}100%{transform:translate(-90px,40px);opacity:0}}.shoot{animation:shoot 5s linear infinite}');
  s.add(`<g class="${nightT}" opacity="0">${s.img(sky(SKY.night))}${stars}<path class="shoot" fill="#fff" d="M330 12h2v1h-2zM332 11h3v1h-3zM335 10h4v1h-4z"/></g>`);

  const orb = (r, rim, body, light, extra) => {
    const c = new Canvas(44, 44), p = c.p, halo = new Glow(44, 44, [[1, 0.14], [(r + 3) / (r + 6), 0.2]]).add(22, 22, r + 6, light);
    p.circle(22, 22, r, hex(rim));
    p.circle(21.5, 21.5, r - 1.5, hex(body));
    extra?.(p);
    return halo.svg(s) + s.img(c);
  };
  const arc = (t0, t1, u0, u1) => Array.from({ length: 13 }, (_, i) => {
    const u = u0 + ((u1 - u0) * i) / 12;
    return [t0 + ((t1 - t0) * i) / 12, `transform:translate(${(20 + u * (W - 80)).toFixed(1)}px,${(104 - Math.sin(u * Math.PI) * 100).toFixed(1)}px)`];
  });
  const sunT = s.track([...arc(0, 21, 0.14, 1.02), [21.1, 'transform:translate(-30px,120px)'], [DAWN - 0.5, 'transform:translate(-20px,112px)'], ...arc(DAWN, LOOP, 0, 0.14)]);
  const moonT = s.track([[0, 'transform:translate(60px,130px)'], [NIGHT - 1.5, 'transform:translate(60px,130px)'], ...arc(NIGHT - 1.4, DAWN + 1, 0.12, 0.96), [DAWN + 1.1, 'transform:translate(60px,130px)'], [LOOP, 'transform:translate(60px,130px)']]);
  s.add(`<g class="${sunT}" transform="translate(300 14)">${(orb(11, '#f6b54a', '#ffe28a', '#ffe9a0'))}</g>`);
  s.add(`<g class="${moonT}" transform="translate(60 130)">${(orb(event === 'midautumn' ? 15 : 10, '#c9c6d8', '#f4efd8', '#bcc8ff', (p) => { p.circle(18, 19, 2, hex('#d5d0cc')); p.circle(25, 24, 2.5, hex('#d5d0cc')); p.circle(20, 27, 1, hex('#d5d0cc')); }))}</g>`);

  const cloud = (seed, w) => {
    const c = new Canvas(w, 20), p = c.p, puffs = Array.from({ length: 5 }, (_, i) => [7 + ((w - 14) * i) / 4, 13 - 4 * Math.sin((i / 4) * Math.PI) - 2 * rand(seed, i), 4 + 3 * Math.sin((i / 4) * Math.PI)]);
    for (const [x, y, r] of puffs) p.circle(x, y + 1, r, hex('#a9cfe0'));
    for (const [x, y, r] of puffs) p.circle(x, y - 0.5, r - 0.5, hex('#ffffff'));
    p.rect(0, 17, w, 3, 0, 0);
    return c;
  };
  s.css.push(`@keyframes drift{from{transform:translateX(-70px)}to{transform:translateX(${W + 10}px)}}`);
  const cloudFade = s.track([[0, 'opacity:.95'], [DUSK, 'opacity:.8'], [NIGHT, 'opacity:.16'], [DAWN, 'opacity:.16'], [LOOP, 'opacity:.95']]);
  s.add(`<g class="${cloudFade}">${[[1, 52, 8, 90, 10], [2, 40, 66, 60, 34], [3, 60, 54, 90, 62], [4, 34, 2, 60, 5]].map(([k, w, y, d, at]) => `<g style="animation:drift ${d}s linear -${at}s infinite">${s.img(cloud(k, w), 0, y)}</g>`).join('')}</g>`);
  const birds = '<g fill="#3c4a63"><path class="b1" d="M0 1h2v1h-2zM2 2h1v1h-1zM3 1h2v1h-2z"/><path class="b2" d="M0 3h2v1h-2zM2 2h1v1h-1zM3 3h2v1h-2z"/></g>';
  s.css.push('@keyframes flap{50%{opacity:0}}.b1{animation:flap .5s step-end infinite}.b2{animation:flap .5s step-end -.25s infinite}');
  const fly = s.track([[0, `transform:translateX(${W}px)`], [2, `transform:translateX(${W}px)`], [15, 'transform:translateX(-60px)'], [LOOP, 'transform:translateX(-60px)']]);
  s.add(`<g class="${fly}" transform="translate(-60)">${[[0, 78], [11, 73], [22, 80]].map(([x, y]) => `<g transform="translate(${x} ${y})">${birds}</g>`).join('')}</g>`);

  s.add(nightSky(s, W, NIGHT, DAWN));

  // ------------------------------------------------ land, then everything alive on it
  const ground = land();
  s.add(s.img(ground));
  s.add(s.sprite('tools/scarecrow', 332, 166, { fps: 4 }));
  s.add(s.sprite('animals/cow', 384, 168, { opts: { facing: 'left', anim: 'graze' }, fps: 6 }));
  s.add(s.sprite('animals/chicken', 92, 164, { fps: 8 }));
  if (look.flowers) s.add(s.sprite('animals/butterfly', 236, 150, { fps: 8 }));
  for (const [i, crop] of CROPS.entries()) {
    const x = plotX(i), sheet = s.sheet(`crops/${crop}`, {}, { frames: [{ stage: 0 }, { stage: 1 }, { stage: 2 }, { stage: 3 }, { stage: 4 }] });
    const wet = 6.6 + (5 - i) * 0.85 + 0.6, cut = 15 + i * 0.7 + 0.45;
    const at = (n) => `transform:translateX(${-n * sheet.cw}px)`;
    const grow = s.track([[0, at(0)], [wet, at(1)], [12.2 + i * 0.12, at(2)], [13.2 + i * 0.12, at(3)], [14.1 + i * 0.1, at(4)], [cut, at(0)]], 'step-end');
    s.add(s.sprite(`crops/${crop}`, x, PLOT_Y, { frames: [{ stage: 0 }, { stage: 1 }, { stage: 2 }, { stage: 3 }, { stage: 4 }], cls: grow }));
  }

  // the farmer's day
  const steps = [], add = (id, from, to, x, x2 = x, o = {}) => steps.push({ id: `player/${id}`, from, to, x, x2, y: PLOT_Y + 3, ...o });
  const right = { facing: 'right' }, left = { facing: 'left' }, down = { facing: 'down' };
  add('walk', 0, 0.5, DOOR[0], DOOR[0], { y: DOOR[1] + 2, y2: PLOT_Y + 3, opts: down });
  add('walk', 0.5, 1.4, DOOR[0], plotX(0) - 14, { opts: right });
  CROPS.forEach((_, i) => {
    const t = 1.4 + i * 0.85, x = plotX(i) - 14;
    add('sowing', t, t + 0.6, x, x, { opts: right });
    add('walk', t + 0.6, t + 0.85, x, i < 5 ? x + 30 : x + 28, { opts: right });
  });
  CROPS.forEach((_, k) => {
    const i = 5 - k, t = 6.6 + k * 0.85, x = plotX(i) + 14;
    add('watering', t, t + 0.6, x, x, { opts: left });
    add('walk', t + 0.6, t + 0.85, x, k < 5 ? x - 30 : x - 28, { opts: left });
  });
  add('idle', 11.7, 15, plotX(0) - 14, undefined, { opts: down });
  CROPS.forEach((_, i) => {
    const t = 15 + i * 0.7, x = plotX(i) - 14;
    add('harvesting', t, t + 0.48, x, x, { opts: { ...right, heldItem: ['berry', 'apple', 'wheat', 'apple', 'wheat', 'apple'][i] } });
    add('walk', t + 0.48, t + 0.7, x, x + 30, { opts: right });
  });
  add('level-up', 19.2, 20.7, plotX(5) + 16, undefined, { opts: down });
  add('walk', 20.7, 23.2, plotX(5) + 16, DOOR[0], { opts: left });
  add('walk', 23.2, 23.7, DOOR[0], undefined, { y2: DOOR[1] + 2, opts: { facing: 'up' } });
  s.add(s.actor(steps, { still: steps.findIndex((x) => x.id === 'player/idle') }));

  // the dog keeps pace on the near side of the road
  const dog = (from, to, x, x2, facing, anim = 'walk') => ({ id: 'animals/dog', from, to, x, x2, y: 200, opts: { facing, anim }, fps: 8 });
  s.add(s.actor([dog(0, 2, 84, 84, 'right', 'idle'), dog(2, 7, 84, 300, 'right'), dog(7, 9, 300, 300, 'left', 'idle'), dog(9, 13, 300, 150, 'left'), dog(13, 21, 150, 150, 'right', 'idle'), dog(21, 24, 150, 84, 'left'), dog(24, 30, 84, 84, 'right', 'idle')], { still: 4 }));
  s.add(s.sprite('animals/cat', 34, 184, { opts: { facing: 'right', anim: 'idle' }, fps: 5 }));

  // harvest pops
  CROPS.forEach((_, i) => {
    const t = 15 + i * 0.7 + 0.4, x = plotX(i);
    const pop = s.track([[0, 'opacity:0;transform:none'], [t, 'opacity:0;transform:none'], [t + 0.05, 'opacity:1;transform:translateY(-4px)'], [t + 0.9, 'opacity:1;transform:translateY(-22px)'], [t + 1.2, 'opacity:0;transform:translateY(-24px)'], [LOOP, 'opacity:0;transform:none']]);
    const plus = new Canvas(12, 9);
    plus.p.text('+1', 1, 2, C.cream, { outline: C.ink });
    s.add(`<g class="${pop}" opacity="0">${s.sprite(`items/produce/${PRODUCE[i]}`, x - 4, PLOT_Y - 10, { fps: 0.01 })}${s.img(plus, x + 3, PLOT_Y - 16)}</g>`);
  });
  const lvl = new Canvas(60, 11);
  lvl.text('LEVEL UP!', 2, 2, C.gold, { outline: C.ink });
  const lift = s.track([[0, 'opacity:0;transform:none'], [19.3, 'opacity:0;transform:none'], [19.5, 'opacity:1;transform:translateY(-6px)'], [20.6, 'opacity:1;transform:translateY(-10px)'], [20.9, 'opacity:0;transform:translateY(-12px)'], [LOOP, 'opacity:0;transform:none']]);
  const levelUp = `<g class="${lift}" opacity="0">${s.img(lvl, plotX(5) - 12, PLOT_Y - 34)}</g>`;
  s.add(`<g class="${s.during(12, 14.8)}" opacity="0">${s.sprite('emotes/music-note', plotX(0) - 5, PLOT_Y - 12, { fps: 6 })}</g>`);

  // ------------------------------------------------ night falls over the land, then lights go on
  const shade = new Canvas(W, H), cover = ground.frame.color;
  for (let i = 0; i < cover.length; i++) if (cover[i]) shade.frame.color[i] = hex('#171a45');
  const shadeT = s.track(phase(0, 0.22, 0.62));
  s.add(`<g class="${shadeT}" opacity="0">${s.img(shade)}</g>`);

  // the blades turn against the open sky, so the mill darkens itself instead of sitting under the shade
  const millT = s.track([['1'], ['1', DUSK - 1.5], ['.82', DUSK + 0.6], ['.45', NIGHT], ['.45', DAWN], ['1', LOOP]].map(([v, t = 0]) => [t, `filter:brightness(${v})`]));
  s.add(`<g class="${millT}">${s.sprite('buildings/windmill', 303, 133, { fps: 10 })}</g>`);

  const lights = new Canvas(W, H), house = new Canvas(W, H).stamp('buildings/farmhouse', 62, 146);
  house.frame.color.forEach((c, i) => {
    const r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255, y = (i / W) | 0;
    if (c && r > 215 && g > 160 && b < 150 && y > 118) lights.frame.color[i] = c;
  });
  lights.stamp('objects/street-lamp', 134, 158, {}, 0.5);
  // pools of light: the windows spill onto the yard, the lamp lights the road under it
  const pools = new Glow(W, H);
  for (const x of [48, 75]) pools.add(x, 138, 14, '#ffcf6a', 10);
  pools.add(134, 136, 22, '#ffe08a', 18).add(134, 159, 20, '#ffe08a', 5);
  glows(pools, lights);
  const lightT = s.track([[0, 0], [DUSK + 0.6, 0], [DUSK + 0.7, 1], [DAWN + 0.6, 1], [DAWN + 0.7, 0], [LOOP, 0]].map(([t, v]) => [t, `opacity:${v}`]));
  let flies = '';
  for (let i = 0; i < (snowy ? 0 : 22); i++) {
    const x = 20 + Math.floor(rand(i, 11) * 380), y = 128 + Math.floor(rand(i, 12) * 74);
    flies += `<g class="fl" style="animation-delay:-${(rand(i, 13) * 4).toFixed(1)}s"><path fill="#d9f27a" opacity=".3" d="M${x - 1} ${y - 1}h3v3h-3z"/><path fill="#f6ffb0" d="M${x} ${y}h1v1h-1z"/></g>`;
  }
  s.css.push('@keyframes fl{0%{transform:none;opacity:0}25%{opacity:1}50%{transform:translate(6px,-5px);opacity:.1}75%{opacity:1}100%{transform:translate(-3px,-9px);opacity:0}}.fl{animation:fl 4s linear infinite}');
  s.add(`<g class="${lightT}" opacity="0">${pools.svg(s)}${s.img(lights)}${flies}</g>`);
  const spot = spotlight();
  if (spot) s.add(`<g class="${s.during(23.3, DAWN + 0.6)}" opacity="0">${spot.glow.svg(s)}${s.img(spot.c)}</g>`);
  s.add(lively(s));
  s.add(`<g class="${s.during(24.2, 28.6)}" opacity="0">${s.sprite('emotes/sleeping', 66, 112, { fps: 6 })}</g>`);

  s.add(levelUp, falling(s, W, H));

  // ------------------------------------------------ title: each letter hops in turn
  const name = [...'NGUYỄN DUY HOÀNG'], K = 3;
  let x = Math.round((W - width(name.join('')) * K) / 2), art = '';
  s.css.push('@keyframes hop{0%,12%,100%{transform:none}4%{transform:translateY(-5px)}8%{transform:translateY(1px)}}.hop{animation:hop 6s ease-out infinite}');
  name.forEach((ch, i) => {
    const w = ch === ' ' ? 0 : width(ch) * K;
    if (w) {
      const c = new Canvas(w + 6, 48), y = 20;
      c.text(ch, 3, y + 3, C.ink, { scale: K, outline: C.ink });
      c.text(ch, 3, y, C.ink, { scale: K, outline: C.ink });
      c.text(ch, 3, y + 1, C.amber, { scale: K });
      c.p.text(ch, 3, y, (gx, gy) => (gy < 2 ? hex('#fff6d8') : gy < 4 ? hex('#ffe08a') : hex('#f6b54a')), { font: 'big', scale: K });
      const top = event === 'christmas' && i === 0 ? s.img(hat(), x - 4, 15) : '';
      art += `<g class="hop" style="animation-delay:${(i * 0.09).toFixed(2)}s">${s.img(c, x - 3, 8)}${top}</g>`;
    }
    x += (ch === ' ' ? 3 : width(ch)) * K + K;
  });
  s.add(art);
  const role = 'SOFTWARE ENGINEER', rw = width(role) + 18, ribbon = new Canvas(rw + 16, 18), rp = ribbon.p;
  for (const [a, b] of [[0, 14], [rw + 2, rw + 16]]) { rp.rect(a, 5, b - a, 12, C.ink); rp.rect(a + 1, 6, b - a - 2, 10, hex('#8e3b46')); }
  rp.rect(7, 1, rw + 2, 14, C.ink);
  rp.rect(8, 2, rw, 12, C.red);
  rp.rect(8, 2, rw, 1, hex('#e88672'));
  ribbon.text(role, 17, 5, C.cream, { shadow: hex('#8e3b46') });
  s.add(s.img(ribbon, Math.round((W - ribbon.w) / 2), 57));

  if (greeting) {
    const gw = vietnameseWidth(greeting), c = new Canvas(gw + 14, 18), p = c.p;
    p.rect(1, 1, gw + 12, 16, C.ink); p.rect(0, 2, gw + 14, 14, C.ink); p.rect(2, 2, gw + 10, 14, C.gold); p.rect(3, 3, gw + 8, 12, C.cream);
    vietnamese(c, greeting, 7, 7, hex('#a8323a'));
    s.css.push('@keyframes swing{50%{transform:translateY(1px)}}.swing{animation:swing 2.4s step-end infinite}');
    s.add(`<g class="swing">${s.img(c, Math.round((W - c.w) / 2), 76)}</g>`);
  }

  // window frame with notched corners
  const rim = new Canvas(W, H), r = rim.p;
  for (const [i, c] of [C.ink, C.mauve, C.ink].entries()) {
    r.rect(i, i, W - 2 * i, 1, c); r.rect(i, H - 1 - i, W - 2 * i, 1, c); r.rect(i, i, 1, H - 2 * i, c); r.rect(W - 1 - i, i, 1, H - 2 * i, c);
  }
  for (const cx of [0, W - 6]) for (const cy of [0, H - 6]) { r.rect(cx, cy, 6, 6, C.ink); r.rect(cx + 1, cy + 1, 4, 4, C.gold); r.rect(cx + 2, cy + 2, 2, 2, C.cream); }
  s.add(s.img(rim));
  s.save('banner');
}
