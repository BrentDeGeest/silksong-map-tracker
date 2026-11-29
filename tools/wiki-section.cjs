// Prints one section of cached wiki pages (ref/wiki-text). Usage: node tools/wiki-section.cjs "<Section title>" [--tail] [--max=1200] Page1 Page2 ...
// --tail keeps only the advice paragraphs after the "Hits: N" stagger line (handy for "Behaviour and Tactics").
const fs = require('fs'); const path = require('path');
const args = process.argv.slice(2); const sec = args.shift(); const tail = args.includes('--tail');
const max = +((args.find(a => a.startsWith('--max=')) || '--max=1200').slice(6)); const pages = args.filter(a => !a.startsWith('--'));
const HEADS = ['Background', 'In-game Events', 'Behaviour and Tactics', 'Needolin Dialogue', 'Location', 'Creation and Development', 'Gallery', 'Achievements', 'Trivia', 'Update History', 'Names in Other Languages', 'References', 'Description', 'How to Acquire', 'Dialogue', 'Usage', 'Notes', 'Tips', 'Strategy', 'Sub-Areas', 'Wishes', 'Lore'];
for (const p of pages) {
  const f = path.resolve(__dirname, '../ref/wiki-text', p.replace(/[^A-Za-z0-9_()'-]/g, '_') + '.txt');
  if (!fs.existsSync(f)) { console.log('\n=== ' + p + ': not cached'); continue }
  const L = fs.readFileSync(f, 'utf8').split('\n'); const idx = L.map((l, i) => l.trim() === sec ? i : -1).filter(i => i >= 0); const s = idx[idx.length - 1];
  if (s === undefined) { console.log('\n=== ' + p + ': no section "' + sec + '"'); continue }
  let e = L.length; for (let i = s + 1; i < L.length; i++) if (HEADS.includes(L[i].trim()) && L[i].trim() !== sec) { e = i; break }
  let body = L.slice(s + 1, e).map(l => l.trim()).filter(Boolean);
  if (tail) { const h = body.map((l, i) => /^Hits:\s*\d+/.test(l) ? i : -1).filter(i => i >= 0); if (h.length) body = body.slice(h[h.length - 1] + 1) }
  const last = +((args.find(a => a.startsWith('--last=')) || '--last=0').slice(7));   // --last=N: only the final N characters (the advice usually comes last)
  const text = body.join('\n'); console.log('\n=== ' + p + '\n' + (last ? text.slice(-last) : text.slice(0, max)));
}
