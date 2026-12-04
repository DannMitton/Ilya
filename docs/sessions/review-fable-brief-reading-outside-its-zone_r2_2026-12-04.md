# Fable's delta review of the A5 brief r2 (2026-12-04)

Filed verbatim by the desk (Opus 5.5) from Fable's report of 2026-12-04, about 14:4x Eastern. Reviewed: `brief-code-reading-outside-its-zone_r2_2026-12-04.md`. Its amendments are applied in r3.

---

# Delta review: brief-code-reading-outside-its-zone_r2_2026-12-04 (Fable)

Read on `Shane` at `0b94e97f`. Working tree dirty in `AGENTS.md`, `docs/house-style/interface-text.md`, `docs/memory/INBOX.md`, and the chart brief; the A5 brief is untracked; no source file is dirty. Nothing was run; the arithmetic is mine, from constants read in the tree. Paths are under `apps/web/src/lib/voice/` unless given in full.

**Verdict: SEND WITH AMENDMENTS.** Two are blocking, and both concern the second resonance. One precondition from my advice §5 was lost, and the scope sentence claims a source the fR2 axis does not have.

## 1. r1 amendments

All ten findings are applied faithfully (SOURCED, read against r2). The `basso-cantante` expectations of r1 finding 2 are rightly replaced by empty lists. One item is lost, from the advice, not the review: finding A.

## Findings

**A. BLOCKING. The half-span check from advice §5 item 3 is gone, and one of Dann's own [i] takes trips the note.**
- SOURCED: advice §5.3, "Before it ships, check the half-span against repeat takes of [i] and [e]... A newcomer told to re-take a sound [i] is the failure this note exists to prevent." r2 claims §5's scope and carries no such step.
- SOURCED: `OPEN.md:3817`, "Dann's real readings: [i] 267/1990 Hz". `MITTON_FR2.i` is 1705 (`engine/stand-ins.ts:46`); the half-span is 2.5 (`chart/zones.ts:41`).
- Computed: 1990 against 1705 is 2.68 semitones, 1.07 half-spans. Its fR1 is inside the window (246.9 to 370.0). Under `bass` that reading is named, on fR2 alone.
- SOURCED: `OPEN.md:4098` already holds that the half-span is "Ilya's own estimate" and the work if readings trip.
- Amendment, a third matter in change item 5, put to Dann with the strings: "**The second resonance.** The note fires on fR2 alone (his [o], 334 and 2241 Hz, is caught only there). The oval's fR2 centre is one bass's values scaled by Ilya and its width is Ilya's estimate (`sheet.provenance`, ruled 19:39). His own [i] of 2026-11-13, 267 and 1990 Hz (`OPEN.md:3817`), would be named under `bass`, 1.07 half-spans out. His to rule: ship as drawn, or widen the half-span first (the chart's number, a separate lane)."
- Amendment to done-when 4: "Before the lane is cut, the desk runs every repeat take on record for [i] and [e] against the `bass` ovals and reports how many would be named."

**B. BLOCKING. The scope sentence is false of fR2.**
- SOURCED: r2, "the note fires **only where the oval is drawn from published values**".
- SOURCED: chart brief item 6, ruled `sheet.provenance`: "Their place along the second resonance: Mitton (2020), Table 5.3, one bass’s values, scaled by Ilya... Their width: Ilya’s own estimate." And 18:57, binding on every part: "we can't acssume bass values stand for every singer".
- Amendment: "the note fires only for the six core vowels [i e ɛ ɑ o u] of a voice with a declared type, whose ovals' height is Bozeman's bands widened by Ilya. Their place and width along the second resonance are Ilya's estimate from one bass's values, and the note fires there too (change item 5)."

**C. NON-BLOCKING. Scope against `computeZones` after lane 106: correct.**
- INFERENCE from `plausibility.ts:207-210` and chart brief items 1 to 4: `windowFor` is never null for a Bozeman vowel, so every core zone of a declared type has `basis: 'guard'`. A union voice has no zones, personal or not (chart brief item 1, DESK DEFAULT). A personal declared voice's lavender zones are `'guard'`; the core-only filter excludes them, so that filter is the load-bearing one. A countertenor gains tenor-mezzo zones, and so the note.
- "Outside" matches the drawing. A reading with no fR2 and a zone is the bar across the zone; with no zone there is no note.
- Amendment to change item 2, so that B cannot widen the note silently: "The lane also requires `bucketFor(voiceType) !== 'union'`. B's areas from her own vowels get no zone note until Dann rules one."

**D. NON-BLOCKING. Done-when 1: executable, with three under-specified builds.**
- **Soprano test.** Sound. Computed: the soprano [i] window is 277.2 to 493.9 Hz; one semitone past the ceiling is 1.2 half-heights from the centre, outside at any fR2, since the fR1 term alone exceeds 1. Under `bass` both are outside too (ceilings 370.0 and 392.0), so the list is [i, u]. Amendment: "fR2 at each zone's `f2Centre`; the same values under `bass` give [i, u]." Drop "computed in the test, not typed": a test that derives its expectation from the function under test proves nothing.
- **No fR2-only case for a non-bass.** Add: "A declared soprano's stable [e] with fR1 at its window's centre and fR2 3 semitones above `f2Centre` is named."
- **Memo's eight.** Under lane 106, with the memo's confidences (`coreCount` 2), the [a] and [ʌ] zones become `'placeholder'`, drawn round the template's values. Computed: both readings stay inside (0.22 and 0.72). Amendment: "State the build (the memo's confidences). The six core results gate; [a] and [ʌ] are reported."
- **`basso-cantante`** is a Tier 2 label under `bass` (`voiceTypes.ts:42`); the wizard passes the Tier 1 id (`CalibrationWizard.svelte:238`). Amendment: "no type, `not-sure`, and an unknown id (`basso-cantante`, a Tier 2 label that never routes) give an empty list; a countertenor's list equals a tenor's."
- **His [o].** Add "built `confidence: 'high'`". Computed: 6.9 half-spans out on fR2; named.

**E. NON-BLOCKING. Strings.**
- "May" is not a hedge he has refused. SOURCED: `i18n.ts:1352`, ratified 2026-11-18 10:49: "These readings were unstable: {vowels}. Another try may help." His objection today was to "can" as permission given to ovals (19:35), not to possibility.
- The fault is "bring it in". JUDGEMENT: it makes the oval the target, against the legend ruled at 19:27 ("Coloured ovals are guides, not measurements of your voice") and his 23:49 allowance that the reading may be legitimate. After finding A it could also be false for a sound reading.
- Offer, parallel to the ratified note and claiming nothing new:
  - EN one: "This reading lands outside its vowel’s coloured oval: {vowels}. Another try may help."
  - EN many: "These readings land outside their vowels’ coloured ovals: {vowels}. Another try may help."
- Alternative with action verbs, if he wants the two buttons named: "Re-take it to check the reading, or keep it as it stands." (plural: "Re-take them to check the readings, or keep them as they stand.")
- "Lands outside" is plain geometry and true of the bar as well. No "hold", no em dash, U+2019 present.

**F. NON-BLOCKING. Slips.**
- `outsideVowels` is `outside.ts:18-27`; its comment is `:17`.
- `engine/derivations.ts:16-18` is the [ɪ] ratio's note only. For "fitted to one bass", cite `INBOX.md:950-951` as the advice does.
- Done-when 3's three-notes picture needs a personal voice (`farOffIgh`, `outside.ts:37`): five stable core vowels, one of them outside, one unstable reading, and a far-off [ɨ]. Say so, so the lane seeds it once.

## Not established

- Whether lane 106 lands as its brief describes. Finding C and the memo arithmetic in D assume it does; the A5 lane re-reads `computeZones` on its own base.
- Whether any repeat take of [e] is on record. I found the two [i] takes only (1990 Hz at `OPEN.md:3817`; 1658 Hz in the memo's table).
- Whether Playwright's summaries carry a declared type. With none, the stub's readings raise no note after lane 106.
