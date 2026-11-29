"""Builds www/data/area-shapes.js: which area every bit of the map's rooms belongs to, so the dark cover over areas you
haven't unlocked follows the real rooms instead of rectangles (and the app can tell which area a spot is in).

Usage:  python tools/build_area_shapes.py
Needs:  www/img/map.jpg, www/data/areas.js; optional: ref/transforms.json + ref/wiki-maps/<Area>_Map_Clean.png (tools/check_area.py,
        tools/fetch-wiki-maps.sh) to take the Citadel areas' borders from the wiki's own area maps.
How:    1. room pixels = everything on the map that isn't black;
        2. each room pixel gets the area of the smallest rectangle in AREAS around it (as before), or the nearest one within 140 px;
        3. Citadel: the wiki draws each area's map with that area lit up, so where one of those maps is clearly the brightest,
           its area wins (only for the areas where that works reliably: see WIKI);
        4. shrunk to cells of K x K map pixels (majority vote) and written run-length encoded, one row per line.
"""
import cv2, json, math, os, re, numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
R = lambda *a: os.path.join(ROOT, *a)
K = 8  # map pixels per cell
# wiki area maps whose lit-up area is reliable to pick out (Whiteward, Songclave and the Vaults are lit too faintly)
WIKI = {'Choral_Chambers': 'cchor', 'High_Halls': 'chall', 'Cogwork_Core': 'ccog', 'Memorium': 'cmem', 'Underworks': 'cunder', 'Grand_Gate': 'gate'}
# compared against these too, so a spot lit in their maps isn't given to the areas above
WIKI_ALSO = {'Songclave': 'csong', 'Whispering_Vaults': 'cvault', 'Whiteward': 'cward'}

app = cv2.imread(R('www', 'img', 'map.jpg')); H, W = app.shape[:2]
src = open(R('www', 'data', 'areas.js'), encoding='utf8').read()
AREAS = [(m.group(1), json.loads(m.group(2))) for m in re.finditer(r'\{id:"(\w+)",[^\n]*?\bn:"[^"]*",r:(\[\[.*?\]\])\}', src)]
# every area must be in the shapes, or its rooms stay dark even after it's unlocked (Mount Fay was skipped once: it has a uses:[…] field)
assert len(AREAS) == len(re.findall(r'\{id:"\w+"', src.split('const AREAS=')[1].split('];')[0])), 'an area in AREAS was not read'
ids = [a for a, _ in AREAS]

gray = cv2.cvtColor(app, cv2.COLOR_BGR2GRAY)
room = cv2.dilate((gray > 18).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0

# 2. rectangles: smallest one around the pixel wins; else the nearest within 140 px
lab = np.zeros((H, W), np.int16); best = np.full((H, W), 1e12)
for i, (a, rs) in enumerate(AREAS):
    for r in rs:
        x0, y0, x1, y1 = [max(0, v) for v in r]; ar = (r[2] - r[0]) * (r[3] - r[1])
        sub = best[y0:y1 + 1, x0:x1 + 1]; m = ar < sub
        sub[m] = ar; lab[y0:y1 + 1, x0:x1 + 1][m] = i + 1
far = (lab == 0) & room
if far.any():
    s = 4; h, w = H // s + 1, W // s + 1; dist = np.full((h, w), 1e9); near = np.zeros((h, w), np.int16)
    for i, (a, rs) in enumerate(AREAS):
        inside = np.ones((h, w), np.uint8)
        for r in rs: inside[max(0, r[1] // s):r[3] // s + 1, max(0, r[0] // s):r[2] // s + 1] = 0
        d = cv2.distanceTransform(inside, cv2.DIST_L2, 5) * s
        m = d < dist; dist[m] = d[m]; near[m] = i + 1
    ys, xs = np.nonzero(far); dd = dist[ys // s, xs // s]; ok = dd < 140
    lab[ys[ok], xs[ok]] = near[ys[ok] // s, xs[ok] // s]

# 3. the wiki's area maps for the Citadel
tf_path = R('ref', 'transforms.json')
if os.path.exists(tf_path):
    tfs = json.load(open(tf_path)); names = [n for n in list(WIKI) + list(WIKI_ALSO) if n in tfs and os.path.exists(R('ref', 'wiki-maps', n + '_Map_Clean.png'))]
    V = []; C = []
    for wm in names:
        t = tfs[wm]; im = cv2.imread(R('ref', 'wiki-maps', wm + '_Map_Clean.png'))
        v = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)[:, :, 2].astype(np.float32); cut = int(v.shape[0] * 0.14)
        cov = np.ones_like(v); cov[:cut] = 0; v[:cut] = 0; v = cv2.blur(v, (7, 7))
        th = math.radians(t['rot']); sc = t['s']
        M = np.float32([[sc * math.cos(th), -sc * math.sin(th), t['tx']], [sc * math.sin(th), sc * math.cos(th), t['ty']]])
        vv = cv2.warpAffine(v, M, (W, H)); cc = cv2.warpAffine(cov, M, (W, H)) > .5
        lit = vv[cc & (vv > 15)]; vv /= max(1, np.percentile(lit, 50)); vv[~cc] = -1
        V.append(vv); C.append(cc)
    if V:
        V = np.stack(V); o = np.argsort(-V, axis=0); b, s2 = o[0], o[1]
        bv = np.take_along_axis(V, b[None], 0)[0]; sv = np.take_along_axis(V, s2[None], 0)[0]
        cit = {i + 1 for i, a in enumerate(ids) if a in set(WIKI.values()) | set(WIKI_ALSO.values()) | {'ccrad', 'organ'}}
        inCit = np.isin(lab, list(cit))
        for j, wm in enumerate(names):
            if wm not in WIKI: continue
            m = (b == j) & (bv > .6) & (bv > sv * 1.35) & room & inCit
            lab[m] = ids.index(WIKI[wm]) + 1
        print('wiki borders used for', ', '.join(WIKI[n] for n in names if n in WIKI))
lab[~room] = 0

# 4. cells: majority area among room pixels; mostly-empty cells stay 0
h, w = math.ceil(H / K), math.ceil(W / K)
pad = np.zeros((h * K, w * K), np.int16); pad[:H, :W] = lab
blocks = pad.reshape(h, K, w, K).transpose(0, 2, 1, 3).reshape(h, w, K * K)
cnt = np.stack([(blocks == i).sum(2) for i in range(len(ids) + 1)]); cnt[0] = 0
cells = cnt.argmax(0).astype(np.int16); cells[cnt.max(0) <= K * K * .04] = 0
# grow every area one cell into the empty cells around it, so room outlines and their glow are covered too
grow = cells.copy()
for _ in range(1):
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        sh = np.roll(cells, (dy, dx), (0, 1)); m = (grow == 0) & (sh > 0); grow[m] = sh[m]
cells = grow

ch = lambda i: '.' if i == 0 else chr(64 + i) if i <= 26 else chr(96 + i - 26)
rows = []
for y in range(h):
    r = cells[y]; out = []; x = 0
    while x < w:
        e = x
        while e < w and r[e] == r[x]: e += 1
        out.append(ch(int(r[x])) + (str(e - x) if e - x > 1 else '')); x = e
    rows.append(''.join(out))
js = ('// Made by tools/build_area_shapes.py from the map and AREAS: which area each ' + str(K) + 'x' + str(K) + ' block of the map belongs to.\n'
      '// Used for the dark cover over areas not unlocked yet and to tell which area a spot is in. Don\'t edit by hand.\n'
      'const ASHAPE={k:' + str(K) + ',w:' + str(w) + ',h:' + str(h) + ',ids:' + json.dumps(ids) + ',rows:' + json.dumps('\n'.join(rows)) + '};\n')
open(R('www', 'data', 'area-shapes.js'), 'w', encoding='utf8', newline='\n').write(js)
print('cells', w, 'x', h, '| size', len(js) // 1024, 'KB')
# preview
cols = np.random.RandomState(3).randint(60, 255, (len(ids) + 1, 3)); cols[0] = 0
prev = cv2.resize(cols[cells].astype(np.uint8), (W // 2, H // 2), interpolation=cv2.INTER_NEAREST)
cv2.imwrite(R('ref', 'area-shapes.png'), cv2.addWeighted(cv2.resize(app, (W // 2, H // 2)), .6, prev, .5, 0))
