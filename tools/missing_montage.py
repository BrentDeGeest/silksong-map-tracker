"""One picture of every wiki icon that still has no pin near it: a crop of the marked map around each, numbered,
so they can all be identified in a single look. Prints the number, map, app position and closest pin.

Usage: python tools/missing_montage.py [minDist=30]     (run export-pins.cjs and offsets.py first)
Writes ref/check/_missing.png
"""
import sys, json, os, cv2, numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); R = lambda *a: os.path.join(ROOT, *a)
mind = float(sys.argv[1]) if len(sys.argv) > 1 else 30
rows = json.load(open(R('ref', 'offsets.json'), encoding='utf8')); tfs = json.load(open(R('ref', 'transforms.json')))
keep = []
for r in rows:
    if r['d'] <= mind or r['size'][0] > 75 or r['size'][0] < 25 or r['size'][1] < 25: continue
    if any(abs(q['icon'][0] - r['icon'][0]) < 10 and abs(q['icon'][1] - r['icon'][1]) < 10 for q in keep): continue
    keep.append(r)
C, Z, PER = 150, 2, 6
tiles = []
for i, r in enumerate(keep):
    t = tfs[r['map']]; im = cv2.imread(R('ref', 'wiki-maps', r['map'] + '_Map_Marked.png'))
    wx, wy = (r['icon'][0] - t['tx']) / t['s'], (r['icon'][1] - t['ty']) / t['s']
    pad = cv2.copyMakeBorder(im, C, C, C, C, cv2.BORDER_CONSTANT, value=(0, 0, 0))
    x, y = int(wx) + C, int(wy) + C
    crop = cv2.resize(pad[y - C // 2:y + C // 2, x - C // 2:x + C // 2], (C * Z, C * Z), interpolation=cv2.INTER_CUBIC)
    cv2.rectangle(crop, (0, 0), (C * Z - 1, C * Z - 1), (90, 90, 90), 1)
    cv2.putText(crop, str(i), (6, 26), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 0, 0), 5, cv2.LINE_AA); cv2.putText(crop, str(i), (6, 26), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 255, 255), 2, cv2.LINE_AA)
    tiles.append(crop)
    print(f"{i}: {r['map']} app {r['icon']} closest pin {r['pin']} ({r['pin_name']}) {round(r['d'])}px")
while len(tiles) % PER: tiles.append(np.zeros((C * Z, C * Z, 3), np.uint8))
if tiles: cv2.imwrite(R('ref', 'check', '_missing.png'), np.vstack([np.hstack(tiles[i:i + PER]) for i in range(0, len(tiles), PER)]))
