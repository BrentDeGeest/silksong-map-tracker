// Sets text fields of items, gates and characters from a JSON file, so a content pass is one reviewable file per area.
// Usage: node tools/set-text.cjs <texts.json> [--dry]
// File: { "items": { "<id>": { "s": "...", "h": "...", "tip": "..." } }, "gates": { "<id>": { "n": "...", "h": "...", "side": "..." } }, "groups": { "<key>": { "d": "..." } } }
// Fields: items s (short line), h (where & how), tip, n · gates n, h, side · groups n, d.  A field that doesn't exist yet is added.
const fs = require('fs'); const path = require('path');
const spec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); const dry = process.argv.includes('--dry');
const files = { items: 'items.js', gates: 'gates.js', groups: 'groups.js' }; let n = 0; const bad = [];
const STR = '"(?:[^"\\\\]|\\\\.)*"';
for (const kind of Object.keys(files)) {
  if (!spec[kind]) continue;
  const f = path.resolve(__dirname, '../www/data', files[kind]); const L = fs.readFileSync(f, 'utf8').split('\n');
  for (const [id, fields] of Object.entries(spec[kind])) {
    const idx = L.map((l, i) => (kind === 'groups' ? l.startsWith(' ' + id + ':{') : l.includes('{id:"' + id + '",')) ? i : -1).filter(i => i >= 0);
    if (idx.length !== 1) { bad.push(kind + ' ' + id + ' (found ' + idx.length + ' times)'); continue }
    let l = L[idx[0]];
    for (const [k, v] of Object.entries(fields)) {
      const q = JSON.stringify(v); const re = new RegExp('([,{])' + k + ':' + STR);
      if (re.test(l)) l = l.replace(re, (m, a) => a + k + ':' + q);
      else { const w = l.lastIndexOf(',w:"'); const at = w >= 0 ? w : l.lastIndexOf('}'); if (at < 0) { bad.push(kind + ' ' + id + '.' + k + ' (no place to insert)'); continue } l = l.slice(0, at) + ',' + k + ':' + q + l.slice(at) }
      n++;
    }
    L[idx[0]] = l;
  }
  if (!dry) fs.writeFileSync(f, L.join('\n'));
}
console.log((dry ? 'would set ' : 'set ') + n + ' fields' + (bad.length ? ' | problems: ' + bad.join(', ') : ''));
