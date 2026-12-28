"""fibre_bands.py FIBRES.vcobj UMBILICUS.json TURNS OUT.csv

Does a turn of this set keep its number over the height of the scroll? A fibre that somebody traced by hand runs in one sheet,
so the number under it has to stay the same. For every fibre this takes its middle number between planes 44,000 and 60,000 and
compares it with the middle number in other bands of planes (2.4 um scan 20260411134726, level 0).

The place of a fibre between two turns comes from the functions of spiral-fit-repair, unchanged. Put its folder on PYTHONPATH:
https://github.com/TAUIL-Abd-Elilah/spiral-fit-repair
FIBRES is the team's store PHercParis4_v22.vcobj, UMBILICUS the centre line in the form that package reads. Needs about 10 GB of memory."""
import csv
import re
import sys
from pathlib import Path

import numpy as np
import tifffile
from spiralrepair import score as S
from spiralrepair.geometry import umbilicus

UNIT = 9.596
REF = (44000, 60000)
BANDS = [(17000, 20000), (20000, 23000), (23000, 26000), (26000, 28000), (28000, 30000), (30000, 33000), (33000, 36000), (36000, 38000), (38000, 41000), (41000, 44000), (60000, 64000), (64000, 68000), (68000, 76000)]
GROUPS = [(12, 40), (41, 68), (69, 85), (86, 90), (91, 110), (111, 144)]


def main():
    F = S.fibres(sys.argv[1], 700, 18200)
    U = umbilicus(sys.argv[2])
    C = np.stack([U[:, 0], U[:, 2], U[:, 1]], 1) * S.SCAN / UNIT
    P = np.concatenate([x for _, x in F]) * S.SCAN / UNIT
    plane = np.concatenate([x for _, x in F])[:, 2]
    angle = np.arctan2(P[:, 1] - np.interp(P[:, 2], C[:, 0], C[:, 2]), P[:, 0] - np.interp(P[:, 2], C[:, 0], C[:, 1]))
    near, Q = S.Near(P), []
    for d in sorted(Path(sys.argv[3]).iterdir()):
        G = np.stack([tifffile.imread(d / f'{c}.tif') for c in 'xyz'], -1).astype(np.float32)
        G[G > 0] *= np.float32(S.SCAN / UNIT)
        q = near.take(G, int(re.search(r'_t(\d+)$', d.name)[1]))
        if q:
            Q.append(q)
    r = S.between(C, *(np.concatenate([q[k] for q in Q]) for k in range(3)), P)
    at, inner, outer, a, b = r[:, 0].astype(int), *r[:, 1:].T
    size = np.array([len(x) for _, x in F])
    first = np.r_[0, np.cumsum(size)]
    fibre = np.repeat(np.arange(len(F)), size)[at]
    raw = np.sign(np.median(outer - inner)) * inner + a / (a + b)
    turn = np.concatenate([np.unwrap(angle[first[f]:first[f + 1]]) for f in range(len(F))])[at]
    best = None
    for cut in np.arange(-np.pi, np.pi, np.pi / 18):                       # the angle where one turn goes over into the next
        for s in (-1, 1):
            v = raw - s * np.floor((turn - cut) / (2 * np.pi))
            n = sum((np.abs(v[fibre == f] - np.median(v[fibre == f])) < 0.25).sum() for f in np.unique(fibre))
            if best is None or n > best[0]:
                best = (n, v)
    v, z, rows = best[1], plane[at], []
    for lo, hi in GROUPS:
        for p, q in BANDS:
            d = []
            for f in np.unique(fibre):
                k = fibre == f
                ref, here = k & (z >= REF[0]) & (z < REF[1]), k & (z >= p) & (z < q)
                if ref.sum() >= 15 and here.sum() >= 8 and lo - 0.5 <= np.median(raw[ref]) < hi + 1:
                    d.append(np.median(v[here]) - np.median(v[ref]))
            d = np.array(d)
            rows.append([f'{lo}-{hi}', p, q, len(d)] + ([f'{np.median(d):.2f}', int((d < -0.5).sum()), int((d > 0.5).sum())] if len(d) else ['', 0, 0]))
    with open(sys.argv[4], 'w', newline='') as f:
        w = csv.writer(f)
        w.writerow(['turns', 'plane_from', 'plane_to', 'fibres', 'median_change', 'lower_by_half_or_more', 'higher_by_half_or_more'])
        w.writerows(rows)
    print(len(F), 'fibres,', len(r), 'of', len(P), 'places between two turns')


if __name__ == '__main__':
    main()
