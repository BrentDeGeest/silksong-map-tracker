// Act requirements vs. wording. Follows requirements through other items/gates (e.g. needing Silk Soar implies Act 3).
// Usage: node tools/check-acts.cjs
const { G, IT, GATES, WISH } = require('./load-data.cjs');
const byId = Object.fromEntries(IT.map(i => [i.id, i])); const gById = Object.fromEntries(GATES.map(g => [g.id, g])); const wById = Object.fromEntries((WISH || []).map(w => [w.id, w]));
const txt = o => [o.s, o.h, o.d, o.side, o.tip, o.gt].filter(Boolean).join(' ');
const memo = {};
// highest act a thing effectively needs (0 = none)
function act(key, depth = 0) {
  if (key in memo) return memo[key]; if (depth > 12) return 0; memo[key] = 0;
  const [kind, id] = key.split('::'); const o = kind === 'it' ? byId[id] : kind === 'gate' ? gById[id] : kind === 'g' ? G[id] : wById[id]; if (!o) return 0;
  let a = 0;
  const tok = t => { if (t === 'act3') return 3; if (t === 'act2') return 2;
    if (t.includes('|')) return Math.min(...t.split('|').map(tok));           // any one of these
    if (t.startsWith('O:')) return act('gate::' + t.slice(2), depth + 1);
    if (t.startsWith('W:')) return act('wish::' + t.slice(2), depth + 1);
    if (t.startsWith('A:') || t.startsWith('R:')) return 0;
    return byId[t] ? act('it::' + t, depth + 1) : 0; };
  [].concat(o.need || []).flat().forEach(t => { a = Math.max(a, tok(String(t))) });
  if (kind === 'it' && o.g && G[o.g]) a = Math.max(a, act('g::' + o.g, depth + 1));
  [].concat(o.lk || []).forEach(l => { a = Math.max(a, act('gate::' + l, depth + 1)) });
  return memo[key] = a;
}
const ctx = (t, re) => { const m = t.match(new RegExp('.{0,80}' + re + '.{0,90}', 'i')); return m ? m[0].replace(/\s+/g, ' ').trim() : '' };
const rows = { nameAct3: [], nameAct2: [], textAct3: [], needNoText: [], textAct2: [] };
const scan = (kind, id, o) => { const a = act(kind + '::' + id), t = txt(o), n = o.n || '';
  const tag = `${kind} ${id} "${n}" need=[${[].concat(o.need || []).join(',')}] effective act ${a || '-'}`;
  if (/\(act\s*3\)/i.test(n) && a < 3) rows.nameAct3.push(tag);
  else if (/\(act\s*2\)/i.test(n) && a < 2) rows.nameAct2.push(tag);
  else if (/\bact\s*3\b/i.test(t) && a < 3) rows.textAct3.push(tag + ' :: ' + ctx(t, 'act\\s*3'));
  else if (/\bact\s*2\b/i.test(t) && a < 2) rows.textAct2.push(tag + ' :: ' + ctx(t, 'act\\s*2'));
  if (a === 3 && !/\bact\s*3\b/i.test(n + ' ' + t)) rows.needNoText.push(tag + ' :: ' + t.slice(0, 120)); };
IT.forEach(i => scan('it', i.id, i)); Object.keys(G).forEach(k => scan('g', k, G[k])); GATES.forEach(g => scan('gate', g.id, g));
const out = (t, r) => { console.log('\n## ' + t + ' (' + r.length + ')'); r.forEach(x => console.log(' - ' + x)) };
out('Name says "(Act 3)" but nothing makes it need Act 3', rows.nameAct3);
out('Name says "(Act 2)" but nothing makes it need Act 2', rows.nameAct2);
out('Needs Act 3 (directly or through something else) but the name and text never say so', rows.needNoText);
out('Text mentions Act 3 while the thing itself is available earlier (check the wording)', rows.textAct3);
out('Text mentions Act 2 while the thing itself is available earlier (check the wording)', rows.textAct2);
