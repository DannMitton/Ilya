# Report r1: Loupe aperture lane A, step 1, the ink above and below each staff

2026-11-29, Code, Mac, on `Shane` at `241e1d48`. Answers step 1 of
`brief-code-loupe-aperture-lane-a_r2_2026-11-29.md`. Step 1 alone ran. No source file changed, and nothing is
committed or pushed. `docs/memory/OPEN.md` shows 14 added lines in the working tree (modified 21:17:31). Code did
not edit it.

## The verdict

**As defined, neither table gives step 4 a usable 95th percentile.**

| measure | limit count | pooled 95th percentile | what that figure is |
|---|---|---|---|
| 1(a), clearance above the staff | 19 of 27 (Nightingale 16 of 16, Tchaikovsky 3 of 11) | 10.00 spaces | the search limit itself |
| 1(b), foot below the staff | 27 of 27 | 7.30 spaces below `band.y0` | a percentile of band heights |

- **1(a) on the Nightingale.** A vertical mark near the right edge of the page (columns 4294 to 4315 on the band's
  last row) stands outside the music. `band.x0` to `band.x1` is 0 to 1 on all 27 systems, so the search takes the
  whole page width. No row in any of the 16 search windows is blank. The mark is not the only cause: with the x
  range cut to the bar extents, 15 of 16 still hit the limit.
- **1(b) on the Tchaikovsky.** On all 11 systems, the leftmost ink on the band's last row is a run 5 to 9 px wide
  at the system's left edge. On the page, that is the systemic barline that joins the voice staff to the piano.
- **1(b) on every system.** The lowest ink row is the band's last row (`y1 - 1`). The figure restates the band's
  height and says nothing about where the words end.

## The instrument

- **Rasterizer:** the repository's `rasterizePdf` (`apps/web/src/lib/reader/page-pdf.ts`) with the repository's
  `pdfjs-dist` 6.2.108, its worker and its WASM codecs, at the shipped 400 dpi. No poppler.
- **Host:** `esbuild` bundled `page-pdf.ts` into the session scratchpad. A local static server served it to
  Playwright's headless Chromium 145.0.7632.6. No vite server ran.
- **Nightingale: the saved `work/code-lane/nightingale-p4.png` was used** (4400 by 5500, md5 `5bb97b1e`). A fresh
  render of `work/code-lane/step3/nightingale-p4-only.pdf` in this harness gives the same md5. That PDF's SHA-256
  (`9c58280b…`) and byte length (269065) match the stored reading. The brief places the file in `~/Downloads`; it
  is not at that level. The IMSLP PDF was not rastered.
- **Tchaikovsky:** all three pages rendered fresh (3598 by 4910). The PDF's SHA-256 (`6619a1ae…`) matches the
  stored reading.
- **Stored geometry:** `ilya-stored-bands_2026-11-29.json`, stamp `homr-web@0.2.0-ilya.7/465+underlay@6`. Every
  stored `y0` and `y1`, times the raster height, lands within 0.025 px of a whole row on both editions.
- The harness and rasters are in the scratchpad and are not kept.

## Definitions used

The brief leaves these open, so each one is Code's choice and the desk's to change.

- **Ink:** grey under 128 (`underlay-frame.ts`, `INK_BELOW`). An ink row holds at least one ink pixel.
- **Staff space:** `band.space` times the page height.
- **Top line:** `band.y0 − 5.5 · space`, in page pixels. This is the value at the staff's centre column.
- **1(a):** the search climbs from the top line while the distance is at most 10 spaces. A blank run is
  `ceil(space)` consecutive rows with no ink. Clearance is (top line − highest ink row) / space. A system hits the
  limit if no whole blank run lies inside the 10 spaces. Its value is then the highest ink row inside the window,
  which is a floor and not a measurement of the system's own ink.
- **1(b):** the lowest ink row from `band.y0` to `band.y1 − 1`, across `band.x0` to `band.x1`. **F** is
  (lowest row − `band.y0`) / space, the quantity step 4 uses in `band.y0 + F·space`. To include the lowest row
  itself, add one pixel. A system hits the limit if the lowest ink row is `y1 − 1`.
- **95th percentile:** linear interpolation. Nearest rank is shown beside it. For 11 or 16 systems, nearest rank
  equals the maximum.

## Table 1(a): clearance above the staff

### Summary, in staff spaces

| set | systems | min | median | 95th (linear) | 95th (nearest rank) | max | limit hits |
|---|---|---|---|---|---|---|---|
| Nightingale | 16 | 9.98 | 9.98 | 10.00 | 10.00 | 10.00 | **16** |
| Tchaikovsky | 11 | 1.14 | 3.32 | 9.98 | 10.00 | 10.00 | **3** |
| pooled | 27 | 1.14 | 9.98 | 10.00 | 10.00 | 10.00 | **19** |

The 8 Tchaikovsky systems under the limit read 1.14, 2.50, 2.50, 2.95, 3.09, 3.32, 3.80, and 8.12. On page 1,
system 1, the 8.12 climbs through the expression and tempo marks and the composer's line into the title block,
because no gap among them is a whole space.

### Nightingale, page 4

| system | bars | space, px | top line, px | highest ink row | clearance | limit |
|---|---|---|---|---|---|---|
| 1 | 1 to 8 | 19.25 | 968.1 | 776 | 9.98 | yes |
| 2 | 9 to 16 | 19.25 | 1202.1 | 1010 | 9.98 | yes |
| 3 | 17 to 24 | 19.25 | 1481.1 | 1289 | 9.98 | yes |
| 4 | 25 to 32 | 19.75 | 1710.4 | 1513 | 10.00 | yes |
| 5 | 34 to 41 | 19.25 | 1945.1 | 1753 | 9.98 | yes |
| 6 | 42 to 49 | 19.25 | 2174.1 | 1982 | 9.98 | yes |
| 7 | 50 to 57 | 19.25 | 2444.1 | 2252 | 9.98 | yes |
| 8 | 58 to 65 | 19.25 | 2673.1 | 2481 | 9.98 | yes |
| 9 | 66 to 73 | 19.25 | 2941.1 | 2749 | 9.98 | yes |
| 10 | 74 to 81 | 19.25 | 3168.1 | 2976 | 9.98 | yes |
| 11 | 82 to 89 | 19.25 | 3436.1 | 3244 | 9.98 | yes |
| 12 | 90 to 97 | 18.86 | 3665.2 | 3477 | 9.98 | yes |
| 13 | 98 to 105 | 19.25 | 3931.1 | 3739 | 9.98 | yes |
| 14 | 106 to 113 | 19.75 | 4156.4 | 3959 | 10.00 | yes |
| 15 | 114 to 121 | 19.25 | 4431.1 | 4239 | 9.98 | yes |
| 16 | 122 to 129 | 19.63 | 4655.0 | 4459 | 9.98 | yes |

### Tchaikovsky, Op. 38 no. 3

| page, system | bars | space, px | top line, px | highest ink row | clearance | limit |
|---|---|---|---|---|---|---|
| 1, 1 | 8 to 9 | 28.77 | 1074.7 | 841 | 8.12 | no |
| 1, 2 | 10 to 18 | 28.77 | 2219.8 | 2135 | 2.95 | no |
| 1, 3 | 19 to 27 | 28.77 | 3363.7 | 3331 | 1.14 | no |
| 2, 1 | 28 to 36 | 29.36 | 552.5 | 455 | 3.32 | no |
| 2, 2 | 37 to 44 | 29.36 | 1551.5 | 1258 | 10.00 | yes |
| 2, 3 | 45 to 53 | 29.26 | 2547.1 | 2474 | 2.50 | no |
| 2, 4 | 54 to 61 | 29.26 | 3601.0 | 3528 | 2.50 | no |
| 3, 1 | 63 to 69 | 28.82 | 447.5 | 338 | 3.80 | no |
| 3, 2 | 71 to 79 | 28.77 | 1452.8 | 1166 | 9.97 | yes |
| 3, 3 | 80 to 88 | 28.63 | 2480.6 | 2392 | 3.09 | no |
| 3, 4 | 89 to 93 | 28.77 | 3472.7 | 3186 | 9.97 | yes |

## Table 1(b): the foot

### Summary of F, in staff spaces below `band.y0`

| set | systems | min | median | 95th (linear) | 95th (nearest rank) | max | limit hits |
|---|---|---|---|---|---|---|---|
| Nightingale | 16 | 4.52 | 5.01 | 10.18 | 18.44 | 18.44 | **16** |
| Tchaikovsky | 11 | 3.41 | 3.81 | 5.28 | 5.28 | 5.28 | **11** |
| pooled | 27 | 3.41 | 4.86 | 7.30 | 7.43 | 18.44 | **27** |

### The same rows measured from the staff's bottom line (F + 1.5)

| set | min | median | 95th (linear) | 95th (nearest rank) | max |
|---|---|---|---|---|---|
| Nightingale | 6.02 | 6.51 | 11.68 | 19.94 | 19.94 |
| Tchaikovsky | 4.91 | 5.31 | 6.78 | 6.78 | 6.78 |
| pooled | 4.91 | 6.36 | 8.80 | 8.93 | 19.94 |

### Against `band.y1`

On all 27 systems, the lowest ink row is `band.y1 − 1`. The distance from it to the band's last row is 0.00 spaces
at the minimum, median, 95th percentile, and maximum.

### Nightingale, page 4

| system | `y0` | `y1` (exclusive) | lowest ink row | F | from bottom line | band height | limit |
|---|---|---|---|---|---|---|---|
| 1 | 1074 | 1173 | 1172 | 5.09 | 6.59 | 5.14 | yes |
| 2 | 1308 | 1452 | 1451 | 7.43 | 8.93 | 7.48 | yes |
| 3 | 1587 | 1683 | 1682 | 4.94 | 6.43 | 4.99 | yes |
| 4 | 1819 | 1916 | 1915 | 4.86 | 6.36 | 4.91 | yes |
| 5 | 2051 | 2145 | 2144 | 4.83 | 6.33 | 4.88 | yes |
| 6 | 2280 | 2413 | 2412 | 6.86 | 8.36 | 6.91 | yes |
| 7 | 2550 | 2644 | 2643 | 4.83 | 6.33 | 4.88 | yes |
| 8 | 2779 | 2909 | 2908 | 6.70 | 8.20 | 6.75 | yes |
| 9 | 3047 | 3137 | 3136 | 4.62 | 6.12 | 4.68 | yes |
| 10 | 3274 | 3406 | 3405 | 6.81 | 8.31 | 6.86 | yes |
| 11 | 3542 | 3635 | 3634 | 4.78 | 6.28 | 4.83 | yes |
| 12 | 3769 | 3902 | 3901 | 7.00 | 8.50 | 7.05 | yes |
| 13 | 4037 | 4129 | 4128 | 4.73 | 6.23 | 4.78 | yes |
| 14 | 4265 | 4399 | 4398 | 6.74 | 8.24 | 6.79 | yes |
| 15 | 4537 | 4625 | 4624 | 4.52 | 6.02 | 4.57 | yes |
| 16 | 4763 | 5126 | 5125 | 18.44 | 19.94 | 18.49 | yes |

### Tchaikovsky, Op. 38 no. 3

| page, system | `y0` | `y1` (exclusive) | lowest ink row | F | from bottom line | band height | limit |
|---|---|---|---|---|---|---|---|
| 1, 1 | 1233 | 1385 | 1384 | 5.25 | 6.75 | 5.28 | yes |
| 1, 2 | 2378 | 2531 | 2530 | 5.28 | 6.78 | 5.32 | yes |
| 1, 3 | 3522 | 3675 | 3674 | 5.28 | 6.78 | 5.32 | yes |
| 2, 1 | 714 | 820 | 819 | 3.58 | 5.08 | 3.61 | yes |
| 2, 2 | 1713 | 1817 | 1816 | 3.51 | 5.01 | 3.54 | yes |
| 2, 3 | 2708 | 2860 | 2859 | 5.16 | 6.66 | 5.19 | yes |
| 2, 4 | 3762 | 3868 | 3867 | 3.59 | 5.09 | 3.62 | yes |
| 3, 1 | 606 | 708 | 707 | 3.50 | 5.00 | 3.54 | yes |
| 3, 2 | 1611 | 1748 | 1747 | 4.73 | 6.23 | 4.76 | yes |
| 3, 3 | 2638 | 2748 | 2747 | 3.81 | 5.31 | 3.84 | yes |
| 3, 4 | 3631 | 3730 | 3729 | 3.41 | 4.91 | 3.44 | yes |

## Controls

### Two raster widths

**The control the brief asks for passes on Tchaikovsky page 1, system 2.** At widths 3598 and 2699 (400 and
300 dpi), the highest ink row differs by 0.03 px and the lowest by 0.24 px, in pixels of the narrower raster.
Clearance reads 2.95 at both, and F reads 5.28 at both. The 300 dpi render replaces the one constant
`TARGET_DPI` in memory.

Code ran the control on all 27 systems and chose that system after seeing the results. The whole set follows.

| measure | within 1 px | outside 1 px |
|---|---|---|
| 1(a) | 24 of 27 | Tchaikovsky 1, 3 (1.09 px); 3, 3 (1.24 px); 3, 2 (**162.62 px**) |
| 1(b) | 27 of 27 (largest 0.75 px) | none |

- **The 1(b) agreement tests little.** Every system is at the band's edge at both widths, so the control compares
  where `y1` rounds, not where ink ends.
- **The Nightingale's 1(a) agreement is the same kind**: all 16 are at the limit at both widths.
- **Tchaikovsky 3, 2 reads 9.97 at 400 dpi and 2.43 at 300 dpi.** At 400 dpi, two single-pixel specks (rows 1354
  and 1355, columns 2894 and 2895) split a gap into runs under the 29 rows needed. The longest run in the window
  is 27 rows. At 300 dpi, a long enough run exists. **One blank-run rule with a one-pixel ink test lets two
  specks move a system's clearance by 7.5 spaces.**

### The top line

- **Nightingale:** `staffIn` (`metre-windows.ts`) with the 16 staff boxes homr saved for this raster reproduces
  all 16 stored `y0` values exactly. The formula's top line differs from the found top line at the centre column by
  −1.85 to +3.13 px (at most 0.16 space).
- **Nightingale skew:** the top line moves by up to 9.0 px (0.47 space) from one end of a staff to the other.
- **Tchaikovsky:** no saved homr boxes were found, so Code built boxes from the stored bar extents. On 9 systems
  the formula is within 1.3 px. On 1, 1 and 3, 4, where the bar extents cover only part of the staff, it differs by
  4.3 and 5.2 px, and the cause is NOT ESTABLISHED.

## Sensitivity: diagnostic only, not the brief's definitions

Each row changes one choice. Figures are minimum / median / 95th (linear) / maximum, then limit hits.

| change | edition | 1(a) | 1(a) limit | 1(b) F | 1(b) limit |
|---|---|---|---|---|---|
| ink under 140 | Nightingale | 9.98 / 9.98 / 10.00 / 10.00 | 16 | 4.52 / 5.01 / 10.18 / 18.44 | 16 |
| ink under 140 | Tchaikovsky | 1.14 / 3.32 / 9.98 / 10.00 | 3 | 3.41 / 3.81 / 5.28 / 5.28 | 11 |
| ink under the page's rule level (206; 217) | both | same as under 140 | same | same as under 140 | same |
| ink row needs 3 px | Nightingale | 9.98 / 9.98 / 10.00 / 10.00 | 16 | 4.52 / 5.01 / 10.18 / 18.44 | 16 |
| ink row needs 3 px | Tchaikovsky | 1.10 / 2.95 / 9.03 / 9.97 | 1 | 3.41 / 3.81 / 5.28 / 5.28 | 11 |
| x range is the bar extents | Nightingale | 3.80 / 9.98 / 10.00 / 10.00 | 15 | 4.52 / 4.94 / 7.52 / 7.79 | 10 |
| x range is the bar extents | Tchaikovsky | 0.96 / 3.09 / 9.98 / 10.00 | 3 | 2.09 / 3.51 / 5.22 / 5.28 | 7 |

**Narrowing the x range does not rescue the Nightingale.** Its staves stand 11.6 to 14.5 spaces apart, top line to
top line, which leaves 7.6 to 10.5 spaces between staves. A 10-space search therefore reaches the previous staff or
its words unless a whole blank space intervenes first, and with the x range at the bar extents that happens on 1 of
16 systems.

## What these figures do to step 4, as the brief stands

- **Clearance:** the 95th percentile is 10.00 spaces pooled and on the Nightingale, and 9.98 on the Tchaikovsky.
  Using it opens every frame about 10 spaces above the staff, which is the search limit and not a measurement.
- **Foot:** with the pooled F of 7.30, `min(band.y1, band.y0 + F·space)` equals `band.y1` on 25 of 27 systems.
- **The desk owns three choices** before either figure can serve: what x range excludes page edges and systemic
  barlines, how much ink makes a row count, and what stops the climb where systems stand under 10 spaces apart.
  Code chose none of them.

## What you could not establish

- **The clearance of a system's own ink:** NOT ESTABLISHED on the 19 systems at the limit. On the other 8, the
  rule cannot tell the system's own marks from other ink within a space of them.
- **Where the words end:** NOT ESTABLISHED on any of the 27 systems.
- **A 95th percentile fit for step 4:** NOT ESTABLISHED, for either 1(a) or 1(b).
- **The Tchaikovsky raster against Dann's browser:** no earlier raster was compared. The file hash and the stored
  row positions agree; byte identity is NOT ESTABLISHED.
- **WebKit:** no WebKit raster was made.
- **Skew:** the top line is taken at the centre column only. Per-column clearance was not measured.
- **What holds the 7 Tchaikovsky systems at the band's edge** when the x range is the bar extents: not examined.
