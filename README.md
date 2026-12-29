# VOLUTA Paris 4: a first pass, 133 turns with ink, the last 38 columns as single pages

[![The last 38 columns of PHerc. Paris. 4](figures/columns.jpg)](https://andreashad04.github.io/voluta-paris4/columns/)

The end of the text, column −38 at the top left, −1 at the bottom right. Light is papyrus, the dark strokes are the ink map, black is where I have no surface.

**[Leaf through the columns](https://andreashad04.github.io/voluta-paris4/columns/)**, **[walk along the whole strip](https://andreashad04.github.io/voluta-paris4/)** or [roll it open](https://andreashad04.github.io/voluta-paris4/unroll/) in your browser.

PHerc. Paris 4 is Scroll 1, still closed. This is my first pass over the public 2.4 µm scan: 133 turns, 13.1 m side by side. In the upper part of the scroll they have 10,051 cm² (9,864 when I only count full squares), and about 12% of the papyrus there isn't on any turn (none within 77 µm, by a stricter limit of 50 µm it's 27%). It starts at turn 12, what lies further in will follow later.

**The lower part doesn't work yet, so I cut it off.** Between planes 20,000 and 42,000 there are crushed bands, and below them my turns go on as other sheets. That was so in 1.0 and 1.1 too. What I cut off is in `PHercParis4_lower_part.zip` (9,242 cm²), as surfaces without a number.

| turns | cut at plane | what was wrong below |
|---|---|---|
| 12 to 37 | 23,000 | about 3 turns too high |
| 38 to 68 | 23,000 | 1 to 4 too high |
| 69 to 85 | 29,000 | 1 or 2 too low, further down more |
| 86 to 144 | 41,000 | 1 or 2 too low, below 23,000 it's 8 to 17 |

**Where I know that a turn number may be wrong, it's marked.** That's 42% of the area, mostly on turns 41 to 110. Tick "Doubtful places" on the web page and it's orange, in the files it's 4 in `mark.tif`. Most of it is right all the same: the team has counted steps from sheet to sheet by hand, and 265 of 303 are right in there, everywhere else 1,278 of 1,282 up to turn 85, and 90 of 95 on the turns further out. I drew the biggest marked areas ([zones.csv](zones.csv)) after I had seen these steps, so the last number flatters a little.

**In crushed places some papyrus is still folded away.** It's 544 cm², at one place more than 10 mm deep. The larger creases are violet lines on the page and rows in [creases.csv](creases.csv). Take `second_layers/` too when you look for papyrus, 72% of it fills a hole in its own turn.

[![The whole strip in ten rows](figures/strip_rows.jpg)](https://andreashad04.github.io/voluta-paris4/)

*The whole strip in ten rows, from the outer end at the top left to the last column at the bottom right. Below the dark line is the lower part.*

## The last 38 columns

On the last 3 m the columns stand 76 to 82 mm apart (the two outermost 68 and 70 mm), so I could cut them out one by one. −16 to −1 have the numbers of the printed edition (Cronache Ercolanesi 54, 2024). Further out I just went on counting, and beyond −38 I can't tell the columns apart yet.

Each column is one page with its own mesh (tifxyz), ink and scan, in `PHercParis4_columns.zip` on the release page. The last two or three lines are missing, because the pages end at the cut. On −1 to −11 the number of the sheet is in doubt on 12 to 18% of a page, further out it's more, on −38 two thirds.

How I checked them (everything is in [checks/](checks/)):

- **Against the edition.** For 13 of its 16 columns I already knew the place on the team's segments. All 13 are within 8 mm of my list.
- **In a blind test.** Every column was shown twice, once at its edge and once moved by half a column. All 76 windows were told right, automatically and from the picture alone. Before that there were 3 misses in 80, and I cut −37 and −38 again. This tests the edges of the columns and not the sheets.

## What to take

The archives are on the [release page](https://github.com/AndreasHad04/voluta-paris4/releases/latest).

| I want to | take |
|---|---|
| read a column | `PHercParis4_columns.zip`, or type c12 on the [strip page](https://andreashad04.github.io/voluta-paris4/) |
| know which turn my segment lies on | `python locate.py turns MY_SEGMENT`, or type a place (z y x) on the strip page |
| train a model on the sheets | `PHercParis4_turns_sure.zip`, only the points without a mark (5,590 cm²) |

## Good to know

**The ink is the mean of two models,** the 3D ink volume that the Vesuvius Challenge has published and my own [KALAMOS L](https://github.com/AndreasHad04/kalamos). It's a small gain, if any: by my own measure lines of writing show up on 53% of the strip above the cut, with the volume alone on 51%. The model behind L had seen labels of this scroll, so it's no independent check.

**The numbers can be tested here,** because the team has counted this scroll by hand from 10 to 63. Of 1,919 steps from sheet to sheet 1,713 have both sheets in my set (second layers too), and 1,663 of those (97.1%) are right. On the team's hand traced fibres my number stays within half a turn on 82% of the length that lies between my turns, within a quarter on 60%. I compared about 25 ways of finishing on these marks, so it's no clean test. Beyond 63 a number is just a name.

## The sheet beside the scan

![A turn laid flat, and the scan along the orange line](figures/section.jpg)

*A: 24 mm of turn 126, picked at random, laid flat, and below the same 24 mm in a plane of the scan (48,749). The dots are my surface. No step to another sheet shows here, but from 3 to 13 mm the sheets are pressed together and the scan doesn't tell. B: a fault on turn 102, in the ring the surface goes over to the next sheet.*

## Faults

- On 24 pieces of 1 cm above the cut, picked at random and checked along the scan (23 cm), there are 5 faults and 2 places that the scan doesn't decide. So there's one every 5 cm or so, it could be one every 2 cm or one every 14.
- Where one turn goes over into the next, the two ends don't always lie on the same sheet. On the column pages that's 26 of 559 cm of these joints (where I bridged a gap between them it isn't measured), and for 33 cm I can't tell. They're red on the web page. Further in, on turns 20 to 110 below plane 62,400, the two ends lie a sheet apart at 32% of the places I could test. There a number holds on one side of the scroll and not all the way round.
- What I know of is in [known_places.csv](known_places.csv) and [joints.csv](joints.csv).

## More

- [NOTES.md](NOTES.md) has the tests, [METHOD.md](https://github.com/AndreasHad04/voluta/blob/main/METHOD.md) the steps.
- For reading, start with the team's published strips. [sheetwalk](https://github.com/musicowololo-source/sheetwalk), [scrollturns](https://github.com/NikhilGogu/scrollturns) and [turncount](https://github.com/YKZidan/turncount) number this scroll in their own ways. Where two agree, a number is worth more.

Scripts are MIT, everything else is CC BY-NC 4.0 like the scans it comes from. Scan, ink volume, strips and hand counts are by the Vesuvius Challenge, the winding model v3 by Sean Johnson and the team. KALAMOS L started from Studio by Priyank Aranke.
