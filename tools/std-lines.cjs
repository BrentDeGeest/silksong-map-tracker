// Replaces the terse short lines (s) that repeat on many pins with one beginner-friendly standard line per kind.
// Only exact matches are replaced, so hand-written lines are never touched. Usage: node tools/std-lines.cjs [--dry]
const fs = require('fs'); const path = require('path');
const f = path.resolve(__dirname, '../www/data/items.js'); const dry = process.argv.includes('--dry');
const BENCH = 'It saves your game and refills your health, and when you die you start again at the last bench you sat on.';
const STD = {
  'Rosaries to pick up or break loose.': "A few rosaries (the game's money) to pick up or knock loose.",
  'Shell shards to break loose.': 'A clump of shell shards. Hit it to knock the shards loose. Shell shards pay for refilling your tools.',
  'Bench.': 'A bench. Sitting on it saves your game and refills your health. When you die, you start again at the last bench you sat on.',
  'Lost flea.': 'A lost flea. Free it and it goes back to the Flea Caravan, which asks you to find them all (The Lost Fleas wish).',
  'Area map.': 'The map of this area. Once you have it, the area shows up on your in-game map.',
  'Collect 2 to extend your silk spool.': 'A Spool Fragment. Two of them make your silk spool longer, so you can hold more silk for healing and skills.',
  'Memory Locket (extra crest slot).': 'A Memory Locket. Use it at a bench to unlock an extra slot on a crest, so you can equip more tools.',
  'A bundle of rosaries.': "A string of rosaries (the game's money). Break it open in your inventory when you want to spend them. Rosaries on a string are not lost when you die.",
  'Rosaries.': 'Rosaries, the money of this game.',
  '4 shards make one extra mask.': 'A Mask Shard. Four of them give you one extra mask, which means one more hit you can take.',
  'Shell shards.': 'Shell shards. They pay for refilling your tools at a bench.',
  'A big bundle of rosaries.': "A heavy string of rosaries (the game's money). Break it open in your inventory when you want to spend them. Rosaries on a string are not lost when you die.",
  'Crafting material.': 'A piece of Craftmetal. Several tools cost one of these to have made.',
  'A chest with rosaries.': "A chest with rosaries (the game's money). Hit it to open it.",
  'Paid bench, 30 rosaries.': 'A bench you pay 30 rosaries to unlock. ' + BENCH,
  'Paid bench, 40 rosaries.': 'A bench you pay 40 rosaries to unlock. ' + BENCH,
  'Bench at a Bellshrine.': 'A bench at a Bellshrine. ' + BENCH + ' Ringing the bell here is one of the five the Grand Gate needs.',
  'Fast travel station, 40 rosaries.': 'A Bellway station. Pay 40 rosaries once to open it. After that the Bell Beast carries you between all the stations you have opened.',
  'Fast travel station, 60 rosaries.': 'A Bellway station. Pay 60 rosaries once to open it. After that the Bell Beast carries you between all the stations you have opened.',
  'Opens one simple lock.': 'A Simple Key. It opens one door with a simple lock and is used up when you do.',
  'Use it from your inventory for 140 shell shards.': 'Use it from your inventory to get 140 shell shards. Shell shards pay for refilling your tools.',
  'Wish ingredient for Berry Picking (Moss Druid).': 'A Mossberry. The Moss Druid in Mosshome asks for these in the Berry Picking wish.',
};
let s = fs.readFileSync(f, 'utf8'); const counts = {};
for (const [a, b] of Object.entries(STD)) { const from = ',s:' + JSON.stringify(a) + ','; const n = s.split(from).length - 1; counts[a] = n; s = s.split(from).join(',s:' + JSON.stringify(b) + ',') }
if (!dry) fs.writeFileSync(f, s);
console.log(Object.entries(counts).map(([k, n]) => n + ' × ' + k).join('\n'), '\ntotal', Object.values(counts).reduce((a, b) => a + b, 0));
