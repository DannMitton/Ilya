# Report (desk helper, Sonnet): rows 224 and 227, step 0, in the cloud container

2026-11-27. Serves QUEUE rows 224 and 227. A MEASURE: nothing kept, no source changed, nothing committed. Brief: `docs/sessions/brief-desk-rows224-227-step0_r1_2026-11-27.md` (md5 53c2507d), lane brief `brief-code-rows224-227-lyric-band-and-row-choice_r3_2026-11-27.md` (md5 70f59bb2); both md5s checked after staging.

**Two STOP conditions were hit: (d) the measure scores the German row above the printed Russian line on systems 2 and 9 in the first look, and on seven systems in at least one look; and (e) 13 of the 16 staged pages trip `core[0]` = 0. The instrument check passed.** Details below. I did not stop after the first of them; I finished the measure, because the brief gives a stop that bars further figures only for the instrument check. The desk may discard what follows (d) and (e) if it read the stops otherwise.

## What was run, and with what

- **Repository.** Shallow clone of the `Shane` branch from `https://github.com/DannMitton/ilya.git` (the URL is my own guess at the remote; it cloned). HEAD `fc6ebcc`. The lane brief says `ebc3a8b7` or later; I did not check that `ebc3a8b7` is an ancestor (shallow clone). Read-only git only: one clone, one `git log --oneline`. No source file was changed.
- **Install.** `pnpm install --frozen-lockfile` exited with the Ignored build scripts message; `node_modules` was present, so I went on. `fetch-omr-models.mjs` returned HTTP 404 for 3 of homr's 5 model files, so **homr was NOT run**. The MusicXML and staff boxes are the lane's saved output (`step0c-p4.homrfull.json`), staged from the Mac; the lane made them from a raster of the same md5 as mine (below).
- **Rasteriser for every figure on page 4: pdf.js, through the app's own `rasterizePdf` (`apps/web/src/lib/reader/page-pdf.ts`), in headless Chrome 153 (`/usr/bin/google-chrome`) against a vite dev server on :5173.** The harness is `docs/sessions/measure-staff-finder-light-scan_2026-11-25/raster.mjs` with the three ports the brief names (createRequire path, `playwright`, `executablePath` and `--no-sandbox`). Scale is not mine: `renderScaleFor` (`page-pdf.ts:64-70`) returns `TARGET_DPI / PDF_UNITS_PER_INCH` = 400/72 for a real-size page (`:57-58`), which gives the lane's 4400 by 5500. `nightingale-p4-only.pdf` holds one page, so I rasterised its page 1; it is Nightingale's page 4.
- **Tree functions used in the page** (the same dev server): `prepareUnderlay`, `prepareLooks` (`underlay-prepare.ts`), `cutRows` (`underlay-rows.ts`), `recognizeRow` (`underlay-recognize.ts`, tesseract.js with the `rus_prereform_r2_29000` model), `loadSeams`, `seatPage`, `pageTokens`, `rowWordSpans`, `rowLanguage`, `wordKnown`, `sewByDictionary`, and the app's own `readUnderlayInWorker` (`underlay-client.ts`).
- **Scripts** (container only, not committed): `/home/claude/work/step0.mjs` (parts b, d), `/home/claude/work/step0e.mjs` (part e), numpy and scipy for the ink profiles. Output JSON in `/home/claude/out/`.

## Instrument check: PASSED

Expectation, stated from the brief: the three figures match, because pdf.js is the rasteriser that made the lane's.

| Figure | This run (pdf.js, `rasterizePdf`) | Lane's recorded | Verdict |
|---|---|---|---|
| Size | 4400 by 5500 | 4400 by 5500 | match |
| Paper tone (modal grey; median 225) | 227 | 227 | match |
| 1st percentile grey | 89 | 89 | match |
| PNG file md5 (raw bytes of the file `rasterizePdf` returns) | `5bb97b1eee8a2961ed34609c915de5bc` | `5bb97b1e` | match; the file is also 3,874,634 bytes, the size of the lane's saved `nightingale-p4.png` |

The brief says "raw-bytes md5"; I took it as the PNG file's bytes because that is what `5bb97b1e` matches. The md5 of the decoded greyscale bytes (`7eece8a5`) is a different quantity and is not compared.

**Cross-checks that the harness reproduces the lane's pipeline** (my raster, the lane's saved homr output):
- `prepareUnderlay` gives a layout JSON-identical to the app's own layout captured in `e2e-pair.json` (`layoutEqual` true).
- `seatPage` over my own reads: 41 rows, 16 systems, 230 seated, 0 unseated, 20 Russian rows, 1 fallback. This is line 1 of `step3-rows.out.txt` exactly.
- `rowLanguage`'s call on each of the 41 rows agrees with the lane's `step3-rows.out.txt` on 41 of 41. (The row text differs in punctuation only, because I print sewn words and the lane printed raw boxes; I did not compare raw boxes.)
- The app's own `readUnderlayInWorker`, run in my harness with the address as given and with `?looks=off`: both gave 41 rows, 230 seated, fallback 1, `systemsRussian` 15, and NO second look. **`?looks=off` changes nothing today on this page, because no system has `why === 'no Russian row'`** (`underlay-reader.ts:132`). System 9 is seated from its row 2 (German) with 17 syllables on both settings.

## Part (a): the key, by eye. PROVISIONAL, DESK TO CONFIRM

Method: 2x crops of x 1000 to 1700 with a ruler in page y, written BEFORE any score was read, from the crops alone. Precision about 3 px. `top` is the top of the lowercase body or capitals; `base` is the baseline, descender tails excluded. `peak` is a higher ascender, capital, or breve mark where one is visible. The German line's range is read the same way and is used only to name a row German. Crops: `/home/claude/out/crops/sys01.png` to `sys16.png` (in the container; the brief permits only the report on the Mac, so they are not on the Mac).

| System | Band top (y0) | Russian top | Russian base | Peak above top | German top to base |
|---|---|---|---|---|---|
| 1 | 1074 | 1065 | 1105 | caps 1065 (breve 1061) | 1119 to 1157 |
| 2 | 1308 | 1305 | 1338 | - | 1350 to 1381 |
| 3 | 1587 | 1587 | 1614 | breve 1572 | 1619 to 1657 |
| 4 | 1819 | 1819 | 1849 | breve 1803 | 1861 to 1901 |
| 5 | 2051 | 2051 | 2080 | ascender 2036 | 2093 to 2133 |
| 6 | 2280 | 2280 | 2310 | - | 2320 to 2362 |
| 7 | 2550 | 2549 | 2580 | breve 2534 | 2590 to 2630 |
| 8 | 2779 | 2778 | 2810 | ascender 2766 | 2821 to 2861 |
| 9 | 3047 | 3046 | 3076 | ascender 3030 | 3084 to 3127 |
| 10 | 3274 | 3273 | 3304 | ascender 3264 | 3316 to 3359 |
| 11 | 3542 | 3541 | 3572 | - | 3582 to 3628 |
| 12 | 3769 | 3768 | 3799 | - | 3809 to 3851 |
| 13 | 4037 | 4036 | 4066 | - | 4079 to 4122 |
| 14 | 4265 | 4264 | 4295 | breve 4250 | 4307 to 4347 |
| 15 | 4537 | 4536 | 4567 | - | 4579 to 4622 |
| 16 | 4763 | 4753 | 4780 | breve 4738 | 4785 to 4825 |

**System 16:** the Russian line stands at 4753 to 4780; the German at 4785 to 4825; the imprint at about 4870 to 4915. The band top (4763) falls INSIDE the Russian line's body. Row 1 (y 4763 to 4787, centre 4775) is the cut Russian line, as QUEUE row 224 says; row 2 (4779 to 4834, centre 4806) is German; row 3 is 17 letters of noise; row 4 (4867 to 4915, 82 letters) is the imprint. Rows 1 and 2 stand 16 px apart because row 1 holds only the lower part of the Russian line.

## Part (b): does the band's edge cut ink

Expectation, from the lane's chain link 1: the first row's `core[0]` is 0 on all 16 systems and the edge cuts the Russian line on system 9.

Ink is what `cutRows` calls ink (grey below the band's own paper tone less 60, `underlay-rows.ts:70`, `:96-103`). `core[0]` is from the tree's own `cutRows` run in the page on each band (`underlay-rows.ts:165`, `:179-187`). The numbers below are the first row's `core[0]` in band lines, the ink pixels on band line 0, and a connected-component count of letters the edge cuts (8-connected components of ink that are NOT attached to the staff, whose top lies above `y0` and whose bottom is at or below it; depth is `y0` minus the top). The component count is my own proxy and is NOT verified letter by letter.

| System | `core[0]` | Line 0 ink px (on above 88) | Components cut | of those 5 px or deeper | 10 px or deeper | Deepest | Eye: where the edge sits |
|---|---|---|---|---|---|---|---|
| 1 | 1 | 87 (off) | 7 | 6 | 3 | 18 | cuts capitals by about 9 px; lowercase body starts at the edge |
| 2 | 0 | 373 (on) | 38 | 3 | 3 | 17 | at the top of the body |
| 3 | 1 | 80 (off) | 8 | 4 | 3 | 10 | at the body top; breve above |
| 4 | 0 | 267 (on) | 3 | 3 | 3 | 15 | at the body top; breve above |
| 5 | 0 | 279 (on) | 49 | 5 | 4 | 16 | at the body top; ascender above |
| 6 | 0 | 186 (on) | 3 | 3 | 2 | 25 | at the body top |
| 7 | 0 | 357 (on) | 40 | 3 | 1 | 12 | at the body top; breve above |
| 8 | 0 | 154 (on) | 3 | 3 | 3 | 29 | at the body top; ascender above |
| 9 | 0 | 533 (on) | 27 | 3 | 3 | 18 | at the body top; ascender and breve above |
| 10 | 0 | 144 (on) | 9 | 5 | 5 | 21 | at the body top; ascender above |
| 11 | 0 | 467 (on) | 8 | 1 | 1 | 14 | at the body top |
| 12 | 0 | 205 (on) | 9 | 2 | 2 | 21 | at the body top |
| 13 | 0 | 513 (on) | 24 | 1 | 1 | 14 | at the body top |
| 14 | 0 | 626 (on) | 28 | 2 | 2 | 15 | at the body top; breve above |
| 15 | 0 | 270 (on) | 33 | 12 | 2 | 12 | at the body top |
| 16 | 0 | 484 (on) | 49 | 48 | 44 | 25 | INSIDE the body, about 10 px down; breve 25 px above |

**Headline.** `core[0]` is 0 on 14 of 16 systems (all but 1 and 3, which are 1). On every system, `core[0]` is 0 exactly where band line 0 is `on`, as the brief says. **The edge does cut ink, and on system 9 it cuts the ascenders and the breve of the printed Russian line (3 components 10 px or deeper, deepest 18 px; by eye the ascender top is at 3030 against a band top of 3047), so chain link 1 holds for system 9.** But the edge is not through the middle of the line on 15 of 16 systems: it sits at the body top and removes what stands above it, up to about 17 px (0.9 staff space). **System 16 is different in kind: the edge is inside the body, 44 components are cut 10 px or deeper, and a quarter to a half of the line's height is lost.** A component count of 1 to 5 letters 10 px or deeper on the other systems matches the ascenders and breves I see in the crops.

**What `core[0]` = 0 means.** On the 14 systems it fires on, non-staff-attached ink alone also fills line 0 above the threshold on 14 of 14 (sys 8 borderline: 89 px against 88), so the trigger is not only music ink at the edge. But note part (c): the lines just above the edge are full of music ink.

## Part (c): the ink profile of the 1.5 staff spaces above each band's top

Expectation: the staff's bottom line at the far end, and music ink (stems, beams, noteheads) between; text tops only where the print's ascenders reach.

Zone = the `ceil(1.5 * space)` lines above `y0` (29 or 30), the band's own ink threshold, per-line counts over the full 4400 px width; a line is `on` above 88 px (2 per cent, `underlay-rows.ts:84`, `:166`). Run in numpy on the same raster.

| System | Zone lines | Ink px in zone | Densest line (px) | Lines on, of zone | Ink px in components not attached to the staff |
|---|---|---|---|---|---|
| 1 | 29 | 7288 | 465 | 26 | 2011 |
| 2 | 29 | 9534 | 614 | 29 | 1963 |
| 3 | 29 | 4559 | 345 | 23 | 1063 |
| 4 | 30 | 7672 | 695 | 26 | 1548 |
| 5 | 29 | 7307 | 527 | 25 | 1354 |
| 6 | 29 | 10697 | 773 | 29 | 2072 |
| 7 | 29 | 6856 | 607 | 25 | 1374 |
| 8 | 29 | 9410 | 588 | 29 | 1430 |
| 9 | 29 | 6526 | 394 | 25 | 2146 |
| 10 | 29 | 9668 | 722 | 29 | 1727 |
| 11 | 29 | 6249 | 366 | 22 | 826 |
| 12 | 29 | 9264 | 486 | 29 | 2619 |
| 13 | 29 | 6280 | 387 | 25 | 2696 |
| 14 | 30 | 10524 | 604 | 30 | 2872 |
| 15 | 29 | 5941 | 294 | 29 | 1021 |
| 16 | 30 | 14493 | 733 | 30 | 5757 |

**Headline.** The zone above the band top is not quiet. 22 to 30 of its 29 or 30 lines are `on` on every system, with 4,559 to 14,493 ink pixels (system 16 the most, because the Russian line's upper half stands in it). Most of that is the staff's bottom region and the notes' stems and beams; the part in components not attached to the staff (the nearest proxy for text) is 826 to 5,757 px, again largest on system 16. **Whatever `up` and `wide` read above the band's top, they read it together with a great deal of music ink.** I did not separate the two by anything but the connected-component proxy, so the split is NOT ESTABLISHED to the pixel.

## Part (d): what each look gives

Expectation, from the lane brief: the measure scores the printed Russian line above the German row on every system; a sliver can beat a full line unless floored.

**The measure** (the lane's, not yet in the tree): the share of a row's letters that fall inside sewn words the dictionary knows. I built it from the tree's own `sewByDictionary` (`underlay-fallback.ts:37-56`), `wordKnown` (`underlay-language.ts`), and a letter count that matches `underlay-fallback.ts:30`. `L` is the row's letter total; `s` the share; `ru` or `ot` is `rowLanguage`'s call on the row's words; `+` marks a row the fallback's test qualifies (`underlay-fallback.ts:63-64`). R, G, x name a row by its centre against the by-eye key of part (a): R inside the Russian range, G inside the German range, x neither (a sliver, a noise row, or the imprint). Rows are as the tree cuts them under each look (`prepareLooks`, `underlay-prepare.ts:288-290`), read by the tree's tesseract.

```
s1  base   : R[1074-1113 L35 s0.54ru+] G[1113-1168 L38 s0.00ot]
s1  down   : R[1084-1113 L31 s0.48ru+] G[1113-1168 L38 s0.00ot]
s1  up     : R[1064-1113 L37 s0.32ru+] G[1113-1163 L35 s0.00ot]
s1  wide   : R[1055-1076 L25 s0.00ot] R[1069-1113 L35 s0.74ru+] G[1113-1168 L38 s0.00ot] x[1171-1192 L10 s0.90ru+]
s1  stretch: R[1074-1116 L36 s0.42ru+] G[1109-1173 L36 s0.00ot]

s2  base   : R[1308-1353 L38 s0.26ru+] G[1342-1388 L32 s0.28ru+] x[1399-1443 L7 s0.00ot]
s2  down   : R[1318-1353 L41 s0.00ot] G[1342-1388 L32 s0.28ru+] x[1399-1443 L7 s0.00ot] x[1443-1462 L9 s0.00ot]
s2  up     : R[1298-1353 L34 s0.29ru+] G[1342-1388 L32 s0.28ru+] x[1399-1442 L11 s0.00ot]
s2  wide   : x[1289-1309 L6 s0.00ot] R[1298-1353 L34 s0.29ru+] G[1342-1388 L32 s0.28ru+] x[1399-1443 L7 s0.00ot] x[1443-1471 L7 s0.29ot]
s2  stretch: R[1308-1353 L37 s0.38ru+] G[1342-1391 L28 s0.29ru+] x[1395-1452 L6 s0.00ot]

s3  base   : R[1587-1624 L36 s0.39ru+] G[1613-1674 L29 s0.34ru+] x[1666-1683 L2 s0.00ot]
s3  down   : R[1597-1624 L37 s0.32ru+] G[1613-1674 L29 s0.34ru+] x[1666-1693 L2 s0.00ot]
s3  up     : R[1582-1624 L35 s0.34ot+] G[1613-1673 L26 s0.31ru+]
s3  wide   : x[1568-1586 L12 s0.00ot] R[1582-1624 L35 s0.34ot+] G[1613-1674 L29 s0.34ru+] x[1666-1699 L2 s1.00ot]
s3  stretch: G[1587-1683 L18 s0.72ru+]

s4  base   : R[1819-1857 L37 s0.70ru+] G[1857-1908 L36 s0.00ot]
s4  down   : R[1829-1857 L33 s0.33ru+] G[1857-1908 L36 s0.00ot]
s4  up     : R[1809-1857 L35 s0.80ru+] G[1857-1906 L42 s0.00ot]
s4  wide   : x[1799-1820 L10 s0.40ru+] R[1813-1857 L35 s0.69ru+] G[1857-1908 L36 s0.00ot] x[1919-1936 L3 s0.00ot]
s4  stretch: R[1819-1857 L34 s0.74ru+] G[1853-1916 L38 s0.18ru+]

s5  base   : R[2051-2088 L37 s0.35ru+] G[2088-2139 L43 s0.05ot]
s5  down   : R[2061-2088 L28 s0.39ru+] G[2088-2139 L43 s0.05ot]
s5  up     : R[2041-2088 L39 s0.59ru+] G[2088-2135 L45 s0.04ot]
s5  wide   : x[2032-2051 L11 s0.18ru+] R[2044-2088 L39 s0.59ru+] G[2088-2139 L43 s0.05ot] x[2147-2164 L8 s0.25ru]
s5  stretch: R[2051-2088 L41 s0.46ru+] G[2084-2139 L33 s0.06ot]

s6  base   : R[2280-2315 L34 s0.18ru+] G[2315-2367 L23 s0.17ot] x[2374-2413 L15 s0.00ot]
s6  down   : R[2290-2315 L19 s0.21ot+] G[2315-2367 L23 s0.17ot] x[2374-2414 L16 s0.00ot]
s6  up     : R[2270-2315 L36 s0.11ot] G[2315-2367 L23 s0.17ot] x[2374-2403 L21 s0.00ot]
s6  wide   : x[2261-2281 L14 s0.00ot] R[2270-2315 L36 s0.11ot] G[2315-2367 L23 s0.17ot] x[2374-2414 L16 s0.00ot] x[2418-2432 L3 s0.67ot]
s6  stretch: R[2280-2319 L37 s0.27ru+] G[2315-2370 L35 s0.06ot] x[2370-2413 L22 s0.00ot]

s7  base   : R[2550-2587 L40 s0.60ru+] G[2587-2644 L33 s0.06ot]
s7  down   : R[2560-2587 L40 s0.17ot] G[2587-2645 L39 s0.00ot]
s7  up     : R[2540-2587 L38 s0.74ru+] G[2587-2634 L33 s0.06ot]
s7  wide   : x[2531-2550 L9 s0.00ot] R[2543-2587 L41 s0.63ru+] G[2587-2645 L39 s0.00ot] x[2645-2663 L6 s0.00ot]
s7  stretch: R[2550-2587 L39 s0.92ru+] G[2583-2644 L34 s0.21ru+]

s8  base   : R[2779-2814 L28 s0.75ru+] G[2818-2865 L40 s0.10ot] x[2876-2909 L20 s0.10ot]
s8  down   : R[2789-2814 L30 s0.43ru+] G[2818-2865 L40 s0.10ot] x[2876-2917 L18 s0.00ot]
s8  up     : R[2769-2814 L30 s0.57ru+] G[2818-2865 L40 s0.10ot] x[2876-2899 L18 s0.00ot]
s8  wide   : x[2760-2783 L10 s0.00ot] R[2772-2814 L30 s0.53ru+] G[2818-2865 L40 s0.10ot] x[2876-2917 L18 s0.00ot] x[2913-2928 L2 s0.00ot]
s8  stretch: R[2779-2818 L30 s0.40ru+] G[2814-2869 L40 s0.12ot] x[2873-2909 L18 s0.00ot]

s9  base   : R[3047-3082 L48 s0.12ot] G[3082-3133 L29 s0.21ot+]
s9  down   : R[3057-3082 L51 s0.20ot+] G[3082-3133 L29 s0.21ot+]
s9  up     : R[3037-3082 L45 s0.33ru+] G[3082-3127 L20 s0.45ru+]
s9  wide   : x[3028-3045 L11 s0.18ru+] R[3038-3082 L48 s0.27ru+] G[3082-3133 L29 s0.21ot+] x[3137-3156 L4 s0.00ot]
s9  stretch: R[3047-3085 L45 s0.49ru+] G[3078-3133 L33 s0.06ot]

s10 base   : R[3274-3309 L31 s0.45ru+] G[3313-3360 L27 s0.22ru+] x[3368-3404 L18 s0.11ot]
s10 down   : R[3284-3309 L15 s0.73ru+] G[3313-3360 L27 s0.22ru+] x[3368-3408 L21 s0.10ot]
s10 up     : R[3264-3309 L33 s0.55ru+] G[3313-3360 L27 s0.22ru+] x[3368-3396 L23 s0.00ot]
s10 wide   : x[3255-3274 L15 s0.13ot] R[3263-3309 L31 s0.74ru+] G[3313-3360 L27 s0.22ru+] x[3368-3404 L18 s0.11ot] x[3408-3425 L7 s0.43ru]
s10 stretch: R[3274-3313 L32 s0.44ru+] G[3309-3364 L36 s0.33ru+] x[3364-3406 L16 s0.25ru+]

s11 base   : R[3542-3580 L34 s0.85ru+] G[3580-3628 L34 s0.24ru+]
s11 down   : R[3552-3580 L28 s0.39ru+] G[3580-3628 L34 s0.24ru+]
s11 up     : R[3536-3580 L35 s0.83ru+] G[3580-3625 L42 s0.21ot+]
s11 wide   : x[3523-3540 L3 s0.00ot] R[3536-3580 L35 s0.83ru+] G[3580-3628 L34 s0.24ru+] x[3632-3654 L4 s0.00ot]
s11 stretch: R[3542-3586 L34 s0.85ru+] G[3575-3632 L32 s0.47ru+]

s12 base   : R[3769-3804 L32 s0.50ru+] G[3804-3855 L31 s0.26ru+] x[3866-3899 L19 s0.16ot]
s12 down   : R[3778-3804 L25 s0.12ot] G[3804-3855 L31 s0.26ru+] x[3866-3899 L19 s0.16ot]
s12 up     : R[3760-3804 L32 s0.44ot+] G[3804-3855 L31 s0.26ru+] x[3866-3893 L19 s0.00ot]
s12 wide   : x[3750-3769 L9 s0.00ot] R[3758-3804 L32 s0.53ot+] G[3804-3855 L31 s0.26ru+] x[3866-3899 L19 s0.16ot] x[3903-3921 L5 s0.00ot]
s12 stretch: R[3769-3810 L32 s0.50ru+] G[3799-3859 L37 s0.19ru+] x[3859-3902 L20 s0.20ot+]

s13 base   : R[4037-4072 L37 s0.43ru+] G[4075-4123 L33 s0.00ot]
s13 down   : R[4047-4072 L21 s0.38ru+] G[4075-4123 L33 s0.00ot]
s13 up     : R[4027-4072 L38 s0.61ru+] G[4075-4119 L39 s0.05ot]
s13 wide   : x[4018-4035 L12 s0.00ot] R[4028-4072 L41 s0.61ru+] G[4075-4123 L33 s0.00ot] x[4130-4148 L14 s0.14ru]
s13 stretch: R[4037-4077 L39 s0.49ru+] G[4066-4129 L43 s0.19ot]

s14 base   : R[4265-4303 L45 s0.40ru+] G[4303-4350 L29 s0.14ot] x[4358-4399 L19 s0.00ot]
s14 down   : R[4275-4303 L51 s0.22ot+] G[4303-4350 L29 s0.14ot] x[4358-4409 L18 s0.00ot]
s14 up     : R[4255-4303 L46 s0.26ot] G[4303-4350 L29 s0.14ot] x[4358-4389 L25 s0.08ot]
s14 wide   : R[4245-4303 L44 s0.55ot+] G[4303-4350 L29 s0.14ot] x[4358-4402 L18 s0.00ot] x[4394-4419 L9 s0.22ru+]
s14 stretch: R[4265-4305 L46 s0.39ru+] G[4294-4354 L35 s0.17ot] x[4358-4399 L20 s0.30ru+]

s15 base   : R[4537-4574 L36 s0.36ru+] G[4570-4625 L11 s0.18ot+]
s15 down   : R[4547-4574 L37 s0.16ot] G[4570-4625 L11 s0.18ot+]
s15 up     : R[4527-4574 L36 s0.22ru+] G[4570-4615 L28 s0.25ot+]
s15 wide   : x[4518-4537 L2 s0.00ot] R[4526-4574 L35 s0.29ru+] G[4570-4625 L11 s0.18ot+] x[4629-4644 L11 s0.18ot]
s15 stretch: R[4537-4580 L35 s0.51ru+] G[4569-4625 L16 s0.56ru+]

s16 base   : R[4763-4787 L38 s0.29ru+] G[4779-4834 L27 s0.11ot] x[4827-4860 L17 s0.00ot] x[4867-4915 L82 s0.16ot]
s16 down   : x[4773-4792 L64 s0.12ot] G[4781-4834 L38 s0.11ot] x[4827-4860 L17 s0.00ot] x[4867-4915 L82 s0.16ot]
s16 up     : R[4753-4787 L44 s0.09ot] G[4779-4834 L27 s0.11ot] x[4827-4860 L17 s0.00ot] x[4867-4915 L82 s0.16ot]
s16 wide   : R[4743-4787 L45 s0.07ot] G[4779-4834 L27 s0.11ot] x[4827-4860 L17 s0.00ot] x[4867-4915 L82 s0.16ot]
s16 stretch: R[4763-4792 L55 s0.09ot] G[4781-4836 L40 s0.15ot] x[4825-4864 L30 s0.07ot] x[4864-4922 L80 s0.14ot]

```

**STOP CONDITION HIT.** The measure scores a German row above the printed Russian line (R absent counts as German winning) in 18 of the 80 (system, look) cases, on systems 2, 3, 6, 9, 12, 15, and 16:

- **First look (today's rows):** system 2 (German 0.28 against Russian 0.26) and system 9 (German 0.21 against Russian 0.12, the Russian row being the cut one and not passing `rowLanguage`).
- **In a look:** 2 down; 3 down, wide, stretch (the stretch look merges both lines into one row, so there is no R row); 6 up, wide; 9 down and up (up: German 0.45 against Russian 0.33); 12 down; 15 down, up, stretch (stretch: German 0.56 against Russian 0.51); 16 down, up, wide, stretch.
- Taking the best of the base look and all four looks per system, German still beats Russian on system 3 (0.72 against 0.39, from the merged stretch row) and system 15 (0.56 against 0.51).
- On system 9, the one the lane exists for, the best Russian score is 0.49 (stretch look, one full row L45) against the best German 0.45 (up look). That margin is 0.04.
- German rows pass `rowLanguage` as Russian outright on systems 2, 3, 10, 11, and 12 in the first look, as the lane brief says. The reader reads German in Cyrillic, so a share built on dictionary words alone cannot tell the two lines apart; it only reflects how many short Russian words the German letters happen to spell.

**Does the share need a floor? Evidence only.** Full printed lines read 25 to 55 letters in the first look (the lowest Russian line is system 8's at 28; German 11 to 43). Slivers read 2 to 15 letters yet score high: system 1 wide, x row 10 letters at 0.90 above the line's 0.74; system 3 stretch and wide, a 2-letter row at 1.00. Rows from the `down` look are partial lines of 15 to 51 letters. A floor near 20 letters excludes every sliver I saw and keeps every full line, but also drops some partial `down` rows (system 10 down, 15 letters at 0.73). I set no floor: that is the desk's.

**Projected cost, page 4, per the brief's formula** (systems tripping each trigger, times looks offered, times rows a look, times ms a row). Trigger 1 (`why === 'no Russian row'`): 0 systems today. Trigger 2 (seated by the fallback): 1 system (system 9). Trigger 3 (`core[0]` = 0): 14 systems, including system 9. Looks offered by the lane's step 1: all 4 on system 9, `up` and `wide` on the other 13 = 30 looks. Measured rows in those looks: **101 rows** (mean 3.4 a look; all 190 rows in all 64 looks is 3.0 a look). Added reader time:

| Basis | ms a row | Rows | Added reader ms |
|---|---|---|---|
| The lane's own figure on the Mac, 5,431 ms over 41 rows (`step3-summary.out.txt`) | about 132 | 101 | **about 13,300** |
| This container, serial, tesseract warm, nothing else running: mean 289 ms in the first look, 299 in the looks | about 290 | 101 | 29,409 |
| For scale, if trigger 3 alone were offered all four looks on 14 systems | 132 | 170 (56 looks) | about 22,400 |
| For scale, every system with all four looks | 132 | 190 (64 looks) | about 25,100 |

**Timing is NOT controlled across machines.** The app's own reader took 12,057 ms to read the 41 rows here against 5,431 ms in the lane's run, a factor of 2.2 on the same rows, so this container is not the Mac. Use the row counts; take the milliseconds from the lane's 132 ms a row only as the lane's figure. Per-row times here range 50 to 678 ms with median 287.

## Part (e): pages whose first row has `core[0]` at 0

Expectation, from the lane brief: some pages, not most.

Rasteriser: **for page 4, pdf.js through `rasterizePdf` (above). For every other page I used the lane's saved PNG from `Downloads/_desk-staffin-2026-11-25/work/code-lane/`; I did NOT re-rasterise them and did not check their md5 against anything, so their rasteriser is NOT ESTABLISHED by me** (the lane's note says `rasterizePdf` for its saved page 4; the song pages are 10 to 12 MB PNGs and may have another origin). Systems and bands are from `prepareUnderlay` on the lane's saved homr MusicXML and boxes; `core[0]` is the tree's `cutRows` on each band. A system trips where its FIRST row's `core[0]` is 0.

| Page | Systems with a band | Systems tripping | Which |
|---|---|---|---|
| nightingale-p2 | 3 | 0 | none |
| nightingale-p3 | 3 | 1 | 1 |
| nightingale-p4 | 16 | 14 | 2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16 |
| nightingale-p5 | 1 | 0 | none |
| nightingale-p6 | - | - | not read: no MusicXML or no staves in the saved homr output |
| song1-p1 | 4 | 3 | 1, 2, 3 |
| song1-p2 | 4 | 3 | 1, 3, 4 |
| song2-p1 | 3 | 3 | 1, 2, 3 |
| song2-p4 | 4 | 3 | 1, 2, 3 |
| song3-p1 | 1 | 0 | none |
| song3-p6 | 5 | 5 | 1, 2, 3, 4, 5 |
| song4-p1 | 2 | 2 | 1, 2 |
| song4-p5 | 3 | 1 | 1 |
| withoutsun-p23 | 2 | 1 | 1 |
| withoutsun-p4 | 3 | 2 | 1, 2 |
| withoutsun-p5 | 3 | 3 | 1, 2, 3 |
| withoutsun-p6 | 4 | 4 | 1, 2, 3, 4 |

**Headline: 13 of 16 readable pages have at least one system whose first row has `core[0]` at 0** (all but nightingale-p2, nightingale-p5, and song3-p1; nightingale-p6 has no staves read). 12 of 16 trip on their first system. By system, 45 of 61 banded systems trip. **STOP CONDITION HIT: most staged pages trip.** On this reading the second look would be the normal path of nearly every page, which the lane brief calls a finding for Dann, not a step. Caveat: `core[0]` = 0 means ink above 2 per cent of the width on band line 0, which in part (c) is dense with music ink; I did not separate text from music on the other pages.

## What could not be established

- **Whether any look gives a safe selection rule.** The measure fails the German test on page 4 by the key's own reading, so I could not test a rule that picks the Russian row by score.
- **The key's precision.** Part (a) is by eye from 2x crops, about 3 px, PROVISIONAL. I did not have a second reader. The crops are in the container only (`/home/claude/out/crops/`), because the brief allows one file on the Mac; the desk can ask for them.
- **Homr.** Not run; 3 of 5 model files returned HTTP 404 in the container. Everything homr produces is the lane's saved output.
- **Raw OCR boxes against the lane's.** I compared the Russian call per row (41 of 41) and the page counts, not the raw word boxes, because the lane's dump prints boxes and mine prints sewn words.
- **Timings.** Container is about 2.2 times the Mac on the same 41 rows; no timing here is a Mac timing. No figure on cost is controlled beyond that ratio.
- **Text ink against music ink above the band.** The connected-component proxy is not checked letter by letter.
- **Pages other than Nightingale page 4.** Their rasteriser, and part (e)'s causes, are not established; song2 page 1 got part (e) only, not parts (b) to (d) (the brief's scope default allowed it only under 200k tokens, and I did not run it).
- **That `ebc3a8b7` is an ancestor of the cloned HEAD `fc6ebcc`.**
- **My token cost.** I have no meter in this session; the figure in the memo is an estimate.
