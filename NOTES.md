# Notes on VOLUTA Paris 4: what I tried, what came out and how I measured

These notes belong to the first pass in the [README](README.md). The turns haven't changed since version 1.1, so what is said about them below was measured there. Version 1.2 adds the columns and a strip on which the turns meet wherever both ends are there, and that part was measured on 1.2. The lower part of the turns was on the wrong sheets, so 1.2 cuts it off, that's in [The lower part of the scroll](#the-lower-part-of-the-scroll). Areas and shares from before that count the whole turns.

## Why

PHerc. Paris. 4 is the scroll of the 2023 Grand Prize, and it is still rolled up. A voluta is one turn of a rolled papyrus. Sheets are usually traced
by hand or from a hand set seed, piece by piece. After [PHerc. 139](https://github.com/AndreasHad04/pherc139-unrolled) I wanted to try the same thing here: a
computer counts all sheets of the scroll at once, without a traced wrap or a seed. Only the centre line of the scroll, which goes into the count, was set by hand, by the Vesuvius Challenge. The team has marked this scroll by hand
in many places, so here one can see where that breaks.

Version 1.1 came out of a hint. Sean Johnson found places in my [sheet labels](https://github.com/AndreasHad04/kollema) where a surface jumps from one sheet to the
next. So I searched this set for such places too, found them, and cut out what my program can see.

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
8. **Cutting the jumps (new in 1.1).** From one node to the next a surface should run along the layers of the scan. I measure how far it goes across them, with the
   direction of the layers taken from the scan alone and not from the winding model. From one sheet to the next it's 0.11 mm in the middle here, that's 11 voxels of 9.6 um, and less where the scroll is pressed.
   Where the way from one node of the fine net (77 um) to the next goes 96 um or more across the layers, the surface is cut there, over a missing node from 86 um on. That took 247 cm2 away, 1.4 % of the area.
9. **Ink.** The pictures of single turns here show the 3D ink volume the Vesuvius Challenge published for this scroll, the strongest value within
   three voxels of the sheet. The strip on the page and the pages of the columns show its mean with KALAMOS L since version 1.2, see "The ink pictures" below.

The code follows under MIT in January.

## What came out

133 flat meshes, one a turn. The pass had 17,925 cm2 over the whole height of the scroll (17.8 cm, planes 1,479 to 75,576 of the 2.4 um scan), 10,051 of them are above the cut and in `turns/`. Side by side they are a strip of
13.1 m from the outermost turn to the last columns. For the most part the lines follow the sheets. These are the places where they do not:

![A plane of the scan with the turns drawn in, jumps circled](figures/cross_section.jpg)

*One plane of the scan (38,530), left the scan alone, right with the turns drawn in, two colours in turn. Below is the framed piece, 5 mm wide. A rule picked it and not I: middle of the height, halfway out from the centre line to the right.
At the height of the centre line every turn ends and the next one begins, so there the colours change places. The picture was made with version 1.1. At this height the turns from 86 outward are in the lower part now, that's the right side of the framed piece, and on 69 to 85 the number is marked as in doubt. Every line of this piece was checked, three times enlarged. Red, a fault: at 1 three lines run through a gap where there is no papyrus, at 2 a short
leftover piece lies across a torn sheet, at 3 a line bridges a hole of 0.3 mm. Yellow, the scan does not tell me if the line stays on its sheet: at 4 and 7 it changes from one side of a thin layer to the other, at 5 three lines bend together in pressed papyrus, at 6 it goes
from a torn end over to the next piece.*

- **Jumps and cut folds.** 40 places were picked at random, a piece of sheet 1 cm long was taken through each, the scan pulled straight along it and the piece checked, before anything the program had
  marked was known. Before the cut 16 clear faults stood on 39 cm: 14 times the surface goes on on another sheet, 2 times it cuts a fold short. 7 more places could not be decided. On the released surfaces,
  with a new draw, it was 7 on 38 cm, 4 jumps and 3 folds, and 7 that could not be decided. So along a row there is still a fault about every 5 cm. With so few places that can be anything from one in 3 cm to one in 14 cm. The step that cuts had
  seen 9 of the 16 by itself. It finds the steep ones, misses a surface that slides over slowly, and cannot see a fold that is cut off at its foot. Of 20 places it cut, picked at random too, 15 show a fault and 5 do not, so it takes good papyrus away as well. 16 of the 40 pieces lie in the lower part. On the 24 above the cut (23 cm) there are 5 faults and 2 undecided places, so the rate is about the same. All pieces are in [compare/](compare/#forty-random-pieces).
- **What is missing.** Above the cut 12 % of the papyrus is on none of the turns, 10 % not on the second layers either. That's with a limit of 77 um. With one of 50 um it's 27 and 24 %. A part of the papyrus that has a turn has it by chance, because sheets lie close together: when I move all turns of version 1.1 a quarter round the centre, 48 % is missing by the first limit and 58 % by the second (measured on 12 planes, papyrus is every
  voxel above the Otsu level of the scan). The part above the cut has 42 % of all papyrus of the scroll and 58 % of the ink in the public 3D volume. Over the whole height version 1.1 missed 20 % and 13 %, and 1.0 missed 17 % and 11 %. The difference between these two is what the cut at the jumps took: there a surface touched the papyrus only because it ran
  across several sheets.
- **Holes.** What ran through air or jumped is cut out, so the outer turns have holes and ragged edges where the scroll itself is torn, with gaps
  between them as wide as in the scan.
- **Sheets that touch.** They are easy to count as one, so the count may be short in places and I do not know where. Beyond winding 63 other counts of this scroll give other numbers
  ([more on that](#no-number-is-proven-beyond-winding-63)).
- **Marks.** `mark.tif` in every mesh folder says for every node what stands behind it. On the turns above the cut 56 % of the area was read on papyrus and nothing speaks against its number (1), 1 % bridges a hole in the count between two neighbours (2),
  1 % is stretched more than 1.5 times (3), and on 42 % the number may be wrong (4). That is 15 % on turns 12 to 40, 47 % on 41 to 68, 67 % on 69 to 85, 52 % on 86 to 110 and 23 % further out. On the page it is orange.
- **Why a place gets mark 4.** The count does not fit the sheets beside it, or a jump was cut out next to it, or the layers leave the surface over a few nodes, or nobody read a place that lies close to another turn, or it is in one of the bigger areas of
  [zones.csv](zones.csv). There are five of these: right above the cut (planes 23,000 to 28,000 on turns 12 to 68, 29,000 to 44,000 on 69 to 90), planes 41,000 to 47,500 on turns 41 to 110, 47,500 to 52,000 on 41 to 55, and everything above 68,000 from turn 41 on.
- **How good the marks are.** On the turns 1,680 of the steps that the team has counted by hand have both sheets above the cut (a second program counts these, it wants a full square of the mesh at both places, so it's 16 fewer than in the table below). Where one of the two places is marked 4, 265 of 303 are right (87 %), everywhere else 1,368 of 1,377 (99.3 %). That's 1,278 of 1,282 up to turn 85, and 90 of 95 on turns 86 to 144, where people have counted far less. Four of those five lie in one plane near 62,680. So most
  marked places are right too, and a mark says: count again here. I drew the areas of `zones.csv` after I had seen these steps, so the 99.3 % looks a bit better than it would on new ones. The nine wrong steps without a mark are in `known_places.csv`.
- **The core.** The strip starts at winding 12. What lies further in is not part of this release and will follow later.
- **Ink.** It also marks some fibres and cracks, and no papyrologist has looked at it on these surfaces.

## How I measured

**Marks the team made by hand.** None of them went into the count, so they are the test. It is no clean hold out: four solves and about 25 ways of finishing the
sheets were compared on them. The public winding model may also have seen parts of this scroll in its training.

| | version 1.0 | version 1.1 | version 1.2, above the cut |
|---|---|---|---|
| steps counted from sheet to sheet (1,919): both sheets are there within 48 um | 1,778 | 1,756 | 1,713 |
| of these right | 1,722 (96.9 %) | 1,704 (97.0 %) | 1,663 (97.1 %) |
| points marked as one sheet that get one number | 99.4 % of 5,249 | 99.2 % of 5,198 | 99.2 % of 5,198 |
| longer rows beyond winding 69 whose first and last sheet are the right number apart | 44 of 67 | 44 of 66 | 36 of 54 |
| length of the 906 hand traced fibres that lies between my turns | 91.9 % | 89.9 % | 77.2 % |
| of that length, the number stays within a quarter winding | 55.7 % | 55.4 % | 60.4 % |
| within half a winding | 76.5 % | 76.5 % | 81.8 % |
| within one winding | 90.4 % | 90.5 % | 94.2 % |

Steps and fibres count the second layers too, with the turns alone it's 1,649 of 1,696 steps. In 1.0 and 1.1 the shares of the fibres were of their whole length (51.2, 70.3 and 83.1 % in 1.0, 49.8, 68.8 and 81.4 % in 1.1). Here they are of the part that lies between my turns, because the cut takes the rest away. So about one step in 34 is wrong where people have counted, and it is worse where the sheets are crushed and nobody could. The fibres are 73 m in all. A fibre
lies in one sheet, so its number should not change along the way. They are judged by the program of [Abd Elilah Tauil](https://github.com/TAUIL-Abd-Elilah/spiral-fit-repair), used unchanged.

**Places at random.** The count under [Jumps](#what-came-out) is the test I would look at first, because it uses the scan and nothing else, no model and no label. The seeds of the three draws were written down before
(before the cut 201, after it 202, cut places 203), no place was drawn again, and the marks of the program stayed hidden until the end. 40 pieces are few, and somebody who reads scans every day may decide some of them another way.

**My own tests.** They are quick and they are mine, so read them with care:

| | version 1.0 | version 1.1 | what it cannot see |
|---|---|---|---|
| papyrus that has a sheet within 38 um | 60.2 % | 57.9 % | whether it is the right sheet |
| the same within 77 um | 88.8 % | 86.9 % | the same |
| released 3D ink that has a sheet within 77 um | 86.3 % | 84.3 % | what the ink model missed |
| surface with papyrus within 29 um | 98.4 % | 98.8 % | a jump that lands on the next sheet |
| surface that repeats another turn within 29 um | 1.7 % | 0.3 % | a turn left out |
| ways from node to node that go 96 um or more across the layers | 0.21 % | 0, that is the rule of the cut | a slow slide over many nodes |

These rows count the turns together with the 264 second layers, over the whole height. Above the cut 90.5 % of the papyrus and 89.0 % of the ink have a sheet within 77 um.

### No number is proven beyond winding 63

By hand the windings of this scroll are counted from 10 to 63, and 57 of the 59 counted places have the same number here. All of them lie between planes 33,836 and 63,907. Further out only short rows were counted, and 18 of the 54 above the cut
come out wrong. The numbers here are higher than the names of the published strips: strip w073-076 lies mostly on turns 73 to 77 here, w092-094 on 94 to 98, w113-115 on 119 to 124, w126-127 on
139 to 143. The truth may lie on either side. Take a number above 63 as the name of a turn and not as a proven count from the centre. `published_strips.csv` lists it strip by strip.

## What did not work

- **Laying the sheets part of the way onto the team's surface volume.** The places people counted lie at the depth of that volume, so more of them came into reach: 1,812 steps instead of 1,785, with the same
  share right (96.7 %). Papyrus within 58, 77 and 115 um stayed the same within a tenth of a percent, and a little less of the fibres kept its number. The scan itself confirmed no gain, so this release leaves it out.
- **A finer grid.** A node every 77 um instead of 154 gave one more right step, 53.3 instead of 51.2 % of the fibres within a quarter winding and the same papyrus. The files get 3.6 times as big (2.34 GB
  instead of 0.64), so for now the grid stays as it is.
- **Taking out everything unread that lies close to a read turn.** Steps from such places (nearer than 77 um) were wrong eight times in nine. Without them 97.2 % of the steps are right instead of 96.9 %, but 4.8 % of
  the papyrus goes too, most of it sound. So these places stay and are marked as doubtful. Only what lies nearer than 29 um is out.
- **Moving a surface that runs through air onto any papyrus nearby.** Of 13 moved places that were checked, 4 had jumped across the air onto the next sheet. Now a moved place stays only where a way through papyrus ties it
  to its own sheet.
- **Looking for jumps with the numbers alone.** A number cannot change by a whole sheet within a few voxels. In my sheet labels that rule found 25 of 56 marked jumps. It misses the surfaces that slide slowly across a gap.

## What you can do with it

- **Roll it open yourself.** On [this page](https://andreashad04.github.io/voluta-paris4/unroll/) a slider opens the closed scroll, turn by
  turn. Look at it from any side, click the open part and go from there to the letters.
- **Look around.** The [page](https://andreashad04.github.io/voluta-paris4/) goes from the whole strip down to single letters. Turn the ink
  on and off, see in blue what the published strips cover, click a letter to get its place in the scan and a link to that exact
  view, or type a place in the scan (z y x, or x y z as VC3D shows it) and land on the sheet there. It says how far the sheet is away, whether another turn is as near, and whether the number is in doubt.
- **Open a turn in VC3D**, or in any tool that takes a published segment. Every folder in `turns/` is a plain tifxyz on volume
  20260411134726, in full resolution coordinates.
- **Find out where your own segment lies.** `python locate.py turns my_segment` lists the turns it lies on, so you see if it changes
  sheet on the way. `python locate.py turns 32000 16000 14000` does the same for one point, and `--csv numbers.csv` writes a winding number for every node.
- **Measure a set of your own.** [compare/](compare/) has the program behind the tables above. It takes any folder of tifxyz meshes of this scroll.

[![The slider page, the last columns beside the roll](figures/unrolled.jpg)](https://andreashad04.github.io/voluta-paris4/unroll/)

*The slider page with the last columns beside the roll. The papyrus is the scan and the letters are the 3D ink volume alone, light, colour and table are added.*

The turns alone are in the [release](https://github.com/AndreasHad04/voluta-paris4/releases/latest) as a zip, a second one has only their points without a mark. The second layers, the columns and the lower part are three more. The columns (598 MB) and the lower part only come that way, they aren't in the repository. For the rest: `git clone --depth 1 https://github.com/AndreasHad04/voluta-paris4`.

## The lower part of the scroll

Below plane 23,000 the turns of 1.0 and 1.1 don't go on as the same sheets, and on the outer turns that begins higher, at plane 41,000. I found it on 27 December, two days after version 1.1. In 1.2 the turns are cut there. `turns/` has 10,051 cm² left, and the 7,874 cm² below the cut are in `PHercParis4_lower_part.zip` together with 1,368 cm² of second layers, without numbers.

**How it shows.** A turn of papyrus is equally long at every height, because it's one sheet. Turn 24 was 30.3 mm long above and 25.8 mm near the bottom. That's three turns less. The other way is to follow the team's 28 published strips from top to bottom: a strip should stay on one sheet, and my number changed on it. On turns 12 to 37 both say that the lowest part sat about three turns too high, on 38 to 68 it's one to four. From about 69 on it's the other way round, there sheets are missing below.

**Further out it begins higher.** A fibre that the team traced by hand runs in one sheet too, so the number under it has to stay. I compared every fibre with its own number between planes 44,000 and 60,000, on the turns before they were cut. The table says how many of them stand at least half a turn off in a band of planes (in thousands), and in brackets the middle change ([checks/fibre_bands.csv](checks/fibre_bands.csv) has more bands, [checks/fibre_bands.py](checks/fibre_bands.py) does it again).

| turns | 17 to 20 | 20 to 23 | 23 to 26 | 28 to 30 | 33 to 36 | 38 to 41 | 41 to 44 | 60 to 64 | 64 to 68 | 68 to 76 |
|---|---|---|---|---|---|---|---|---|---|---|
| 12 to 40 | 4 of 4 (+2.6) | 3 of 6 (-0.2) | 1 of 8 (0) | 1 of 9 (0) | 2 of 10 (0) | 2 of 11 (0) | 2 of 12 (0) | 1 of 7 (0) | 1 of 5 (0) | 0 of 3 (0) |
| 41 to 68 | 1 of 2 (+1.2) | 1 of 4 (-0.1) | 3 of 13 (0) | 2 of 23 (-0.1) | 3 of 34 (0) | 5 of 49 (0) | 11 of 67 (0) | 2 of 58 (0) | 0 of 48 (+0.1) | 5 of 40 (-0.1) |
| 69 to 85 |  | 2 of 2 (-2.6) | 9 of 10 (-1.6) | 16 of 30 (-0.5) | 9 of 39 (0) | 21 of 61 (-0.2) | 18 of 81 (-0.1) | 4 of 77 (+0.1) | 5 of 54 (0) | 5 of 42 (+0.1) |
| 86 to 90 |  | 2 of 2 (-7.7) | 6 of 6 (-1.8) | 10 of 11 (-1.1) | 10 of 12 (-0.9) | 18 of 24 (-0.8) | 12 of 36 (-0.2) | 3 of 34 (+0.1) | 4 of 23 (0) | 1 of 15 (0) |
| 91 to 110 | 3 of 3 (-12.9) | 14 of 14 (-9.5) | 27 of 28 (-1.3) | 34 of 35 (-1.0) | 35 of 37 (-0.9) | 25 of 48 (-0.4) | 3 of 63 (0) | 1 of 51 (0) | 0 of 39 (0) | 4 of 37 (0) |
| 111 to 144 | 4 of 4 (-17.3) | 7 of 7 (-15.7) | 12 of 12 (-2.1) | 16 of 16 (-1.7) | 21 of 21 (-1.8) | 22 of 32 (-1.2) | 4 of 46 (0) | 3 of 35 (0) | 1 of 20 (-0.1) | 1 of 8 (0) |

So on turns 86 to 110 the number was one too low between planes 23,000 and 41,000, further out two, and below plane 23,000 it was 10 to 17 too low. Across the crushed bands the count missed one sheet after the other. On turns 69 to 85 it's mixed: right above the cut 67 of 254 fibres are off, that's why the number is marked as in doubt there up to plane 44,000.

**Why.** Between planes 20,000 and 29,000 the scroll is crushed, on the outer turns also between 38,000 and 42,000. The parts below were tied to the rest across these bands, and the tie slipped. My tests didn't see it, because they ask from one sheet to the next. 43 of the 1756 counted steps lie below the cut, and 41 of them are right, so the sheets are in the right order there. They're only all shifted together.

**What you get.** The turns end at plane 23,000 (12 to 68), 29,000 (69 to 85) and 41,000 (86 to 144), that's 5, 7 and 9 cm above the lower end of the scroll. Right above the cut a number is off by one more often than higher up. At plane 24,000 76% of what can be compared on turns 12 to 37 is on the same number, at 28,000 97%. So everything up to 28,000 has mark 4 there, and on turns 69 to 90 everything up to 44,000. [foot.csv](foot.csv) has the plane of the cut for every turn. The cut off part keeps the grid of its turn, so you can lay the two together again. The pages of the columns end at the cut, and on the strip of the web page the lower part stands apart below a black band.

**Two areas in the middle.** Right above the crushed band of the outer turns, between planes 41,000 and 47,500, one counted step in six is wrong on turns 41 to 110 (30 of 193). On turns 41 to 55 it's still one in eleven up to plane 52,000 (4 of 45). Both areas have mark 4.

**At the top it holds up to plane 68,000.** Of 451 fibres 25 are half a turn or more off between planes 60,000 and 68,000. Above that it's 16 of 145, all of them on turns 41 and up, so these turns have mark 4 there. Above plane 64,000 only one step has been counted on turns 69 and up, and it's right. The team's strips say something else: above plane 56,000 24 to 38% of the places on turns 69 and up have another number there than further down, mostly by one. Below plane 56,000 it's 22% or less. As the fibres stay, I think the strips change their sheet up there and not my turns. I can't prove it, so if you lay a strip on a turn, check the place in the scan.

Counting the lower part again is the next thing on my list.

## The columns and the new strip (version 1.2)

**How the columns were found.** On the ink map the writing starts at the left edge of every column, line below line. I folded the last 3 m of the strip at every possible distance and looked where these left edges fall on top of each other. At 79 mm they do, in up to five bands of height that share no pixel. The first 36 columns stand 76 to 82 mm apart. The two outermost ones, −37 and −38, are narrower (67.5 and 70 mm). There the bands agree only in the upper half, so I set their edges where the gap between two columns is emptiest. Further out, from turn 70 on, the bands no longer agree, so the list stops at −38.

**Against the edition.** The printed edition has the last 16 columns, everything further out is my own count. I had matched its text with the team's 2023 ink maps before this list existed, and for 13 columns I knew the place that way. The team's own meshes on the new scan carry these places onto my strip. All 13 stand within 7.5 mm of my list, on average 3.4 mm to the right of it. A place picked at random comes that close to one of my columns in one of five cases. The places are in [checks/edition_places.csv](checks/edition_places.csv).

**In a blind test.** Every column was shown twice in windows of 48 mm, once at its edge and once moved by half a column. That made two rounds of 38 windows in random order, answered separately, and all 76 were told right. The answers came from a general image model, from the picture alone and one page of instructions. Before that there were two rounds of 40 windows on an earlier list, with 38 and 39 right. The one miss of the second round was column −38, and it really was cut in the wrong place, so −37 and −38 were cut again before the last two rounds. All windows, answers and pictures are in [checks/](checks/).

**Why the strip had black gaps.** In most rows the end of a turn lies 0.03 to 0.15 mm from the beginning of the next one in the scan. On the page there were up to 5 mm of black between them, because every turn had been laid flat on its own and its ends drifted. Now the rows are drawn out a little until both ends meet, the middle of every turn stays where it was. On the pages of the columns a centimetre gets longer by less than 10% nearly everywhere, at single places by up to a quarter. The rows also move up and down a little: 15% of the nodes stand more than 1 mm higher or lower than in their turn, 4% more than 2 mm. So if you want to measure letters or line spacing, use the turns and not the pages. On the strip half of the pieces of 10 cm need 6% or less, the others up to 22%, and only the short turns at the blank end more, up to 80%. Where a turn has no neighbour to meet (turns 128 to 144 and most of 105) the gap stays.

**Where the two ends don't fit.** The pages have 559 cm of joints between two turns. On 26 cm of them (5%, 264 places) the two ends lie more than 0.08 mm apart across the sheet, so one of them is probably on the next sheet. Inside the turns the same measure finds 0.4%. These rows are marked with 6. Where the gap was wide enough for a bridge (mark 5, 2.7 cm² on the pages) the step is often larger. For 33 cm I can't tell. [joints.csv](joints.csv) lists the steps of the whole strip, 754 places on 71.5 of 1,151 cm, 335 of them in the lower part: the two turns, where it is on the strip (mm from the outer end and from the top), how long it is, its middle step in mm and one place in the scan. It was measured on the strip and the marks on the pages, so a place near the limit can be in one and not in the other. Places shorter than 0.5 mm aren't listed.

**Against the team's flat segments.** The team has laid parts of the last columns flat too. On twelve columns my pages differ from theirs by 0.23 mm along the lines and 0.62 mm up and down on average, after the best turn, stretch and shift ([checks/team_segments.csv](checks/team_segments.csv)).

**What the pages don't show.** They end at the cut, so the last two or three lines of the columns are missing. 82 to 97% of a page has a surface, the rest is torn or missing. On 37% of the surface of all pages the number may be wrong (mark 4), on −1 to −11 it's 12 to 18% of a page, further out 36 to 68%. That's 99.8% of the lowest 12 mm of the pages, and from −12 outward also most of a band 4 to 7 cm above the lower edge. The lowest 12 mm are the least sure on columns −3 to −5 and from −13 outward: on −16 to −38 26 of 30 hand traced fibres stay on their number there, but on the team's strips it's only about half or less. A straight bridge over a gap (3 cm² on all pages) is marked 5. It's up to 1.2 mm wide on the page and up to 2.2 mm in the scan. The pages don't fit each other exactly. Neighbours overlap by up to 4 mm in places, in other places a little papyrus between them is on neither.

**The ink pictures.** `ink_3d.jpg` is the public volume `20260411134726-ink3d-20260926084000-student-v12A-25000-c7766be9-L1.zarr`, the strongest value within 3 voxels of 9.6 um on both sides of the sheet. `ink_flat.jpg` is [KALAMOS L](https://github.com/AndreasHad04/kalamos), run on the flat page at 9.6 um a pixel, at three depths (-2, 0 and 2 voxels). `ink.jpg` is the mean of the two, after the grey levels of L were brought to those of the volume with one table for the whole scroll. The strip on the page shows this mean too. `papyrus.jpg` is the scan, made brighter so that it reads well on a screen.

**What the mean brings.** I cut the strip above the band into 4,666 windows of 24 mm and asked in how many of them the ink comes and goes in even lines up the page, more than it does along the page. With the 3D volume alone that's 51%, with the mean 53%. When L's map is moved by 5 mm before mixing it's 36%, so the gain comes from both models marking the same places. On twelve columns of the edition the ink also stands a little better on the 140 printed lines I could place (5.1 against 4.8 standard deviations over chance). That's no independent test, because the net L was trained on from (Studio, October 2026) had labels of 29 pieces of this scroll. Nine of them I could place, they all lie on the last 1.6 m of the strip. There the mean brings nothing (72% and 70%), before that it's 46% and 48%. When the pieces of the strip are drawn anew 400 times, the mean has 0.97 to 1.08 times as many windows. Other shares of the two maps, from three to six tenths of L, gave the same on the whole strip.

## Read ink on a turn

The folders have the usual orientation of a segment, so in `vc_render_tifxyz` the layers run away from the core and with `--flip-normals` towards the reader. The turns lie near the inner face of the sheet, the middle of the sheet is about 20 um further out. With [KALAMOS](https://github.com/AndreasHad04/kalamos) one line reads the ink of a turn, here with the volume 20260411134726 at level 2:

```
python -m kalamos turns/PHercParis4_t020 20260411134726.zarr/2 ink.tif --shrink 4 --net S
```

## Creases that are still closed

Where the papyrus is crushed or creased, points of a sheet are missing. Laying the turn flat pushes the two sides of such a gap together, and the papyrus between them is hidden. I found this on 28 December, it's so in 1.0 and 1.1 too. It's measured on the meshes alone: how far the two sides of a gap lie apart along the sheet in the scan, against the distance they have on the flat grid. A place counts when that's half a millimetre more.

In all 544 cm² are hidden that way, 327 cm² up and down the scroll and 217 cm² along the lines, in 19,457 places. Most of them are small. [creases.csv](creases.csv) has the 2,015 larger ones, at least 2 mm wide and 1 mm deep, with 396 cm² together: the turn, the width, how much is hidden in the middle and at the deepest point, both ends in the scan and the place on the mesh. Half of them hide less than 1.8 mm, the deepest 10.2 mm, and 176 are more than 20 mm wide. On the web page they're violet lines. On the pages of the columns 130 cm² are hidden.

Some of it isn't lost. `second_layers/` has 613 cm², and 439 of them (72%) fill a hole in their own turn. So take both when you look for papyrus. I also tried to open the creases by moving the rows apart again. On PHerc. 1667 that worked, here it opened only a third and pulled other places too wide, so I left it out. Take distances from the scan and not from the flat picture.

## Other sets of this scroll

- The 28 published strips of the Vesuvius Challenge (July 2026), the team's own unrolling of this scroll. 96 % of the surface above the cut lies on papyrus that a strip covers
  too. For reading, start there.
- [Generation 19](https://vesuvius-challenge-open-data.s3.us-east-1.amazonaws.com/PHercParis4/segments/20260926044226-spiral-output-generation-19/mesh/spiral-fit/FIT_NOTES.md), the spiral fit of Sean Johnson, one smooth mesh over
  windings 10 to 135, fitted to the hand marks.
- [sheetwalk](https://github.com/musicowololo-source/sheetwalk) by musicowololo-source has whole windings of this scroll and of 20 more, further into the core and with a confidence at every point.
- [scrollturns](https://github.com/NikhilGogu/scrollturns) by NikhilGogu starts from the same winding model and gives a confidence at every node.
- [turncount](https://github.com/YKZidan/turncount) by Youssef Zidan numbers the pieces of the public surface prediction and leaves out what it is not sure of.

They are made in different ways, so where two of them agree a number is worth more than any one of them alone.

## Files

| path | content |
|---|---|
| `turns/PHercParis4_t012` to `t144` | one tifxyz a turn, a node every 64 voxels of the 2.4 um volume 20260411134726, cut off at the plane in `foot.csv`, and `mark.tif` (0 no surface, 1 read, 2 over a hole, 3 stretched, 4 the number may be wrong) |
| `second_layers/` | 260 smaller pieces (613 cm2) with the number of a turn: 72% of their area fills a hole in it, the rest is a second layer. Cut the same way |
| `zones.csv` | the five bigger areas where the number may be wrong, with the hand counted steps in each and everywhere else |
| `creases.csv` | the 2,015 larger creases where papyrus is still folded away |
| `PHercParis4_lower_part.zip` (release page) | what was cut off, 133 pieces of turns (7,874 cm2) and 259 of second layers (1,368 cm2). They lie on papyrus, but they have no number |
| `PHercParis4_turns_sure.zip` (release page) | the turns with only the points of mark 1 (5,590 cm2), for programs that don't know `mark.tif`. VC3D is one of them. It's the one for training labels too: villa's `voxelize_objs` samples a whole turn as finely as its longest edge needs, and the edges over holes are long. A turn of PHerc. 1667 took 460 s with all points and 20 s with these |
| `PHercParis4_columns.zip` (release page) | the last 38 columns, a folder each: tifxyz, `mark.tif` (5 is a straight bridge over a gap, 6 a step at a joint), `turn.tif` (which turn a node comes from), `papyrus.jpg` and the ink maps `ink.jpg`, `ink_3d.jpg` and `ink_flat.jpg` |
| `columns.csv` | place of every column on the strip, its turns, and how much of its page has a surface or is in doubt |
| `foot.csv` | for every turn the plane where it's cut, and on turns 12 to 68 how many turns the part below was off, by two ways |
| `joints.csv` | places on the strip where the ends of two turns don't fit |
| `checks/` | windows and answers of the blind test, the places of the printed edition, the comparison with the team's segments |
| `pictures/`, `ink/` | every turn as one picture, and the 3D ink alone, both black below the cut |
| `turns.csv`, `published_strips.csv` | area and height of every turn, and the turns the 28 published strips lie on |
| `locate.py`, `centre.csv` | which turns a point or a segment lies on |
| `known_places.csv` | faults somebody has named, those of the 40 pieces, and nine counted steps that are wrong without a mark |
| `compare/` | the program behind the tables above, and the 40 pieces with every fault circled |

## Changes

- **1.2 (29 December 2026).** The last 38 columns as single flat pages, a page to leaf through them, the strip on the page with the ends of the turns joined wherever both are there, a second ink map in the mean, a short README, these notes. One sign for doubt: 4 in `mark.tif` means that the number may be wrong, for any reason, and the folder `doubt/` is gone. `zones.csv` and `creases.csv` are new. The search field of the page takes the closest place on the sheet now and understands x y z too. Before it took the closest stored point, and that often opened the turn beside it. Until 28 December the slider page gave places with z and y counted from the other end. If you noted one there, take z = 80,000 - z and y = 50,000 - y. The turns are cut off where their numbers stop being right (10,051 of 17,925 cm2 stay, `foot.csv` has the planes), the part below is an archive of its own without numbers, the pages leave it out and the strip sets it apart. Above the cut the surfaces are the same as in 1.1. Four second layers that lay in the lower part are gone (t018b, t019c, t021b, t021c). In `turns.csv` the column `share_with_count_in_doubt` is now `share_in_doubt`, and in every `meta.json` the `uuid` is a real UUID and `name` the name of the folder. `known_places.csv` gives the places of the hand counts to about 20 voxels.
- **1.1 (25 December 2026).** Jumps are looked for in the scan and cut out (247 cm2 of the turns, 29 cm2 of the second layers). Nodes that stood on points of another turn were laid back onto their own or
  taken out (47 and 97 cm2). 3 more turns at the outside (142 to 144). No turn changed its number. `mark.tif` has a fourth value for doubt. On the page the layer of the published strips now counts a place as covered within 96 um. Before it was 230 um, and that painted the
  neighbouring sheet too. Tables and pictures are new, the text is a report of what I tried, and `compare/` measures any set without listing others.
- **1.0 (25 December 2026).** First version.

## Licence and credits

Scripts: MIT. Meshes, ink maps and pictures: CC BY-NC 4.0, because they come from the scans of the Vesuvius Challenge.
Scan, 3D ink volume, centre line, published strips and hand annotations: Vesuvius Challenge and EduceLab. Winding surface model v3: Sean
Johnson and the Vesuvius Challenge team. KALAMOS L started from Studio by Priyank Aranke (CC BY-NC 4.0). Fibre test: Abd Elilah Tauil. The page uses OpenSeadragon.

This work was supported by computing time awarded on the Aphroditi infrastructure of the High Performance Computing and AI Facility of The Cyprus Institute under project ID 423.
