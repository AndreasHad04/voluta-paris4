"""How planes.npz was made: twelve planes of PHerc. Paris. 4, one bit a voxel of 9.6 um, read from the public scan and the
public 3D ink volume. Only needed to check planes.npz or to change the planes. It loads about 17 GB and needs 6 GB of memory.

    pip install numcodecs
    python make_planes.py OUT.npz [--threads 128]"""
import argparse
import http.client
import json
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from numcodecs import blosc

BUCKET = 'https://vesuvius-challenge-open-data.s3.amazonaws.com/PHercParis4/'
# level 2 of the 2.4 um scan and level 1 of the 4.8 um ink volume are the same grid of 9.6 um
SCAN = BUCKET + 'volumes/20260411134726-2.400um-0.2m-78keV-masked.zarr/2'
INK = BUCKET + 'representations/predictions/ink-3d/20260411134726-ink3d-20260926084000-student-v12A-25000-c7766be9-L1.zarr/1'
CENTRE = BUCKET + 'representations/umbilicus/20260411134726-umbilicus-20260524235033.json'
SIDE = 8174
PLANES = range(900, 18700, 1550)
# otsu's threshold between air and papyrus on this scan
PAPYRUS = 82
INKED = 128


def get(url, start=None, size=0):
    """the bytes of a file or of a part of it, None if the volume has no such chunk"""
    head = {} if start is None else {'Range': f'bytes={start}-{start + size - 1}'}
    for wait in (1, 4, 15, 60, None):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=head), timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
            if wait is None:
                raise
        except (OSError, http.client.HTTPException):
            if wait is None:
                raise
        time.sleep(wait)


def plane(z, volume, side, pool):
    """one plane of a volume in cubic chunks"""
    out = np.zeros((SIDE + side, SIDE + side), np.uint8)

    def chunk(at):
        y, x = at
        url = f'{volume}/{z // side}/{y}/{x}'
        if volume == SCAN:
            # these chunks are stored as they are, so one layer can be read alone
            b = get(url, z % side * side ** 2, side ** 2)
            b = b and np.frombuffer(b, np.uint8).reshape(side, side)
        else:
            b = get(url)
            b = b and np.frombuffer(blosc.decompress(b), np.uint8).reshape(side, side, side)[z % side]
        if b is not None:
            out[y * side:(y + 1) * side, x * side:(x + 1) * side] = b

    n = -(-SIDE // side)
    list(pool.map(chunk, np.ndindex(n, n)))
    return out[:SIDE, :SIDE]


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('out')
    p.add_argument('--threads', type=int, default=128)
    a = p.parse_args()
    papyrus, ink = [], []
    with ThreadPoolExecutor(a.threads) as pool:
        for z in PLANES:
            papyrus.append(plane(z, SCAN, 128, pool) >= PAPYRUS)
            ink.append(plane(z, INK, 256, pool) > INKED)
            print(z, 'papyrus', papyrus[-1].sum(), 'ink', ink[-1].sum(), flush=True)
    # one box for all planes, 16 voxels wider than anything in them because distances are measured up to 12
    some = np.logical_or.reduce(papyrus + ink)
    (y0, y1), (x0, x1) = (np.flatnonzero(some.any(k))[[0, -1]] + (-16, 17) for k in (1, 0))
    pack = lambda q: np.packbits(np.stack(q)[:, y0:y1, x0:x1], axis=2)
    # the centre line is stored in voxels of 2.4 um
    c = np.array(sorted((q['z'], q['y'], q['x']) for q in json.loads(get(CENTRE))['control_points'])) / 4
    np.savez_compressed(a.out, z=np.array(PLANES), box=np.array([y0, x0, y1 - y0, x1 - x0]), papyrus=pack(papyrus), ink=pack(ink), axis=c)


if __name__ == '__main__':
    main()
