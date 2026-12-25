# VOLUTA Paris 4: the Grand Prize scroll unrolled by computer, first pass, 130 turns with ink

**This is a first pass, not a finished scroll.** 17 % of the papyrus is on none of the turns (11 % when the smaller second layers beside them count too), and in places a turn jumps onto the
neighbouring sheet, most of all where sheets are pressed together. [How far to trust it](#how-far-to-trust-it) has the numbers,
measured against the hand annotations of this scroll. Look at the spot in the scan before you build on it.

**[Open the scroll in your browser](https://andreashad04.github.io/voluta-paris4/)** (nothing to install, works on a phone)

https://github.com/user-attachments/assets/9c3a63df-5eec-4f9b-a1b3-417aac349814

*From the closed scroll to the text in 68 seconds. Watch it in [full quality](https://andreashad04.github.io/voluta-paris4/film/) or
download it [in 4K](https://github.com/AndreasHad04/voluta-paris4/releases/download/v1.0/paris4_film_4k.mp4). The scroll,
the papyrus and the ink are the data of this release, only the light, the colours and the table are added.*

[![The unrolled strip of PHerc. Paris. 4 with ink](figures/strip.jpg)](https://andreashad04.github.io/voluta-paris4/)

*The whole strip in seven rows, 12.7 m from the outermost turn (top left) to the last columns and the blank papyrus after them (bottom right), with the numbers of the turns. Below, the framed piece at reading size. The dark strokes are the organisers' own 3D ink volume of this scroll, read where these sheets lie.*

PHerc. Paris. 4 is the scroll of the 2023 Grand Prize, and it is still rolled up. A voluta is one turn of a rolled papyrus. This repository has its papyrus as flat meshes, turn by
turn: 18,091 cm2 over the whole height of the scroll (17.8 cm, planes 1,464 to 75,595 of the 2.4 um scan), a strip of 12.7 m from the
outermost turn to the last columns. No surface was traced, no seed was set and no point was marked by hand.

## What you can do with it

- **Roll it open yourself.** On [this page](https://andreashad04.github.io/voluta-paris4/unroll/) a slider opens the closed scroll, turn by
  turn. Look at it from any side, click the open part and go from there to the letters.
- **Look around.** The [page](https://andreashad04.github.io/voluta-paris4/) goes from the whole strip down to single letters. Turn the ink
  on and off, see in blue what the published strips cover, click a letter to get its place in the scan and a link to that exact
  view, or type a scan coordinate and land on the sheet there.
- **Open a turn in VC3D**, or in any tool that takes a published segment. Every folder in `turns/` is a plain tifxyz on volume
  20260411134726, in full resolution coordinates.
- **Run your own ink model on it.** What reads a published segment reads these 18,091 cm2 too.
- **Find out where your own segment lies.** `python locate.py turns my_segment` lists the turns it lies on, so you see if it changes
  sheet on the way. `python locate.py turns 32000 16000 14000` does the same for one point.
- **Check a trace, a cutter or a stitcher.** `python locate.py turns my_segment --csv numbers.csv` writes a winding number for every
  node. Two pieces of one sheet fit together, two sheets on top of each other differ by one.
- **Use the counted windings.** The turn numbers continue the hand count of the organisers' spiral dataset, so turn 40 here is
  winding 40 there. 57 of its 59 places with a counted winding land on the same number.
- **Look up a published strip.** `published_strips.csv` lists the turns each of the 28 published strips lies on.

[![The slider page, the last columns beside the roll](figures/unrolled.jpg)](https://andreashad04.github.io/voluta-paris4/unroll/)

*The slider page with the last columns beside the roll. The papyrus is the scan and the letters are the ink volume, light, colour and table are added.*

The meshes alone are in the [release](https://github.com/AndreasHad04/voluta-paris4/releases/latest) as one zip. All of it is about 1.6 GB: `git clone --depth 1 https://github.com/AndreasHad04/voluta-paris4`.

## Next to the other unrollings of this scroll

Three other sets are measured here. The 28 published strips are the Vesuvius Challenge's own unrolling of July 2026, here with the winding numbers they carry in their names.
[sheetwalk](https://github.com/musicowololo-source/sheetwalk) by musicowololo-source, released on 24 December, finds 136 windings without any annotation, like this unrolling.
[turncount](https://github.com/YKZidan/turncount) by Youssef Zidan, released on 25 December, numbers the pieces of the public surface prediction and leaves out what it is not sure of.
Two more go through most of the scroll and are not in the table yet: the Vesuvius Challenge's newer spiral fit (generation 19, September 2026, one mesh over windings 10 to 135)
and [scrollturns](https://github.com/NikhilGogu/scrollturns) by NikhilGogu, released on 25 December. They are being measured and get their columns next.
Nothing of the three went into this one. All four were measured by one program, each as it was published. You can run it yourself, on these sets or on your own: [compare/](compare/).

| | this unrolling | sheetwalk | turncount | 28 published strips |
|---|---|---|---|---|
| papyrus of the scroll that has a sheet within 38 um | 60.2 % | 56.5 % | 35.0 % | 43.4 % |
| the same within 77 um | 88.8 % | 86.9 % | 59.2 % | 69.7 % |
| released 3D ink that has a sheet within 38 um | 65.4 % | 58.8 % | 41.1 % | 49.1 % |
| the same within 77 um | 86.3 % | 85.5 % | 62.0 % | 77.8 % |
| surface with another winding within 29 um, so drawn twice | 1.7 % | 6.1 % | 1.6 % | 4.7 % |
| surface with any other sheet of the same set within 48 um | 4.8 % | 13.1 % | 2.7 % | 8.1 % |
| surface with papyrus within 29 um | 98.4 % | 97.2 % | 97.8 % | 79.3 % |
| hand counted steps (1,919) with both sheets there, looked up within 48 um | 92.7 % | 94.9 % | 80.6 % | 86.8 % |
| of these steps right | 96.9 % | 97.1 % | 98.4 % | 96.4 % |
| the same steps looked up within 77 um | 97.1 % | 97.2 % | 83.3 % | 94.3 % |
| of these steps right | 96.3 % | 96.6 % | 97.2 % | 94.9 % |
| points marked as one sheet that get one number | 99.4 % | 98.1 % | 98.3 % | 99.2 % |
| area | 20,600 cm2 | 19,800 cm2 | 11,500 cm2 | 18,400 cm2 |

These lines count the turns together with the 259 second layers. The turns alone, one surface for every winding, have a sheet within 77 um for 83.2 % of the papyrus and 81.0 % of the ink.
sheetwalk's windings reach more than that, part of them lie close to each other (the row with 48 um).

The team's annotators have also followed 906 single papyrus fibres through this scroll, 73 m in all. A fibre stays in its sheet, so it should keep
one winding number from end to end. Nothing here was fitted to them. Judged by the public program
[spiral-fit-repair](https://github.com/TAUIL-Abd-Elilah/spiral-fit-repair) of Abd Elilah Tauil, unchanged, over the whole height of the scroll:

| share of the fibre length that keeps its number within | a quarter winding | half a winding | one winding | has a sheet on both sides |
|---|---|---|---|---|
| this unrolling | 51.2 % | 70.3 % | 83.1 % | 91.9 % |
| this unrolling, turns alone | 49.0 % | 66.9 % | 78.9 % | 86.9 % |
| sheetwalk | 41.0 % | 62.6 % | 81.1 % | 92.6 % |
| turncount | 20.8 % | 32.5 % | 47.0 % | 61.3 % |
| 28 published strips | 32.3 % | 54.0 % | 76.0 % | 96.0 % |

So this unrolling reaches the most papyrus and ink, keeps the fibres best and draws hardly anything twice. At the counted steps it is level with sheetwalk where both have the
sheets (1,660 and 1,667 of 1,714 right). Within 48 um sheetwalk has the sheets at more of them (1,821 against 1,778), because its surfaces lie closer to the marks,
within 77 um it is 1,866 against 1,863. sheetwalk also goes further into the core, gives a confidence at every point and covers 18 more scrolls.
turncount has much less of the papyrus, but where it has a sheet its steps are right most often.
sheetwalk and this set were made from different ideas and fail in different places: where they agree, 98.2 % of the counted steps are right.
This is no first look at Paris 4: 84 % of the surface here lies on papyrus that a published strip covers too (the switch "Published strips" on the page shows it in blue).

![The same place on a published strip, on sheetwalk and here](figures/same_place.jpg)

*Three and a half centimetres of turn 35, on a published strip (left), on the winding of sheetwalk (middle) and here (right). Same scan, same grey levels, same ink volume, laid on by one program. Dark grey patches are places where a surface runs through air, black ones have no surface. This place was picked for its clear letters. [Twelve more were drawn by lot](compare/by_lot.jpg).*

![The scan at that place with the surfaces drawn in](figures/same_place_section.jpg)

*The scan itself near the middle of that piece (plane 52,771, 4.4 mm wide). Left the published strips, coloured by strip, in the middle the windings of sheetwalk, right these turns, each set with its own numbers. Red: no papyrus within 29 um of the line. Here that is 3.7 % of the strips' lines, 1.7 % of sheetwalk's and 1.0 % of the lines of these turns. At four other places it was 4.2 to 12.9 %, 1.7 to 3.4 % and 1.1 to 6.4 %.*

## How it works

1. **Winding phase.** The public winding surface model v3 runs on the whole scan at 9.6 um in 192 voxel tiles. In every tile its phase is a
   whole number on each sheet, but each tile starts counting anywhere.
2. **One number for every sheet.** The sheets are cut into 105 million surface points. A minimum cut over all tiles gives each a first number.
   Then all points are solved again at once, on one graphics card: every point gets a whole number, 779 million pairs of points vote on how
   many sheets lie between them, and a point may move as far as it likes. The solve is stopped after 6,000 steps, because a longer one gave the scroll
   windings it does not have. Going outward the next sheet has to carry a higher number.
   Repeating a number is dear and skipping one costs next to nothing, so the count can leave room where a sheet is missing in the scan.
   Pairs that stay broken lose weight from round to round, so a few wrong links cannot bend a whole sheet.
3. **What votes.** About half of the pairs are neighbours in the phase of the winding model. For pairs up to a millimetre apart, and for all
   neighbouring sheets, every tile that sees both points says how many sheets lie between them, and the answer counts by how many tiles
   agree. The others come from walks: from many points the grain of the scan itself (a structure tensor) is followed along the sheet for
   half a millimetre. A walk does not use the winding model, so the two check each other.
4. **Weighing the papyrus.** Where two sheets lie on each other without a gap the winding model sees one. The scan does not: the material
   between two surfaces weighs as much as one sheet or as two. The grey values above air are summed from sheet to sheet, averaged along
   the sheets, and compared with the weight of one sheet, which is the same at every height and angle. This helps to make the first
   numbers, it has no vote in the second solve.
5. **Laying flat.** Every turn is laid into the plane as rigidly as possible, then each of its nodes is set onto the papyrus of its own
   number. Where a turn has no points but runs on between its two neighbours it gets points there, and those places are marked.
6. **Onto the papyrus.** Where a surface still ran through air and free papyrus lay within 96 um along its normal, it was laid onto that
   papyrus, never past another surface, and only where a way through papyrus leads from there back to its own sheet. The scan alone decides
   this (143 cm2). Twenty of these places, drawn by lot, were looked at in the scan: 15 are right, 1 is wrong, 4 nobody could tell. Then all surfaces were moved by 9.6 um towards the core, the same for all, because the released ink lies just below the
   inner face of the papyrus.
7. **The cut.** At last every turn is cut back to the papyrus: a place stays when it has papyrus within 29 um itself, or when at least 35 %
   of the square of 0.8 mm round it has. A second layer closer than 48 um to its own turn goes, and what is stretched more than 1.5 times is marked.
8. **Ink.** No ink model was run. The ink is the 3D ink volume the Vesuvius Challenge published for this scroll, the strongest value within
   three voxels of the sheet.

The second solve and the votes of far pairs (steps 2 and 3) are new against [PHerc. 139](https://github.com/AndreasHad04/pherc139-unrolled). The code follows under MIT in January.

## How far to trust it

- **Sheet numbers.** The organisers' spiral dataset has hand annotations of this scroll. None of them went into the count, so they are
  the test. Four solves and about 25 ways of finishing the sheets were compared on them, that is all they decided. The public winding model may have seen
  parts of this scroll in its training, the organisers have not published that list. Of 5,249 points marked as one sheet, 99.4 % share one number. Of the counted steps from sheet to sheet, 96.9 % are
  right. So about one step in 32 is wrong where people have counted, and it is worse where the sheets are crushed
  and nobody could.
- **The count beyond winding 63.** The hand counts of windings reach from 10 to 63. Further out the numbers are ours alone, and they run ahead of the names
  of the published strips: strip w073-076 lies mostly on turns 73 to 77 here, w092-094 on 94 to 98, w113-115 on 119 to 124, w126-127 on 139 to 141. Sheets that
  touch are easy to count as one, so the truth may lie on either side. `published_strips.csv` lists it strip by strip.
- **On the papyrus.** 98.0 % of the surface has papyrus within 29 um. What ran through air is cut out (1.7 % of the area), so the
  outer turns have holes and ragged edges where the scroll itself is torn, with gaps between them as wide as in the scan.
- **Marks.** `mark.tif` in every mesh folder says for every node what stands behind it: 85 % of the area was read on papyrus with this
  number, 9 % bridges a hole in the count between two neighbours, 6 % is stretched more than 1.5 times.
- **What is missing.** 17 % of the papyrus is on none of the turns (measured on 12 planes, papyrus is every voxel above the Otsu
  level of the scan).
- **The core.** The strip starts at winding 12. What lies further in is not part of this release and will follow later.
- **Ink.** The ink is what a model sees. It is not a reading, it also marks some fibres and cracks.
- **Doubtful places** are marked on the page (switch "Doubtful places") and in `doubt/`: there the count does not fit the sheets beside it.
  That is 21.6 % of the surface. On the 1,720 hand counted steps the marks hold up: in a marked place about 2 steps in 10 are wrong,
  elsewhere 2 in 100. So most marked places are still right, and a mark says: count again here.

Found a jump? Open an issue with the place, the next version mends it.

## Files

| path | content |
|---|---|
| `turns/PHercParis4_t012` to `t141` | one tifxyz a turn, a node every 64 voxels of the 2.4 um volume 20260411134726, and `mark.tif` (1 read, 2 over a hole, 3 stretched) |
| `second_layers/` | 259 smaller pieces (2,018 cm2) where a second layer carries the number of a turn |
| `pictures/` | every turn as one picture, papyrus with the ink over it, 38 um a pixel |
| `ink/` | the ink map alone, same size |
| `doubt/` | one small picture a turn, a pixel a node, white where the count is in doubt |
| `turns.csv` | area, height and the published strips on every turn |
| `published_strips.csv` | the 28 published strips and the turns they lie on |
| `locate.py`, `centre.csv` | which turns a point or a segment lies on |
| `compare/` | the program behind the table above, about two minutes and 4 GB of memory, for these sets or your own |

## Licence and credits

Scripts: MIT. Meshes, ink maps and pictures: CC BY-NC 4.0, because they come from the scans of the Vesuvius Challenge.
Scan, 3D ink volume, centre line, published strips and hand annotations: Vesuvius Challenge and EduceLab. Winding surface model v3: Sean
Johnson and the Vesuvius Challenge team. The page uses OpenSeadragon.
