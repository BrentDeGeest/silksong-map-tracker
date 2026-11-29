"""Draws the wiki's marked map of an area with every icon numbered, and prints each icon's position in app coordinates
and the closest existing pin, so missing things can be identified by eye and added with exact positions.

Usage: python tools/number_map.py <Wiki_Name> [zoom=2]     (needs ref/transforms.json from check_area.py and ref/pins.json)
Writes ref/check/<Wiki_Name>_num.png. Icons whose closest pin is further than 30 px are numbered in yellow, the others in grey.
Clusters of several icons come out as one number: read the picture to split them.
"""
import sys, json, os, cv2, numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); R = lambda *a: os.path.join(ROOT, *a)
name = sys.argv[1]; z = int(sys.argv[2]) if len(sys.argv) > 2 else 2
t = json.load(open(R('ref', 'transforms.json')))[name]
pins = [p for p in json.load(open(R('ref', 'pins.json'), encoding='utf8'))['pins'] if p['k'] != 'gate']
marked = cv2.imread(R('ref', 'wiki-maps', name + '_Map_Marked.png')); clean = cv2.imread(R('ref', 'wiki-maps', name + '_Map_Clean.png'))
if clean.shape != marked.shape: clean = cv2.resize(clean, (marked.shape[1], marked.shape[0]))
d = cv2.absdiff(marked, clean).max(axis=2); mask = cv2.morphologyEx((d > 40).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
n, lab, st, cen = cv2.connectedComponentsWithStats(mask)
big = cv2.resize(marked, (marked.shape[1] * z, marked.shape[0] * z), interpolation=cv2.INTER_CUBIC)
k = 0
print(f"{name}: image {marked.shape[1]}x{marked.shape[0]}, app = {t['s']} * wiki + ({t['tx']}, {t['ty']})")
for i in range(1, n):
    x, y, w, h, a = st[i]
    if a < 60 or w < 9 or h < 9 or w > 2.6 * h and w > 90: continue
    ax, ay = cen[i][0] * t['s'] + t['tx'], cen[i][1] * t['s'] + t['ty']
    dd = [float(np.hypot(ax - p['p'][0], ay - p['p'][1])) for p in pins]; j = int(np.argmin(dd))
    far = dd[j] > 30; col = (0, 255, 255) if far else (160, 160, 160)
    px, py = int((x + w) * z) + 2, int(y * z) + 14
    cv2.putText(big, str(k), (px, py), cv2.FONT_HERSHEY_SIMPLEX, 0.75, (0, 0, 0), 4, cv2.LINE_AA); cv2.putText(big, str(k), (px, py), cv2.FONT_HERSHEY_SIMPLEX, 0.75, col, 2, cv2.LINE_AA)
    print(f"{k}: app [{round(ax)},{round(ay)}] size {w}x{h} {'NO PIN' if far else 'pin ' + pins[j]['id']} ({round(dd[j])}px to {pins[j]['id']})")
    k += 1
cv2.imwrite(R('ref', 'check', name + '_num.png'), big)
