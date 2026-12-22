// Everything the panels show that comes from GitHub, in one query set.
const LOGIN = process.env.PROFILE_USER || 'duyhoang17930';
const TOKEN = process.env.GITHUB_TOKEN;
if (!TOKEN) throw new Error('Set GITHUB_TOKEN (locally: GITHUB_TOKEN=$(gh auth token) node scripts/farm/build.mjs)');

async function gql(query, variables) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${TOKEN}`, 'content-type': 'application/json', 'user-agent': 'profile-farm' },
    body: JSON.stringify({ query, variables }),
  });
  const body = await res.json();
  if (!res.ok || body.errors) throw new Error(`GitHub API ${res.status}: ${JSON.stringify(body.errors ?? body)}`);
  return body.data.user;
}

export async function fetchData() {
  const user = await gql(`query($login: String!) { user(login: $login) {
    createdAt pullRequests { totalCount }
    repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false) { totalCount nodes {
      name stargazerCount primaryLanguage { name }
      defaultBranchRef { target { ... on Commit { history { totalCount } } } } } }
    contributionsCollection { contributionCalendar { totalContributions
      weeks { contributionDays { date weekday contributionCount contributionLevel } } } }
  } }`, { login: LOGIN });

  // lifetime days: the API caps each range at one year
  const days = new Map(), now = new Date(), born = new Date(user.createdAt);
  for (let y = born.getUTCFullYear(); y <= now.getUTCFullYear(); y++) {
    const from = new Date(Math.max(born, Date.UTC(y, 0, 1))), to = new Date(Math.min(now, Date.UTC(y, 11, 31, 23, 59, 59)));
    const u = await gql(`query($login: String!, $from: DateTime!, $to: DateTime!) { user(login: $login) {
      contributionsCollection(from: $from, to: $to) { contributionCalendar { weeks { contributionDays { date contributionCount } } } } } }`,
    { login: LOGIN, from: from.toISOString(), to: to.toISOString() });
    for (const w of u.contributionsCollection.contributionCalendar.weeks) for (const d of w.contributionDays) days.set(d.date, d.contributionCount);
  }
  const counts = [...days].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, n]) => n);
  let longest = 0, run = 0;
  for (const n of counts) longest = Math.max(longest, (run = n ? run + 1 : 0));
  let streak = 0; // a quiet today does not break the streak yet
  for (let i = counts.length - (counts.at(-1) ? 1 : 2); i >= 0 && counts[i]; i--) streak++;

  const repos = Object.fromEntries(user.repositories.nodes.map((r) => [r.name, {
    language: r.primaryLanguage?.name ?? null, stars: r.stargazerCount, commits: r.defaultBranchRef?.target?.history?.totalCount ?? 0,
  }]));
  const languages = new Map();
  for (const [name, r] of Object.entries(repos)) {
    if (r.language && name !== LOGIN) languages.set(r.language, (languages.get(r.language) ?? 0) + r.commits);
  }
  const cal = user.contributionsCollection.contributionCalendar;
  return {
    login: LOGIN, repos, repoCount: user.repositories.totalCount, prs: user.pullRequests.totalCount,
    stars: Object.values(repos).reduce((s, r) => s + r.stars, 0),
    languages: [...languages].sort((a, b) => b[1] - a[1]),
    total: counts.reduce((a, b) => a + b, 0), year: cal.totalContributions, weeks: cal.weeks,
    streak, longest, active30: counts.slice(-30).filter(Boolean).length,
  };
}
