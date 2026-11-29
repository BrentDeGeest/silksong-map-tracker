// Checks one area in the real app (headless Chromium): page errors, duplicate ids, pins outside their area's box,
// item status with nothing vs. with everything, and that directions reach every pin.
// Usage (Git Bash): NODE_PATH="$(npm root -g)" node tools/verify-area.cjs <areaId> [screenshot.png]
const { chromium } = require('playwright'); const path = require('path');
const [area, shot] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 900 }, colorScheme: 'dark' }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file:///' + path.resolve(__dirname, '../www/index.html').split(path.sep).join('/')); await p.waitForTimeout(1500);
  const r = await p.evaluate((area) => { const o = {}; const its = IT.filter(i => areaOf(i) === area); const gs = Object.keys(G).filter(k => G[k].a === area);
    o.items = its.length; o.groups = gs.length; const ids = IT.map(i => i.id).concat(GATES.map(g => g.id)); o.duplicateIds = ids.length - new Set(ids).size;
    o.outsideBox = its.filter(i => !i.g && i.p && areaIdAt(...i.p) !== area).map(i => i.id + '→' + areaIdAt(...i.p)).concat(gs.filter(k => areaIdAt(...G[k].p) !== area).map(k => k + '→' + areaIdAt(...G[k].p)));
    o.greenWithNothing = its.filter(i => st(i) === 'green').map(i => i.id);
    PW.concat(KEYS, FLAGS).forEach(([k]) => S.have[k] = 1); IT.forEach(i => { if (i.t === 'boss' || i.t === 'power' || i.t === 'key' || i.t === 'tool' || i.t === 'crest') S.done[i.id] = 1 }); AREAS.forEach(a => S.areas[a.id] = 1); WISH.forEach(w => { S.wd = S.wd || {}; }); refresh();
    
    o.redWithEverything = its.filter(i => st(i) === 'red').map(i => i.id + '[' + needs(i).filter(n => !req(n)).join(',') + ']');
    const bad = []; its.forEach(i => { try { showWay('it', i.id); if (!(R && R.res)) bad.push(i.id + ':no route') } catch (e) { bad.push(i.id + ':' + e.message.slice(0, 40)) } }); gs.forEach(k => { try { showWay('g', k); if (!(R && R.res)) bad.push(k + ':no route') } catch (e) { bad.push(k + ':' + e.message.slice(0, 40)) } });
    o.routeProblems = bad; try { clearRoute() } catch (e) { } try { closeSheet(); moveToArea(area) } catch (e) { } return o }, area);
  console.log(JSON.stringify(r)); console.log('page errors: ' + JSON.stringify(errs));
  if (shot) { await p.waitForTimeout(1200); await p.screenshot({ path: shot }) } await b.close();
})();
