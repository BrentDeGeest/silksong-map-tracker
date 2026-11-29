"""Lines a wiki area map up with the app map and compares the wiki's icons with the app's pins.

Usage:  python tools/check_area.py <Wiki_Name> [more wiki names...]      e.g.  python tools/check_area.py Greymoor Craw_Lake
Needs:  ref/wiki-maps/<Wiki_Name>_Map_Clean.png and _Map_Marked.png (tools/fetch-wiki-maps.sh), ref/pins.json (tools/export-pins.cjs)
Writes: ref/transforms.json        app = s * wiki + [tx, ty], remembered per wiki map
        ref/check/<Wiki_Name>.png  the wiki's marked map with the app's pins drawn on it (red = item, blue = character, yellow = gate;
                                   green boxes = icons found on the wiki map)
        ref/check/<Wiki_Name>.json icons without a pin and pins without an icon, in app coordinates
"""
import sys, json, os, cv2, numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
R = lambda *a: os.path.join(ROOT, *a)
FAR = 30  # app pixels: further than this from any icon / pin counts as "no match"

app = cv2.imread(R('www', 'img', 'map.jpg'))
appg = cv2.cvtColor(app, cv2.COLOR_BGR2GRAY)
pins = json.load(open(R('ref', 'pins.json'), encoding='utf8'))['pins']
tf_path = R('ref', 'transforms.json')
tfs = json.load(open(tf_path)) if os.path.exists(tf_path) else {}
os.makedirs(R('ref', 'check'), exist_ok=True)
sift = cv2.SIFT_create(nfeatures=0, contrastThreshold=0.02)
app_kp = None


def register(clean):
    global app_kp
    if app_kp is None:
        app_kp = sift.detectAndCompute(appg, None)
    k2, d2 = app_kp
    k1, d1 = sift.detectAndCompute(cv2.cvtColor(clean, cv2.COLOR_BGR2GRAY), None)
    if d1 is None or len(k1) < 12:
        return None
    m = cv2.FlannBasedMatcher(dict(algorithm=1, trees=5), dict(checks=64)).knnMatch(d1, d2, k=2)
    good = [a for a, b in m if a.distance < 0.75 * b.distance]
    if len(good) < 12:
        return None
    src = np.float32([k1[x.queryIdx].pt for x in good])
    dst = np.float32([k2[x.trainIdx].pt for x in good])
    M, inl = cv2.estimateAffinePartial2D(src, dst, method=cv2.RANSAC, ransacReprojThreshold=3)
    if M is None:
        return None
    return {'s': round(float(np.hypot(M[0, 0], M[1, 0])), 5), 'tx': round(float(M[0, 2]), 2), 'ty': round(float(M[1, 2]), 2),
            'rot': round(float(np.degrees(np.arctan2(M[1, 0], M[0, 0]))), 3), 'inliers': int(inl.sum()), 'matches': len(good)}


def find_icons(marked, clean):
    if marked.shape != clean.shape:
        clean = cv2.resize(clean, (marked.shape[1], marked.shape[0]))
    d = cv2.absdiff(marked, clean).max(axis=2)
    mask = cv2.morphologyEx((d > 40).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    n, lab, st, cen = cv2.connectedComponentsWithStats(mask)
    out = []
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if a < 60 or w < 9 or h < 9:
            continue
        out.append({'c': [float(cen[i][0]), float(cen[i][1])], 'box': [int(x), int(y), int(w), int(h)]})
    return out


def nearest(pt, pts):
    if not pts:
        return None, 1e9
    dd = [float(np.hypot(pt[0] - q[0], pt[1] - q[1])) for q in pts]
    j = int(np.argmin(dd))
    return j, dd[j]


for name in sys.argv[1:]:
    clean = cv2.imread(R('ref', 'wiki-maps', name + '_Map_Clean.png'))
    marked = cv2.imread(R('ref', 'wiki-maps', name + '_Map_Marked.png'))
    if clean is None or marked is None:
        print(name, 'missing files')
        continue
    t = register(clean)
    if not t:
        print(name, 'could not be lined up')
        continue
    tfs[name] = t
    s, tx, ty = t['s'], t['tx'], t['ty']
    h, w = marked.shape[:2]
    inside = [p for p in pins if 0 <= (p['p'][0] - tx) / s <= w and 0 <= (p['p'][1] - ty) / s <= h]
    ic = find_icons(marked, clean)
    for i in ic:
        i['app'] = [round(i['c'][0] * s + tx), round(i['c'][1] * s + ty)]
    rep = {'transform': t, 'icons': len(ic), 'pins': len(inside), 'icon_no_pin': [], 'pin_no_icon': []}
    for i in ic:
        j, dist = nearest(i['app'], [p['p'] for p in inside])
        if dist > FAR:
            rep['icon_no_pin'].append({'app': i['app'], 'wiki': [round(v) for v in i['c']], 'nearest': inside[j]['id'] if j is not None else None, 'dist': round(dist)})
    for p in inside:
        j, dist = nearest(p['p'], [i['app'] for i in ic])
        if dist > FAR and p['k'] != 'gate':
            rep['pin_no_icon'].append({'id': p['id'], 'n': p['n'], 'k': p['k'], 't': p['t'], 'p': p['p'], 'dist': round(dist)})
    json.dump(rep, open(R('ref', 'check', name + '.json'), 'w', encoding='utf8'), indent=1, ensure_ascii=False)
    z = 2 if w < 1300 else 1
    img = cv2.resize(marked, (w * z, h * z), interpolation=cv2.INTER_CUBIC)
    col = {'it': (60, 60, 255), 'g': (255, 170, 60), 'gate': (40, 215, 255)}
    for i in ic:
        x, y, bw, bh = i['box']
        cv2.rectangle(img, (x * z, y * z), ((x + bw) * z, (y + bh) * z), (0, 255, 0), 1)
    for p in inside:
        x = int(round((p['p'][0] - tx) / s * z))
        y = int(round((p['p'][1] - ty) / s * z))
        cv2.circle(img, (x, y), 4, (0, 0, 0), -1)
        cv2.circle(img, (x, y), 3, col[p['k']], -1)
        cv2.putText(img, p['id'], (x + 5, y + 3), cv2.FONT_HERSHEY_SIMPLEX, 0.32, (0, 0, 0), 3, cv2.LINE_AA)
        cv2.putText(img, p['id'], (x + 5, y + 3), cv2.FONT_HERSHEY_SIMPLEX, 0.32, col[p['k']], 1, cv2.LINE_AA)
    cv2.imwrite(R('ref', 'check', name + '.png'), img)
    print(f"{name}: scale {s} rot {t['rot']} inliers {t['inliers']}/{t['matches']} | wiki icons {len(ic)} | app pins {len(inside)} | "
          f"icons without a pin {len(rep['icon_no_pin'])} | item/character pins without an icon {len(rep['pin_no_icon'])}")

json.dump(tfs, open(tf_path, 'w'), indent=1)
