// Gates named "<Ability> needed here" often only name a place. This puts a plain explanation in front:
// what the ability does and where you get it. The existing location text is kept after "Where:". Usage: node tools/std-ability.cjs [--dry]
const fs = require('fs'); const path = require('path');
const f = path.resolve(__dirname, '../www/data/gates.js'); const dry = process.argv.includes('--dry');
const WHY = {
  'Cling Grip': "You can't get past this spot without Cling Grip, which lets you hold on to walls and jump up them. You find Cling Grip in Shellwood.",
  'Swift Step': "You can't get past this spot without Swift Step, a quick dash that carries you across long gaps. You find Swift Step in the Deep Docks.",
  "Drifter's Cloak": "You can't get past this spot without the Drifter's Cloak, which lets you glide through the air and ride the wind upwards. You get it in the Far Fields.",
  'Clawline': "You can't get past this spot without the Clawline, a hook on a line that pulls you to rings and across gaps. You find it in the Underworks (Act 2).",
  'Faydown Cloak': "You can't get past this spot without the Faydown Cloak, which gives you a second jump in the air. You find it on Mount Fay (Act 2).",
  'Silk Soar': "You can't get past this spot without Silk Soar, a skill that launches you straight up. You find it in the Abyss (Act 3).",
};
const L = fs.readFileSync(f, 'utf8').split('\n'); let n = 0;
for (let i = 0; i < L.length; i++) {
  const m = L[i].match(/n:"(Cling Grip|Swift Step|Drifter's Cloak|Clawline|Faydown Cloak|Silk Soar) needed[^"]*"/); if (!m || L[i].includes("You can't get past this spot")) continue;
  const h = L[i].match(/,h:"((?:[^"\\]|\\.)*)"/); if (!h) continue;
  const old = JSON.parse('"' + h[1] + '"'); const neu = WHY[m[1]] + (old ? ' Where: ' + old : '');
  L[i] = L[i].replace(/,h:"((?:[^"\\]|\\.)*)"/, () => ',h:' + JSON.stringify(neu)); n++;
}
if (!dry) fs.writeFileSync(f, L.join('\n')); console.log('ability gate texts rewritten: ' + n);
