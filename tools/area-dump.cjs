// Prints everything the app has for one area, compactly, for a content pass. Usage: node tools/area-dump.cjs <areaId> [--full]
const { G, IT, GATES, WISH, AREAS, NV, NE } = require('./load-data.cjs');
const id = process.argv[2]; const full = process.argv.includes('--full'); const A = AREAS.find(a => a.id === id); if (!A) { console.error('unknown area'); process.exit(1) }
const byId = Object.fromEntries(IT.map(i => [i.id, i])); const areaOf = i => i.g && G[i.g] ? G[i.g].a : i.a;
const inR = p => p && A.r.some(r => p[0] >= r[0] && p[0] <= r[2] && p[1] >= r[1] && p[1] <= r[3]);
const cut = (s, n) => full ? (s || '') : (s || '').length > n ? s.slice(0, n) + '…' : (s || '');
console.log('# ' + A.n + ' (' + id + ')');
console.log('\n## Items');
IT.filter(i => areaOf(i) === id).forEach(i => console.log(`- ${i.id} [${i.t}] "${i.n}"${i.g ? ' in ' + i.g : ''} need=[${[].concat(i.need || []).join(',')}]${i.lk ? ' lk=' + i.lk : ''}${i.ap ? ' ~' : ''}\n    s: ${cut(i.s, 140)}\n    h: ${cut(i.h, 420)}${i.tip ? '\n    tip: ' + cut(i.tip, 420) : ''}`));
console.log('\n## Characters and shops');
Object.keys(G).filter(k => G[k].a === id).forEach(k => console.log(`- ${k} "${G[k].n}" need=[${[].concat(G[k].need || []).join(',')}]\n    d: ${cut(G[k].d, 420)}`));
console.log('\n## Gates');
GATES.filter(g => g.a === id || (g.p && inR(g.p) && !g.a) || (g.hides && byId[g.hides] && areaOf(byId[g.hides]) === id) || (g.e && g.e.some(([a, b]) => inR(NV[a]) || inR(NV[b])))).forEach(g => console.log(`- ${g.id} [${g.k}] "${g.n}" need=[${[].concat(g.need || []).join(',')}]${g.hides ? ' hides=' + g.hides : ''}${g.opens ? ' opens=' + g.opens : ''}${g.e ? ' edge=' + JSON.stringify(g.e) + (g.from ? ' from=' + g.from : '') : ''}${g.ap ? ' ~' : ''}\n    h: ${cut(g.h, 420)}${g.side ? '\n    side: ' + g.side : ''}`));
console.log('\n## Wishes given here');
(WISH || []).filter(w => (w.at === 'A:' + id) || (w.at && w.at.startsWith('G:') && G[w.at.slice(2)] && G[w.at.slice(2)].a === id)).forEach(w => console.log(`- ${w.id} "${w.n}" (${w.kind}) :: ${cut(w.d, 200)}`));
