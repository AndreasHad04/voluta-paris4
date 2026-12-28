# The three checks of the columns

| file | what it holds |
|---|---|
| `blind_rounds.csv` | every window of the four blind rounds: where its middle stands on the strip, whether it was a real column edge or one moved by half a column (39.5 mm), and what was told |
| `blind_round_1.jpg` to `blind_round_4.jpg` | the windows as they were shown, in the same order |
| `instructions.txt` | the page of instructions that went with rounds 3 and 4 |
| `edition_places.csv` | the 13 columns of the printed edition with a known place: the team's segment, the pixel on its 2023 ink map where the column begins, and where that place lands on my strip |
| `team_segments.csv` | how far my pages differ from the team's own flat segments on twelve columns |
| `section.csv` | where the two places of the picture with the sheet beside the scan lie: turn, plane, and both ends in voxels of the scan |

**Blind rounds.** The question was the same for every window: does a column of writing begin at the tick, with a free band on its left? The answers came from a general image model, from the picture alone and one page of instructions, and each round was answered without the others. Rounds 1 and 2 used an earlier list of the edges. The one miss of round 2 is window 6, the edge of column −38 at 10,012.5 mm. That edge was wrong, and −37 and −38 were cut again. Rounds 3 and 4 show every column of the final list twice, once at its edge and once moved by half a column. All 76 windows were told right.

**Edition.** `begins_at_px` counts the columns of pixels on the segment's ink map (8.64 um a pixel), `rows_px` are the rows of its written lines there. The team's meshes of the same segments on the 2.4 um scan carry a place over to my strip. Columns −3, −4 and −5 lie on two segments, so they have two rows.

**Team's segments.** Every point of their flat segment was looked up on my page by its place in the scan. After the best turn, stretch and shift the rest is what the two layouts disagree by, 0.23 mm along the lines and 0.62 mm up and down on average. Counted on the pages as they are now, they end at the cut, plane 23,000.

**Fibres by height.** This was measured on the turns before their lower part was cut off, that's why they are cut. `fibre_bands.csv` has for every group of turns and every band of planes how many of the team's hand traced fibres there stand at least half a turn off their own number between planes 44,000 and 60,000. `fibre_bands.py` makes it, with the functions of [spiral-fit-repair](https://github.com/TAUIL-Abd-Elilah/spiral-fit-repair).
