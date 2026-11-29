// Lists the entries of an area that still need a fuller text (short "where & how", no tips on a boss/arena), with their map position.
// Usage: node tools/area-thin.cjs <areaId> [maxLen=150]
const { G, IT, GATES, AREAS, NV } = require('./load-data.cjs');
const id = process.argv[2]; const max = +process.argv[3] || 150; const A = AREAS.find(a => a.id === id);
const byId = Object.fromEntries(IT.map(i => [i.id, i])); const areaOf = i => i.g && G[i.g] ? G[i.g].a : i.a;
const inR = p => p && A.r.some(r => p[0] >= r[0] && p[0] <= r[2] && p[1] >= r[1] && p[1] <= r[3]);
const x0 = Math.min(...A.r.map(r => r[0])), y0 = Math.min(...A.r.map(r => r[1])), x1 = Math.max(...A.r.map(r => r[2])), y1 = Math.max(...A.r.map(r => r[3]));
const rel = p => p ? Math.round((p[0] - x0) / (x1 - x0) * 100) + '%,' + Math.round((p[1] - y0) / (y1 - y0) * 100) + '%' : '-';
console.log('# ' + A.n + ' — thin texts (position = % from left, % from top of the area box)');
IT.filter(i => areaOf(i) === id && i.t !== 'extra' && ((i.h || '').length < max || ((i.t === 'boss') && !i.tip))).forEach(i => console.log(`I ${i.id} [${i.t}] "${i.n}"${i.g ? ' @' + i.g : ''}${i.price ? ' ' + i.price : ''} need=[${[].concat(i.need || [])}] ${rel(i.p || (i.g && G[i.g].p))}${i.tip ? ' +tip' : ''}\n   s: ${i.s}\n   h: ${i.h}`));
Object.keys(G).filter(k => G[k].a === id && (G[k].d || '').length < max).forEach(k => console.log(`G ${k} "${G[k].n}" need=[${[].concat(G[k].need || [])}] ${rel(G[k].p)}\n   d: ${G[k].d}`));
GATES.filter(g => (g.a === id || (!g.a && g.p && inR(g.p)) || (g.hides && byId[g.hides] && areaOf(byId[g.hides]) === id) || (!g.a && !g.p && g.e && inR(NV[g.e[0][0]]))) && (g.h || '').length < max).forEach(g => console.log(`T ${g.id} [${g.k}] "${g.n}" need=[${[].concat(g.need || [])}]${g.hides ? ' hides=' + g.hides : ''}${g.e ? ' edge=' + g.e[0].join('-') : ''} ${rel(g.p)}\n   h: ${g.h}`));
