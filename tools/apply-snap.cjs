// Applies ref/snap.json (from tools/snap_pins.py) to www/data/items.js and www/data/groups.js.
// Each move must match its entry and its old position exactly once, or nothing is written.
// Usage:  node tools/apply-snap.cjs          (add --dry to only report)
const fs = require('fs'); const path = require('path');
const R = (...a) => path.resolve(__dirname, '..', ...a);
const dry = process.argv.includes('--dry');
const moves = JSON.parse(fs.readFileSync(R('ref/snap.json'), 'utf8'));
const files = { it: R('www/data/items.js'), g: R('www/data/groups.js') };
const src = { it: fs.readFileSync(files.it, 'utf8'), g: fs.readFileSync(files.g, 'utf8') };
const lines = { it: src.it.split('\n'), g: src.g.split('\n') };
let done = 0; const bad = [];
for (const m of moves) {
  const L = lines[m.k];
  const start = m.k === 'it' ? '{id:"' + m.id + '",' : ' ' + m.id + ':{';
  const idx = L.map((l, i) => (m.k === 'it' ? l.includes(start) : l.startsWith(start)) ? i : -1).filter(i => i >= 0);
  const old = 'p:[' + m.from[0] + ',' + m.from[1] + ']';
  if (idx.length !== 1 || L[idx[0]].split(old).length !== 2) { bad.push(m.id + ' (' + idx.length + ' entries, old position ' + (idx.length === 1 ? 'not found once' : '?') + ')'); continue; }
  L[idx[0]] = L[idx[0]].replace(old, 'p:[' + m.to[0] + ',' + m.to[1] + ']'); done++;
}
if (bad.length) console.log('skipped:', bad.join(', '));
if (!dry) { fs.writeFileSync(files.it, lines.it.join('\n')); fs.writeFileSync(files.g, lines.g.join('\n')); }
console.log((dry ? 'would move ' : 'moved ') + done + ' of ' + moves.length + ' pins');
