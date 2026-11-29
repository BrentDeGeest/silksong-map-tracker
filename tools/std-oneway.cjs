// Rewrites the stock sentences on one-way gates into one plain explanation that says which side they open from.
// Only the stock sentences are replaced; any location text in front of them is kept. Usage: node tools/std-oneway.cjs [--dry]
const fs = require('fs'); const path = require('path');
const f = path.resolve(__dirname, '../www/data/gates.js'); const dry = process.argv.includes('--dry');
const SIDE = { right: 'its left side (you go through it heading right)', left: 'its right side (you go through it heading left)', up: 'below (you go through it heading up)', down: 'above (you go through it heading down)' };
const text = d => 'This is a one-way shortcut. It can only be opened from ' + SIDE[d] + '. Hit it or pull its lever as you pass: after that it stays open in both directions and saves you the long way round.';
let s = fs.readFileSync(f, 'utf8'); let n = 0;
s = s.replace(/One-way: it only opens from one side, then works both ways\. Open it as you pass to save the trip back\. It leads (right|left|up|down)\./g, (m, d) => { n++; return text(d) });
s = s.replace(/A one-way shortcut: it only opens from one side \(it leads (right|left|up|down)\)\. Open it as you pass so the trip back is quick(?:er)?(?: next time)?\./g, (m, d) => { n++; return text(d) });
if (!dry) fs.writeFileSync(f, s); console.log('one-way texts rewritten: ' + n);
