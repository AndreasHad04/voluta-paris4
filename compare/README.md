# Measure a set of surfaces of PHerc. Paris. 4

`compare.py` measures whole sets of meshes of this scroll and prints one table. With it you can check the numbers of this release, or see while you work what a change did to a set of your own.

## What it measures
- **Reach:** the share of the papyrus of the scroll, and of the released 3D ink, that has a surface of the set within 38, 58, 77 and 115 um. It is counted on twelve planes across the scroll, at 9.6 um a voxel. Papyrus is grey value 82 or more (Otsu's threshold for this scan), ink is over 128.
- **Drawn twice:** the share of the lines of a set on these planes that has another winding of the same set within 29 um, and the share that has another winding or another layer of its own winding within 48 um.
- **Counted steps:** people numbered points from sheet to sheet along short rows, 1,919 steps from one sheet to the next. A step is right if the numbers of the set differ by one there too. A point belongs to the winding whose surface passes within 48 um. The same is asked once more within 77 um.
- **Points on one sheet:** people marked 5,413 points in rows, every row on one sheet. A point is right if it has the number that most points of its row have.
- **Parts:** a set may go through a part of the scroll only. After `--part NAME` everything is measured once more in the part that set covers.
- **Winding numbers:** after `--numbers NAME` the numbers of all sets are compared with those of this one, wherever both have a surface within 48 um of each other. A set may start its count anywhere, so one shift is allowed for the whole scroll. The two lines `counted rows right end to end` take the short rows people counted across three sheets and more, and ask if the first and the last sheet are as many numbers apart as in the count by hand.

## What it cannot see
- **Jumps from sheet to sheet.** A surface that changes its sheet still lies on papyrus, so its reach is as good as before, it even gets better. That is what went wrong in version 1.0 of this release: all rows looked fine and the surfaces jumped. Draw some places at random and follow the line through the scan yourself, the ones for this set are [below](#forty-random-pieces).
- A set that lies one sheet off everywhere has the same reach. The steps do not show it either, because they only compare neighbours.
- Reach tells how much of the scroll a set covers and little about how exactly it lies. Moved by 102 um along x version 1.0 still reached 58.05 % instead of 60.18 % at 38 um. The counted steps notice it: the moved set covered 835 of them instead of 1,778.
- People counted where the sheets can be told apart. Where the scroll is crushed there are no counts, and a set is worse there than the table says.
- A set that leaves out the hard places looks better on the places it covers. A difference of less than about 10 steps is chance.
- The marks were made as input for the team's spiral fit, so they do not test a set that was fitted to them.

So the table helps to work on one set. It does not say which of two sets is the better one for you.

## Run it
Python 3.11 or newer, 4 GB of memory, about a minute with four processors (`--procs`).
```sh
pip install numpy scipy opencv-python tifffile     # opencv-python-headless on a machine without a screen
B=https://vesuvius-challenge-open-data.s3.amazonaws.com
for f in same_windings relative_windings; do curl --create-dirs -o annotations/$f.json $B/PHercParis4/representations/spiral/20260411134726-spiral-dataset-20261019084150/$f.json; done
python compare.py voluta=../turns voluta+second=../turns,../second_layers --annotations annotations --numbers voluta+second
```
**Your own set:** tifxyz meshes, each in a folder of its own, in full resolution voxels of volume 20260411134726. The name of the folder ends in the winding, counted from the inside out (`w012`), or in a range if the mesh runs over many windings (`w010-027`). A winding begins at angle 0 round the centre line, on the side of growing x. Columns run along the papyrus and rows along the scroll, either way round. A `turn.tif` beside `x.tif` with the number of turns at every node is used in place of the name. Name a set after `--level2` if it is stored in voxels of 9.6 um (full resolution = 4 x + 1.5).

The other public sets of this scroll are linked in the [notes](../NOTES.md#other-sets-of-this-scroll). sheetwalk, turncount and generation 19 are stored in voxels of 9.6 um, scrollturns has a `turn.tif`.

## Result
```
                                                            voluta     voluta+second
meshes                                                         133               393
area, cm2                                                   10,010            10,497
% of the papyrus with a surface within  38 um                25.20             25.98
% of the papyrus with a surface within  58 um                32.99             33.96
% of the papyrus with a surface within  77 um                36.70             37.72
% of the papyrus with a surface within 115 um                39.36             40.27
% of the 3D ink with a surface within  38 um                 39.31             40.45
% of the 3D ink with a surface within  58 um                 46.89             48.31
% of the 3D ink with a surface within  77 um                 50.34             51.85
% of the 3D ink with a surface within 115 um                 53.34             54.75
% of the set with another winding within 29 um                0.25              0.27
% of the set with any other layer within 48 um                2.02              2.30
counted steps the set covers, of 1,919                       1,696             1,713
  right                                            1,649 (97.23 %)   1,663 (97.08 %)
  right, of 1,696 all sets cover                   1,649 (97.23 %)   1,649 (97.23 %)
counted steps covered within 77 um                           1,772             1,788
  right within 77 um                               1,718 (96.95 %)   1,731 (96.81 %)
points on one sheet the set covers, of 5,413                 5,160             5,198
  with one number                                  5,121 (99.24 %)   5,157 (99.21 %)
  with one number, of 5,160 all sets cover         5,121 (99.24 %)   5,121 (99.24 %)
```
Papyrus, ink and drawn twice are shares in percent, of the whole scroll. These are the turns of 1.2, cut off where their numbers stop being right, so the lower planes are empty. Where the turns are, 88.1 % of the papyrus has one within 77 um, 90.5 % with the second layers. With its lower part version 1.1 had 80.44 and 86.85 %, 1,756 steps and 1,704 right ones.

## Forty random pieces
![40 pieces of the released surfaces, the scan pulled straight along each, clear faults circled in red, undecided places in yellow](by_lot_after.jpg)

Every strip is one row of a released sheet, 1 cm long. The surface is the straight line in the middle, above and below it lie 36 voxels of 9.6 um of the scan on each side, in true proportions. The places were picked at random
(every node has the same chance, seed 202) and all of them are shown. The middle line was checked from left to right for places where it goes on on another sheet or cuts a fold short: 7 clear places on 38 cm, circled in red (4 jumps, 3 folds), and 7 that can't be decided, in yellow. That was on version 1.1. 24 of the pieces lie above the cut of 1.2, with 5 clear places and 2 undecided ones.
[The same before the cut](by_lot_before.jpg) (seed 201): 16 clear places on 39 cm (14 and 2) and 7 undecided. `by_lot_after.csv` and `by_lot_before.csv` have every strip with its place in the scan and what was found, so you can look at the same places and decide yourself.

To do the same with a set of your own, pick places at random before you look at anything, cut the scan along the surface and follow the line. Two or three of my strips would already have shown what the table above does not.

## Files and licences
`planes.npz` holds the twelve planes, one bit a voxel, and the centre line. `make_planes.py` makes it again from the public scan and 3D ink volume. Scan, ink volume and centre line: Vesuvius Challenge, CC BY-NC 4.0 (`LICENSE.txt` in the bucket), so `planes.npz` is under it too. The hand annotations lie in the same bucket, but their README points to the [licence of the data server](https://dl.ash2txt.org/LICENSE.txt), which does not allow passing them on, so this folder has only their address. The two programs here: MIT.
