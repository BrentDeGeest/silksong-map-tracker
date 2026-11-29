"""Resolves crowded spots: recognises what kind of thing each wiki icon is, then moves the right pin onto it.

Usage: python tools/classify_icons.py [maxMove=90]      (run export-pins.cjs and check_area.py for all maps first)
How: every icon on the wiki's marked maps is cut out. Icons that already have a pin within 5 px teach the recogniser what a
flea icon, a bench icon, a rosary deposit... looks like. Every other icon is compared with those. If it clearly looks like
one kind, the closest pin of that kind that is not already sitting on an icon is moved onto it (mutual nearest, within maxMove px).
Writes ref/snap.json (apply with tools/apply-snap.cjs) and ref/icons-unknown.json (icons it could not place).
"""
import sys, json, os, cv2, numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); R = lambda *a: os.path.join(ROOT, *a)
MAXMOVE = float(sys.argv[1]) if len(sys.argv) > 1 else 90
tfs = json.load(open(R('ref', 'transforms.json'))); allp = json.load(open(R('ref', 'pins.json'), encoding='utf8'))['pins']
pins = [p for p in allp if p['k'] == 'g' or (p['k'] == 'it' and not p.get('g'))]
def label(p):
    if p['k'] == 'g': return 'npc' if p['t'] == 'npc' else 'group'
    return p['t'] + ':' + p['gl'] if p['t'] in ('extra', 'misc', 'quest', 'tool', 'rosary') else p['t']
icons = []
for name, t in sorted(tfs.items()):
    m = cv2.imread(R('ref', 'wiki-maps', name + '_Map_Marked.png')); c = cv2.imread(R('ref', 'wiki-maps', name + '_Map_Clean.png'))
    if m is None or c is None: continue
    if c.shape != m.shape: c = cv2.resize(c, (m.shape[1], m.shape[0]))
    d = cv2.absdiff(m, c).max(axis=2); mask = cv2.morphologyEx((d > 40).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    n, lab, st, cen = cv2.connectedComponentsWithStats(mask)
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if a < 120 or w < 22 or h < 22 or w > 66 or h > 66 or w > 1.7 * h or h > 1.7 * w: continue      # single icons only
        crop = cv2.resize(m[y:y + h, x:x + w], (20, 20), interpolation=cv2.INTER_AREA).astype(np.float32).reshape(-1); crop -= crop.mean(); crop /= (np.linalg.norm(crop) + 1e-6)
        icons.append({'map': name, 'app': [cen[i][0] * t['s'] + t['tx'], cen[i][1] * t['s'] + t['ty']], 'f': crop, 'size': [int(w), int(h)]})
# the same icon shows up on overlapping maps: keep one
uniq = []
for ic in icons:
    if not any(abs(ic['app'][0] - q['app'][0]) < 8 and abs(ic['app'][1] - q['app'][1]) < 8 for q in uniq): uniq.append(ic)
icons = uniq; P = np.array([p['p'] for p in pins], float); I = np.array([i['app'] for i in icons], float)
D = np.hypot(I[:, None, 0] - P[None, :, 0], I[:, None, 1] - P[None, :, 1])
train = [(ic['f'], label(pins[int(np.argmin(D[k]))])) for k, ic in enumerate(icons) if D[k].min() <= 5]
TF = np.array([t[0] for t in train]); TL = [t[1] for t in train]
def classify(f):
    s = TF @ f; o = np.argsort(-s)[:5]
    best = TL[o[0]]; agree = sum(1 for j in o[:3] if TL[j] == best)
    return (best, float(s[o[0]])) if s[o[0]] > 0.80 and agree >= 2 else (None, float(s[o[0]]))
on_icon = set(int(np.argmin(D[k])) for k in range(len(icons)) if D[k].min() <= 6)     # pins already sitting on an icon
moves = []; unknown = []; taken = set()
order = sorted(range(len(icons)), key=lambda k: D[k].min())
for k in order:
    if D[k].min() <= 8: continue
    lab, score = classify(icons[k]['f'])
    if not lab: unknown.append({'map': icons[k]['map'], 'app': [round(v) for v in icons[k]['app']], 'score': round(score, 2)}); continue
    cand = [j for j in range(len(pins)) if label(pins[j]) == lab and j not in on_icon and j not in taken and D[k][j] <= MAXMOVE]
    if not cand: unknown.append({'map': icons[k]['map'], 'app': [round(v) for v in icons[k]['app']], 'looks_like': lab, 'score': round(score, 2)}); continue
    j = min(cand, key=lambda j: D[k][j])
    # mutual: no other unplaced icon of the same kind is closer to this pin
    rival = [q for q in order if q != k and D[q].min() > 8 and D[q][j] < D[k][j] and classify(icons[q]['f'])[0] == lab]
    if rival: unknown.append({'map': icons[k]['map'], 'app': [round(v) for v in icons[k]['app']], 'looks_like': lab, 'ambiguous_with_pin': pins[j]['id']}); continue
    taken.add(j); p = pins[j]
    moves.append({'id': p['id'], 'k': p['k'], 'n': p['n'], 'from': p['p'], 'to': [round(v) for v in icons[k]['app']], 'd': round(float(D[k][j]), 1), 'map': icons[k]['map'], 'kind': lab, 'score': round(score, 2)})
json.dump(moves, open(R('ref', 'snap.json'), 'w', encoding='utf8'), indent=0, ensure_ascii=False); json.dump(unknown, open(R('ref', 'icons-unknown.json'), 'w', encoding='utf8'), indent=0)
by = {}
for mv in moves: by[mv['kind']] = by.get(mv['kind'], 0) + 1
print(f"icons {len(icons)} | teaching examples {len(train)} ({len(set(TL))} kinds) | moves {len(moves)} | not placed {len(unknown)}")
print('moves by kind:', by)
for mv in sorted(moves, key=lambda m: -m['d'])[:14]: print(f"  {mv['id']} {mv['n'][:26]} {mv['from']} -> {mv['to']} {mv['d']}px {mv['kind']} {mv['score']}")
