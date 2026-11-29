// Everything the cached wiki says about one area, in one go, for filling in an area quickly.
// Usage: node tools/area-facts.cjs <Wiki_Area_Page> [--names] [--max=6000]
//   default: the area page (description, access, features, sub-areas) trimmed, then every line on OTHER cached pages that mentions the area
//   --names: only print the page names the area page lists (characters, bosses, items), to pass to fetch-wiki-pages.cjs
const fs = require('fs'); const path = require('path');
const dir = path.resolve(__dirname, '../ref/wiki-text'); const fileOf = p => path.join(dir, p.replace(/[^A-Za-z0-9_()'-]/g, '_') + '.txt');
const page = process.argv[2]; const max = +((process.argv.find(a => a.startsWith('--max=')) || '--max=6000').slice(6));
const area = page.split('_').join(' '); if (!fs.existsSync(fileOf(page))) { console.error('not cached: ' + page); process.exit(1) }
const L = fs.readFileSync(fileOf(page), 'utf8').split('\n').map(l => l.replace(/\t/g, ' ').trim());
const a = L.indexOf('Description'); let b = L.findIndex((l, i) => i > a && /^(Creation and Development|Gallery|Trivia|Names in Other Languages|References)$/.test(l)); if (b < 0) b = L.length;
const JUNK = /^(Marked|Unmarked|MarkedUnmarked|Music|Ambience|Main|Action|Text|Tablet|Location|InhabitantsPoints of Interest.*|Act [0-9/ ]+|Load video|YouTube.*|Continue|Dismiss|Info|Wish|Reward|Description)$/;
const body = L.slice(a < 0 ? 0 : a, b).filter(l => l && !JUNK.test(l) && !/^Atmos |Atmosphere|Ambience/.test(l));
if (process.argv.includes('--names')) {
  const names = new Set(); body.forEach(l => { const m = l.match(/^([A-Z][A-Za-z'’.\- ]{2,40}?)(?: \(.*\))?(?: x ?\d+)?$/); if (m && !/^(Characters|Enemies|Bosses|None|History|How to Access|Area Features|Sub-area.*)$/.test(m[1]) && m[1].split(' ').length <= 5) names.add(m[1].trim().split(' ').join('_')) });
  console.log([...names].filter(n => !fs.existsSync(fileOf(n))).join(' ')); process.exit(0) }
console.log('# ' + area + ' (area page)\n' + body.join('\n').slice(0, max));
console.log('\n# Mentions on other pages');
const seen = new Set();
fs.readdirSync(dir).forEach(f => { if (f === path.basename(fileOf(page))) return; const t = fs.readFileSync(path.join(dir, f), 'utf8'); if (!t.includes(area)) return;
  t.split('\n').map(l => l.trim()).filter(l => l.includes(area) && l.length > area.length + 12 && l.length < 700 && !/Names in Other|Categories:|Retrieved from/.test(l)).slice(0, 4).forEach(l => { const k = l.slice(0, 80); if (seen.has(k)) return; seen.add(k); console.log('- [' + f.replace('.txt', '') + '] ' + l.slice(0, 380)) }) });
