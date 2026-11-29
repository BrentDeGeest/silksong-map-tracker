// Draws the decorations of the styles (corner flourishes, dividers, button ornaments, the needle) as small SVG pictures,
// one colour set per style, and writes them with the title font and the grain texture into www/css/app.css,
// between the UI-ORNAMENTS markers. Everything is embedded (data: URLs), so it also works when the page is opened from disk.
// All drawings are our own, made to fit the games' look; nothing is copied from the games.
// Usage: node tools/build_ui.cjs
const fs = require('fs'); const path = require('path');
const root = path.resolve(__dirname, '..'), cssF = path.join(root, 'www/css/app.css');
const uri = svg => `url("data:image/svg+xml,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}")`;
const S = (vb, body) => `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${vb}'>${body}</svg>`;

// colours per style: c1 = the lines (bone, pale, moss), c2 = the gem / thread, bg = the dark behind (for cut-outs)
const LOOK = {
  silk: { c1: '#e6cbb8', c2: '#d43b3b', bg: '#120c0d' },
  hk: { c1: '#e3ecf6', c2: '#a9d4ff', bg: '#0a0d13' },
  moss: { c1: '#a9d491', c2: '#e3f7b9', bg: '#0b120d' },
};

// a corner flourish: double frame line that curls in, with a small diamond (drawn for the top-left corner)
const corner = (c, rot) => S('0 0 40 40', `<g transform='rotate(${rot} 20 20)'><g fill='none' stroke='${c.c1}' stroke-width='1.4' stroke-linecap='round'>
 <path d='M2 38V12C2 6 6 2 12 2H38'/><path d='M7 28V14c0-4 3-7 7-7h14' opacity='.5'/><path d='M2 22c5 0 9-4 9-10s4-9 10-9' opacity='.85'/></g>
 <path d='M13 9.5l3 3-3 3-3-3z' fill='${c.c2}'/></g>`);

// the divider under titles, different for each style
const divider = {
  // Silksong: a red silk thread waving in from both sides, a bone needle in the middle
  silk: c => S('0 0 220 16', `<defs><linearGradient id='g' x1='0' x2='1'><stop offset='0' stop-color='${c.c2}' stop-opacity='0'/><stop offset='.45' stop-color='${c.c2}'/><stop offset='.55' stop-color='${c.c2}'/><stop offset='1' stop-color='${c.c2}' stop-opacity='0'/></linearGradient></defs>
   <path d='M0 8C22 3 44 13 66 8S90 3 96 8M124 8C130 13 154 3 176 8S198 13 220 8' fill='none' stroke='url(#g)' stroke-width='1.4'/>
   <path d='M92 8Q91 6.6 94 6.6L122 7.3 130 8 122 8.7 94 9.4Q91 9.4 92 8z' fill='${c.c1}'/><ellipse cx='97' cy='8' rx='2.6' ry='.7' fill='${c.bg}'/>
   <circle cx='80' cy='8' r='1.5' fill='${c.c1}'/><circle cx='140' cy='8' r='1.5' fill='${c.c1}'/>`),
  // Hollow Knight: a thin line with a fleur scroll on each side of a pale gem
  hk: c => S('0 0 220 16', `<defs><linearGradient id='g' x1='0' x2='1'><stop offset='0' stop-color='${c.c1}' stop-opacity='0'/><stop offset='.5' stop-color='${c.c1}'/><stop offset='1' stop-color='${c.c1}' stop-opacity='0'/></linearGradient></defs>
   <path d='M0 8H88M132 8H220' stroke='url(#g)' stroke-width='1'/>
   <g fill='none' stroke='${c.c1}' stroke-width='1.3' stroke-linecap='round'><path d='M103 8c-4-6-11-6-13-1c0 3 3 4 5 2'/><path d='M103 8c-4 6-11 6-13 1'/><path d='M117 8c4-6 11-6 13-1c0 3-3 4-5 2'/><path d='M117 8c4 6 11 6 13 1'/></g>
   <path d='M110 2l5 6-5 6-5-6z' fill='${c.c2}'/><circle cx='80' cy='8' r='1.4' fill='${c.c1}'/><circle cx='140' cy='8' r='1.4' fill='${c.c1}'/>`),
  // Greenpath: a vine with small leaves and a bud in the middle
  moss: c => S('0 0 220 16', `<defs><linearGradient id='g' x1='0' x2='1'><stop offset='0' stop-color='${c.c1}' stop-opacity='0'/><stop offset='.5' stop-color='${c.c1}'/><stop offset='1' stop-color='${c.c1}' stop-opacity='0'/></linearGradient></defs>
   <path d='M0 9C30 6 60 11 100 8M120 8C160 11 190 6 220 9' fill='none' stroke='url(#g)' stroke-width='1.3'/>
   ${[40, 64, 86, 134, 156, 180].map((x, i) => `<path d='M${x} 8.5q4 -5 8 -1q-4 3 -8 1z' fill='${c.c1}' opacity='.85' transform='rotate(${i % 2 ? 18 : -18} ${x} 8.5)'/>`).join('')}
   <path d='M110 2c4 3 4 9 0 12c-4-3-4-9 0-12z' fill='${c.c2}'/><path d='M104 9c3-1 4-3 6-6M116 9c-3-1-4-3-6-6' fill='none' stroke='${c.c1}' stroke-width='1.1'/>`),
};
// half a divider, for both sides of a section title
const half = (k, c, flip) => S('0 0 90 14', `<g ${flip ? "transform='translate(90 0) scale(-1 1)'" : ''}><defs><linearGradient id='g' x1='0' x2='1'><stop offset='0' stop-color='${k === 'silk' ? c.c2 : c.c1}' stop-opacity='0'/><stop offset='1' stop-color='${k === 'silk' ? c.c2 : c.c1}'/></linearGradient></defs>
 <path d='${k === 'silk' ? 'M0 7C20 3 40 11 60 7S78 4 80 7' : k === 'moss' ? 'M0 8C25 6 50 9 80 7' : 'M0 7H76'}' fill='none' stroke='url(#g)' stroke-width='1.3'/>
 <path d='M84 7l-3.5 -4l-3.5 4l3.5 4z' fill='${c.c2}'/><circle cx='68' cy='7' r='1.3' fill='${c.c1}'/></g>`);
// the curled ornament beside menu buttons (left one; the right one is mirrored)
const fleur = (c, flip) => S('0 0 30 20', `<g ${flip ? "transform='translate(30 0) scale(-1 1)'" : ''}><g fill='none' stroke='${c.c1}' stroke-width='1.5' stroke-linecap='round'>
 <path d='M29 10H13'/><path d='M13 10c-3-6-9-7-10-2c0 3 3 4 5 2'/><path d='M13 10c-3 6-9 7-10 2c0-3 3-4 5-2'/></g><path d='M19 10l3-3 3 3-3 3z' fill='${c.c2}'/></g>`);
// a needle: the handle of the bottom card
const needle = c => S('0 0 96 12', `<path d='M6 6Q3 4 6.5 3.9L84 5.3 94 6 84 6.7 6.5 8.1Q3 8 6 6z' fill='${c.c1}'/><ellipse cx='12' cy='6' rx='3.6' ry='1' fill='${c.bg}'/>
 <path d='M8.5 6C2 6 2 10 -4 9' fill='none' stroke='${c.c2}' stroke-width='1.2'/>`);

let css = `/* UI-ORNAMENTS:START (made by tools/build_ui.cjs, don't edit by hand) */\n`;
const font = fs.readFileSync(path.join(__dirname, 'ui/Cinzel-700.woff2')).toString('base64');
css += `@font-face{font-family:"Cinzel";font-weight:700;font-style:normal;font-display:swap;src:url(data:font/woff2;base64,${font}) format("woff2")}\n`;
const grain = fs.readFileSync(path.join(__dirname, 'ui/grain.png')).toString('base64');
css += `:root{--grain:url(data:image/png;base64,${grain})}\n`;
for (const k of Object.keys(LOOK)) { const c = LOOK[k];
  css += `:root[data-look="${k}"]{--o-tl:${uri(corner(c, 0))};--o-tr:${uri(corner(c, 90))};--o-br:${uri(corner(c, 180))};--o-bl:${uri(corner(c, 270))};--o-div:${uri(divider[k](c))};--o-hl:${uri(half(k, c, 0))};--o-hr:${uri(half(k, c, 1))};--o-fl:${uri(fleur(c, 0))};--o-fr:${uri(fleur(c, 1))};--o-needle:${uri(needle(c))}}\n` }
css += `/* UI-ORNAMENTS:END */`;
let s = fs.readFileSync(cssF, 'utf8'); const a = s.indexOf('/* UI-ORNAMENTS:START'), b = s.indexOf('/* UI-ORNAMENTS:END */');
s = a >= 0 && b > a ? s.slice(0, a) + css + s.slice(b + '/* UI-ORNAMENTS:END */'.length) : s.replace(/\s*$/, '') + '\n' + css + '\n';
fs.writeFileSync(cssF, s); console.log('ornaments written: ' + Math.round(css.length / 1024) + ' KB');
