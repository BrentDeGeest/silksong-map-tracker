// Saves the text of wiki pages into ref/wiki-text/<Page>.txt (local cache, not committed). Existing files are skipped.
// The wiki refuses curl (403), so this opens the pages in a real browser window through Playwright.
// Usage (Git Bash):  NODE_PATH="$(npm root -g)" node tools/fetch-wiki-pages.cjs Last_Judge Moss_Mother ...
//                    NODE_PATH="$(npm root -g)" node tools/fetch-wiki-pages.cjs --from-data     (every wiki page the app's data links to)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const out = path.resolve(__dirname, '../ref/wiki-text'); fs.mkdirSync(out, { recursive: true });
let pages = process.argv.slice(2).filter(a => !a.startsWith('--'));
if (process.argv.includes('--from-data')) { const { IT, G, WISH } = require('./load-data.cjs'); pages = pages.concat([...new Set([...IT.map(i => i.w), ...Object.values(G).map(g => g.w), ...(WISH || []).map(w => w.w)].filter(Boolean))]); }
const fileOf = p => path.join(out, p.replace(/[^A-Za-z0-9_()'-]/g, '_') + '.txt');
(async () => {
  const todo = pages.filter(p => !fs.existsSync(fileOf(p))); console.log(pages.length + ' pages, ' + todo.length + ' to fetch');
  if (!todo.length) return;
  let b; try { b = await chromium.launch({ channel: 'chrome', headless: false, args: ['--window-position=-2400,0'] }) } catch (e) { b = await chromium.launch({ headless: false }) }
  const ctx = await b.newContext(); const p = await ctx.newPage(); let ok = 0, bad = [];
  for (const name of todo) {
    try {
      const r = await p.goto('https://hollowknight.wiki/w/' + encodeURIComponent(decodeURIComponent(name)).replace(/%2F/g, '/'), { waitUntil: 'domcontentloaded', timeout: 45000 });
      await p.waitForSelector('#mw-content-text', { timeout: 20000 });
      const t = await p.evaluate(() => { const c = document.querySelector('#mw-content-text').cloneNode(true); c.querySelectorAll('script,style,.navbox,.reference,.mw-editsection,table.navbox,.gallery').forEach(e => e.remove()); return document.title + '\n\n' + c.innerText.replace(/\n{3,}/g, '\n\n') });
      if (r.status() !== 200 || t.length < 300) { bad.push(name + ' (' + r.status() + ')'); continue }
      fs.writeFileSync(fileOf(name), t); ok++;
    } catch (e) { bad.push(name + ' (' + String(e.message).slice(0, 60) + ')') }
    await p.waitForTimeout(700);
  }
  console.log('saved ' + ok + (bad.length ? ' | failed: ' + bad.join(', ') : '')); await b.close();
})();
