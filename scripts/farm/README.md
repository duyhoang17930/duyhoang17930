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
- farmfx's characters, portraits and farming animations are blocked in `kit.mjs`, because its NOTICE.md says their
  redistribution rights are unverified. The farmer here is the original explorer from `player/`.

Go back to the previous profile: `cp themes/classic/README.md README.md`

## Credits

farmfx, MIT License, Copyright (c) 2026 duyhoang17930, Patch and Hugo Duprez.
