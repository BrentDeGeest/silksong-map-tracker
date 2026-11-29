// Appends new entries to the data files from one JSON spec, refusing anything whose id already exists.
// Usage: node tools/add-content.cjs <spec.json> [--dry]
// Spec: { "items":[{id,t,gl,n,a,p,need,…}], "groups":{key:{n,a,p,…}}, "gates":[{id,k,need,n,h,…}],
//         "nv":{name:[x,y]}, "ne":[[a,b],…], "diff":{"it":{id:n},"gate":{},"wish":{},"area":{}}, "mod":{"it":{id:[[what,delta,why]]},…},
//         "areaRects":{areaId:[[x0,y0,x1,y1]]} }      (areaRects adds extra boxes to an area)
// Items may leave out "s" (short line) for the standard kinds and "w" (wiki page): they are filled in.
const fs = require('fs'); const path = require('path');
const P = f => path.resolve(__dirname, '../www/data', f); const dry = process.argv.includes('--dry');
const spec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const BENCH = 'A bench. Sitting on it saves your game and refills your health. When you die, you start again at the last bench you sat on.';
const STD = { bench: BENCH, flea: 'A lost flea. Free it and it goes back to the Flea Caravan, which asks you to find them all (The Lost Fleas wish).',
  mask: 'A Mask Shard. Four of them give you one extra mask, which means one more hit you can take.',
  spool: 'A Spool Fragment. Two of them make your silk spool longer, so you can hold more silk for healing and skills.',
  locket: 'A Memory Locket. Use it at a bench to unlock an extra slot on a crest, so you can equip more tools.',
  craft: 'A piece of Craftmetal. Several tools cost one of these to have made.',
  'extra:rs': "A few rosaries (the game's money) to pick up or knock loose.",
  'extra:craft': 'A clump of shell shards. Hit it to knock the shards loose. Shell shards pay for refilling your tools.',
  'extra:map': 'The map of this area. Once you have it, the area shows up on your in-game map.',
  tube: 'A Ventrica station. The Ventrica is the fast travel of the Citadel: it carries you between the stations you have opened.' };
const WIKI = { flea: 'Flea', mask: 'Mask_Shard_(Silksong)', spool: 'Spool_Fragment', locket: 'Memory_Locket', craft: 'Craftmetal', 'extra:rs': 'Rosary', 'extra:craft': 'Shell_Shard', 'extra:map': 'Shakra' };
const ORDER = ['id', 'e', 'p', 'ap', 'uses', 't', 'gl', 'k', 'from', 'n', 'a', 'g', 'npc', 'price', 'need', 'lk', 'hides', 'opens', 's', 'h', 'd', 'side', 'tip', 'w'];
const ser = o => '{' + Object.keys(o).sort((a, b) => (ORDER.indexOf(a) + 100) % 100 - (ORDER.indexOf(b) + 100) % 100).map(k => k + ':' + JSON.stringify(o[k])).join(',') + '}';
const nlOf = s => s.includes('\r\n') ? '\r\n' : '\n'; const out = []; const fail = m => { console.error('STOP: ' + m); process.exit(1) };
function appendArray(file, lines, idOf, has) { let s = fs.readFileSync(P(file), 'utf8'); const nl = nlOf(s); const i = s.lastIndexOf('}'); if (!/^\s*\];?\s*$/.test(s.slice(i + 1))) fail(file + ' end not recognised');
  lines.forEach(o => { if (has(s, idOf(o))) fail(file + ': ' + idOf(o) + ' already exists') });
  s = s.slice(0, i + 1) + ',' + nl + lines.map(o => (file === 'gates.js' ? ' ' : '') + ser(o)).join(',' + nl) + s.slice(i + 1); if (!dry) fs.writeFileSync(P(file), s); out.push(file + ' +' + lines.length) }
if (spec.items && spec.items.length) { spec.items.forEach(i => { const key = i.t === 'extra' ? 'extra:' + i.gl : i.t; if (!i.s) { if (!STD[key]) fail('item ' + i.id + ' needs "s"'); i.s = STD[key] } if (!i.w) i.w = WIKI[key] || ''; if (!i.w) delete i.w; if (!i.h) fail('item ' + i.id + ' needs "h"') });
  appendArray('items.js', spec.items, o => o.id, (s, id) => s.includes('{id:"' + id + '",')) }
if (spec.gates && spec.gates.length) { spec.gates.forEach(g => { if (!g.need) g.need = []; if (!g.h || !g.n || !g.k) fail('gate ' + g.id + ' needs k, n and h') }); appendArray('gates.js', spec.gates, o => o.id, (s, id) => s.includes('{id:"' + id + '",')) }
if (spec.groups && Object.keys(spec.groups).length) { let s = fs.readFileSync(P('groups.js'), 'utf8'); const nl = nlOf(s); const i = s.lastIndexOf('}};'); if (i < 0) fail('groups.js end not recognised');
  const lines = Object.entries(spec.groups).map(([k, g]) => { if (s.includes(nl + ' ' + k + ':{')) fail('group ' + k + ' already exists'); if (!g.gl) g.gl = 'eye'; if (g.gl === 'eye' && g.npc === undefined) g.npc = 1; return ' ' + k + ':' + ser(g) });
  s = s.slice(0, i + 1) + ',' + nl + lines.join(',' + nl) + s.slice(i + 1); if (!dry) fs.writeFileSync(P('groups.js'), s); out.push('groups.js +' + lines.length) }
if ((spec.nv && Object.keys(spec.nv).length) || (spec.ne && spec.ne.length)) { let s = fs.readFileSync(P('routes.js'), 'utf8'); const nl = nlOf(s);
  Object.keys(spec.nv || {}).forEach(k => { if (new RegExp('["\\s,{]' + k + '"?:\\[').test(s)) fail('waypoint ' + k + ' already exists') });
  s = s.replace(/\s*$/, '') + nl + (spec.note ? '// ' + spec.note + nl : '') + (spec.nv ? 'Object.assign(NV,' + JSON.stringify(spec.nv) + ');' + nl : '') + (spec.ne && spec.ne.length ? 'NE.push(' + spec.ne.map(e => JSON.stringify(e)).join(',') + ');' + nl : '');
  if (!dry) fs.writeFileSync(P('routes.js'), s); out.push('routes.js +' + Object.keys(spec.nv || {}).length + ' waypoints +' + (spec.ne || []).length + ' passages') }
if (spec.diff || spec.mod) { let s = fs.readFileSync(P('difficulty.js'), 'utf8'); let n = 0;
  for (const kind of ['area', 'it', 'gate', 'wish']) { const add = (spec.diff || {})[kind]; if (!add || !Object.keys(add).length) continue;
    const re = new RegExp('(\\n \\/\\/[^\\n]*\\n)? ' + kind + ':\\{'); const m = s.match(new RegExp('\\n ' + kind + ':\\{')); if (!m) fail('difficulty.js: no ' + kind + ' block');
    s = s.replace(new RegExp('(\\n ' + kind + ':\\{)'), (x) => x + Object.entries(add).map(([k, v]) => k + ':' + v).join(',') + ','); n += Object.keys(add).length }
  for (const kind of ['area', 'it', 'gate', 'wish']) { const add = (spec.mod || {})[kind]; if (!add || !Object.keys(add).length) continue;
    const str = Object.entries(add).map(([k, v]) => k + ':' + JSON.stringify(v)).join(',');
    const a = new RegExp('(\\n  ' + kind + ':\\{)(\\}?)'); if (!a.test(s)) fail('difficulty.js: no mod.' + kind + ' block');
    s = s.replace(a, (x, open, close) => open + str + (close ? '}' : ',')); n += Object.keys(add).length }
  if (!dry) fs.writeFileSync(P('difficulty.js'), s); out.push('difficulty.js +' + n) }
if (spec.areaRects) { let s = fs.readFileSync(P('areas.js'), 'utf8'); for (const [id, rects] of Object.entries(spec.areaRects)) { const re = new RegExp('(\\{id:"' + id + '",[^\\n]*?r:\\[)(\\[[^\\n]*?\\])(\\]\\})'); if (!re.test(s)) fail('area ' + id + ' not found'); s = s.replace(re, (x, a, b, c) => a + b + ',' + rects.map(r => JSON.stringify(r)).join(',') + c) } if (!dry) fs.writeFileSync(P('areas.js'), s); out.push('areas.js rects') }
console.log((dry ? '[dry] ' : '') + out.join(' | '));
