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
- **Jumps from sheet to sheet.** A surface that changes its sheet still lies on papyrus, so its reach is as good as before, it even gets better. That is what went wrong in version 1.0 of this release: all rows looked fine and the surfaces jumped. Draw some places by lot and follow the line through the scan yourself, [below](#forty-pieces-drawn-by-lot) are mine.
- A set that lies one sheet off everywhere has the same reach. The steps do not show it either, because they only compare neighbours.
- Reach tells how much of the scroll a set covers and little about how exactly it lies. Moved by half the distance between two sheets (102 um, along x) version 1.0 still reached 58.05 % instead of 60.18 % at 38 um. The counted steps notice it: the moved set covered 835 of them instead of 1,778.
- People counted where the sheets can be told apart. Where the scroll is crushed nobody has counted, and a set is worse there than the table says.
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

The other public sets of this scroll are linked in the [README](../README.md#other-sets-of-this-scroll). sheetwalk, turncount and generation 19 are stored in voxels of 9.6 um, scrollturns has a `turn.tif`.

## Result
```
                                                            voluta     voluta+second
meshes                                                         133               397
area, cm2                                                   17,848            19,460
% of the papyrus with a surface within  38 um                53.74             57.93
% of the papyrus with a surface within  58 um                71.52             77.16
% of the papyrus with a surface within  77 um                80.44             86.85
% of the papyrus with a surface within 115 um                87.15             93.88
% of the 3D ink with a surface within  38 um                 59.18             63.27
% of the 3D ink with a surface within  58 um                 71.92             77.29
% of the 3D ink with a surface within  77 um                 78.32             84.34
% of the 3D ink with a surface within 115 um                 84.22             90.53
% of the set with another winding within 29 um                0.27              0.31
% of the set with any other layer within 48 um                1.93              2.38
counted steps the set covers, of 1,919                       1,739             1,756
  right                                            1,690 (97.18 %)   1,704 (97.04 %)
  right, of 1,739 all sets cover                   1,690 (97.18 %)   1,690 (97.18 %)
counted steps covered within 77 um                           1,818             1,834
  right within 77 um                               1,761 (96.86 %)   1,774 (96.73 %)
points on one sheet the set covers, of 5,413                 5,160             5,198
  with one number                                  5,121 (99.24 %)   5,157 (99.21 %)
  with one number, of 5,160 all sets cover         5,121 (99.24 %)   5,121 (99.24 %)
```
Papyrus, ink and drawn twice are shares in percent. Version 1.1 reaches less papyrus than 1.0, because the jumps are cut out.

## Forty pieces drawn by lot
![40 pieces of the released surfaces, the scan pulled straight along each, clear faults circled in red, undecided places in yellow](by_lot_after.jpg)

Every strip is one row of a released sheet, 1 cm long. The surface is the straight line in the middle, above and below it lie 36 voxels of 9.6 um of the scan on each side, in true proportions. The places are drawn by lot
(every node has the same chance, seed 202) and all of them are shown. I followed the middle line from left to right and wrote down where it goes on on another sheet or cuts a fold short: 7 clear places on 38 cm, circled in red (4 jumps, 3 folds), and 7 I cannot decide, in yellow.
[The same before the cut](by_lot_before.jpg) (seed 201): 16 clear places on 39 cm (14 and 2) and 7 I cannot decide. `by_lot_after.csv` and `by_lot_before.csv` have every strip with its place in the scan and what I wrote down, so you can look at the same places and decide yourself.

To do the same with a set of your own, draw places by lot before you look at anything, cut the scan along the surface and follow the line. Two or three of my strips would already have shown what the table above does not.

## Files and licences
`planes.npz` holds the twelve planes, one bit a voxel, and the centre line. `make_planes.py` makes it again from the public scan and 3D ink volume. Scan, ink volume and centre line: Vesuvius Challenge, CC BY-NC 4.0 (`LICENSE.txt` in the bucket), so `planes.npz` is under it too. The hand annotations lie in the same bucket, but their README points to the [licence of the data server](https://dl.ash2txt.org/LICENSE.txt), which does not allow passing them on, so this folder has only their address. The two programs here: MIT.
