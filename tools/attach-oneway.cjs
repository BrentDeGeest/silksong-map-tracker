// Puts one-way gates on the route passage they sit on, so directions know about them.
// A one-way gate has a position and a text saying which side it opens from, but until now no passage ("e") and no "from" side.
// For each: find the nearest passage that runs in the gate's direction; "from" = the end of that passage on the opening side.
// The gate becomes kind "shortcut" (routes may pass from the "from" side, or from both once it is ticked).
// Usage: node tools/attach-oneway.cjs [--apply] [maxDist=45]
const fs = require('fs'); const path = require('path');
const { GATES, NV, NE } = require('./load-data.cjs');
const apply = process.argv.includes('--apply'); const maxD = +(process.argv.find(a => /^\d+$/.test(a)) || 45);
const f = path.resolve(__dirname, '../www/data/gates.js'); let L = fs.readFileSync(f, 'utf8').split('\n');
const seg = (p, a, b) => { const vx = b[0] - a[0], vy = b[1] - a[1], l = vx * vx + vy * vy || 1; let t = ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / l; t = Math.max(0, Math.min(1, t)); return Math.hypot(p[0] - a[0] - t * vx, p[1] - a[1] - t * vy) };
const used = new Set(GATES.filter(g => g.e).flatMap(g => g.e.map(e => [e[0], e[1]].sort().join('~'))));
const done = [], skipped = [];
for (const g of GATES) {
  if (g.e || !g.p) continue;
  const m = (g.h || '').match(/It can only be opened from (its left side|its right side|below|above)/); if (!m) continue;
  const dir = { 'its left side': 'right', 'its right side': 'left', 'below': 'up', 'above': 'down' }[m[1]]; const horiz = dir === 'left' || dir === 'right';
  let best = null;
  for (const [a, b] of NE) { const A = NV[a], B = NV[b]; if (!A || !B) continue; const dx = Math.abs(A[0] - B[0]), dy = Math.abs(A[1] - B[1]);
    if (horiz ? dx < dy * 0.6 : dy < dx * 0.6) continue;                       // passage must run the way the gate does
    const d = seg(g.p, A, B); if (d <= maxD && (!best || d < best.d)) best = { d, a, b } }
  if (!best) { skipped.push(g.id + ' (' + g.n.slice(0, 34) + '): no passage within ' + maxD + ' px'); continue }
  const key = [best.a, best.b].sort().join('~'); if (used.has(key)) { skipped.push(g.id + ': passage ' + key + ' already has a gate'); continue }
  const A = NV[best.a], B = NV[best.b];
  const from = dir === 'right' ? (A[0] <= B[0] ? best.a : best.b) : dir === 'left' ? (A[0] >= B[0] ? best.a : best.b) : dir === 'up' ? (A[1] >= B[1] ? best.a : best.b) : (A[1] <= B[1] ? best.a : best.b);
  used.add(key); done.push({ id: g.id, k: g.k, e: [best.a, best.b], from, d: Math.round(best.d) });
  if (apply) { const i = L.findIndex(l => l.includes('{id:"' + g.id + '",')); const kOld = 'k:"' + g.k + '",';
    if (i < 0 || L[i].split(kOld).length !== 2) { console.error('cannot edit ' + g.id); process.exit(1) }
    L[i] = L[i].replace('{id:"' + g.id + '",', '{id:"' + g.id + '",e:[["' + best.a + '","' + best.b + '"]],from:"' + from + '",').replace(kOld, 'k:"shortcut",') }
}
if (apply) fs.writeFileSync(f, L.join('\n'));
console.log((apply ? 'attached ' : 'would attach ') + done.length + ' one-way gates; not attached: ' + skipped.length);
console.log(done.slice(0, 6).map(x => x.id + ' → ' + x.e.join('–') + ' from ' + x.from + ' (' + x.d + 'px)').join(' | '));
if (skipped.length) console.log('NOT ATTACHED:\n ' + skipped.join('\n '));
