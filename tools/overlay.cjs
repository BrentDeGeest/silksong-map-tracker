// Draws one area of the app map with every pin on it, labelled with its id, so positions can be checked by eye.
// Usage (Git Bash):  NODE_PATH="$(npm root -g)" node tools/overlay.cjs <areaId> <out.png> [zoom=1.5] [pad=40]
// Colours: red = item · blue = character/shop (G) · yellow = gate · small grey = route waypoint
const { chromium } = require('playwright'); const path = require('path');
const [area, out, zoomArg, padArg] = process.argv.slice(2); const zoom = +zoomArg || 1.5, pad = padArg === undefined ? 40 : +padArg;
if (!area || !out) { console.error('usage: overlay.cjs <areaId> <out.png> [zoom] [pad]'); process.exit(1) }
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
  await p.goto('file:///' + path.resolve(__dirname, '../www/index.html').split(path.sep).join('/')); await p.waitForTimeout(1200);
  const info = await p.evaluate(({ area, zoom, pad }) => {
    const A = AREAS.find(a => a.id === area); if (!A) return null;
    const x0 = Math.min(...A.r.map(r => r[0])) - pad, y0 = Math.min(...A.r.map(r => r[1])) - pad, x1 = Math.max(...A.r.map(r => r[2])) + pad, y1 = Math.max(...A.r.map(r => r[3])) + pad;
    const inb = pt => pt && pt[0] >= x0 && pt[0] <= x1 && pt[1] >= y0 && pt[1] <= y1; const pins = [];
    IT.forEach(i => { try { if (i.g) return; const pt = placeOf(i); if (inb(pt)) pins.push(['it', i.id, pt, i.t]) } catch (e) { } });
    Object.keys(G).forEach(k => { try { const pt = gp(k); if (inb(pt)) pins.push(['g', k, pt, kids(k).map(i => i.id).join(',')]) } catch (e) { } });
    GATES.forEach(g => { try { const pt = gPos(g); if (inb(pt)) pins.push(['gate', g.id, pt, g.k]) } catch (e) { } });
    Object.keys(NV).forEach(k => { if (inb(NV[k])) pins.push(['nv', k, NV[k], '']) });
    const col = { it: '#ff4d4d', g: '#4dabf7', gate: '#ffd43b', nv: '#999' };
    document.body.innerHTML = `<div id="ov" style="position:relative;width:${(x1 - x0) * zoom}px;height:${(y1 - y0) * zoom}px;overflow:hidden;background:#000">
      <img src="img/map.jpg" style="position:absolute;left:${-x0 * zoom}px;top:${-y0 * zoom}px;width:${W * zoom}px;height:${H * zoom}px;filter:brightness(1.6)">
      ${A.r.map(r => `<div style="position:absolute;left:${(r[0] - x0) * zoom}px;top:${(r[1] - y0) * zoom}px;width:${(r[2] - r[0]) * zoom}px;height:${(r[3] - r[1]) * zoom}px;border:1px dashed #0f0;box-sizing:border-box"></div>`).join('')}
      ${pins.map(([k, id, pt]) => `<div style="position:absolute;left:${(pt[0] - x0) * zoom}px;top:${(pt[1] - y0) * zoom}px;"><i style="position:absolute;left:${k === 'nv' ? -2 : -4}px;top:${k === 'nv' ? -2 : -4}px;width:${k === 'nv' ? 4 : 8}px;height:${k === 'nv' ? 4 : 8}px;border-radius:50%;background:${col[k]};outline:1px solid #000"></i>${k === 'nv' ? '' : `<span style="position:absolute;left:6px;top:-7px;font:bold 10px/1 Arial;color:${col[k]};text-shadow:0 0 2px #000,0 0 2px #000,0 0 3px #000;white-space:nowrap">${id}</span>`}</div>`).join('')}</div>`;
    document.body.style.cssText = 'margin:0;background:#000;overflow:auto';
    return { name: A.n, box: [x0, y0, x1, y1], n: pins.filter(x => x[0] !== 'nv').length, pins: pins.filter(x => x[0] !== 'nv') };
  }, { area, zoom, pad });
  if (!info) { console.error('unknown area ' + area); process.exit(1) }
  await p.waitForTimeout(600); await p.locator('#ov').screenshot({ path: out });
  console.log(JSON.stringify({ name: info.name, box: info.box, pins: info.n })); if (process.env.PINS) console.log(info.pins.map(x => x.join(' ')).join('\n'));
  await b.close();
})();
