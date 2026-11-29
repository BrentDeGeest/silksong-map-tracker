// Consistency checks on the data: levers/doors, breakable walls, act requirements, dangling references.
// Usage: node tools/check-links.cjs [section]     sections: kinds levers walls acts refs (default: all)
const { AREAS, G, IT, GATES, NV, NE } = require('./load-data.cjs');
const only = process.argv[2]; const want = s => !only || only === s;
const byId = Object.fromEntries(IT.map(i => [i.id, i])); const gById = Object.fromEntries(GATES.map(g => [g.id, g]));
const txt = o => [o.n, o.s, o.h, o.d, o.side, o.tip, o.gt].filter(Boolean).join(' ');
const areaOf = i => i.g && G[i.g] ? G[i.g].a : i.a;
const out = (t, rows) => { console.log('\n## ' + t + ' (' + rows.length + ')'); rows.forEach(r => console.log(' - ' + r)); };

if (want('kinds')) { const k = {}; GATES.forEach(g => k[g.k] = (k[g.k] || 0) + 1); console.log('gate kinds:', JSON.stringify(k), '| gates', GATES.length, '| items', IT.length); }

if (want('refs')) {
  const bad = [];
  GATES.forEach(g => { (g.opens || []).forEach(d => { if (!gById[d]) bad.push(`gate ${g.id} opens "${d}" which does not exist`) });
    if (g.hides) { const h = g.hides.startsWith('G:') ? G[g.hides.slice(2)] : byId[g.hides]; if (!h) bad.push(`gate ${g.id} hides "${g.hides}" which does not exist`) }
    (g.e || []).forEach(([a, b]) => { if (!NV[a] || !NV[b]) bad.push(`gate ${g.id} sits on a route edge with an unknown waypoint (${a}, ${b})`) });
    if (g.from && !NV[g.from]) bad.push(`gate ${g.id} "from" waypoint ${g.from} does not exist`) });
  IT.forEach(i => { [].concat(i.lk || []).forEach(l => { if (!gById[l]) bad.push(`item ${i.id} points to lock "${l}" which does not exist`) }); if (i.g && !G[i.g]) bad.push(`item ${i.id} is in group "${i.g}" which does not exist`) });
  out('Broken references', bad);
}

if (want('levers')) {
  const openedBy = {}; GATES.forEach(g => (g.opens || []).forEach(d => (openedBy[d] = openedBy[d] || []).push(g.id)));
  const leverish = g => g.k === 'lever' || /\b(lever|switch|pressure plate|crank|button)\b/i.test(g.n || '');
  const doorish = g => /\b(door|gate|grate|shutter|portcullis|bars)\b/i.test(g.n || '') && !leverish(g);
  const a = GATES.filter(g => leverish(g) && !(g.opens || []).length && !(g.e || []).length && !g.hides && !g.ctl).map(g => `${g.id} [${g.k}] "${g.n}" · ${(g.h || g.d || '').slice(0, 110)}`);
  const a2 = GATES.filter(g => leverish(g) && !(g.opens || []).length && ((g.e || []).length || g.hides)).map(g => `${g.id} [${g.k}] "${g.n}" · ${g.e ? 'on route ' + JSON.stringify(g.e) : 'hides ' + g.hides}`);
  const b = GATES.filter(g => doorish(g) && !openedBy[g.id] && /\b(lever|switch)\b/i.test(txt(g))).map(g => `${g.id} [${g.k}] "${g.n}" · ${(g.h || g.d || '').slice(0, 130)}`);
  const c = GATES.filter(g => leverish(g) && (g.opens || []).length && !g.side).map(g => `${g.id} "${g.n}" opens ${g.opens.join(',')}`);
  out('Levers / switches with no connection at all (no door, passage, hidden item or "controls" text)', a);
  out('Levers whose effect nobody has confirmed yet', GATES.filter(g => /^Not confirmed/.test(g.ctl || '')).map(g => g.id + ' "' + g.n + '"'));
  out('Levers / switches that open a passage or reveal an item directly (no separate door pin)', a2);
  out('Doors whose text mentions a lever or switch, but no lever pin opens them', b);
  out('Levers that open a door but have no "where is the lever" text', c);
}

if (want('walls')) {
  const walls = GATES.filter(g => g.k === 'wall');
  const hidden = new Set(walls.map(g => g.hides).filter(Boolean));
  const linked = i => [].concat(i.lk || []).some(l => gById[l] && gById[l].k === 'wall') || hidden.has(i.id) || (i.g && hidden.has('G:' + i.g));
  const re = /(breakable|break (the|a|through|open)|breaks open|smash|destructible|fake wall|false wall|secret wall|hidden wall|hit the (wall|ceiling|floor)|strike the (wall|ceiling|floor)|cracked (wall|floor|ceiling)|wall .{0,25}(breaks|crumbles|can be broken)|(ceiling|floor) .{0,25}(breaks|can be broken))/i;
  const rows = IT.filter(i => re.test(txt(i)) && !linked(i)).map(i => `${i.id} "${i.n}" (${areaOf(i)}) · ${(txt(i).match(new RegExp('.{0,70}' + re.source + '.{0,70}', 'i')) || [''])[0].trim()}`);
  const perArea = {}; walls.forEach(g => { const a = g.a || (g.hides && byId[g.hides] ? areaOf(byId[g.hides]) : '?'); perArea[a] = (perArea[a] || 0) + 1 });
  console.log('\nbreakable walls per area:', JSON.stringify(perArea), '| total', walls.length);
  out('Items whose text describes breaking a wall/floor/ceiling, with no breakable-wall pin linked to them', rows);
  const gateRows = GATES.filter(g => g.k !== 'wall' && re.test(txt(g))).map(g => `${g.id} [${g.k}] "${g.n}" · ${(txt(g).match(new RegExp('.{0,60}' + re.source + '.{0,60}', 'i')) || [''])[0].trim()}`);
  out('Other gates whose text mentions breaking something (should they be walls, or have a wall next to them?)', gateRows);
}

if (want('acts')) {
  const acts = o => { const t = txt(o); return { t2: /\bact\s*2\b|\bact\s*ii\b/i.test(t), t3: /\bact\s*3\b|\bact\s*iii\b/i.test(t), n2: (o.need || []).flat().includes('act2'), n3: (o.need || []).flat().includes('act3') } };
  const rows = [];
  const scan = (kind, id, o, area) => { const a = acts(o);
    if (a.t3 && !a.n3) rows.push(`${kind} ${id} "${o.n}" (${area}): text mentions Act 3, but it does not require Act 3`);
    if (a.n3 && !a.t3) rows.push(`${kind} ${id} "${o.n}" (${area}): requires Act 3, but the text never says so`);
    if (a.t2 && !a.n2 && !a.n3) rows.push(`${kind} ${id} "${o.n}" (${area}): text mentions Act 2, but it does not require Act 2`);
    if (a.n2 && a.n3) rows.push(`${kind} ${id} "${o.n}" (${area}): requires both Act 2 and Act 3`);
  };
  IT.forEach(i => scan('item', i.id, i, areaOf(i))); Object.keys(G).forEach(k => scan('group', k, G[k], G[k].a)); GATES.forEach(g => scan('gate', g.id, g, g.a || ''));
  out('Act wording that does not match the requirement', rows);
}
