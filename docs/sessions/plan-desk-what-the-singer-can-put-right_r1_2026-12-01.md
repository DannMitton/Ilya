# Plan: the three text faults, ordered by what she can do about them

r1, desk, 2026-12-01 02:1x. Supersedes the single-lane shape of
`brief-code-scan-refuses-many-vowels_r1` to `_r3`.

## The measure

**Dann, 2026-12-01 02:03, transcribed as written:** *"My willingness to accept
error is directly proportional to the ability of Corrections to rectify it."*
Ruled into `PRODUCT.md` the same minute.

## The three faults, as they stand on «Средь шумнаго бала случайно,»

Measured in the running app on Dann's Mac, 2026-12-01 01:2x to 02:0x,
`localhost:5173`, off `.loupe-syl-slot` and its `is-placed` class, and off the
Lyrics box itself.

| fault | count | what she does about it | cost |
|---|---|---|---|
| a syllable sits on no note | 15 of 134, in six runs | select the note, tap the grey syllable (N.147, Dann 2026-09-17) | one tap, once she knows it is there |
| two vowels on one note | 3 of the 119 placed («Инѣ», «сиѣхът-», «мнѣчто») | type the space in the Lyrics box, then redo that word's seats | an edit and a reseat |
| a whole word's letters are thrown away | NOT ESTABLISHED for this song | notice the absence, find the word on the print in the Loupe's aperture, type it | noticing, finding, typing |

**Corrections holds no verb that divides a syllable**: its lyric verbs are the
melisma and the two shifts (`i18n.ts:668-670`). **The Lyrics box is live**, not a
display: measured 2026-12-01 02:0x, `readOnly` false, 466 characters, opening
«Средь шумнаго бала случайно, вътревогѣмірской су еты». So the second fault is
repaired in Input, not in Corrections, and the measure still covers it.

## What the measure decides

**All three are rectifiable, so the order is cost, and cost alone.** And the
third fault is the odd one, not because it is dearest but because **it is the
only one she cannot see.** A principle about what she can put right cannot reach
an error nobody knows is there.

**So: making an absence visible outranks preventing it.** That reverses the order
the desk worked to all evening, which led with the vowel refusal.

## The three lanes, in order

**Lane 1. The carrier: an unseated word's letters reach her text.** Today they are
thrown away and only a count survives (`underlay-words.ts:89-90`,
`underlay-page.ts:132-133`, `:401`). Carrying them turns an invisible fault into a
visible one, which the existing grey ink and the existing tap already handle. **It
is worth shipping on its own, with no vowel rule attached**, and it is what the
other two rest on. Shape from Fable's delta review
(`review-fable-brief-scan-refuses-many-vowels-r3_r1-delta_2026-12-01.md`, md5
`a9d0e541`): the carrier rides inside the MusicXML text as the unread bars and the
extender line do (`unread-bars.ts:11-18`, `extend-convention.ts:4-8`, read at
`ingest.ts:328`), never on `KeptReading`, which no ingestion code reads. **Its
hard part is `align`** (`clitic-seat.ts:183-237`), which returns null on a single
extra Lyrics word (`:207-218`, `:235`), so a naive build seats nothing in the
whole song, 0 in place of 119.

**Lane 2. Wayfinding: the Loupe says they exist and walks her there.** Brief
written: `brief-code-loupe-tells-her-what-she-cannot-see_r1_2026-12-01.md` (md5
`e2941409`), which also carries Dann's mid-word hyphen of 01:15. Independent of
lane 1 and shippable before or after it; after it, it covers the carried words
too.

**Lane 3. The vowel refusal.** `brief-code-scan-refuses-many-vowels_r3` minus its
step 1, which has become lane 1. Last, because it prevents the cheapest of the
three faults and because withholding a syllable before lane 1 exists would make
that fault dearer rather than cheaper.

## The ratchet facts, measured 2026-12-01 02:1x

Read from `scripts/ratchets.json` and `scripts/ratchets.mjs:60-70`: a file with a
ceiling breaches above it; a file without one breaches above
`newFileMaxLines`, 1,000.

**Zero spare, both of them:** `apps/web/src/routes/+page.svelte` at 5,533 against a
ceiling of 5,533, and `packages/score-parser/src/types.ts` at exactly 1,000 with no
ceiling. **One added line in either fails the gate, and no lane raises a ceiling.**

**Room everywhere else lane 1 goes**, none of these carrying a ceiling:
`clitic-seat.ts` 497, `score-seat.ts` 160, `vowel-resolver.ts` 675, `ingest.ts`
517, `unread-bars.ts` 101, `underlay-song.ts` 127, `underlay-page.ts` 430,
`underlay-words.ts` 228, `underlay-seat.ts` 291, `extend-convention.ts` 107.
**`i18n.ts` is exempt from the size ratchet** (`scripts/ratchets.json`, `exempt`),
so lane 2's three draft strings cost nothing against the gate.

**So the obstacle is narrow and the desk overstated it to Dann at 01:5x.** It
binds only where lane 1 needs a line in those two files. The route that avoids
both is to put the carried words inside what `collectScoreWords` returns, so
`+page.svelte:2833-2836` calls what it already calls. **Whether that route holds is
NOT ESTABLISHED** and is lane 1's brief's first question.

**Seven ceilings can come down on `Shane` today**, measured against the tree:
`pairings.ts` 1422 to 1372, `InspectorPanel.svelte` 2432 to 2396, `pipeline.ts` 901
to 896, `Drawer.svelte` 1990 to 1986, `LearnContent.svelte` 4099 to 4097,
`ScoreUploader.svelte` 867 to 865, `CalibrationWizard.svelte` 1126 to 1124.
**The last of those is N.204 item 7's whole spare**, and its brief says do not
raise the ceiling (`brief-code-n204-item7-finish-leads_r2_2026-11-30.md:46`,
`:48`), so item 7 ships before that one drops.

## What is NOT ESTABLISHED

Whether «Средь шумнаго бала случайно,» has a thrown-away word at all, and how many.
The desk measured the Loupe's row, which cannot show what is in no text. Settling
it costs one scan read with the `[omr]` console lines open on Dann's Mac.

Whether lane 1 can be built without a line in `+page.svelte` or `types.ts`.

How often a FAR token is joined by a hyphen, which decides whether lane 1 carries
it or excludes it. The desk carries it, so no count is needed to proceed.
