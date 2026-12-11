# The road to the walk, the last looks, and the colleagues

r2, written by the desk 2026-12-02 00:4x, amended in place 2026-12-03 00:2x and again 2026-12-03 10:1x after Dann's two merges (the 00:2x marks were: skins struck in group 0 and A10, A4 running, A3's blocker corrected, C3 half closed), after Dann's ruling that images come late and his
instruction to reshape the plan with the desk's own optimizations. **r1 (md5 `361ca798`) is
superseded.** This is the guiding document for the final stages and the thing progress is
gauged against.

**Sources, all read this session:** `SCHEDULE.md`'s BEFORE list, section by section;
`STATE.md`; `QUEUE.md`'s open rows; `PRODUCT.md`'s BOTH LANGUAGES; `CONTRACT.md` §5 on the
weekly sitting. `SEQUENCE.md` is NOT used: its orders date from mid-October and name rows that
have since shipped.

## The three rules that set the order

1. **The interface is final before the words.** `SCHEDULE.md` section 5: the Guide and Learn are
   drafted "after the interface is final". A screen about to change is a screen taught twice.
2. **Images come after the last looks, not after the walk.** Dann 2026-12-02 00:27, his own
   rule, refined with the desk at 00:29: the walk produces changes, so capturing between the
   walk and the repairs captures a screen that is about to move again. **Prose is cheap to
   change and an image is not.** Occasion: figure 25, where the image was right, the French
   caption taught a different lesson, and both alt texts named a word the picture does not
   contain.
3. **Every picture a colleague sees comes from one frozen build, in one pass.** The Guide's
   figures, Learn's detail images, the packet's six captures, and its three printed pages. One
   setup, one language sweep, one state of Ilya behind all of them.

## How to read the state marks

`[ ]` not started · `[B]` briefed and cleared, waiting on a branch · `[~]` built, not merged ·
`[M]` merged, not walked · `[x]` done. **`[D]` marks what only Dann can do.** Nothing here
carries an estimate: not one item is scoped, and the desk's guesses have run from 0.52 to 2.16
times the actual, so a date would be a forecast, which `CONTRACT.md` §1 item 11 forbids.

---

## Group 0: the two decisions that make the rest of the plan honest. His

These are first because the plan is unreliable until they are answered, not because they are
urgent in themselves.

- `[x]` **Skins. STRUCK FROM THIS RELEASE by Dann 2026-12-02 00:43**, reversing his ruling of
  2026-11-26 21:48. His reason: the aesthetic transformations he wants must hold Ilya's
  legibility and ease of use, and that is not solved (`OPEN.md`, SKINS ARE OUT OF THIS RELEASE;
  `SCHEDULE.md` 9c). **This group 0 item closed before r2 was written and r2 carried it stale;
  corrected by the desk 2026-12-03 00:2x, DESK DEFAULT.**
- `[M]` `[D]` **Row 137, the name a printed or saved page takes. CLOSED AND MERGED 2026-12-03.** He
  ruled the shape in three rulings inside one hour on 2026-12-03 (00:30, 00:36, 00:40): `<composer> -
  <title> - <document>`, the composer in the page's own language, no identifier. Built on
  `cloud-lane-100`, read as built by Fable (MERGE, no blocker), merged by Dann 10:12.
  **GROUP 0 IS NOW CLOSED.**

## Group A: what a singer touches. Nothing in B starts until this closes

Ordered so that the items which change what the Guide must teach come first.

- `[ ]` A1. The walk's layout and text lane: the eight desk defaults and the text batch,
  English and French together, the French as marked drafts.
- `[ ]` A2. The eleven advice lines name their section, then the CONTROLS and « LES COMMANDES »
  rename.
- `[B]` A3. The Loupe's mid-word hyphen. Briefed to r2, Fable-cleared. **UNBLOCKED 2026-12-03 10:11:
  A4 has merged, so the reason it waited is gone.** Its branch `cloud-lane-98` sits at `bb2bc468`
  and carries no work, so it needs cutting again from the new tip before it runs. **The ratchet on
  `Loupe.svelte` stays at 2,992 for this item**, which is the whole reason the desk did not lower it
  to 2,987 when lane 99 offered: A3 edits the same file. DESK DEFAULT, his to overrule.
- `[M]` A4. **MERGED 2026-12-03 10:11.** Row E: the 44 px caret floor under a coarse pointer only, with the bar centred and
  note-spaced to Gould. Ruled 2026-11-30 20:34, amended 2026-12-01 09:15, and amended again
  2026-12-02 23:08 and 23:10 (the engraving takes no zoom on any surface) with the foot pair's
  scan gate ratified 23:35. **Briefed, cleared, and RUNNING on `cloud-lane-99` from 2026-12-03
  00:1x**: `brief-code-loupe-zoom-retirement-and-row-e_r4_2026-12-02.md` (md5 `5d188365`), after
  two Fable refusals and a SEND WITH AMENDMENTS on r3. **The centring half needs no code; it is
  already built.**
- `[ ]` A5. The far-off card for a vowel outside its zone. **UNBLOCKED 2026-12-03 10:5x: the measure is
  taken** (`../sessions/memo-sonnet-readings-against-zones_r1_2026-12-03.md`). **Zero of his eight sung
  readings trip**, on both the box test and the ellipse the chart draws, so the no-tolerance rule he ruled
  2026-11-18 23:49 (corrected 2026-12-04 from "11-23"; `INBOX.md:902`) does not fire on his own voice and the 2.5 semitone fR2 half span is NOT the work.
  Closest call: sung [u] on fR2 at 2.35 semitones, 0.992 of the way to the edge. The two placeholder
  vowels sit outside on fR1 but are not sung, so nothing of theirs can trip. **The measure's one caveat
  is closed by the desk**: `profileStore.ts:101-107` and the chain at `CalibrationWizard.svelte:867`
  through `VowelSpaceSheet:55` pass the Tier 1 id, so `bass` reaches `computeZones` and
  `basso-cantante` never does. **A5 can now be briefed.**
- `[ ]` A6. The four singer's marks in Corrections: staccato, tenuto, fermata, breath.
- `[ ]` A7. N.190, accidentals drawn as the print prints them.
- `[ ]` A8. Row 145, printed slurs with an engraver's shape.
- `[ ]` A9. Strophic lane C, INSIGHTS by verse.
- `[x]` A10. Skins. **STRUCK: group 0 answered on 2026-12-02 00:43 and they are out of this
  release.**
- Conditional, settled by a measure and not by a date: the tie drawn through a grace notehead,
  before the release only if the desk's run on row 114's real set shows it happening.
  **SETTLED 2026-12-09 by the measure: it does not happen, so it stays after the release.** Desk script over the voice
  part of all 74 truth MusicXML files (`~/Downloads/_colleague-pages/truth/`, songs 1 to 5 and p02) and the four kept
  readings (`run-2026-10-19/run/drops/`): 12 voice grace notes; none sits inside an open tie except three with
  `print-object="no"`, the truth kit's own device for a tie across a system break (`truth/CHANGES.md:16`; f1-005 b20,
  f1-008 b8), which the print does not show. Songs 6 to 10 have no MusicXML truth; their index finds no grace notes
  (`INDEX-f2.md:32`, NOT ESTABLISHED until Dann looks). Not looked at in the app: there is no case to look at.

**Done when:** every item above is `[M]` or struck, and no new item a singer can see is open.

## Group B: the words. Starts when A closes

- `[ ]` B1. **N.204's remaining code read.** It is what the Guide waits on: its whole reason is
  that it is the last look at the code before the Guide and Learn are finalized. Units n, o,
  and t are ungated.
- `[ ]` B2. **The Guide and Learn parity pass**, section by section, comparing what each
  section TEACHES rather than counting headings and strings. Ruled by Dann 2026-12-01 22:19.
  **It includes opening the Guide's fourteen unviewed figures**, because each is a claim about
  what Ilya shows, and it subsumes two smaller rows: the «ё» lesson's home in both languages,
  and the Guide's ten "the paper" and three « le papier ».
- `[ ]` B3. The Guide and Learn rewrite, English first, in his voice. **Written with image
  slots named and empty**, with provisional captures marked as throwaway and never committed
  as final. `[D]` He ratifies the English and rules the French.
- `[ ]` B4. The last owed strings: the four that call the scan a page (`i18n.ts:1163`, `:914`,
  `:925`, `:1177`) and `loupe.apertureResize`, which he has never been shown.

**Done when:** he has ratified the English and ruled the French, and every figure slot is named
and empty.

## Group C: gates with no taste in them. Runs beside A and B, never after

- `[ ]` C1. Row 140, the WCAG 2.2 audit, whole: automated pass, keyboard and screen-reader
  walk, gaps fixed, level named.
- `[ ]` C2. **The production alias.** `ilya.dannmitton.com` serves a build from 2026-09-21 off
  `main`, measured 2026-12-01 19:3x. **Moved into this group from the packet, because a stale
  alias is a trap for every look anyone takes, not only for colleagues.** Not yet a row; the
  desk's to brief.
- `[ ]` C3. Vercel's Deployment Storage question. **Half closed 2026-12-02**: measured through
  the connector, 14 deployments held, 13 preview and 1 production, nothing older than six days
  but the live alias, so pre-production retention of one week is doing the work. **Still open:
  whether the 8.82 GB meter is cumulative over 30 days or a measure of live builds**, which
  needs the dashboard read.
- `[ ]` C4. N.184's photographed-poem path onto the pre-reform model.

**Done when:** C1 names a level, C2 serves the current build, C3 and C4 are answered or struck.

## Group D: the walk and the last looks. His

- `[ ]` D1. **The desk walks every screen in his Chrome first** and holds the list, so his walk
  finds taste and not defects. Standing rule, `CONTRACT.md` §5.
- `[ ]` `[D]` D2. **His walk**, iPhone and desktop, English and French. Owed from the record:
  lanes 48, 50, 52, 54, and 55 (key changes and grace notes, the Drawer's order, the new
  Calibrate screen); the take on an iPhone, where four iOS questions are NOT ESTABLISHED; every
  INSIGHTS screen; print in both languages, including the French INSIGHTS print; and the walks
  owed on lanes 59 to 61 and the strophic rounds.
- `[ ]` D3. **Last looks:** what the walk finds, in one batch. Half of each build day is
  reserved for it, which is `STATE.md`'s own schema rule 3.

**Done when:** his walk list is empty and the last looks are merged. **This is the gate for
every picture in the project.**

## Group E: one capture pass, then the packet

- `[ ]` E1. **The frozen build and its commit.** After D3, never before.
- `[ ]` E2. **Every image in one pass from that build:** the Guide's figures, Learn's detail
  images, the packet's six screen captures, its three printed pages, and the six pictures on
  dannmitton.com/ilya.
- `[ ]` E3. **The caption check.** Every figure's caption and alt text read against its own
  image, in both languages. **This is the check that did not exist when figure 25 drifted.**
- `[ ]` E3a. **The GUIDE freeze walk** (Dann, 2026-12-09 17:53 UTC, through the coordinator). On E1's build, walk every
  QuickStart and How do I… entry against its storyboard or draft: update storyboards 2.1 to 2.3, and storyboard 2.4, 2.5,
  and the consonant drag. Record helpful differences as pictures and curation notes. It includes **a real-finger phone test
  of the consonant drag** (audit N204-g-TOUCH-1; the fix shipped after N.291 was checked only with synthetic touch events).
  The full list is the project library's `guide/outline-guide-redesign_r3_2026-12-09.md`, "The freeze walk".
- `[ ]` E4. The known-rough list refreshed against the frozen build, and the check that the
  alias carries no Vercel live-feedback toolbar.
- `[ ]` `[D]` E5. His ratification of the review packet
  (`draft-review-packet_r3_2026-11-27.md`, md5 `ecd95914`) and of the reviewer list. The four
  questions are already ruled.
- `[ ]` `[D]` E6. His yes before the dannmitton.com/ilya pictures are published.

**Done when:** the packet is ratified and every picture in it comes from E1's build.

## Group F: release day. His

**The runsheet for this group is `plan-release-day-ilya-2027_r2_2026-12-10.md`**, in this folder, with Fable's review of r1 beside it (`review-fable-plan-release-day_r1_2026-12-10.md`). It expands F1 to F3 into steps and changes nothing above. Linked by the desk 2026-12-10.

- `[ ]` `[D]` F1. `main` moves to the new Ilya; version 2026b with a git tag and a GitHub
  release; `CITATION.cff` dated.
- `[ ]` `[D]` F2. The announcement, ratified by him, saying once that Ilya is now under the
  AGPL.
- `[ ]` `[D]` F3. The packet goes to the colleagues. **This is the release**, by his own words
  of 2026-11-22 19:55: the point where Ilya is fully functional and he feels good showing a
  colleague and asking for feedback.

## How his time is spent, so it is not spent twice

**One sitting a week carries the walk and the week's French together** (`CONTRACT.md` §5, his
ruling of 2026-11-22 19:14). Every French draft from groups A and B waits for that sitting
rather than reaching him one at a time. **The exceptions that do not wait:** anything
irreversible, anything going out under his name, and a question whose wrong answer would be
expensive to redo.

## What this plan deliberately does not do

- **It carries no dates and no estimates.** Nothing here is scoped.
- **It does not reorder what he has ruled.** Where the desk's order is its own, it says so, and
  it is his to strike.
- **It does not promise that groups A and B are the whole of the work.** New items will come
  out of D2, which is what D3 exists to absorb.
