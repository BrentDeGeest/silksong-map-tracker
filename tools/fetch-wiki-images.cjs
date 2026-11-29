// Collects the picture addresses of wiki pages into ref/wiki-images.json (local cache; pages already in it are skipped).
// For each page: the main picture (infobox), the gallery pictures with captions, and every table row that has a picture
// (row text + screenshot + "mapshot", the small map crop that shows where a thing is).
// Usage (Git Bash): NODE_PATH="$(npm root -g)" node tools/fetch-wiki-images.cjs --from-data | Page1 Page2 …
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const out = path.resolve(__dirname, '../ref/wiki-images.json'); const db = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : {};
let pages = process.argv.slice(2).filter(a => !a.startsWith('--'));
if (process.argv.includes('--from-data')) { const { IT, G, AREAS } = require('./load-data.cjs'); pages = pages.concat([...new Set([...IT.map(i => i.w), ...Object.values(G).map(g => g.w)].filter(Boolean).map(w => decodeURIComponent(w)))]) }
(async () => {
  const todo = [...new Set(pages)].filter(p => !db[p]); console.log(pages.length + ' pages, ' + todo.length + ' to fetch'); if (!todo.length) return;
  let b; try { b = await chromium.launch({ channel: 'chrome', headless: false, args: ['--window-position=-2400,0'] }) } catch (e) { b = await chromium.launch({ headless: false }) }
  const p = await (await b.newContext()).newPage(); let ok = 0; const bad = [];
  for (const name of todo) {
    try {
      await p.goto('https://hollowknight.wiki/w/' + encodeURIComponent(name).replace(/%2F/g, '/'), { waitUntil: 'domcontentloaded', timeout: 45000 }); await p.waitForSelector('#mw-content-text', { timeout: 20000 });
      db[name] = await p.evaluate(() => {
        const full = s => { s = s || ''; const m = s.match(/\/images\/thumb\/(.\/..\/[^/]+)\//); if (m) return m[1]; const n = s.match(/\/images\/(.\/..\/[^/?]+)/); return n ? n[1] : '' };
        const root = document.querySelector('#mw-content-text'); const junk = /Dialogue|Bestiary|Icon|icon|\.svg|Rosary_?(Small)?\.png|Shell_Shard|Mask\.png/;
        const info = [...root.querySelectorAll('.portable-infobox img, .infobox img')].map(i => full(i.getAttribute('src'))).filter(s => s && !junk.test(s));
        const gallery = [...root.querySelectorAll('.gallerybox')].map(g => ({ src: full((g.querySelector('img') || {}).getAttribute && g.querySelector('img').getAttribute('src')), cap: (g.querySelector('.gallerytext') || {}).innerText || '' })).filter(x => x.src).map(x => ({ src: x.src, cap: x.cap.replace(/\s+/g, ' ').trim().slice(0, 160) }));
        const rows = []; root.querySelectorAll('table tr').forEach(tr => { const imgs = [...tr.querySelectorAll('img')].map(i => full(i.getAttribute('src'))).filter(s => /Mapshot|Screenshot/.test(s)); if (!imgs.length) return; rows.push({ text: tr.innerText.replace(/\s+/g, ' ').trim().slice(0, 260), imgs }) });
        return { main: info[0] || '', info: info.slice(0, 4), gallery: gallery.slice(0, 40), rows: rows.slice(0, 80) } });
      ok++; if (ok % 20 === 0) fs.writeFileSync(out, JSON.stringify(db));
    } catch (e) { bad.push(name + ' (' + String(e.message).slice(0, 50) + ')') }
    await p.waitForTimeout(500);
  }
  fs.writeFileSync(out, JSON.stringify(db)); console.log('saved ' + ok + (bad.length ? ' | failed: ' + bad.join(', ') : '')); await b.close();
})();
