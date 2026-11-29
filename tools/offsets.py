"""Summarises ref/check/*.json is not enough for offsets, so this recomputes: for every wiki icon, the closest app pin (items and characters only) and how far off it is.
Usage: python tools/offsets.py            prints a table per wiki map and writes ref/offsets.json (one row per icon)."""
import json, os, glob, cv2, numpy as np, importlib.util, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); R = lambda *a: os.path.join(ROOT, *a)
tfs = json.load(open(R('ref', 'transforms.json'))); pins = [p for p in json.load(open(R('ref', 'pins.json'), encoding='utf8'))['pins'] if p['k'] != 'gate']
rows = []
for name, t in sorted(tfs.items()):
    clean = cv2.imread(R('ref', 'wiki-maps', name + '_Map_Clean.png')); marked = cv2.imread(R('ref', 'wiki-maps', name + '_Map_Marked.png'))
    if clean.shape != marked.shape: clean = cv2.resize(clean, (marked.shape[1], marked.shape[0]))
    d = cv2.absdiff(marked, clean).max(axis=2); mask = cv2.morphologyEx((d > 40).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    n, lab, st, cen = cv2.connectedComponentsWithStats(mask)
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if a < 60 or w < 9 or h < 9 or w > 90 or h > 90 or w > 2.6 * h: continue   # skip text labels and merged clusters
        ap = [cen[i][0] * t['s'] + t['tx'], cen[i][1] * t['s'] + t['ty']]
        dd = [float(np.hypot(ap[0] - p['p'][0], ap[1] - p['p'][1])) for p in pins]; j = int(np.argmin(dd))
        rows.append({'map': name, 'icon': [round(ap[0]), round(ap[1])], 'size': [int(w), int(h)], 'pin': pins[j]['id'], 'pin_name': pins[j]['n'], 'pin_pos': pins[j]['p'], 'd': round(dd[j], 1)})
json.dump(rows, open(R('ref', 'offsets.json'), 'w', encoding='utf8'), indent=0, ensure_ascii=False)
d = np.array([r['d'] for r in rows]); b = [0, 6, 12, 20, 30, 60, 1e9]; lab = ['0-6', '6-12', '12-20', '20-30', '30-60', '60+']
print('icons', len(rows)); print('  '.join(f"{lab[i]}px: {int(((d >= b[i]) & (d < b[i + 1])).sum())}" for i in range(6)))
by = {}
for r in rows: by.setdefault(r['map'], []).append(r['d'])
print('  '.join(f"{k}:{int(np.median(v))}" for k, v in sorted(by.items())))
