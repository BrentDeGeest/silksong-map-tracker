"""Makes the small round boss portraits shown inside boss pins: www/img/boss/<Wiki_Page>.webp (96x96).

Usage: python tools/build_boss_faces.py [preview.png]
Source: the wiki's boss artwork ("B_<Name>.png", first infobox picture of the boss page), downloaded to ref/boss-art/<Wiki_Page>.png
(page name with every character outside A-Z a-z 0-9 _ turned into _; addresses are in ref/wiki-images.json, see SOURCES.md).
FACE says where the face is in each picture: centre x, centre y (fractions of width / height) and the size of the square
(fraction of the longer side). Picked by eye; a boss that is missing here gets the middle of its picture.
"""
import sys, os, glob, cv2, numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); R = lambda *a: os.path.join(ROOT, *a)
FACE = {
 'Bell_Beast': (.80, .70, .42), 'Bell_Eater': (.48, .40, .92), 'Broodmother': (.50, .17, .42), 'Clover_Dancers': (.30, .24, .38),
 'Cogwork_Dancers': (.58, .33, .50), 'Covetous_Pilgrim': (.30, .60, .55), 'Craggler': (.50, .72, .52), 'Crawfather': (.48, .22, .46),
 'Crust_King_Khann': (.62, .36, .52), 'Disgraced_Chef_Lugoli': (.50, .40, .55), 'Father_of_the_Flame': (.50, .38, .42),
 'Forebrothers_Signis___Gron': (.60, .52, .62), 'Fourth_Chorus': (.50, .19, .36), 'Garmond_and_Zaza': (.40, .62, .58),
 'Grand_Mother_Silk': (.50, .42, .32), 'Great_Conchflies': (.38, .72, .55), 'Groal_the_Great': (.50, .24, .52), 'Gurr_the_Outcast': (.78, .22, .42),
 'Lace': (.38, .42, .62), 'Last_Judge': (.36, .16, .42), 'Lost_Lace': (.50, .45, .46), 'Moorwing': (.58, .45, .78), 'Moss_Mother': (.62, .38, .62),
 'Nyleth': (.70, .30, .36), 'Palestag': (.38, .32, .78), 'Phantom': (.58, .40, .42), 'Pinstress': (.40, .22, .52), 'Plasmified_Zango': (.55, .30, .62),
 'Raging_Conchfly': (.38, .72, .55), 'Second_Sentinel': (.30, .22, .46), 'Shrine_Guardian_Seth': (.62, .42, .50), 'Sister_Splinter': (.50, .82, .36),
 'Skarrsinger_Karmelita': (.42, .20, .46), 'Skull_Tyrant': (.50, .50, .78), 'The_Unravelled': (.50, .32, .52), 'Tormented_Trobbio': (.50, .56, .50),
 'Trobbio': (.50, .40, .72), 'Voltvyrm': (.45, .40, .62), 'Watcher_at_the_Edge': (.25, .65, .46), 'Widow': (.45, .15, .46),
}
BG = (30, 26, 34)   # dark plum (BGR) behind the artwork
os.makedirs(R('www', 'img', 'boss'), exist_ok=True); cells = []
for f in sorted(glob.glob(R('ref', 'boss-art', '*.png'))):
    name = os.path.basename(f)[:-4]; im = cv2.imread(f, cv2.IMREAD_UNCHANGED)
    if im is None: print('cannot read', name); continue
    if im.ndim == 2: im = cv2.cvtColor(im, cv2.COLOR_GRAY2BGRA)
    if im.shape[2] == 3: im = cv2.cvtColor(im, cv2.COLOR_BGR2BGRA)
    h, w = im.shape[:2]; fx, fy, fs = FACE.get(name, (.5, .5, 1)); side = int(round(fs * max(w, h))); x0 = int(round(fx * w - side / 2)); y0 = int(round(fy * h - side / 2))
    canvas = np.zeros((side, side, 4), np.uint8)                               # the square may stick out of the picture: pad with nothing
    sx0, sy0, sx1, sy1 = max(0, x0), max(0, y0), min(w, x0 + side), min(h, y0 + side)
    canvas[sy0 - y0:sy1 - y0, sx0 - x0:sx1 - x0] = im[sy0:sy1, sx0:sx1]
    a = canvas[:, :, 3:4].astype(np.float32) / 255; rgb = (canvas[:, :, :3] * a + np.array(BG, np.float32) * (1 - a)).astype(np.uint8)
    out = cv2.resize(rgb, (96, 96), interpolation=cv2.INTER_AREA)
    cv2.imwrite(R('www', 'img', 'boss', name + '.webp'), out, [cv2.IMWRITE_WEBP_QUALITY, 82])
    if name not in FACE: print('no face box for', name)
    c = cv2.resize(out, (144, 144)); m = np.zeros((144, 144), np.uint8); cv2.circle(m, (72, 72), 72, 255, -1); c[m == 0] = 0
    cell = np.zeros((160, 150, 3), np.uint8); cell[:144, 3:147] = c; cv2.putText(cell, name[:22], (2, 156), cv2.FONT_HERSHEY_SIMPLEX, 0.34, (255, 255, 255), 1); cells.append(cell)
print(len(cells), 'portraits written to www/img/boss/')
if len(sys.argv) > 1 and cells:
    while len(cells) % 8: cells.append(np.zeros((160, 150, 3), np.uint8))
    cv2.imwrite(sys.argv[1], np.vstack([np.hstack(cells[i:i + 8]) for i in range(0, len(cells), 8)]))
