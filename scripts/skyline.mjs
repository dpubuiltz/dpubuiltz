// Draws the last year of contributions as a city: one building per week, one lit window per active day.
import { writeFileSync } from 'node:fs';
const query = '{user(login:"' + process.env.LOGIN + '"){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{contributionCount}}}}}}';
const res = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { Authorization: 'bearer ' + process.env.GH_TOKEN }, body: JSON.stringify({ query }) });
const cal = (await res.json()).data.user.contributionsCollection.contributionCalendar;
const weeks = cal.weeks.map(w => w.contributionDays.map(d => d.contributionCount));
const sum = w => w.reduce((a, b) => a + b, 0);
const max = Math.max(1, ...weeks.map(sum));
const bw = 1200 / weeks.length; let city = '', lit = '';
weeks.forEach((w, i) => {
  const n = sum(w), h = n ? 60 + 170 * Math.sqrt(n / max) : 14 + (i * 7) % 12, x = i * bw;
  city += `<rect x="${x.toFixed(1)}" y="${(320 - h).toFixed(1)}" width="${(bw + .5).toFixed(1)}" height="${h.toFixed(1)}"/>`;
  w.filter(Boolean).forEach((_, k) => { lit += `<rect x="${(x + 4 + (k % 2) * 9).toFixed(1)}" y="${(330 - h + (k >> 1) * 13).toFixed(1)}" width="5" height="8"/>`; });
});
writeFileSync('assets/skyline.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 320" role="img" aria-label="${cal.totalContributions} contributions in the last year, drawn as a skyline"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a1a5e"/><stop offset=".6" stop-color="#c93a63"/><stop offset="1" stop-color="#f58a4b"/></linearGradient><clipPath id="k"><rect width="1200" height="320" rx="22"/></clipPath></defs><g clip-path="url(#k)"><rect width="1200" height="320" fill="url(#g)"/><circle cx="930" cy="190" r="105" fill="#ffc27a"/><g fill="#1a0d38">${city}</g><g fill="#ffb35c">${lit}</g></g></svg>`);
console.log(cal.totalContributions, 'contributions');
