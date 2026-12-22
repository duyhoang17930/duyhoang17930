# Pixel farm profile

The panels in `assets/farm/` are animated SVGs built from [farmfx](https://github.com/duyhoang17930/farmfx) sprites
and live GitHub numbers. `.github/workflows/farm.yml` rebuilds them every night.

```bash
git clone https://github.com/duyhoang17930/farmfx .farmfx
GITHUB_TOKEN=$(gh auth token) node scripts/farm/build.mjs          # everything
GITHUB_TOKEN=$(gh auth token) node scripts/farm/build.mjs banner   # one panel
```

- Edit the text, tech stack and featured repos in `content.mjs`. Links live in the root `README.md`.
- `banner.mjs` is the day on the farm, `panels.mjs` is everything else, `kit.mjs` bakes sprites and timelines.
- `season.mjs` picks the season and special day from the date in Da Nang, `festive.mjs` draws the decorations.
- farmfx's characters, portraits and farming animations are blocked in `kit.mjs`, because its NOTICE.md says their
  redistribution rights are unverified. The farmer here is the original explorer from `player/`.

## Seasons and special days

Spring is February to April, summer May to July, autumn August to October, winter November to January. The whole page
also dresses up for New Year, Tet, Valentine's Day, 8 March, Easter, Hung Kings' Day, 30 April and 1 May, 1 June,
2 September, Mid-Autumn, Programmers' Day, 20 October, Halloween, 20 November and Christmas. Lunar dates are worked
out every year. To add or move a day, edit `EVENTS` in `season.mjs`.

Preview any date without touching `assets/farm/`:

```bash
FARM_DATE=2027-02-06 FARM_OUT=/tmp/tet GITHUB_TOKEN=$(gh auth token) node scripts/farm/build.mjs
```

Go back to the previous profile: `cp themes/classic/README.md README.md`

## Credits

farmfx, MIT License, Copyright (c) 2026 duyhoang17930, Patch and Hugo Duprez.
