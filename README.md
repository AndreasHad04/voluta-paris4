# VOLUTA Paris 4, version 1.1: an automatic unrolling, 133 turns with ink, first pass

**This is a first automatic pass, not a finished scroll.** 20 % of the papyrus is on none of the turns (13 % when the smaller
second layers beside them count too). In places a turn still jumps onto the neighbouring sheet or cuts a fold short: on 40 pieces of 1 cm drawn by lot, 38 cm in all, I still
found 7 such places and 7 more that I cannot decide. The numbers of the turns
could be tested against counts by hand from winding 10 to 63, further out they are only computed. Look at the spot in the scan before you build on it.

**The foot of the scroll is on the wrong sheets (found on 27 December).** Below plane 23,000, that's the lowest 5 cm, a turn doesn't go on as the same sheet. On turns 12 to 37 the
part below sits three turns too high, so the foot of turn 24 belongs to turn 21. Further out it's off by more, and there sheets are missing too. Between 23,000 and 28,000 about a quarter of
the surface on these turns is off by one, on turns 69 and up more than half. The lowest part was counted on its own and joined through a crushed band, and that joint slipped. The surfaces still lie on papyrus, only the numbers and
what hangs together over the band are wrong. On the outer turns it reaches higher: from
turn 86 on the numbers are one or two too low up to plane 41,000. If you use the turns, cut them at plane 23,000 (28,000 to be safe), from turn 69 on at 29,000 and from turn 86 on at 41,000.
The next version ends there.

[![The unrolled strip of PHerc. Paris. 4 with ink](figures/strip.jpg)](https://andreashad04.github.io/voluta-paris4/)

*The whole strip in seven rows, 13.1 m from the outermost turn (top left) to the last columns and the blank papyrus after them (bottom right), with the numbers of the turns. Below, the framed piece at reading size. The dark strokes are the organisers' own 3D ink volume of this scroll, read where these sheets lie. That is what a model sees and no reading. Black is where there is no surface. On turns 96 to 98, for example, large parts show only specks where letters should be, and I do not know yet if the surface lies off the written face there or if the ink volume shows nothing.*

The strip in the browser, nothing to install, works on a phone: <https://andreashad04.github.io/voluta-paris4/>

https://github.com/user-attachments/assets/9c3a63df-5eec-4f9b-a1b3-417aac349814

*The film shows version 1.0 with its 130 turns, before the jumps were cut out: from the closed scroll to the text in 68 seconds. Watch it in [full
quality](https://andreashad04.github.io/voluta-paris4/film/) or download it [in 4K](https://github.com/AndreasHad04/voluta-paris4/releases/download/v1.0/paris4_film_4k.mp4).
The scroll, the papyrus and the ink are data, only the light, the colours and the table are added.*

## Why

PHerc. Paris. 4 is the scroll of the 2023 Grand Prize, and it is still rolled up. A voluta is one turn of a rolled papyrus. Sheets are usually traced
by hand or from a hand set seed, piece by piece. After [PHerc. 139](https://github.com/AndreasHad04/pherc139-unrolled) I wanted to try the same thing here: a
computer counts all sheets of the scroll at once, without a traced wrap, a seed or a point set by hand. The team has marked this scroll by hand
in many places, so here one can see where that breaks.

This version came out of a hint. Sean Johnson found places in my [sheet labels](https://github.com/AndreasHad04/kollema) where a surface jumps from one sheet to the
next. So I looked for such places here too, found them, and cut out what my program can see of them.

## What I tried

1. **Winding phase.** The public winding surface model v3 runs on the whole scan at 9.6 um in 192 voxel tiles. In every tile its phase is a
   whole number on each sheet, but each tile starts counting anywhere.
2. **One number for every sheet.** The sheets are cut into 105 million surface points. A minimum cut over all tiles gives each a first number.
   Then all points are solved again at once, on one graphics card: every point gets a whole number, 779 million pairs of points vote on how
   many sheets lie between them, and a point may move as far as it likes. Going outward the next sheet has to carry a higher number.
   Repeating a number is dear and skipping one costs next to nothing, so the count can leave room where a sheet is missing in the scan.
   Pairs that stay broken lose weight from round to round, so a few wrong links cannot bend a whole sheet.
3. **What votes.** About half of the pairs are neighbours in the phase of the winding model. For pairs up to a millimetre apart, and for all
   neighbouring sheets, every tile that sees both points says how many sheets lie between them, and the answer counts by how many tiles
   agree. The others come from walks: from many points the grain of the scan itself (a structure tensor) is followed along the sheet for
   half a millimetre. A walk does not use the winding model, so the two check each other.
4. **Weighing the papyrus.** Where two sheets lie on each other without a gap the winding model sees one. The scan does not: the material
   between two surfaces weighs as much as one sheet or as two. The grey values above air are summed from sheet to sheet, averaged along
   the sheets, and compared with the weight of one sheet. This helps to make the first numbers, it has no vote in the second solve.
5. **Laying flat.** Every turn is laid into the plane as rigidly as possible, then each of its nodes is set onto the papyrus of its own
   number. Where a node stood on points of another number, it was laid back onto its own where the nodes round it want the same way, else it was taken out (47 and 97 cm2, new in 1.1).
   Where a turn has no points but runs on between its two neighbours it gets points there, and those places are marked.
6. **Onto the papyrus.** Where a surface still ran through air and free papyrus lay within 96 um along its normal, it was laid onto that
   papyrus, never past another surface, and only where a way through papyrus leads from there back to its own sheet (143 cm2). Then all surfaces were
   moved by 9.6 um towards the core, the same for all, because the released ink lies just below the inner face of the papyrus.
7. **Back to the papyrus.** A place stays when it has papyrus within 29 um itself, or when at least 35 % of the square of 0.8 mm round it has. A second
   layer closer than 48 um to its own turn goes, and what is stretched more than 1.5 times is marked.
8. **Cutting the jumps (new).** From one node to the next a surface should run along the layers of the scan. I measure how far it goes across them, with the
   direction of the layers taken from the scan alone and not from the winding model. One sheet with its gap is 8 to 10 voxels of 9.6 um here.
   Where the way from one node of the fine net (77 um) to the next goes 96 um or more across the layers, the surface is cut there, over a missing node from 86 um on. That took 247 cm2 away, 1.4 % of the area.
9. **Ink.** No ink model was run. The ink is the 3D ink volume the Vesuvius Challenge published for this scroll, the strongest value within
   three voxels of the sheet.

The code follows under MIT in January.

## What came out

133 flat meshes, one a turn, 17,925 cm2 over the whole height of the scroll (17.8 cm, planes 1,479 to 75,576 of the 2.4 um scan). Side by side they are a strip of
13.1 m from the outermost turn to the last columns. For the most part the lines follow the sheets. These are the places where they do not:

![A plane of the scan with the turns drawn in, jumps circled](figures/cross_section.jpg)

*One plane of the scan (38,530), left the scan alone, right with the turns drawn in, two colours in turn. Below is the framed piece, 5 mm wide. A rule picked it and not I: middle of the height, halfway out from the centre line to the right.
At the height of the centre line every turn ends and the next one begins, so there the colours change places. I followed every line of this piece, three times enlarged. Red, a fault: at 1 three lines run through a gap where there is no papyrus, at 2 a short
leftover piece lies across a torn sheet, at 3 a line bridges a hole of 0.3 mm. Yellow, the scan does not tell me if the line stays on its sheet: at 4 and 7 it changes from one side of a thin layer to the other, at 5 three lines bend together in pressed papyrus, at 6 it goes
from a torn end over to the next piece.*

- **Jumps and cut folds.** I drew 40 places by lot, took a piece of sheet 1 cm long through each, pulled the scan straight along it and went through the pieces one by one, before I
  looked at what the program had marked. Before the cut 16 clear faults stood on 39 cm: 14 times the surface goes on on another sheet, 2 times it cuts a fold short. 7 more places I could not decide. On the released surfaces,
  with a new draw, it was 7 on 38 cm, 4 jumps and 3 folds, and 7 that I could not decide. So along a row there is still a fault about every 5 cm. With so few places that can be anything from one in 3 cm to one in 14 cm. The step that cuts had
  seen 9 of the 16 by itself. It finds the steep ones, misses a surface that slides over slowly, and cannot see a fold that is cut off at its foot. Of 20 places it cut, drawn by lot too, 15 show a fault and 5 do not, so it takes good papyrus away as well. All pieces are in [compare/](compare/#forty-pieces-drawn-by-lot).
- **What is missing.** 20 % of the papyrus is on none of the turns, 13 % not on the second layers either (measured on 12 planes, papyrus is every
  voxel above the Otsu level of the scan). Version 1.0 missed 17 % and 11 %. The difference is what the cut took: there a surface touched the papyrus only because it ran
  across several sheets.
- **Holes.** What ran through air or jumped is cut out, so the outer turns have holes and ragged edges where the scroll itself is torn, with gaps
  between them as wide as in the scan.
- **Sheets that touch.** They are easy to count as one, so the count may be short in places and I do not know where. Beyond winding 63 other counts of this scroll give other numbers
  ([more on that](#no-number-is-proven-beyond-winding-63)).
- **Marks.** `mark.tif` in every mesh folder says for every node what stands behind it: 83 % of the area was read on papyrus with this
  number, 3 % bridges a hole in the count between two neighbours, 3 % is stretched more than 1.5 times, 11 % is in doubt: beside a jump that was cut out, or where the layers leave the surface over a few nodes, or where nobody
  read a place that lies close to another turn.
- **Doubtful places** are marked on the page (switch "Doubtful places") and in `doubt/`: there the count does not fit the sheets beside it.
  That is 21 % of the surface. On 1,712 hand counted steps about 2 in 10 are wrong in a marked place and 2 in 100 elsewhere. So most marked places are still
  right, and a mark says: count again here.
- **The core.** The strip starts at winding 12. What lies further in is not part of this release and will follow later.
- **Ink.** It also marks some fibres and cracks, and no papyrologist has looked at it on these surfaces.

## How I measured

**Marks the team made by hand.** None of them went into the count, so they are the test. It is no clean hold out: four solves and about 25 ways of finishing the
sheets were compared on them. The public winding model may also have seen parts of this scroll in its training.

| | version 1.0 | version 1.1 |
|---|---|---|
| steps counted from sheet to sheet (1,919): both sheets are there within 48 um | 1,778 | 1,756 |
| of these right | 1,722 (96.9 %) | 1,704 (97.0 %) |
| points marked as one sheet that get one number | 99.4 % of 5,249 | 99.2 % of 5,198 |
| longer rows beyond winding 69 whose first and last sheet are the right number apart | 44 of 67 | 44 of 66 |
| length of the 906 hand traced fibres that keeps its number within a quarter winding | 51.2 % | 49.8 % |
| within half a winding | 70.3 % | 68.8 % |
| within one winding | 83.1 % | 81.4 % |

So about one step in 34 is wrong where people have counted, and it is worse where the sheets are crushed and nobody could. The fibres are 73 m in all. A fibre
lies in one sheet, so its number should not change along the way. They are judged by the program of [Abd Elilah Tauil](https://github.com/TAUIL-Abd-Elilah/spiral-fit-repair), used unchanged.

**Places drawn by lot.** The count under [Jumps](#what-came-out) is the test I would look at first, because it uses the scan and nothing else, no model and no label. The seeds of the three draws were written down before
(before the cut 201, after it 202, cut places 203), no place was drawn again, and the marks of the program stayed hidden until I was through. It is my own look, 40 pieces are few, and somebody who reads scans every day may decide some of them another way.

**My own tests.** They are quick and they are mine, so read them with care:

| | version 1.0 | version 1.1 | what it cannot see |
|---|---|---|---|
| papyrus that has a sheet within 38 um | 60.2 % | 57.9 % | whether it is the right sheet |
| the same within 77 um | 88.8 % | 86.9 % | the same |
| released 3D ink that has a sheet within 77 um | 86.3 % | 84.3 % | what the ink model missed |
| surface with papyrus within 29 um | 98.4 % | 98.8 % | a jump that lands on the next sheet |
| surface that repeats another turn within 29 um | 1.7 % | 0.3 % | a turn left out |
| ways from node to node that go 96 um or more across the layers | 0.21 % | 0, that is the rule of the cut | a slow slide over many nodes |

These rows count the turns together with the 264 second layers.

### No number is proven beyond winding 63

By hand the windings of this scroll are counted from 10 to 63, and 57 of the 59 counted places have the same number here. Further out only short rows were counted, and 22 of 66
come out wrong. The numbers here are higher than the names of the published strips: strip w073-076 lies mostly on turns 73 to 77 here, w092-094 on 94 to 98, w113-115 on 119 to 124, w126-127 on
139 to 143. The truth may lie on either side. Take a number above 63 as the name of a turn and not as a proven count from the centre. `published_strips.csv` lists it strip by strip.

## What did not work

- **Laying the sheets part of the way onto the team's surface volume.** The places people counted lie at the depth of that volume, so more of them came into reach: 1,812 steps instead of 1,785, with the same
  share right (96.7 %). Papyrus within 58, 77 and 115 um stayed the same within a tenth of a percent, and a little less of the fibres kept its number. The scan itself confirmed no gain, so this release leaves it out.
- **A finer grid.** A node every 77 um instead of 154 gave one more right step, 53.3 instead of 51.2 % of the fibres within a quarter winding and the same papyrus. The files get 3.6 times as big (2.34 GB
  instead of 0.64), so for now the grid stays as it is.
- **Taking out everything unread that lies close to a read turn.** Steps from such places (nearer than 77 um) were wrong eight times in nine. Without them 97.2 % of the steps are right instead of 96.9 %, but 4.8 % of
  the papyrus goes too, most of it sound. So these places stay and are marked as doubtful. Only what lies nearer than 29 um is out.
- **Moving a surface that runs through air onto any papyrus nearby.** Of 13 moved places I looked at, 4 had jumped across the air onto the next sheet. Now a moved place stays only where a way through papyrus ties it
  to its own sheet.
- **Looking for jumps with the numbers alone.** A number cannot change by a whole sheet within a few voxels. In my sheet labels that rule found 25 of 56 marked jumps. It misses the surfaces that slide slowly across a gap.

## What you can do with it

- **Roll it open yourself.** On [this page](https://andreashad04.github.io/voluta-paris4/unroll/) a slider opens the closed scroll, turn by
  turn. Look at it from any side, click the open part and go from there to the letters.
  Until 28 December 2026 this page gave places with z and y counted from the other end. If you noted a place there, take z = 80,000 - z
  and y = 50,000 - y. The strip page, the meshes and the tables were right.
- **Look around.** The [page](https://andreashad04.github.io/voluta-paris4/) goes from the whole strip down to single letters. Turn the ink
  on and off, see in blue what the published strips cover, click a letter to get its place in the scan and a link to that exact
  view, or type a scan coordinate and land on the sheet there.
- **Open a turn in VC3D**, or in any tool that takes a published segment. Every folder in `turns/` is a plain tifxyz on volume
  20260411134726, in full resolution coordinates.
- **Find out where your own segment lies.** `python locate.py turns my_segment` lists the turns it lies on, so you see if it changes
  sheet on the way. `python locate.py turns 32000 16000 14000` does the same for one point, and `--csv numbers.csv` writes a winding number for every node.
- **Measure a set of your own.** [compare/](compare/) has the program behind the tables above. It takes any folder of tifxyz meshes of this scroll.
- **Tell me where it jumps.** Open an issue with the place, the next version mends it.

[![The slider page, the last columns beside the roll](figures/unrolled.jpg)](https://andreashad04.github.io/voluta-paris4/unroll/)

*The slider page with the last columns beside the roll. The papyrus is the scan and the letters are the ink volume, light, colour and table are added.*

The meshes alone are in the [release](https://github.com/AndreasHad04/voluta-paris4/releases/latest) as one zip. All of it is about 1.5 GB: `git clone --depth 1 https://github.com/AndreasHad04/voluta-paris4`.

## Other sets of this scroll

- The 28 published strips of the Vesuvius Challenge (July 2026), the team's own unrolling of this scroll. 84 % of the surface here lies on papyrus that a strip covers
  too. For reading, start there.
- [Generation 19](https://vesuvius-challenge-open-data.s3.us-east-1.amazonaws.com/PHercParis4/segments/20260926044226-spiral-output-generation-19/mesh/spiral-fit/FIT_NOTES.md), the spiral fit of Sean Johnson, one smooth mesh over
  windings 10 to 135, fitted to the hand marks.
- [sheetwalk](https://github.com/musicowololo-source/sheetwalk) by musicowololo-source has whole windings of this scroll and of 18 more, further into the core and with a confidence at every point.
- [scrollturns](https://github.com/NikhilGogu/scrollturns) by NikhilGogu starts from the same winding model and gives a confidence at every node.
- [turncount](https://github.com/YKZidan/turncount) by Youssef Zidan numbers the pieces of the public surface prediction and leaves out what it is not sure of.

They are made in different ways, so where two of them agree a number is worth more than any one of them alone.

## Files

| path | content |
|---|---|
| `turns/PHercParis4_t012` to `t144` | one tifxyz a turn, a node every 64 voxels of the 2.4 um volume 20260411134726, and `mark.tif` (1 read, 2 over a hole, 3 stretched, 4 in doubt) |
| `second_layers/` | 264 smaller pieces (1,981 cm2) where a second layer carries the number of a turn |
| `pictures/` | every turn as one picture, papyrus with the ink over it, 38 um a pixel |
| `ink/` | the ink map alone, same size |
| `doubt/` | one small picture a turn, a pixel a node, white where the count is in doubt |
| `turns.csv` | area, height and the published strips on every turn |
| `published_strips.csv` | the 28 published strips and the turns they lie on |
| `locate.py`, `centre.csv` | which turns a point or a segment lies on |
| `compare/` | the program behind the tables above, and the pieces drawn by lot with every fault circled |

## Changes

- **1.1 (25 December 2026).** Jumps are looked for in the scan and cut out (247 cm2 of the turns, 29 cm2 of the second layers). Nodes that stood on points of another turn were laid back onto their own or
  taken out (47 and 97 cm2). 3 more turns at the outside (142 to 144). No turn changed its number. `mark.tif` has a fourth value for doubt. On the page the layer of the published strips now counts a place as covered within 96 um. Before it was 230 um, and that painted the
  neighbouring sheet too. Tables and pictures are new, the text is a report of what I tried, and `compare/` measures any set without listing others.
- **1.0 (25 December 2026).** First version.

## Licence and credits

Scripts: MIT. Meshes, ink maps and pictures: CC BY-NC 4.0, because they come from the scans of the Vesuvius Challenge.
Scan, 3D ink volume, centre line, published strips and hand annotations: Vesuvius Challenge and EduceLab. Winding surface model v3: Sean
Johnson and the Vesuvius Challenge team. Fibre test: Abd Elilah Tauil. The page uses OpenSeadragon.
