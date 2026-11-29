// Adds or replaces the tip:"…" of items in www/data/items.js from a JSON file {itemId: "tip text"}.
// Usage: node tools/add-tips.cjs <tips.json> [--replace]     (without --replace an item that already has a tip is skipped)
const fs = require('fs'); const path = require('path');
const f = path.resolve(__dirname, '../www/data/items.js'); const tips = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); const replace = process.argv.includes('--replace');
const L = fs.readFileSync(f, 'utf8').split('\n'); let n = 0; const skipped = [];
for (const [id, tip] of Object.entries(tips)) {
  const idx = L.map((l, i) => l.includes('{id:"' + id + '",') ? i : -1).filter(i => i >= 0);
  if (idx.length !== 1) { skipped.push(id + ' (found ' + idx.length + ' times)'); continue }
  let l = L[idx[0]]; const q = JSON.stringify(tip);
  if (/,tip:"(?:[^"\\]|\\.)*"/.test(l)) { if (!replace) { skipped.push(id + ' (already has a tip)'); continue } l = l.replace(/,tip:"(?:[^"\\]|\\.)*"/, () => ',tip:' + q) }
  else { const k = l.lastIndexOf(',w:"'); const end = l.lastIndexOf('}'); const at = k >= 0 ? k : end; if (at < 0) { skipped.push(id + ' (no place to insert)'); continue } l = l.slice(0, at) + ',tip:' + q + l.slice(at) }
  L[idx[0]] = l; n++;
}
fs.writeFileSync(f, L.join('\n')); console.log('tips written: ' + n + (skipped.length ? ' | skipped: ' + skipped.join(', ') : ''));
