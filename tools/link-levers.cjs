// Makes sure every lever, switch, chain and rope says what it controls ("ctl"), shown on its card as "Controls".
// - one-way gates: the lever stands at the gate it opens, so ctl is the standard sentence;
// - the others get the sentence from CTL below (taken from the app's own texts);
// - a lever whose effect nobody has confirmed says so plainly instead of guessing.
// Usage: node tools/link-levers.cjs [--apply]     Then: node tools/check-links.cjs levers
const fs = require('fs'); const path = require('path'); const { GATES } = require('./load-data.cjs');
const apply = process.argv.includes('--apply'); const f = path.resolve(__dirname, '../www/data/gates.js'); let L = fs.readFileSync(f, 'utf8').split('\n');
const ONE = 'The one-way gate right at this spot. Lever and gate are in the same place: opening it here makes a shortcut that then works both ways.';
const FAN = 'The big fan beside it. On, the fan blows you along or upwards; off, the air is still.';
const CTL = {
  ccrot: 'The round eastern hallway itself. It turns between two positions: one joins the Cogwork Core to the Whispering Vaults, the other opens the upper east of the Choral Chambers.',
  cogbench: 'The Cogwork Core bench, which is folded away into the machinery until you hit this.',
  wvbox: 'The sliding boxes in this room. Moving them opens three things: the way to the Pale Oil room, the way to the Mask Shard below Cardinius\'s room, and a climb to the caged flea.',
  csc53: 'The junction it sits in. It turns between "up and down" and "left and right", so only one of the two ways is open at a time.',
  a1g1459: 'The junction it sits in. It turns between "up and down" and "left and right", so only one of the two ways is open at a time.',
  cpf292: 'A platform that drops and breaks through the floor below, which opens a shortcut downwards.',
  cpf299: 'The gate right next to it.',
  cpf300: 'The pipe shortcut in the middle of the Underworks.',
  l_mw2: 'A platform that lowers and makes a shortcut back to the central Marrow.',
  l_cage: 'The locked door at the upper left exit of the cage room, one level above this lever.',
  l_bs1: 'The shortcut back down to the entrance toll bench of the Blasted Steps.',
  l_bs2: 'A shortcut downwards from the narrow chamber to the big central pit.',
  l_bsplat: 'The moving platform that carries you up to the metal platform at the top of the pit, next to the Bellway station.',
  a1g597: 'The shortcut gate right at this spot, between Bone Bottom and the plaza above it.',
  a1g598: 'The gate right at this spot, just east of the Mosshome bench.',
  a1g604: 'The platform hanging from this chain. Hitting the chain drops it so you can cross.',
  a1g749: 'The platform hanging from this chain. Hitting the chain drops it so you can cross.',
  a1g755: 'The geyser in this shaft. Once it is on, its blast of air lifts you up the shaft when you glide on it.',
  a1g817: 'The piece of floor this rope holds up. Cutting the rope drops it and opens a shortcut.',
  a1g818: 'The piece of floor this rope holds up. Cutting the rope drops it and opens a shortcut downwards.',
  crawl: 'The balloons around Craw Lake. They rise once you hit this, and you bounce on them to reach Thread Storm, the Threefold Pin, a Spool Fragment, a flea and the Bellshrine.',
  l_fleaD2: 'The way to the caged flea in this room.', l_spool2: 'The platforms that lead up to the Spool Fragment in the burning chamber.', l_bhm: 'The trap on the Hunter\'s March bench. Switching it off makes the bench safe to sit on.',
  wwlever: 'The way into the east half of Whiteward.', mhlever: 'The floor that opens above the Mosshome bench.', l_mw1: 'The platform that carries you back up to the top of the Marrow.', hmlever: 'The gate between the Skarr camp and the rest of Hunter\'s March.',
  a1g607: 'The gate between the Swift Step room and the west entrance of the Deep Docks.', a1g786: 'The gate towards Bellhart.',
  a1g726: ONE,
  a1g633: 'Not confirmed yet. Nobody has checked in the game what this lever does.', a1g752: 'Not confirmed yet. Nobody has checked in the game what this lever does.', a1g774: 'Not confirmed yet. Nobody has checked in the game what this lever does.',
};
let n = 0; const none = [];
const leverish = g => g.k === 'lever' || /\b(lever|switch|pressure plate|crank|chain|rope)\b/i.test(g.n || '');
for (const g of GATES) {
  if (!leverish(g) || g.ctl) continue;
  let ctl = CTL[g.id];
  if (!ctl && /^Fan switch/.test(g.n)) ctl = FAN;
  if (!ctl && /It can only be opened from (its left side|its right side|below|above)/.test(g.h || '')) ctl = ONE;
  if (!ctl && (g.opens || []).length) continue;                       // already linked to a door pin
  if (!ctl) { none.push(g.id + ' "' + g.n + '"'); continue }
  n++;
  if (apply) { const i = L.findIndex(l => l.includes('{id:"' + g.id + '",')); const at = L[i].lastIndexOf('}'); if (i < 0 || at < 0) { console.error('cannot edit ' + g.id); process.exit(1) } L[i] = L[i].slice(0, at) + ',ctl:' + JSON.stringify(ctl) + L[i].slice(at) }
}
if (apply) fs.writeFileSync(f, L.join('\n'));
console.log((apply ? 'set ' : 'would set ') + n + ' "controls" texts; levers still without any connection: ' + none.length + (none.length ? '\n ' + none.join('\n ') : ''));
