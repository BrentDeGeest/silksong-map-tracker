"""Proposes moving pins onto the wiki's icon for the same thing, where the match is unambiguous.

Usage:  python tools/snap_pins.py [min=5] [max=30]     (run tools/check_area.py for the maps and tools/offsets.py first)
A pin is moved only when: the icon is a single icon (not a cluster or a text label), the pin is an item or a character/shop,
the pin and the icon are each other's closest, the next-closest candidate on either side is at least 1.6x further away,
and the distance is between min and max app pixels. Everything else is left for a check by eye.
Writes ref/snap.json: [{id, k, from:[x,y], to:[x,y], d, map}]  -> apply with tools/apply-snap.cjs
"""
import json, os, sys, numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
R = lambda *a: os.path.join(ROOT, *a)
lo = float(sys.argv[1]) if len(sys.argv) > 1 else 5
hi = float(sys.argv[2]) if len(sys.argv) > 2 else 30
rows = json.load(open(R('ref', 'offsets.json'), encoding='utf8'))
allp = json.load(open(R('ref', 'pins.json'), encoding='utf8'))['pins']
# pins that own a position: ungrouped items and groups (grouped items sit on their group's pin)
pins = [p for p in allp if p['k'] == 'g' or (p['k'] == 'it' and not p.get('g'))]
# the same icon appears on overlapping wiki maps: keep one per spot
icons = []
for r in rows:
    if max(r['size']) > 62:
        continue
    if any(abs(r['icon'][0] - q['icon'][0]) < 8 and abs(r['icon'][1] - q['icon'][1]) < 8 for q in icons):
        continue
    icons.append(r)
P = np.array([p['p'] for p in pins], float)
I = np.array([i['icon'] for i in icons], float)
D = np.hypot(P[:, None, 0] - I[None, :, 0], P[:, None, 1] - I[None, :, 1])  # pins x icons
out = []
for j, ic in enumerate(icons):
    col = D[:, j]
    o = np.argsort(col)
    pi = int(o[0])
    d = float(col[pi])
    if not (lo <= d <= hi):
        continue
    if float(col[o[1]]) < 1.6 * d:          # another pin nearly as close to this icon
        continue
    row = D[pi]
    o2 = np.argsort(row)
    if int(o2[0]) != j or float(row[o2[1]]) < 1.6 * d:   # the pin has another icon nearly as close
        continue
    p = pins[pi]
    out.append({'id': p['id'], 'k': p['k'], 'n': p['n'], 'from': p['p'], 'to': ic['icon'], 'd': round(d, 1), 'map': ic['map']})
json.dump(out, open(R('ref', 'snap.json'), 'w', encoding='utf8'), indent=0, ensure_ascii=False)
d = np.array([x['d'] for x in out]) if out else np.array([0])
print(f"single icons {len(icons)} | moves proposed {len(out)} (median {np.median(d):.0f}px, max {d.max():.0f}px)")
by = {}
for x in out:
    by[x['map']] = by.get(x['map'], 0) + 1
print('  '.join(f"{k}:{v}" for k, v in sorted(by.items())))
