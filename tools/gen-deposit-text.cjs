// Writes a "where" text for deposits and small pickups that only have the generic line, from where the pin sits on the map:
// which part of the area, and what recognisable thing is nearby. Output: docs/content/deposits-<areaId>.json (apply with set-text.cjs).
// These texts follow the pin, so re-run this after moving pins. Usage: node tools/gen-deposit-text.cjs <areaId> [<areaId>…]
const fs = require('fs'); const path = require('path');
const { G, IT, AREAS } = require('./load-data.cjs');
const areaOf = i => i.g && G[i.g] ? G[i.g].a : i.a; const posOf = i => i.p || (i.g && G[i.g] && G[i.g].p);
const GENERIC = /^(A small rosary pickup or breakable rosary deposit\.|A shell shard deposit: hit it to break shards loose\.|Hit it open for a handful of rosaries\.)( Only in Act 3\.)?$/;
const PLAIN = new Set(['Flea', 'Mask Shard', 'Spool Fragment', 'Memory Locket', 'Rosaries', 'Shell shards', 'Mossberry', 'Craftmetal', 'Rosary Necklace', 'Frayed Rosary String', 'Heavy Rosary Necklace', 'Shard Bundle', 'Beast Shard', 'Simple Key', 'Silkeater', 'Rosary chest']);
for (const id of process.argv.slice(2)) {
  const A = AREAS.find(a => a.id === id); if (!A) { console.error('unknown area ' + id); continue }
  const x0 = Math.min(...A.r.map(r => r[0])), y0 = Math.min(...A.r.map(r => r[1])), x1 = Math.max(...A.r.map(r => r[2])), y1 = Math.max(...A.r.map(r => r[3]));
  const marks = [];
  IT.forEach(i => { const p = posOf(i); if (!p || i.t === 'extra' || i.g || /\(Act 3\)/.test(i.n)) return; if (['bench', 'bellway', 'boss', 'tube', 'power', 'crest'].includes(i.t) || !PLAIN.has(i.n)) marks.push({ n: i.n.replace(/ \(.*\)$/, ''), p, t: i.t }) });
  Object.keys(G).forEach(k => { const g = G[k]; if (g.p && !/Act 3|Steel Soul/.test(g.n)) marks.push({ n: g.n.replace(/ \(.*\)$/, ''), p: g.p, t: 'g' }) });
  const out = { items: {} };
  IT.filter(i => areaOf(i) === id && i.t === 'extra' && i.p && GENERIC.test(i.h || '')).forEach(i => {
    const [x, y] = i.p; const fx = (x - x0) / (x1 - x0), fy = (y - y0) / (y1 - y0);
    const col = fx < 0.34 ? 'west (left)' : fx > 0.66 ? 'east (right)' : 'middle'; const row = fy < 0.34 ? 'upper' : fy > 0.66 ? 'lower' : 'middle';
    const part = col === 'middle' && row === 'middle' ? 'In the middle of ' + A.n : col === 'middle' ? 'In the ' + row + ' part of ' + A.n + ', around the middle' : row === 'middle' ? 'On the ' + col + ' side of ' + A.n : 'In the ' + row + ' ' + col.replace(/ \(.*\)/, '') + ' corner of ' + A.n + ' (' + row + ' ' + (col.includes('left') ? 'left' : 'right') + ' on the map)';
    let best = null; marks.forEach(m => { const d = Math.hypot(m.p[0] - x, m.p[1] - y); if (d > 8 && d < 190 && (!best || d < best.d)) best = { m, d } });
    let near = '';
    if (best) { const dx = x - best.m.p[0], dy = y - best.m.p[1]; const dir = Math.abs(dx) > Math.abs(dy) * 1.5 ? (dx < 0 ? 'left of' : 'right of') : Math.abs(dy) > Math.abs(dx) * 1.5 ? (dy < 0 ? 'above' : 'below') : (dy < 0 ? 'up and to the ' : 'down and to the ') + (dx < 0 ? 'left of' : 'right of');
      const the = /^(The |Shakra|Pebb|Mort|Grindle|[A-Z][a-z]+ (the|of) )/.test(best.m.n) || best.m.t === 'g' || best.m.t === 'boss' ? '' : 'the ';
      near = (best.d < 70 ? ' Just ' : ' A short way ') + dir + ' ' + the + best.m.n + '.' }
    const act3 = /Only in Act 3/.test(i.h) ? ' Only there in Act 3.' : '';
    const what = /chest/i.test(i.n) ? ' Hit the chest to open it.' : /shard/i.test(i.n) ? ' Hit the clump to knock the shards loose.' : ' Pick them up, or hit the cluster to knock them loose.';
    out.items[i.id] = { h: part + '.' + near + what + act3 };
  });
  const f = path.resolve(__dirname, '../docs/content/deposits-' + id + '.json'); fs.writeFileSync(f, JSON.stringify(out, null, 1));
  console.log(id + ': ' + Object.keys(out.items).length + ' deposit texts -> ' + path.basename(f));
}
