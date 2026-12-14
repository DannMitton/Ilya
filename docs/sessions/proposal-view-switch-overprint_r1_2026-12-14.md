# Proposal: stop the view switch overprinting the page (lane 153)

Status: proposal for Dann's ruling. Nothing is built. Page with mocks: https://claude.ai/artifact/Dwaacy4MdBwTFkbCzCmaf6 (project files `view-switch/`).

## Problem (measured 2026-12-14)

`DeskHead.svelte` (`.desk-head`) is sticky with `background-color: inherit`. Since N.108 increment 1a the desk fill lives on `.app-content` (`--desk-fill`) and `.main-content` is transparent, so the head inherits nothing. Computed background: `rgba(0, 0, 0, 0)` on every destination, Shane 430ac8fa and cloud-lane-148 7b4d575d alike.

Scrolling in 40 px steps, positions where page text sits under one of the five controls (desktop 1440x900, phone 390x844):

| Destination | Desktop EN | Desktop FR | Phone EN | Phone FR |
|---|---|---|---|---|
| LEARN chapter | 101/151 | 101/151 | 66/151 | 73/151 |
| GUIDE section | 12/16 | 14/18 | 25/29 | 32/36 |
| MELODY | 30/38 | 30/38 | 5/7 | 5/7 |
| TEXT | 9/11 | 9/11 | 13/16 (148: 18/20) | 13/16 (148: 18/20) |
| INSIGHTS | 6/10 | 6/10 | no scroll | no scroll |

Phone: the head box is 56 px tall and transparent, so text visible through it cannot be tapped (`elementFromPoint` returns `.desk-head`). On lane 148 the new 44 px hit boxes reach 4 px below the tabs onto visible text (returns `tab-markup`).

Dann ruled "leave it" 2026-12-14 06:22 UTC (gaps-for-lane-152 §3a) and reversed that 15:54 UTC.

## Options (mocked by CSS injection into the real app)

1. **Quiet band (recommended).** Fill the row from `--desk-fill` across the full partition width; 1 px hairline (ink about 24 percent) only when content is beneath. Phone: band ends 0.6 rem under the switch; the rest of the 24 px gutter becomes margin. No new wording.
2. **Coloured tier.** Band in the header's colour. Desktop header becomes an L shape; heavy on phone.
3. **Bottom dock (Dann's idea).** No net height cost (relocates the strip) and better thumb reach on phone, but stacks with CONTROLS (about 95 px of bottom furniture in two tints), crowds PRINT and the install banner, sits in the swipe zone, and is unconventional on desktop.

Not mocked: into CONTROLS (reopens audit F4), popup (a tap per switch, hides place), five equal segments (erases the views vs references distinction).

## Build notes for option 1

- Set the fill from the token, not `inherit`; add a test that the computed alpha is 1.
- Hairline only when content is beneath (scroll sentinel), a line not a shadow.
- Full partition width (`box-shadow` spread plus `clip-path`, or a full-width wrapper).
- Lane 148's hit boxes then land on the band. Base the build on Shane after 148 merges.

## Fable review

Agreed with option 1 as "a repair, not a redesign". Changes adopted: visible hairline (the first mock's was hidden), line only when content is beneath, full width, fill from the token with an alpha test, fairer dock critique (no height cost; thumb reach credited).

Scripts: `docs/sessions/view-switch-153/` (`m2.cjs` counts collisions, `shoot.cjs` makes the mocks, `spill.cjs` probes taps).
