"""Sets of surfaces of PHerc. Paris. 4 side by side, every set measured in the same way.

    python compare.py NAME=FOLDER[,FOLDER] ... [--annotations FOLDER] [--level2 NAME ...] [--procs N]

A FOLDER holds tifxyz meshes, each in a folder of its own at any depth (x.tif, y.tif, z.tif, 0 or less where there is no
surface), in full resolution voxels of volume 20260411134726, 2.4 um. Sets named after --level2 are stored in voxels of
9.6 um. The columns run along the papyrus and the rows along the scroll, either way round. The name of a mesh ends in its
winding, counted from the inside out (w012, t012, or t012b for a second layer of it), or in a range (w010-027) if it runs
over many windings. A winding begins at angle 0 round the centre line, on the side of growing x."""
import argparse
import json
import os
import re
from multiprocessing import Pool
from pathlib import Path

import cv2
import numpy as np
import tifffile
from scipy.ndimage import distance_transform_edt
from scipy.spatial import cKDTree

# all lengths are in voxels of 9.6 um, level 2 of the scan
UM = 9.6
REACH = (4, 6, 8, 12)
TWICE = 3
CLOSE = 5
# a marked place belongs to a surface within so many voxels, asked at both distances
AT = (5, 8)
FILE = Path(__file__).resolve().parent / 'planes.npz'
with np.load(FILE) as f:
    PLANES, AXIS = f['z'].tolist(), f['axis']
cv2.setNumThreads(1)


def angle(X):
    """place round the centre line, 0 to 1 for a full turn"""
    y, x = (np.interp(X[..., 0], AXIS[:, 0], AXIS[:, k]) for k in (1, 2))
    return np.arctan2(X[..., 1] - y, X[..., 2] - x) / (2 * np.pi) % 1


def wrap(d):
    return (d + .5) % 1 - .5


def meshes(folder):
    """every folder below with a mesh in it, also behind links"""
    return sorted(Path(p) for p, _, files in os.walk(Path(folder).expanduser(), followlinks=True) if 'z.tif' in files)


def read(file):
    try:
        return tifffile.imread(file)
    except ValueError:
        # tifffile needs one more package for lzw, opencv can read it as it is
        im = cv2.imread(str(file), cv2.IMREAD_UNCHANGED)
        if im is None:
            raise
        return im


def windings(folder):
    """first and last winding of a mesh by its name, None if it does not say"""
    m = re.search(r'(?<!\d)(\d{1,3})(?:-(\d{1,3}))?[a-z]?$', folder.name)
    return m and (int(m[1]), int(m[2] or m[1]))


class Mesh:
    def __init__(self, folder, level2):
        X = np.stack([read(folder / f'{c}.tif').astype(np.float32) for c in 'zyx'], -1)
        ok = (X > 0).all(-1)
        if not level2:
            # voxel 0 of level 2 is the mean of voxels 0 to 3
            X = (X - 1.5) / 4
        # turned so that the angle falls from column to column, then it does not matter how the mesh was stored
        some = slice(None, None, 1 + ok.size // 4_000_000)
        d = np.where(ok[some][:, 1:] & ok[some][:, :-1], np.diff(angle(X[some]), axis=1), np.nan)
        if np.isfinite(d).any() and np.nanmedian(wrap(d)) > 0:
            X, ok = X[::-1, ::-1], ok[::-1, ::-1]
        self.X, self.ok = X, ok
        self.first, last = windings(folder)
        # t012b is a second layer of t012
        self.layer = ord(folder.name[-1]) if folder.name[-1].isalpha() else 0
        self.run = self.follow(last) if last > self.first else None
        # one winding should pass angle 0 at its ends, here most of its rows pass it in the middle
        q = d.shape[1] // 4
        passing = (np.abs(d[:, q:d.shape[1] - q]) > .5).any(1).sum()
        self.odd = self.run is None and passing > np.isfinite(d).any(1).sum() / 2

    def follow(self, last):
        """a strip over many windings: the turns run through up to every eighth node"""
        ok = self.ok[::8, ::8]
        g = angle(self.X[::8, ::8])
        # a hole takes the angle of the nearest node, so the count goes on behind it
        g = g[tuple(distance_transform_edt(~ok, return_distances=False, return_indices=True))]
        r = np.unwrap(g, axis=1, period=1)
        r += np.unwrap(g[:, :1], axis=0, period=1) - g[:, :1]
        # its name says which windings it covers, from the start of the first to the end of the last
        return r + np.round((self.first + last + 1 - np.percentile(r[ok], (.5, 99.5)).sum()) / 2)

    def winding(self, i, j):
        """number of the winding at nodes i, j plus the angle there, so that it grows steadily along the papyrus"""
        g = angle(self.X[i, j])
        if self.run is not None:
            return g + np.round(self.run[i // 8, j // 8] - g)
        # a mesh of one winding may reach a little over the seam at both ends
        c = 1 - j / max(self.ok.shape[1] - 1, 1)
        return self.first + g + ((g < .2) & (c > .75)) - ((g > .8) & (c < .25))


def cuts(m):
    """the lines in which a mesh crosses the planes, one a cell: y and x of both ends, winding, layer"""
    h, w = m.ok.shape
    ring = [(slice(a, h - 1 + a), slice(b, w - 1 + b)) for a, b in ((0, 0), (0, 1), (1, 1), (1, 0))]
    whole = np.logical_and.reduce([m.ok[c] for c in ring])
    low = np.minimum.reduce([m.X[..., 0][c] for c in ring])
    high = np.maximum.reduce([m.X[..., 0][c] for c in ring])
    out = {}
    for z in PLANES:
        i, j = np.nonzero(whole & (low <= z) & (high > z))
        P = m.X[i[:, None] + [0, 0, 1, 1], j[:, None] + [0, 1, 1, 0]]
        Q = np.roll(P, -1, 1)
        cross = (P[..., 0] > z) != (Q[..., 0] > z)
        t = ((z - P[..., 0]) / np.where(cross, Q[..., 0] - P[..., 0], 1))[..., None]
        P = P[..., 1:] * (1 - t) + Q[..., 1:] * t
        two = np.argsort(~cross, 1, kind='stable')[:, :2]
        L = np.take_along_axis(P, two[..., None], 1).reshape(-1, 4)
        # a cell longer than .77 mm is a tear and no papyrus
        good = np.hypot(L[:, 0] - L[:, 2], L[:, 1] - L[:, 3]) < 80
        out[z] = np.c_[L, m.winding(i, j), np.full(len(L), m.layer)][good].astype(np.float32)
    return out


def area(m):
    """cm2 of all whole cells, half the product of the diagonals"""
    s = 0
    for r in range(0, len(m.ok) - 1, 256):
        X, ok = m.X[r:r + 257], m.ok[r:r + 257]
        whole = ok[1:, 1:] & ok[:-1, 1:] & ok[1:, :-1] & ok[:-1, :-1]
        n = np.cross((X[1:, 1:] - X[:-1, :-1])[whole], (X[1:, :-1] - X[:-1, 1:])[whole])
        s += np.linalg.norm(n, axis=-1).sum(dtype=float) / 2
    return s * (UM / 1e4) ** 2


def denser(A, ok):
    """nodes half way between the stored ones as well"""
    for axis in (0, 1):
        a, k = A.swapaxes(0, axis), ok.swapaxes(0, axis)
        b, q = np.repeat(a, 2, 0)[:-1], np.repeat(k, 2, 0)[:-1]
        b[1::2], q[1::2] = (a[:-1] + a[1:]) / 2, k[:-1] & k[1:]
        A, ok = b.swapaxes(0, axis), q.swapaxes(0, axis)
    return A, ok


def near(m, marks):
    """the nodes of a mesh round the marked places: place, direction across the sheet, winding"""
    # looked up in blocks of 32 voxels, a block with a marked place and all blocks round it
    key = np.array([10 ** 6, 1000, 1])
    block = np.unique(np.rint(marks / 32).astype(int) @ key)
    block = np.unique(block[:, None] + (np.array(list(np.ndindex(3, 3, 3))) - 1) @ key)

    def at(X):
        k = np.rint(X / 32).astype(int) @ key
        return block[np.searchsorted(block[:-1], k)] == k

    out = [np.zeros((0, 7), np.float32)]
    h, w = m.ok.shape
    if min(h, w) < 2:
        return out[0]
    for r in range(0, h, 64):
        for c in range(0, w, 64):
            if not at(m.X[r:r + 64, c:c + 64][m.ok[r:r + 64, c:c + 64]]).any():
                continue
            # one node more on every side, for the direction at the edge of the piece
            i, j = np.arange(max(r - 1, 0), min(r + 65, h)), np.arange(max(c - 1, 0), min(c + 65, w))
            i, j = i[:, None], j[None]
            A, ok = denser(np.concatenate([m.X[i, j], m.winding(i, j)[..., None]], -1), m.ok[i, j])
            A = A.astype(np.float32)
            Y = np.where(ok[..., None], A[..., :3], np.nan)
            with np.errstate(invalid='ignore'):
                n = np.cross(np.gradient(Y, axis=1), np.gradient(Y, axis=0))
                n = np.nan_to_num(n / np.linalg.norm(n, axis=-1, keepdims=True))
            own = slice(2 * (r - i[0, 0]), 2 * (r - i[0, 0]) + 128), slice(2 * (c - j[0, 0]), 2 * (c - j[0, 0]) + 128)
            A = np.concatenate([A[..., :3], n, A[..., 3:]], -1)[own][ok[own]]
            out.append(A[at(A[:, :3])])
    return np.concatenate(out)


def measure(job):
    folder, level2, marks = job
    m = Mesh(folder, level2)
    return area(m), cuts(m), near(m, marks) if marks is not None else None, m.odd


def look(job):
    """one plane: papyrus and ink with a surface within reach, length of the lines, length with another one beside it"""
    k, sets = job
    with np.load(FILE) as f:
        y0, x0, h, w = f['box'].tolist()
        masks = [np.unpackbits(f[n][k], axis=1, count=w).astype(bool) for n in ('papyrus', 'ink')]
    out = {}
    for name, L in sets.items():
        im = np.full((h, w), 255, np.uint8)
        P = np.rint(L[:, :4] * 16).astype(np.int32).reshape(-1, 2, 2) - np.array([y0, x0], np.int32) * 16
        cv2.polylines(im, list(P[..., ::-1]), False, 0, 1, cv2.LINE_8, 4)
        far = cv2.distanceTransform(im, cv2.DIST_L2, 5)
        reach = [[int((d <= r).sum()) for r in REACH] for d in (far[q] for q in masks)]
        length = np.hypot(L[:, 0] - L[:, 2], L[:, 1] - L[:, 3])
        out[name] = *reach, float(length.sum()), *(float(length[q].sum()) for q in doubled(L))
    return [int(q.sum()) for q in masks], out


def doubled(L):
    """lines with another winding of the same set within TWICE voxels beside them, and those with another winding or
    another layer of their own within CLOSE voxels"""
    if len(L) < 16:
        return np.zeros((2, len(L)), bool)
    mid = L[:, :4].reshape(-1, 2, 2).mean(1)
    d, i = cKDTree(mid).query(mid, k=16, distance_upper_bound=12)
    there = np.isfinite(d)
    i = np.where(there, i, 0)
    along = L[:, 2:4] - L[:, :2]
    along /= np.maximum(np.hypot(*along.T), 1e-6)[:, None]
    v = mid[i] - mid[:, None]
    beside = np.abs(v[..., 1] * along[:, None, 0] - v[..., 0] * along[:, None, 1])
    other = np.abs(L[i, 4] - L[:, None, 4]) > .5
    layer = L[i, 5] != L[:, None, 5]
    return (there & (beside < TWICE) & other).any(1), (there & (beside < CLOSE) & (other | layer)).any(1)


def annotations(folder):
    """marked places (z y x), steps from sheet to sheet (two places, difference of their counts), rows on one sheet"""
    places, steps, rows = [], [], []
    for file in ('same_windings.json', 'relative_windings.json'):
        for row in json.loads((folder / file).read_text())['collections'].values():
            p = [row['points'][k] for k in sorted(row['points'], key=int)]
            n = len(places)
            if file == 'same_windings.json':
                rows.append((n, n + len(p)))
            else:
                w = [q['wind_a'] for q in p]
                steps += [(n + k, n + k + 1, b - a) for k, (a, b) in enumerate(zip(w, w[1:])) if None not in (a, b) and abs(b - a) == 1]
            places += [q['p'][::-1] for q in p]
    return np.array(places, float), np.array(steps, int), rows


def number(places, nodes, within):
    """the winding whose surface passes a place within so many voxels, measured across the sheet. nan where there is none"""
    if not len(nodes):
        return np.full(len(places), np.nan)
    P, n, W = nodes[:, :3], nodes[:, 3:6], nodes[:, 6]
    d, i = cKDTree(P).query(places, k=24, distance_upper_bound=12)
    there = np.isfinite(d)
    i = np.where(there, i, 0)
    off = np.abs(((places[:, None] - P[i]) * n[i]).sum(-1))
    off[~there | ~n[i].any(-1)] = np.inf
    k = np.arange(len(places)), off.argmin(1)
    return np.where(off[k] <= within, np.rint(W[i[k]] - angle(places)), np.nan)


def score(q, places, steps, rows, use):
    """steps covered, steps right, points on one sheet covered, those with the number most points of their row have"""
    g = angle(places)
    a, b, want = steps[use[steps[:, 0]] & use[steps[:, 1]]].T
    # over the seam the number grows by one on the same sheet
    got = q[b] + np.rint(g[b] - g[a]) - q[a]
    # the hand counts may run outward or inward
    out = [len(a), max((got == want).sum(), (got == -want).sum()), 0, 0]
    for i, j in rows:
        some = use[i:j]
        if some.sum() > 1:
            seam = np.rint(np.unwrap(g[i:j], period=1) - g[i:j])
            out[2] += some.sum()
            out[3] += np.unique((q[i:j] - seam)[some], return_counts=True)[1].max()
    return out


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('sets', nargs='+', metavar='NAME=FOLDER[,FOLDER]')
    p.add_argument('--annotations', type=Path, metavar='FOLDER', help='same_windings.json and relative_windings.json')
    p.add_argument('--level2', nargs='+', default=[], metavar='NAME', help='sets stored in voxels of 9.6 um, level 2 of the scan')
    p.add_argument('--procs', type=int, default=4)
    a = p.parse_args()
    sets = {}
    for s in a.sets:
        name, _, folders = s.partition('=')
        D = [d for f in folders.split(',') if f for d in meshes(f)]
        if not D or name in sets:
            p.error(f'{s}: not NAME=FOLDER, no meshes there, or the name is given twice')
        for d in D:
            if not windings(d):
                p.error(f'{d}: the name has to end in a winding (w012) or in a range (w010-027)')
        sets[name] = [(d, name in a.level2) for d in D]
    if set(a.level2) - set(sets):
        p.error('--level2 takes names of sets and stands behind the sets')
    places, steps, rows = annotations(a.annotations) if a.annotations else (None, None, None)
    with Pool(a.procs) as pool:
        # a mesh that stands in two sets is read once
        jobs = list(dict.fromkeys(j for s in sets.values() for j in s))
        M = dict(zip(jobs, pool.imap(measure, [(*j, places) for j in jobs])))
        lines = [{n: np.concatenate([M[j][1][z] for j in s]) for n, s in sets.items()} for z in PLANES]
        planes = pool.map(look, list(enumerate(lines)), chunksize=1)

    def row(text, cells):
        print(text.ljust(48) + ''.join(c.rjust(wide) for c in cells))

    def share(part, whole):
        return [f'{x:,} ({100 * x / max(y, 1):.2f} %)' for x, y in zip(part, whole)]

    wide = max(18, *(len(n) + 2 for n in sets))
    row('', sets)
    row('meshes', [f'{len(s):,}' for s in sets.values()])
    row('area, cm2', [f'{sum(M[j][0] for j in s):,.0f}' for s in sets.values()])
    for k, text in enumerate(('papyrus', '3D ink')):
        whole = sum(t[k] for t, _ in planes)
        for r, reach in enumerate(REACH):
            part = [sum(o[n][k][r] for _, o in planes) for n in sets]
            row(f'% of the {text} with a surface within {reach * UM:3.0f} um', [f'{100 * x / whole:.2f}' for x in part])
    length, *beside = ([sum(o[n][k] for _, o in planes) for n in sets] for k in (2, 3, 4))
    for part, what, d in zip(beside, ('another winding', 'any other layer'), (TWICE, CLOSE)):
        row(f'% of the set with {what} within {d * UM:.0f} um', [f'{100 * x / max(y, 1):.2f}' for x, y in zip(part, length)])
    for n, s in sets.items():
        if sum(M[j][3] for j in s) > len(s) / 4:
            print(f'WARNING {n}: its windings do not begin at angle 0, so part of its numbers counts as wrong')
    if not a.annotations:
        return
    nodes = [np.concatenate([M[j][2] for j in s]) for s in sets.values()]
    Q = [number(places, n, AT[0]) for n in nodes]
    own = np.array([score(q, places, steps, rows, np.isfinite(q)) for q in Q]).T
    fair = np.array([score(q, places, steps, rows, np.isfinite(Q).all(0)) for q in Q]).T
    for k, what, n, right in ((0, 'counted steps', len(steps), 'right'), (2, 'points on one sheet', sum(j - i for i, j in rows), 'with one number')):
        row(f'{what} the set covers, of {n:,}', [f'{x:,}' for x in own[k]])
        row(f'  {right}', share(own[k + 1], own[k]))
        if len(sets) > 1:
            row(f'  {right}, of {fair[k][0]:,} all sets cover', share(fair[k + 1], fair[k]))
        if k == 0:
            wider = np.array([score(q, places, steps, rows, np.isfinite(q)) for q in (number(places, n, AT[1]) for n in nodes)]).T
            row(f'counted steps covered within {AT[1] * UM:.0f} um', [f'{x:,}' for x in wider[0]])
            row(f'  right within {AT[1] * UM:.0f} um', share(wider[1], wider[0]))


if __name__ == '__main__':
    main()
