# Report r2: Loupe aperture lane A, step 1(a), the clearance above each staff

2026-11-29, Code, Mac, on `Shane` at `241e1d48`. Replaces the 1(a) run of
`report-code-loupe-step1-ink_r1_2026-11-29.md`, under the desk's three new definitions. 1(b) is dropped: the foot
comes from step 2's lyric row geometry. No source file changed, and nothing is committed or pushed.

## The verdict

**These figures do not measure a system's own clearance, and step 4 cannot use their 95th percentile.** On all 23
systems that have a system above them on the page, the highest ink lies within one staff space of the search bound.
The figures report where the bound is.

| set | systems | min | median | 95th (linear) | 95th (nearest rank) | max | reach the bound |
|---|---|---|---|---|---|---|---|
| Nightingale | 16 | 1.20 | 1.51 | 7.54 | 25.15 | 25.15 | **12** |
| Tchaikovsky | 11 | 6.54 | 25.19 | 28.80 | 29.01 | 29.01 | **5** |
| pooled | 27 | 1.20 | 1.67 | 27.74 | 28.59 | 29.01 | **17** |

All figures are in staff spaces. "Reach the bound" means that the highest ink row is the bound row. Six more
systems stop 1 to 10 px under it.

**The cause is what `band.y1` marks.** `lyricBand` sets it 1.5 spaces above the next staff down
(`underlay-band.ts:100-101`). That staff is not the foot of the system above.

- **Nightingale, no piano:** the next staff down from the system above is the current staff. The window is 1.39 to
  1.67 spaces tall, and **it cuts off the current system's own ink.** On systems 3, 4, 5, 7, 11, 13, and 15, a
  turn sign over the current staff stands wholly or mostly above the bound, to about 3 spaces above the top line
  (read from close-ups, not measured).
- **Tchaikovsky, voice and piano:** the next staff down from a voice staff is that system's own piano. The window
  is 24.91 to 29.01 spaces tall and takes in the whole piano part of the system above. The highest ink is that
  piano part or its systemic barline.

The stored geometry holds `page`, `system`, `bars`, `why`, `band`, and `barXs`. It holds no position for a piano
staff.

## What each search reaches

| systems | highest ink, as seen on the page |
|---|---|
| Nightingale 2 to 16 | at the bound: fermatas, turn signs, and slurs of the current staff, and descenders of the words of the system above |
| Nightingale 1 | the title «Соловей.», at the mark over its last letter |
| Tchaikovsky, 8 systems under another | five viewed close up: the systemic barline (1, 2), a piano beam (1, 3; 2, 2), a piano slur (3, 2; 3, 4), each from the system above. The other three (2, 3; 2, 4; 3, 3) were seen in the page view only, at the top of the piano staff above |
| Tchaikovsky 1, 1 | a speck 3 px wide in blank paper, which passes the three-pixel rule |
| Tchaikovsky 2, 1 and 3, 1 | the page numbers «-12-» and «-13-» |

## Definitions

The desk's three, as applied:

1. **Search width:** the stored `barXs`, from the system's first `x0` to its last `x1`.
2. **Bound:** `band.y1` of the system above on the same page. The first system of a page searches to row 0.
3. **Ink row:** a row holding at least three horizontally adjacent pixels of grey under 128.

Code's reading of what those leave open:

- **"The BAR's x range" is taken per system.** On both editions, adjacent stored extents touch with no gap, so the
  span is the union of the system's bars. Figures per bar were not produced.
- **Rows and columns:** the bound row is `round(band.y1 · H)`, the first row under the band above, and it is
  searched. The search ends at `round(top line)`. Columns run from `floor(x0 · W)` to `ceil(x1 · W) − 1`, and a run
  is counted only inside them.
- **Top line:** `band.y0 − 5.5 · space`, as in r1. Clearance is (top line − highest ink row) / space.
- **95th percentile:** linear interpolation, with nearest rank beside it.

**The search width covers part of two staves.** Tchaikovsky 1, 1 is searched over bars 8 and 9 only (16.2 spaces),
because bars 1 to 7 are rests with no stored extent. Tchaikovsky 3, 4 is searched over bars 89 to 93 (37.6
spaces).

## First systems and the rest

The two groups have different bounds, so their figures are shown apart.

| set | systems | min | median | 95th (linear) | 95th (nearest rank) | max | reach the bound |
|---|---|---|---|---|---|---|---|
| first system of a page (bound is row 0) | 4 | 6.54 | 12.13 | 24.00 | 25.15 | 25.15 | 0 |
| every other system | 23 | 1.20 | 1.62 | 28.31 | 28.59 | 29.01 | 17 |

The Nightingale's 95th percentile of 7.54 is an interpolation between its title (25.15) and a window height (1.67).

## Table 1(a)

"Window" is the distance from the top line to the bound, in staff spaces. "Under bound" is the distance from the
bound row down to the highest ink row.

### Nightingale, `nightingale-p4-only.pdf`

| system | bars | space, px | columns | top line | bound | window | highest ink row | under bound, px | clearance | reaches |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 to 8 | 19.25 | 958 to 3474 | 968.1 | 0 | 50.29 | 484 | 484 | 25.15 | no |
| 2 | 9 to 16 | 19.25 | 651 to 3532 | 1202.1 | 1173 | 1.51 | 1174 | 1 | 1.46 | no |
| 3 | 17 to 24 | 19.25 | 650 to 3449 | 1481.1 | 1452 | 1.51 | 1452 | 0 | 1.51 | yes |
| 4 | 25 to 32 | 19.75 | 648 to 3221 | 1710.4 | 1683 | 1.39 | 1683 | 0 | 1.39 | yes |
| 5 | 34 to 41 | 19.25 | 939 to 3474 | 1945.1 | 1916 | 1.51 | 1922 | 6 | 1.20 | no |
| 6 | 42 to 49 | 19.25 | 652 to 3525 | 2174.1 | 2145 | 1.51 | 2145 | 0 | 1.51 | yes |
| 7 | 50 to 57 | 19.25 | 922 to 3470 | 2444.1 | 2413 | 1.62 | 2413 | 0 | 1.62 | yes |
| 8 | 58 to 65 | 19.25 | 649 to 3529 | 2673.1 | 2644 | 1.51 | 2644 | 0 | 1.51 | yes |
| 9 | 66 to 73 | 19.25 | 932 to 3473 | 2941.1 | 2909 | 1.67 | 2909 | 0 | 1.67 | yes |
| 10 | 74 to 81 | 19.25 | 651 to 3525 | 3168.1 | 3137 | 1.62 | 3137 | 0 | 1.62 | yes |
| 11 | 82 to 89 | 19.25 | 930 to 3470 | 3436.1 | 3406 | 1.56 | 3407 | 1 | 1.51 | no |
| 12 | 90 to 97 | 18.86 | 651 to 3526 | 3665.2 | 3635 | 1.60 | 3635 | 0 | 1.60 | yes |
| 13 | 98 to 105 | 19.25 | 917 to 3466 | 3931.1 | 3902 | 1.51 | 3902 | 0 | 1.51 | yes |
| 14 | 106 to 113 | 19.75 | 649 to 3522 | 4156.4 | 4129 | 1.39 | 4129 | 0 | 1.39 | yes |
| 15 | 114 to 121 | 19.25 | 921 to 3473 | 4431.1 | 4399 | 1.67 | 4399 | 0 | 1.67 | yes |
| 16 | 122 to 129 | 19.63 | 651 to 3532 | 4655.0 | 4625 | 1.53 | 4625 | 0 | 1.53 | yes |

### Tchaikovsky, Op. 38 no. 3

| page, system | bars | space, px | columns | top line | bound | window | highest ink row | under bound, px | clearance | reaches |
|---|---|---|---|---|---|---|---|---|---|---|
| 1, 1 | 8 to 9 | 28.77 | 2827 to 3292 | 1074.7 | 0 | 37.35 | 571 | 571 | 17.51 | no |
| 1, 2 | 10 to 18 | 28.77 | 570 to 3275 | 2219.8 | 1385 | 29.01 | 1385 | 0 | 29.01 | yes |
| 1, 3 | 19 to 27 | 28.77 | 717 to 3275 | 3363.7 | 2531 | 28.94 | 2541 | 10 | 28.59 | no |
| 2, 1 | 28 to 36 | 29.36 | 720 to 3354 | 552.5 | 0 | 18.82 | 354 | 354 | 6.76 | no |
| 2, 2 | 37 to 44 | 29.36 | 536 to 3302 | 1551.5 | 820 | 24.91 | 827 | 7 | 24.68 | no |
| 2, 3 | 45 to 53 | 29.26 | 562 to 3352 | 2547.1 | 1817 | 24.95 | 1817 | 0 | 24.95 | yes |
| 2, 4 | 54 to 61 | 29.26 | 691 to 3063 | 3601.0 | 2860 | 25.32 | 2860 | 0 | 25.32 | yes |
| 3, 1 | 63 to 69 | 28.82 | 573 to 3015 | 447.5 | 0 | 15.53 | 259 | 259 | 6.54 | no |
| 3, 2 | 71 to 79 | 28.77 | 561 to 3319 | 1452.8 | 708 | 25.88 | 712 | 4 | 25.75 | no |
| 3, 3 | 80 to 88 | 28.63 | 579 to 3325 | 2480.6 | 1748 | 25.59 | 1748 | 0 | 25.59 | yes |
| 3, 4 | 89 to 93 | 28.77 | 701 to 1781 | 3472.7 | 2748 | 25.19 | 2748 | 0 | 25.19 | yes |

## The two-raster control

**Chosen before any r2 figure existed: Tchaikovsky page 3, system 2**, the system that failed in r1. The choice was
written to a scratchpad file at 2026-11-29 21:34:24, before the measuring script was written.

**It passes.**

| raster | width | highest ink row | in 300 dpi pixels | clearance | bound row | reaches |
|---|---|---|---|---|---|---|
| 400 dpi | 3598 | 712 | 533.93 | 25.75 | 708 | no |
| 300 dpi | 2699 | 534 | 534 | 25.74 | 531 | no |

The difference is 0.07 px. The ink compared is a piano slur of the system above, under the bound at both widths.

Code also ran the other 26. In total, 26 of 27 agree within 1 px of the narrower raster. Nightingale system 10
differs by 1.25 px. On Nightingale systems 2 to 16, agreement mostly compares where the bound rounds.
"Reaches" changes between widths on Nightingale systems 2 and 10.

## The instrument

- **Rasters:** the repository's `rasterizePdf` with its `pdfjs-dist` 6.2.108, hosted in headless Chromium
  145.0.7632.6 as r1 describes, made earlier in this session. The 300 dpi renders replace `TARGET_DPI` in memory.
- **Nightingale:** rendered from `work/code-lane/step3/nightingale-p4-only.pdf`, SHA-256 `9c58280b…`, which matches
  the stored reading. The render's md5 is `5bb97b1e`.
- **Tchaikovsky:** SHA-256 `6619a1ae…`, which matches the stored reading.
- **Stored geometry:** `ilya-stored-bands_2026-11-29.json`, SHA-256 `79675f77…`.
- The measuring scripts stay in the scratchpad and are not kept.

## What you could not establish

- **The clearance of any system's own ink:** NOT ESTABLISHED, for all 27.
- **A 95th percentile fit for step 4:** NOT ESTABLISHED.
- **Where the system above ends on a voice and piano page:** not available from the stored geometry.
- **How far the Nightingale's turn signs rise:** about 3 spaces by eye; not measured.
- **The three Tchaikovsky highest marks not viewed close up** (2, 3; 2, 4; 3, 3): their identity rests on the page
  view.
- **Figures per bar, and WebKit rasters:** not produced.
