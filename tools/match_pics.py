"""Gives single pins their own picture, by matching the wiki's location pictures to pins.

Usage: python tools/match_pics.py       (needs ref/wiki-images.json, ref/pins.json; then run build_pics.py)
Three ways a wiki picture is tied to one pin:
  1. PAIR: a screenshot comes with a "mapshot" (a crop of the in-game map), either in the same table row or with the same
     name and number (Screenshot_SS_Spool_Fragment_3 / Mapshot_SS_Spool_Fragment_03). The mapshot is lined up with the app map,
     which gives a position; the nearest fitting pin gets the screenshot.
  2. CAPTION: a gallery screenshot on an item's page whose caption names an area ("Deep Docks (Centre)"); it goes to that
     page's pin in that area when exactly one is left (words like west/upper/centre break ties).
  3. CROP: a pin that still has no picture at all gets the mapshot itself, if one points at it. A map crop is better than nothing.
Writes ref/pics-pins.json {it:{id:file}, g:{}, gate:{}}, the shrunk pictures in www/img/pins/ (p_<id>.webp),
and ref/pics-report.json (what was matched how, what stayed unmatched).
"""
import json, os, re, subprocess, urllib.parse, cv2, numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); R = lambda *a: os.path.join(ROOT, *a)
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126 Safari/537.36'
db = json.load(open(R('ref', 'wiki-images.json'), encoding='utf8'))
PD = json.load(open(R('ref', 'pins.json'), encoding='utf8')); pins = PD['pins']; areas = PD['areas']
os.makedirs(R('ref', 'wiki-img'), exist_ok=True); os.makedirs(R('www', 'img', 'pins'), exist_ok=True)
BAD = re.compile(r'pre-release|trailer|demo|unused|concept|sketch|magazine|E3|beta|cut content|early|artwork|render|promo|logo|kickstarter', re.I)

def fetch(rel):
    f = R('ref', 'wiki-img', re.sub(r'[^A-Za-z0-9_.()-]', '_', urllib.parse.unquote(rel.split('/')[-1])))
    if not os.path.exists(f) or os.path.getsize(f) < 200:
        subprocess.run(['curl', '-s', '-m', '60', '-A', UA, '-o', f, 'https://cdn.wikimg.net/en/hkwiki/images/' + rel], check=False)
    return f if os.path.exists(f) and os.path.getsize(f) > 200 else None

def shrink(src, dst, side=640):
    im = cv2.imread(src, cv2.IMREAD_UNCHANGED)
    if im is None: return False
    if im.dtype != np.uint8: im = (im / 256).astype(np.uint8)
    h, w = im.shape[:2]; s = min(1.0, side / max(h, w))
    if s < 1: im = cv2.resize(im, (max(1, round(w * s)), max(1, round(h * s))), interpolation=cv2.INTER_AREA)
    return cv2.imwrite(dst, im, [cv2.IMWRITE_WEBP_QUALITY, 74])

# ---- lining a mapshot up with the app map ----
appg = cv2.cvtColor(cv2.imread(R('www', 'img', 'map.jpg')), cv2.COLOR_BGR2GRAY)
sift = cv2.SIFT_create(nfeatures=0, contrastThreshold=0.02); akp, ades = sift.detectAndCompute(appg, None)
flann = cv2.FlannBasedMatcher(dict(algorithm=1, trees=5), dict(checks=64))
pos_cache_f = R('ref', 'mapshot-pos.json'); pos_cache = json.load(open(pos_cache_f)) if os.path.exists(pos_cache_f) else {}

def locate(rel):
    """App-map position of the centre of a mapshot, or None."""
    if rel in pos_cache: return pos_cache[rel]
    res = None; f = fetch(rel)
    if f:
        im = cv2.imread(f)
        if im is not None:
            g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
            if max(g.shape) < 700: g = cv2.resize(g, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC); up = 2.0
            else: up = 1.0
            k, d = sift.detectAndCompute(g, None)
            if d is not None and len(k) >= 10:
                m = flann.knnMatch(d, ades, k=2); good = [a for a, b in m if a.distance < 0.75 * b.distance]
                if len(good) >= 8:
                    src = np.float32([k[x.queryIdx].pt for x in good]); dst = np.float32([akp[x.trainIdx].pt for x in good])
                    M, inl = cv2.estimateAffinePartial2D(src, dst, method=cv2.RANSAC, ransacReprojThreshold=4)
                    if M is not None and inl is not None and int(inl.sum()) >= 7:
                        sc = float(np.hypot(M[0, 0], M[1, 0])) * up
                        if 0.25 < sc < 3.5:
                            c = M @ np.array([g.shape[1] / 2, g.shape[0] / 2, 1.0]); p0 = M @ np.array([0, 0, 1.0]); p1 = M @ np.array([g.shape[1], g.shape[0], 1.0])
                            res = [round(float(c[0])), round(float(c[1])), int(inl.sum()), round(float(min(p0[0], p1[0]))), round(float(min(p0[1], p1[1]))), round(float(max(p0[0], p1[0]))), round(float(max(p0[1], p1[1])))]
    pos_cache[rel] = res; return res

# ---- area names ----
SUB = {'Bonegrave': 'moss', 'Ruined Chapel': 'moss', 'Mosshome': 'bb', 'Craw Lake': 'grey', 'Halfway Home': 'grey', "Pilgrim's Rest": 'far', 'Weavenest Cindril': 'far', 'Skull Cave': 'far',
       'Chapel of the Beast': 'hunt', 'Citadel Spa': 'cchor', 'Grand Bellway': 'cchor', 'Voltnest': 'karak', 'Coral Tower': 'karak', 'Bilehaven': 'bile', 'Weavenest Murglin': 'bile', 'Pale Lake': 'ducts',
       'Fleatopia': 'ducts', 'Brightvein': 'fay', 'Weavenest Karn': 'worm', 'The Stage': 'cvault', 'The Cauldron': 'cunder', 'Terminus': 'ccrad', 'Weavenest Absolom': 'abyss', 'First Shrine': 'csong',
       'Lost Verdania': 'verd', 'Bellveins': 'bell', 'The Mist': 'organ', 'Marrow': 'marrow', 'Citadel': None}
NAMES = {}
for a in areas:
    for part in a['n'].split(' & '): NAMES[part] = a['id']; NAMES[part.replace('The ', '')] = a['id']
for k, v in SUB.items():
    if v: NAMES[k] = v
NAME_RE = sorted(NAMES.keys(), key=len, reverse=True)
def area_in(text):
    for n in NAME_RE:
        if re.search(r'\b' + re.escape(n) + r'\b', text, re.I): return NAMES[n]
    return None
PAGE_AREA = {p: area_in(p.replace('_', ' ')) for p in db}
box = {a['id']: (min(r[0] for r in a['r']), min(r[1] for r in a['r']), max(r[2] for r in a['r']), max(r[3] for r in a['r'])) for a in areas}

def stem(rel):
    n = urllib.parse.unquote(rel.split('/')[-1]); m = re.match(r'(?:Mapshot|Screenshot)_SS_(.+?)_?0*(\d+)?\.(png|jpg)$', n, re.I)
    return (m.group(1).lower().rstrip('_'), int(m.group(2)) if m.group(2) else 0) if m else (n.lower(), -1)

by_page = {}
for p in pins:
    if p.get('w'): by_page.setdefault(p['w'], []).append(p)
miss = []; caps = []; assign = {}; how = {}; report = {'pair': 0, 'caption': 0, 'crop': 0, 'unlocated_mapshots': 0, 'no_pin_near': 0}
def give(pin, rel, kind):
    key = pin['k'] + ':' + pin['id']
    if key in assign and how[key] != 'crop': return False
    assign[key] = rel; how[key] = kind; return True
def only_inside(cands, xy):
    """The single candidate inside the crop; with several, the one clearly closest to the crop's centre; else None."""
    if len(xy) < 7: return None
    c = [p for p in cands if xy[3] - 6 <= p['p'][0] <= xy[5] + 6 and xy[4] - 6 <= p['p'][1] <= xy[6] + 6 and (p['k'] + ':' + p['id']) not in assign]
    if len(c) == 1: return c[0]
    if len(c) > 1:
        d = sorted((float(np.hypot(p['p'][0] - xy[0], p['p'][1] - xy[1])), i) for i, p in enumerate(c))
        if d[0][0] < 0.45 * d[1][0]: return c[d[0][1]]
    return None
def nearest(cands, xy, maxd):
    best = None
    for p in cands:
        d = float(np.hypot(p['p'][0] - xy[0], p['p'][1] - xy[1]))
        if d <= maxd and (best is None or d < best[0]): best = (d, p)
    return best[1] if best else None

for page, d in db.items():
    shots = [g for g in d.get('gallery', []) if 'Screenshot' in g['src'] and not BAD.search(g.get('cap', ''))]
    maps = [g['src'] for g in d.get('gallery', []) if 'Mapshot' in g['src']] + [x for r in d.get('rows', []) for x in r['imgs'] if 'Mapshot' in x]
    own = by_page.get(page, []); parea = PAGE_AREA.get(page); is_area = page.replace('_', ' ') in NAMES
    pairs = []
    for r in d.get('rows', []):                                   # same table row
        s = [x for x in r['imgs'] if 'Screenshot' in x]; m = [x for x in r['imgs'] if 'Mapshot' in x]
        if s and m: pairs.append((s[0], m[0], ''))
    mstem = {stem(m): m for m in maps}
    for g in shots:                                               # same name and number
        st = stem(g['src'])
        if st in mstem and st[1] >= 0: pairs.append((g['src'], mstem[st], g.get('cap', '')))
    for s, m, cap in pairs:
        xy = locate(m)
        if not xy: report['unlocated_mapshots'] += 1; continue
        # the mapshot is a wide crop: the thing is somewhere inside it, not at its centre
        if own and not is_area: pin = only_inside(own, xy)
        else:   # area page: the one arena inside the crop, else the one boss
            pin = only_inside([p for p in pins if p['k'] == 'gate' and p['t'] == 'fight'], xy) or only_inside([p for p in pins if p['k'] == 'it' and p['t'] == 'boss'], xy)
        # Same number does not always mean same place (the wiki numbers screenshots and mapshots separately, bug report 13 Oct 2026):
        # when the screenshot's caption names an area, the pin must be in that area, else leave it to the caption step below.
        ca = area_in(cap) if cap else None
        if pin and ca and pin.get('a') != ca: report['pair_wrong_area'] = report.get('pair_wrong_area', 0) + 1; continue
        if pin and give(pin, s, 'pair'): report['pair'] += 1
        elif not pin:
            report['no_pin_near'] += 1; dd = sorted((float(np.hypot(p['p'][0] - xy[0], p['p'][1] - xy[1])), p['id']) for p in (own if own and not is_area else pins)); miss.append([page, s.split('/')[-1], xy[:2], round(dd[0][0]) if dd else -1, dd[0][1] if dd else ''])
    if len(own) > 1:                                              # caption names an area
        for g in shots:
            a = area_in(g.get('cap', ''))
            if not a: continue
            c = [p for p in own if p['a'] == a and (p['k'] + ':' + p['id']) not in assign]
            cap = g['cap'].lower(); b = box.get(a)
            if len(c) > 1 and b:
                key = None
                if re.search(r'\bwest|left', cap): key = lambda p: p['p'][0]
                elif re.search(r'\beast|right', cap): key = lambda p: -p['p'][0]
                elif re.search(r'\bnorth|upper|top|above', cap): key = lambda p: p['p'][1]
                elif re.search(r'\bsouth|lower|bottom|below', cap): key = lambda p: -p['p'][1]
                elif re.search(r'centre|center|central|middle', cap): key = lambda p: abs(p['p'][0] - (b[0] + b[2]) / 2) + abs(p['p'][1] - (b[1] + b[3]) / 2)
                if key: c = [sorted(c, key=key)[0]]
            if len(c) == 1 and give(c[0], g['src'], 'caption'): report['caption'] += 1; caps.append([c[0]['id'], c[0]['n'], c[0]['a'], g['cap'][:70]])
    if is_area:                                                   # area page gallery: its Bellway, Ventrica and only bench
        for g in shots:
            cap = g.get('cap', '')
            for word, typ in (('bellway', 'bellway'), ('ventrica', 'tube'), ('bench', 'bench')):
                if re.search(word, cap, re.I):
                    c = [p for p in pins if p['k'] == 'it' and p['t'] == typ and p['a'] == parea and (p['k'] + ':' + p['id']) not in assign]
                    if len(c) == 1 and give(c[0], g['src'], 'caption'): report['caption'] += 1
                    break

# crops for pins that have nothing else
main_ok = {p for p, d in db.items() if (d.get('main') and '_Map' not in d['main']) or any('Screenshot' in g['src'] for g in d.get('gallery', []))}
for page, d in db.items():
    own = by_page.get(page, [])
    for g in d.get('gallery', []):
        if 'Mapshot' not in g['src'] or page in main_ok: continue
        xy = locate(g['src'])
        if not xy: continue
        pin = only_inside(own or [p for p in pins if p['t'] in ('bench', 'bellway', 'tube')], xy)
        if pin and (pin['k'] + ':' + pin['id']) not in assign and give(pin, g['src'], 'crop'): report['crop'] += 1
json.dump(pos_cache, open(pos_cache_f, 'w'))

out = {'it': {}, 'g': {}, 'gate': {}}; kb = 0
for key, rel in assign.items():
    k, pid = key.split(':', 1); src = fetch(rel)
    if not src: continue
    name = 'p_' + re.sub(r'[^A-Za-z0-9_-]', '_', pid) + '.webp'
    if shrink(src, R('www', 'img', 'pins', name)): out[k][pid] = name; kb += os.path.getsize(R('www', 'img', 'pins', name))
json.dump(out, open(R('ref', 'pics-pins.json'), 'w', encoding='utf8'))
report['pins_with_own_picture'] = {k: len(v) for k, v in out.items()}; report['size_mb'] = round(kb / 1024 / 1024, 2)
report['how'] = how; report['caps'] = caps; report['miss'] = miss; json.dump(report, open(R('ref', 'pics-report.json'), 'w', encoding='utf8'), indent=0)
print({k: v for k, v in report.items() if k not in ('how', 'caps', 'miss')})
