// Finds descriptions that are too thin to be useful. Usage: node tools/check-text.cjs [--list]
// "Where & how" (h) should say where the thing is and how to get there; bosses, arenas and tricky spots should have tips.
const { G, IT, GATES, AREAS } = require('./load-data.cjs');
const list = process.argv.includes('--list'); const aN = Object.fromEntries(AREAS.map(a => [a.id, a.n]));
const areaOf = i => i.g && G[i.g] ? G[i.g].a : i.a;
const generic = /^(a small rosary pickup|a shell shard deposit|rosaries to pick up)/i;
const groups = {
  'Bosses without tips': IT.filter(i => i.t === 'boss' && !i.tip),
  'Arenas and gauntlets with a very short text (under 120 characters)': GATES.filter(g => g.k === 'fight' && (g.h || '').length < 120),
  'Items whose "where & how" is under 60 characters (not counting deposits and shop items)': IT.filter(i => i.t !== 'extra' && !i.price && !i.g && (i.h || '').length < 60),
  'Gates whose text is under 45 characters (e.g. only an area name)': GATES.filter(g => (g.h || '').length < 45),
  'Deposits and small pickups with only the generic text': IT.filter(i => i.t === 'extra' && generic.test(i.h || '')),
  'Characters and shops with a text under 60 characters': Object.keys(G).filter(k => (G[k].d || '').length < 60).map(k => Object.assign({ id: k }, G[k])),
};
const per = {};
for (const [t, rows] of Object.entries(groups)) {
  console.log(`\n## ${t} (${rows.length})`);
  rows.forEach(r => { const a = r.a || areaOf(r) || '?'; per[a] = (per[a] || 0) + 1; if (list) console.log(` - ${r.id} "${r.n}" (${aN[a] || a}) :: ${(r.h || r.d || '').slice(0, 110)}`) });
}
console.log('\nweak texts per area:', Object.entries(per).sort((a, b) => b[1] - a[1]).map(([a, n]) => (aN[a] || a) + ' ' + n).join(' · '));
console.log(`totals: ${IT.length} items (${IT.filter(i => i.tip).length} with tips), ${GATES.length} gates, ${Object.keys(G).length} characters/shops`);
