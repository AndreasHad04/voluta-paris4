# Compare sets of surfaces of PHerc. Paris. 4

`compare.py` measures whole sets of meshes of this scroll, every set in the same way, and prints one table. With it you can repeat the comparison of this release with three other public sets, or put a set of your own beside them.

## What it measures
- **Reach:** the share of the papyrus of the scroll, and of the released 3D ink, that has a surface of the set within 38, 58, 77 and 115 um. It is counted on twelve planes across the scroll, at 9.6 um a voxel. Papyrus is grey value 82 or more (Otsu's threshold for this scan), ink is over 128.
- **Drawn twice:** the share of the lines of a set on these planes that has another winding of the same set within 29 um, and the share that has another winding or another layer of its own winding within 48 um.
- **Counted steps:** people numbered points from sheet to sheet along short rows, 1,919 steps from one sheet to the next. A step is right if the numbers of the set differ by one there too. A point belongs to the winding whose surface passes within 48 um. The same is asked once more within 77 um, the distance of the third reach row.
- **Points on one sheet:** people marked 5,413 points in rows, every row on one sheet. A point is right if it has the number that most points of its row have.
- A set that leaves out the hard places looks better on the places it covers. The fair rows are those on the places all sets cover.

## What it cannot see
- A set that lies one sheet off everywhere has the same reach. The steps do not show it either, because they only compare neighbours.
- Reach tells how much of the scroll a set covers and little about how exactly it lies. Moved by half the distance between two sheets (102 um, along x) our set still reaches 58.05 % instead of 60.18 % at 38 um and 94.78 % instead of 95.31 % at 115 um. The counted steps notice it: the moved set covers 835 of them instead of 1,778.
- People counted where the sheets can be told apart. Where the scroll is crushed nobody has counted, and every set is worse there.
- On the same places a difference of less than about 10 steps is chance, one of more than about 15 is not.
- The annotations are made as input for the organisers' spiral fit, so they do not test a set that was fitted to them. The files of the published strips do not say whether they were.

## Run it
Python 3.11 or newer, 5 GB of memory, a few minutes with four processors (`--procs`). The strips are 11 GB, leave them out if that is too much.
```sh
pip install numpy scipy opencv-python tifffile     # opencv-python-headless on a machine without a screen
B=https://vesuvius-challenge-open-data.s3.amazonaws.com
for f in same_windings relative_windings; do curl --create-dirs -o annotations/$f.json $B/PHercParis4/representations/spiral/20260411134726-spiral-dataset-20261019084150/$f.json; done
mkdir -p sheetwalk turncount
curl -L https://github.com/musicowololo-source/sheetwalk/releases/download/scrolls-1.0.0/PHercParis4-windings.tar.xz | tar -xJf - -C sheetwalk
(cd turncount && curl -O https://raw.githubusercontent.com/YKZidan/turncount/results/get.sh && sh get.sh PHercParis4-surfaces.zip && unzip -q PHercParis4-surfaces.zip)
for s in $(curl -s "$B/?list-type=2&delimiter=/&prefix=PHercParis4/segments/202607011831" | grep -oE '[0-9]{14}-w[0-9]+-[0-9]+'); do for c in x y z; do
  curl --create-dirs -o strips/$s/$c.tif $B/PHercParis4/segments/$s/mesh/${s%%-*}-on-20260411134726-2.4um.tifxyz/$c.tif; done; done
python compare.py voluta=../turns voluta+second=../turns,../second_layers sheetwalk=sheetwalk turncount=turncount strips=strips --level2 sheetwalk turncount --annotations annotations
```
**Your own set:** tifxyz meshes, each in a folder of its own, in full resolution voxels of volume 20260411134726. The name of the folder ends in the winding, counted from the inside out (`w012`), or in a range if the mesh runs over many windings (`w010-027`). A winding begins at angle 0 round the centre line, on the side of growing x. Columns run along the papyrus and rows along the scroll, either way round. Name a set after `--level2` if it is stored in voxels of 9.6 um, as sheetwalk and turncount are (full resolution = 4 x + 1.5).

## Result
```
                                                            voluta     voluta+second         sheetwalk         turncount            strips
meshes                                                         130               389               136             2,007                28
area, cm2                                                   18,861            20,552            19,779            11,478            18,397
% of the papyrus with a surface within  38 um                56.12             60.18             56.47             35.04             43.45
% of the papyrus with a surface within  58 um                74.12             79.33             75.94             49.09             59.67
% of the papyrus with a surface within  77 um                83.17             88.79             86.90             59.24             69.74
% of the papyrus with a surface within 115 um                89.97             95.31             94.51             70.43             77.84
% of the 3D ink with a surface within  38 um                 61.43             65.41             58.84             41.12             49.18
% of the 3D ink with a surface within  58 um                 74.48             79.45             76.38             53.89             66.93
% of the 3D ink with a surface within  77 um                 81.03             86.34             85.48             61.96             77.86
% of the 3D ink with a surface within 115 um                 86.99             92.02             92.40             71.27             86.87
% of the set with another winding within 29 um                1.01              1.66              6.14              1.57              4.68
% of the set with any other layer within 48 um                3.30              4.82             13.05              2.66              8.06
counted steps the set covers, of 1,919                       1,762             1,778             1,821             1,546             1,666
  right                                            1,709 (96.99 %)   1,722 (96.85 %)   1,769 (97.14 %)   1,522 (98.45 %)   1,606 (96.40 %)
  right, of 1,278 all sets cover                   1,251 (97.89 %)   1,251 (97.89 %)   1,254 (98.12 %)   1,265 (98.98 %)   1,243 (97.26 %)
counted steps covered within 77 um                           1,849             1,863             1,866             1,599             1,810
  right within 77 um                               1,784 (96.48 %)   1,794 (96.30 %)   1,803 (96.62 %)   1,555 (97.25 %)   1,718 (94.92 %)
points on one sheet the set covers, of 5,413                 5,208             5,249             5,228             4,654             5,004
  with one number                                  5,180 (99.46 %)   5,217 (99.39 %)   5,129 (98.11 %)   4,574 (98.28 %)   4,964 (99.20 %)
  with one number, of 4,362 all sets cover         4,344 (99.59 %)   4,344 (99.59 %)   4,330 (99.27 %)   4,291 (98.37 %)   4,332 (99.31 %)
```
`voluta` is `turns/` alone, `voluta+second` has `second_layers/` as well. The strips count on from the first winding in their names. Area is that of the meshes in space, a little more than the flat area in `turns.csv`.

## Twelve places by lot
![Twelve places on a published strip, on sheetwalk and here](by_lot.jpg)

3.5 cm of papyrus each, always the mesh of the set that lies nearest. Winding, height and place were drawn by a random generator before anything was looked at (windings 20 to 60, where the letters can be read), and all twelve are shown. Dark grey is a surface in air, black is no surface. A turn of this set and of sheetwalk ends where the next one begins, a strip runs on, so black at the left or right edge is no fault.

They show the faults of all three. At turn 43 the winding of sheetwalk lies on another sheet, at turn 54 the strip does, and at turn 60 a corner of ours jumps (top right).

## Files and licences
`by_lot.jpg` is the picture above. `planes.npz` holds the twelve planes, one bit a voxel, and the centre line. `make_planes.py` makes it again from the public scan and 3D ink volume. Scan, ink volume, centre line and strips: Vesuvius Challenge, CC BY-NC 4.0 (`LICENSE.txt` in the bucket), so `planes.npz` is under it too. The hand annotations lie in the same bucket, but their README points to the [licence of the data server](https://dl.ash2txt.org/LICENSE.txt), which does not allow passing them on, so this folder has only their address. sheetwalk and turncount: surfaces CC BY-NC 4.0, code MIT, as their READMEs say. The two programs here: MIT.
