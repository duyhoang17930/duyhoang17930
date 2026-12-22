// Usage: FARMFX=path/to/farmfx GITHUB_TOKEN=$(gh auth token) node scripts/farm/build.mjs [panel ...]
import { fetchData } from './data.mjs';
import { banner } from './banner.mjs';
import * as panels from './panels.mjs';

const all = { banner, ...panels }, only = process.argv.slice(2);
const data = await fetchData();
for (const [name, build] of Object.entries(all)) if (!only.length || only.includes(name)) await build(data);
