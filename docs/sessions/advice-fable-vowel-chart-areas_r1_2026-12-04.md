# Advice: the vowel-space chart's coloured areas (Fable, 2026-12-04)

Filed by the desk 2026-12-04 as returned by Fable (subagent, read-only, on `Shane` at `f316a7d0`), asked on Dann's messages of 18:37 and 18:41 (`../memory/INBOX.md`, to be filed). Fable's own caution stands: arithmetic marked "computed" is Fable's, from the constants in `plausibility.ts` and `stand-ins.ts`; **the desk re-runs it before any figure is quoted to Dann as measured.**

---

# The vowel-space chart's coloured areas: what they are, where they mislead, and what to do before Bozeman and Howell see it

Read from branch `Shane` at `f316a7d0`. The working tree was dirty only in `docs/memory/INBOX.md` and the untracked A5 brief; every source file cited is as committed. I wrote no file. Arithmetic marked "computed" is mine, run from the constants in `plausibility.ts` and `stand-ins.ts`; the desk should re-run it before quoting a figure to Dann.

Dann's instinct is right on both counts. The hollow dots outside their own areas are Ilya contradicting itself, and the no-type areas are not a neighbourhood for any voice.

## 1. What the areas truthfully are today

**Placement is by declared voice type, never by the singer's voice, with one exception.** SOURCED: `zones.ts:10-16`, and the ruling "The zones stay; placeholder dots move" (`OPEN.md:3786`).

**First resonance (vertical), the six vowels [i e ɛ ɑ o u]**
- SOURCED: the core is Bozeman's boxed fR1 bands for four staves, transcribed by Dann as note names (`plausibility.ts:9-18`, `:50-83`). The file says "Bozeman labels all values approximate".
- Ilya's own margin: each band is widened 3 semitones below and 2 above (`plausibility.ts:110-127`). The margin is marked PROVISIONAL and was set to stop a false alarm on one reading, Dann's own 255 Hz [u].
- Computed: a typical band is 5 semitones wide and is drawn 10 wide. The bass [i] band is 2 semitones and is drawn 7 wide.
- The window was built as an error gate ("that number cannot be that vowel", `plausibility.ts:4-7`), not as an expectation.
- NOT ESTABLISHED: whether Bozeman's bands describe sung, spoken, or fry values. No file in hand says. Ilya's dots are fry measurements (`i18n.ts:2601`).

**First resonance, the four vowels [ɪ ɨ a ʌ]**
- Not Bozeman. The area is a single point with the same margins around it: her own sung anchor times a ratio, 1.365 × [i], 1.0315 × [e], 1.15 × [ɑ], and [ɑ] itself (`derivations.ts:20-26`; `plausibility.ts:215-223`).
- SOURCED: the ratios are a curve fit to Mitton (2020) Table 5.3, "one informant", and the validation "never happened" (`INBOX.md:950-951`).
- With no anchor sung, the area is drawn around the type's placeholder (`zones.ts:109-119`).

**Second resonance (horizontal), all ten**
- The centre is Mitton (2020) Table 5.3, a bass's fR2 (`stand-ins.ts:45-46`), multiplied by a scale Ilya derives from the ratio of Bozeman's fR1 band centres between staves (`stand-ins.ts:105-113`). This is Ilya's estimate built on one voice.
- Computed scales against bass: baritone 1.085, tenor-mezzo 1.172, soprano 1.224.
- The width, 2.5 semitones each side for every vowel, is marked JUDGEMENT and "the desk's placeholder" (`zones.ts:31-41`).
- SOURCED to Bozeman only: the axis range and the span within one voice (*Practical Vocal Acoustics*, 2nd ed., p. 35, as paraphrased at `zones.ts:35-37`). He gives no per-vowel fR2 band by voice type (`zones.ts:37-38`).

**The ellipse shape** is sourced nowhere. An fR1 range and an fR2 guess are joined into an oval (`tap.ts:31-38`), which implies a joint distribution nobody published. INFERENCE.

**With no type or "Not sure"**
- fR1 is the lowest floor and highest ceiling across all four staves, then the margins (`plausibility.ts:94-108`).
- fR2 is centred on the geometric middle of five staves (`stand-ins.ts:105-110`).
- A countertenor gets the union fR1 window (`plausibility.ts:134`, `:142`) but the tenor-mezzo fR2 centre and dots (`stand-ins.ts:58`). The area is built from two different staves.

**On-screen sentences that claim more than this**

| Key | Where | What it overclaims |
|---|---|---|
| `sheet.legend.zones` | `i18n.ts:2603` | "the neighbourhood where Ilya expects a vowel to resonate in a voice like yours". Untrue with no type (every staff combined). Untrue in spirit for the three borrowed types. Silent that half of each area's height is a false-alarm margin and that its width is a guess. It also lists [a] among the four Ilya "can work out", against the seven-and-three ruling of 2026-11-21 (`OPEN.md:4412-4416`). Whether the legend was re-ruled after that is NOT ESTABLISHED. |
| `sheet.provenance` | `i18n.ts:2609` | "Zones along the first resonance: Bozeman…" omits the margins and that four of the ten zones are not Bozeman's. "The second resonance's range: Bozeman" sources the axis, and reads as sourcing the placement. It gives the Mitton scaling for placeholder values only, never for the areas' own centres. "Placeholder values: the centre of each zone" is false for the four derived vowels once an anchor is sung, and false for every vowel once the voice is personal (middle staff times k, `stand-ins.ts:160-175`). |
| `sheet.provenance.undeclared` | `i18n.ts:2610` | All of the above, and it credits Bozeman's figures for a union he never drew. |
| `sheet.legend.placeholder` | `i18n.ts:2602` | "where Ilya expects a vowel you have not recorded yet", while the area beside it says somewhere else. |
| `capture.hint.placed.untyped` | `i18n.ts:2662` | "from typical voices". It is the five-staff average, which Dann ruled "corresponds to no vocal tract" (`stand-ins.ts:72-77`; `OPEN.md:4142`). |

## 2. Where an acoustician will find it confidently wrong

1. **Hollow dots outside their own areas.** For a derived vowel the area follows her sung anchor (`plausibility.ts:179-185`, `:219`), while the dot follows the template's anchor until five stable core vowels are sung (`stand-ins.ts:179-184`). SOURCED: on Dann's own sheet [ɪ] sits 1.24 semitones and [ɨ] 0.28 semitones past their ceilings (the memo, section 4). This is the cheapest real error to fix. The area and the dot must come from one source.
2. **The no-type areas.** Computed: with margins, [e] and [o] span 330 to 740 Hz and [u] 247 to 554 Hz, each 14 semitones. Almost any fR1 passes. Meanwhile fR2 is centred 2.08 semitones above the bass staff and 1.42 below the soprano, with a 2.5 half-span. SOURCED: Dann's eight readings, routed to union, trip five of eight on fR2 alone (the memo, section 6 item 3). The picture is indifferent on one axis and falsely strict on the other.
3. **The fR2 half-span is tighter than the measurement repeats.** SOURCED: Dann's own [i] read 1990 Hz in one session (`OPEN.md:3817`) and 1658 Hz in another (the memo's table). Computed: that is 3.2 semitones apart, same singer, same vowel. His [u] sits at 0.992 of the way to its edge (the memo). The front vowels' second and third resonance cluster is already a named extractor problem (`OPEN.md:3818`).
4. **The derived vowels' windows test her against one man's proportions.** Computed from `OPEN.md:3819`: Dann's own [ɨ] at 407 Hz against the formula's 364 is 1.93 semitones high, against a 2 semitone ceiling. The informant barely fits his own window. He has already objected to grafting his distribution onto treble voices (`INBOX.md:951`).
5. **The staves' fR2 differences are manufactured.** Soprano and tenor-mezzo share identical fR1 bands for [e ɛ ɑ] (`plausibility.ts:53-55`, `:61-63`), yet their fR2 centres differ throughout by the derived scale. INFERENCE: Bozeman may object to his approximate fR1 staves being used to compute a tract-length ratio.
6. **At odds with standing rulings.**
   - "No average… math sorcery is the wrong answer" and "No declared type and fewer than five: NO full set… That comes out" (`OPEN.md:4142-4146`), while `zones.ts:21-23` asks for placeholders "always". Whether Dann ruled a chart exception is NOT ESTABLISHED.
   - "Once the singer's own vowels exist, their voice is the reference" (`PRODUCT.md:1329`), while the areas stay fixed by type.
7. **Citation loose ends Bozeman himself will notice.** NOT ESTABLISHED in the tree.
   - `plausibility.ts:13-15` says the baritone chart is absent from the book; `OPEN.md:2767` says the 2013 page has a printed baritone.
   - The transcription record `bozeman-kvp2-fr1-transcription_2026-07-11.md` is not in `docs/sessions/`.
   - `PRODUCT.md:1269-1273`, cited in code and in the A5 brief, now points at an unrelated section. The neighbourhood ruling is at `PRODUCT.md:1324-1329`.

## 3. Dann's closest-configuration idea

**It is sound if it claims the right thing.** JUDGEMENT. Vowel resonances reflect the size and proportions of the tract. The record already holds this: "resonance follows the length of the tract, not the range sung" (`OPEN.md:4138`). A countertenor will match the baritone staff and still be a countertenor. So the output is "which published staff your resonances sit nearest", never a voice type. That respects "routing keys… never labels imposed on the singer" (`plausibility.ts:35-38`), and it picks one published set whole, which is his "next after that is using a proven generic voice type", not an average.

**How to pick.** INFERENCE.
- For each of the four staves, take the root-mean-square distance in semitones between her sung core fR1 values and the staff's band centres. Nearest wins.
- Use fR1 only. The per-staff fR2 is Ilya's scaling of one bass, so matching on it is circular.
- Computed on Dann's six: bass 1.58, baritone 2.86, tenor-mezzo 4.08, soprano 4.81 (both resonances, same ordering on fR1). The method finds him.

**What limits it.** Computed.
- Adjacent staves sit only 1.42 semitones apart (bass to baritone), 1.33 (baritone to tenor-mezzo), and 0.75 (tenor-mezzo to soprano). The bands are 5 wide. A singer's scatter around her own scale is about 1.2 to 1.7 semitones per value.
- With six vowels the estimate is good to roughly half a semitone. Bass against baritone is separable. Tenor-mezzo against soprano often is not.
- Ilya must therefore be able to say "between the X and Y staves", and say nothing when the margin is thin.

**How many vowels.** Five stable core vowels, the existing `isPersonal` threshold (`sung.ts:41`; "nothing is scaled from fewer than five, so one odd take cannot move the others", `stand-ins.ts:24-25`), and preferably all six. Computed: the staves differ by 3.5 to 4.5 semitones on [i e o u] and only 2 on [ɛ ɑ], so the close vowels carry the decision.

**Relation to the tract scale.** k (`stand-ins.ts:119-129`) is already this measurement as one continuous number, and a personal voice already takes its missing values from k, not from a staff. The nearest staff is k rounded to four published bins. Its use is narrower than it looks.
- It gives the chart areas to draw for an undeclared voice.
- It gives her "evidence in your own search", words already ratified at `i18n.ts:1438`.
- It should be a suggestion she accepts with one tap, the "standing choice" door already ruled at `OPEN.md:4402`. Self-declaration is the only routing input (`plausibility.ts:36-38`), so automatic routing would amend that ruling.

**Wording, drafts for Dann, with French his to rule.**
- "Of the four published sets, your recorded vowels sit closest to the baritone staff’s. Resonances reflect the dimensions of the vocal tract, not the range or type of a voice."
- When ambiguous: "Your recorded vowels sit between the baritone staff’s values and the mezzo-soprano and tenor staff’s."
- Never "you are", never "your type", and never "a voice like yours".

**Caution.** It has been checked on one voice, his. It needs other voices before a singer sees it (`INBOX.md:951`).

## 4. Options

**A. Truth in labelling and self-consistency. Keep the ovals.**
- What changes:
  - The dot and the area agree for the derived vowels.
  - With no type and fewer than five core vowels, no areas are drawn, only dots and a sentence.
  - The countertenor's two staves are reconciled.
  - The legend and provenance are rewritten to say the areas are Bozeman's approximate fR1 bands widened by Ilya, placed along fR2 from one bass's values scaled by Ilya, with a width that is Ilya's estimate.
- Cost: one small lane and four or five strings for Dann, English and French.
- Claims: only what is in hand.
- Likely objection: the oval still implies a joint distribution, and fry dots are set against bands whose condition is not stated.

**B. A plus the nearest published staff for an undeclared voice (Dann's idea).**
- What changes: at five stable core vowels Ilya names the nearest staff, draws that staff's areas with a line saying so, and offers the one tap.
- Cost: a function, tests, strings, and validation on voices other than his.
- Claims: tract-size proximity to a published set.
- Likely objection: the staves are closer together than their own width, and his chart sorts by voice type, not by tract.

**C. Redraw to show only what is sourced.**
- What changes: fR1 bands for the six core vowels, core tint with the margin faint, no fR2 extent claimed, and the four derived vowels as dots with no area.
- Cost: reopens the ratified B3 look he likes (`OPEN.md:3779`), a large lane, and legibility unknown with heavy overlap.
- Claims: least.
- Likely objection: least.

**Recommendation, JUDGEMENT:** A before the chart is shown to anyone, with B staged behind it once two or three non-bass voices have been run. Put the fR2 question to Bozeman and Howell as a question (does a per-vowel fR2 band by voice type exist anywhere?) and do not present the half-span as settled. Showing them a chart that states its own limits is not embarrassing. Showing the union areas under "a voice like yours" would be.

## 5. What this means for A5

Do not build it on today's areas unchanged. JUDGEMENT.

- The sentence itself is fine. "Sits outside its vowel's coloured area" is geometry and claims nothing more.
- Dann's rulings of 23:45 and 23:49 stand and are not reopened. But `OPEN.md:4098` already made the half-span "the work, not the rule" if readings trip, and the half-span is the desk's placeholder, not a tolerance band laid on top.

Change what it compares against, in three ways.

1. **No note for a voice routed to union** (no type, "Not sure", an unknown id, and a countertenor until fixed). Otherwise it fires on the five-staff average. The brief's done-when test that pins `basso-cantante` to "[i, a, ʌ, o, u]" would enshrine that artefact as correct behaviour and should come out.
2. **No zone note for the four derived vowels.** [ɨ] keeps its own ratified note. The others would be measured against one informant's ratios, which he barely fits himself.
3. **For the six core vowels of a declared type, build it.** fR2 must stay in the test, because the motivating case, his [o] at 334 and 2241 Hz, has an fR1 inside the window and is caught only on fR2 (`OPEN.md:4130`). Before it ships, check the half-span against repeat takes of [i] and [e], given the 3.2 semitone spread above. A newcomer told to re-take a sound [i] is the failure this note exists to prevent.

A5 should also wait for the dot-and-area fix in option A, so the summary never names a reading "outside" beside a placeholder Ilya itself drew outside.
