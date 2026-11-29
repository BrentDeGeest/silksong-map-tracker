// Prints the first "X is a …" sentence and the start of "How to Acquire" of cached wiki pages (ref/wiki-text).
// Usage: node tools/wiki-intro.cjs Page1 Page2 …
const fs = require('fs'); const path = require('path');
for (const p of process.argv.slice(2)) {
  const f = path.resolve(__dirname, '../ref/wiki-text', p.replace(/[^A-Za-z0-9_()'-]/g, '_') + '.txt');
  if (!fs.existsSync(f)) { console.log('• ' + p + ': not cached'); continue }
  const L = fs.readFileSync(f, 'utf8').split('\n').map(l => l.trim()).filter(Boolean);
  const name = p.split('_').join(' ').split(' (')[0].toLowerCase();
  const intro = L.find(l => { const t = l.toLowerCase(); return (t.startsWith(name) || t.startsWith('the ' + name) || t.startsWith('a ' + name)) && (t.includes(' is ') || t.includes(' are ')) && l.length > 40 }) || '';
  const how = L.findIndex(l => l === 'How to Acquire'); const acq = how >= 0 ? L.slice(how + 1, how + 4).join(' ') : '';
  console.log('• ' + p + ' — ' + intro.slice(0, 330) + (acq ? '\n    GET: ' + acq.slice(0, 420) : ''));
}
