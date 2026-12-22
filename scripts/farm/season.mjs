// What time of year it is in Da Nang: picks the farm's season and any special day.
// Preview another day with FARM_DATE=2027-02-06.
const DAY = 86400000;
const parts = (date, options) => Object.fromEntries(new Intl.DateTimeFormat('en-u-ca-chinese', { timeZone: 'UTC', ...options }).formatToParts(date).map((p) => [p.type, p.value]));

export const today = process.env.FARM_DATE ?? new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
if (!/^\d{4}-\d\d-\d\d$/.test(today) || Number.isNaN(Date.parse(today))) throw new Error(`Bad FARM_DATE: ${today}`);

// Time of the k-th new moon since January 2000 (Meeus, Astronomical Algorithms), good to a few minutes.
function newMoon(k) {
  const T = k / 1236.85, rad = Math.PI / 180, sin = (x) => Math.sin(x * rad), E = 1 - 0.002516 * T, year = 2000 + k / 12.3685;
  const M = 2.5534 + 29.1053567 * k, L = 201.5643 + 385.81693528 * k + 0.0107582 * T * T, F = 160.7108 + 390.67050284 * k - 0.0016118 * T * T, O = 124.7746 - 1.56375588 * k;
  const jd = 2451550.09766 + 29.530588861 * k + 0.00015437 * T * T - 0.4072 * sin(L) + 0.17241 * E * sin(M) + 0.01608 * sin(2 * L) + 0.01039 * sin(2 * F)
    + 0.00739 * E * sin(L - M) - 0.00514 * E * sin(L + M) + 0.00208 * E * E * sin(2 * M) - 0.00111 * sin(L - 2 * F) - 0.00057 * sin(L + 2 * F) + 0.00056 * E * sin(2 * L + M)
    - 0.00042 * sin(3 * L) + 0.00042 * E * sin(M + 2 * F) + 0.00038 * E * sin(M - 2 * F) - 0.00024 * E * sin(2 * L - M) - 0.00017 * sin(O);
  const t = year - 2000, deltaT = 62.92 + 0.32217 * t + 0.005589 * t * t;
  return (jd - 2440587.5) * DAY - deltaT * 1000;
}
// ICU knows which lunar month is which, but can be a day off, and it counts days in Beijing. So take the month from
// ICU and its first day from the new moon in Hanoi (UTC+7).
function lunar(year, month, day) {
  for (let t = Date.UTC(year, 0, 15); t < Date.UTC(year, 10, 15); t += DAY) {
    const p = parts(t, { month: 'numeric', day: 'numeric' });
    if (p.month !== String(month) || p.day !== '1') continue;
    const k = Math.round((t - newMoon(0)) / (29.530588861 * DAY));
    const first = [k - 1, k, k + 1].map((n) => Math.floor((newMoon(n) + 7 * 3600000) / DAY) * DAY).sort((a, b) => Math.abs(a - t) - Math.abs(b - t))[0];
    return first + (day - 1) * DAY;
  }
  throw new Error(`No lunar month ${month} in ${year}`);
}
export const tet = (year) => lunar(year, 1, 1);
export const hungKings = (year) => lunar(year, 3, 10);
export const midAutumn = (year) => lunar(year, 8, 15);
export function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1);
}

// Special days, first match wins. `on` gives [start, end] as times for that year; `line` opens the dialogue box.
const d = (y, m, day) => Date.UTC(y, m - 1, day), around = (t, before, after) => [t - before * DAY, t + after * DAY];
export const EVENTS = [
  { id: 'tet', on: (y) => around(tet(y), 7, 6), season: 'spring', greeting: 'CHÚC MỪNG NĂM MỚI', line: 'HAPPY LUNAR NEW YEAR! THE APRICOT TREES ARE BLOOMING. TAKE A LUCKY ENVELOPE.' },
  { id: 'midautumn', on: (y) => around(midAutumn(y), 2, 1), greeting: 'VUI TẾT TRUNG THU', line: 'HAPPY MID-AUTUMN FESTIVAL! GRAB A STAR LANTERN, THE MOON IS HUGE TONIGHT.' },
  { id: 'hung', on: (y) => around(hungKings(y), 1, 0), greeting: 'GIỖ TỔ HÙNG VƯƠNG', line: "IT'S HUNG KINGS' DAY. THE BRONZE DRUM IS OUT AND THE RICE CAKES ARE READY." },
  { id: 'newyear', on: (y) => [d(y, 1, 1), d(y, 1, 3)], greeting: (y) => `HAPPY NEW YEAR ${y}`, line: 'HAPPY NEW YEAR! STAY UNTIL DARK, THERE ARE FIREWORKS OVER THE FARM.' },
  { id: 'newyear', on: (y) => [d(y, 12, 30), d(y, 12, 31)], greeting: (y) => `HAPPY NEW YEAR ${y + 1}`, line: 'HAPPY NEW YEAR! STAY UNTIL DARK, THERE ARE FIREWORKS OVER THE FARM.' },
  { id: 'valentine', on: (y) => [d(y, 2, 12), d(y, 2, 14)], greeting: 'HAPPY VALENTINE', line: "HAPPY VALENTINE'S DAY! EVEN THE COW GOT A CARD." },
  { id: 'women', on: (y) => [d(y, 3, 7), d(y, 3, 8)], greeting: 'MỪNG NGÀY 8-3', line: "HAPPY INTERNATIONAL WOMEN'S DAY! FRESH FLOWERS FROM THE FARM FOR YOU." },
  { id: 'women', on: (y) => [d(y, 10, 19), d(y, 10, 20)], greeting: 'MỪNG NGÀY 20-10', line: "HAPPY VIETNAMESE WOMEN'S DAY! FRESH FLOWERS FROM THE FARM FOR YOU." },
  { id: 'flag', on: (y) => [d(y, 4, 29), d(y, 5, 1)], greeting: 'MỪNG LỄ 30-4 VÀ 1-5', line: 'HAPPY REUNIFICATION DAY AND LABOR DAY! EVEN THE FARMER GETS A BREAK. SOON.' },
  { id: 'children', on: (y) => [d(y, 5, 31), d(y, 6, 1)], greeting: 'VUI TẾT THIẾU NHI', line: "HAPPY CHILDREN'S DAY! THE BALLOONS ARE FREE. PLEASE DON'T FEED THEM TO THE COW." },
  { id: 'flag', on: (y) => [d(y, 9, 1), d(y, 9, 3)], greeting: 'MỪNG QUỐC KHÁNH 2-9', line: 'HAPPY NATIONAL DAY OF VIETNAM! LOOK UP TONIGHT FOR THE FIREWORKS.' },
  { id: 'programmer', on: (y) => around(d(y, 1, 256), 0, 0), greeting: 'HAPPY DAY 256', line: "IT'S DAY 256 OF THE YEAR: PROGRAMMERS' DAY! NO BUGS TODAY, EXCEPT IN THE GARDEN." },
  { id: 'halloween', on: (y) => [d(y, 10, 25), d(y, 10, 31)], greeting: 'HAPPY HALLOWEEN', line: 'HAPPY HALLOWEEN! THE PUMPKINS ARE WATCHING. SO IS THE CAT.' },
  { id: 'teacher', on: (y) => [d(y, 11, 19), d(y, 11, 20)], greeting: 'MỪNG NGÀY NHÀ GIÁO', line: "HAPPY TEACHERS' DAY! THANK YOU TO EVERYONE WHO TAUGHT ME TO GROW THINGS." },
  { id: 'christmas', on: (y) => [d(y, 12, 15), d(y, 12, 27)], greeting: 'MERRY CHRISTMAS', line: 'MERRY CHRISTMAS! THE TREE IS LIT. WATCH THE SKY TONIGHT, SOMEONE IS FLYING BY.' },
  { id: 'easter', on: (y) => around(easter(y), 2, 0), greeting: 'HAPPY EASTER', line: 'HAPPY EASTER! THE CHICKEN SAYS THE PAINTED EGGS ARE NOT HERS.' },
];

export function pick(iso) {
  const now = Date.parse(iso), [y, m] = iso.split('-').map(Number);
  const season = m >= 2 && m <= 4 ? 'spring' : m >= 5 && m <= 7 ? 'summer' : m >= 8 && m <= 10 ? 'autumn' : 'winter';
  const e = EVENTS.find(({ on }) => { const [from, to] = on(y); return now >= from && now <= to; });
  return { season: e?.season ?? season, event: e?.id ?? null, greeting: typeof e?.greeting === 'function' ? e.greeting(y) : e?.greeting ?? null, line: e?.line ?? null };
}
export const { season, event, greeting, line } = pick(today);

// ------------------------------------------------------------------ colors of the season
const LOOKS = {
  spring: { grass: null, far: ['#93c0b0', '#80b0a4'], near: ['#92c886', '#7cb676'], bush: ['#3a6a45', '#56904f', '#7fb85a'], oak: ['#2f5a34', '#4b8a3f', '#76b24a', '#a9d662'], birch: ['#8a5570', '#c27f98', '#e3a9b6', '#f8d5d6'], flowers: true },
  summer: { grass: null, far: ['#86b7ad', '#74a7a2'], near: ['#7db684', '#68a274'], bush: ['#2f5a45', '#3f7350', '#558c58'], flowers: true },
  autumn: { grass: null, far: ['#b9a88f', '#a59482'], near: ['#c99a5c', '#b3834e'], bush: ['#6b3d2c', '#a45a32', '#d08a3e'], oak: ['#6e2f26', '#b04a2c', '#dd7a34', '#f4b04e'], birch: ['#80551f', '#bd8527', '#e6b63c', '#fbe07a'], flowers: false },
  winter: { grass: ['#8ea8ba', '#b3c8d6', '#cbdce6', '#e0ebf1', '#f8fcfd'], far: ['#c3d6e2', '#a9c0d0'], near: ['#e6f0f5', '#bfd2de'], bush: ['#5d7f88', '#9dbac4', '#e9f3f6'], oak: ['#54737f', '#86a5b1', '#b9d0da', '#eef6f9'], birch: ['#54737f', '#8fadb8', '#c4d8e0', '#f3f9fb'], flowers: false },
};
export const look = LOOKS[season];
export const grass = { season, ...(look.grass && { palette: look.grass }) };
export const snowy = season === 'winter';
