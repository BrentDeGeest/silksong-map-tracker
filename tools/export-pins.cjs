// Writes every pin the app draws (items, characters/shops, gates) with its map position to ref/pins.json, for the checking tools.
// Usage (Git Bash):  NODE_PATH="$(npm root -g)" node tools/export-pins.cjs
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file:///' + path.resolve(__dirname, '../www/index.html').split(path.sep).join('/')); await p.waitForTimeout(1200);
  const d = await p.evaluate(() => {
    const pins = [];
    IT.forEach(i => { try { const pt = placeOf(i); if (pt) pins.push({ k: 'it', id: i.id, n: i.n, t: i.t, gl: i.gl || '', a: areaOf(i), g: i.g || '', p: pt.map(Math.round), ap: i.ap ? 1 : 0, need: i.need || [], w: i.w ? decodeURIComponent(i.w) : '' }) } catch (e) { } });
    Object.keys(G).forEach(k => { try { pins.push({ k: 'g', id: k, n: G[k].n, t: G[k].npc ? 'npc' : 'group', gl: G[k].gl || '', a: G[k].a, p: gp(k).map(Math.round), ap: 0, w: G[k].w ? decodeURIComponent(G[k].w) : '' }) } catch (e) { } });
    GATES.forEach(g => { try { pins.push({ k: 'gate', id: g.id, n: g.n, t: g.k, a: gArea(g), p: gPos(g).map(Math.round), ap: g.ap ? 1 : 0, hides: g.hides || '' }) } catch (e) { } });
    return { W, H, areas: AREAS.map(a => ({ id: a.id, n: a.n, r: a.r })), pins };
  });
  fs.mkdirSync(path.resolve(__dirname, '../ref'), { recursive: true }); fs.writeFileSync(path.resolve(__dirname, '../ref/pins.json'), JSON.stringify(d));
  console.log('pins', d.pins.length, 'areas', d.areas.length); await b.close();
})();
