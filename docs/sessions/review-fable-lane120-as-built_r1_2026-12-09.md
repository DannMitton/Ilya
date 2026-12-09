# Review: lane 120 as built (INSIGHTS acoustic events)

Revision 1, 2026-12-09. Read only. Branch `Shane`, HEAD `d1bd3fcd`, working tree dirty (the desk's edits to `i18n.ts`, `comment-sources.ts`, `acoustic-event-sources.ts`, the test, and the baseline). Read 2026-12-08, 23:30 to 23:36 EST. The desk's edits landed while I read; every line number below is from the tree as it stood at 23:34. Nothing was run in the browser: confirm the rendering findings on `localhost:5173`.

Paths are under `apps/web/src/lib/`. "The file" is `docs/sessions/citations-lane-120_r1_2026-12-09.md`.

## 1. Citations

All 25 lane rows in `insights/comment-sources.ts:136-162` carry quotations that match the file character for character (checked by script). Pages match the file, except the two rows named below. The ten registry entries in `sources.ts:334-519` match the file's proposals; `maxfield2017` prints "Maxfield, Lynn", the file's safe form. `howie1962` is absent, which is right, since no slot cites it.

Rulings: 22:01 holds (`acoustic-event-sources.ts:62-63`: p. 70 on the fact; pp. 42 and 45 to 47 on the question; no p. 48). 22:05 holds for the question (`:65`).

| Tag | Where | Finding |
|---|---|---|
| CHANGE | `acoustic-event-sources.ts:56-57`; `comment-sources.ts:154-155` | `handoff.fact` and `handoff.question` cite rows the file never reads "yes" for. `L120-MIL08-ch9` is a locator with no quotation; `L120-MIL08-071` is the caption page of Fig. 9.1. The module's own rule (`:32`) says only "yes" rows are cited, and its comment (`:41-42`) admits the gap. The desk reads the sentence in ch. 9 that states the hand-off and adds a quoted row, or both slots move to `OWED_EVENT_CITATIONS`. |
| CHANGE | `acoustic-event-sources.ts:54` | `whoop.men.question` cites `MACA-004` (p. 292) and `L120-BOZ10-293` (p. 293). The file reads both "yes" for the turn (the second harmonic meeting the first formant), not for the pitch reaching the first resonance. Keep `L120-BOZ17-004-men`; drop the other two, or have Dann rule them in. |
| CHANGE | `comment-sources.ts:152` | `L120-MIL93-045` carries pages 45 to 47 and the p. 46 sentence. The printed citation is right by the ruling. Further reading prints "pp. 45 to 47" beside a quotation from p. 46 only. Split it into the file's three rows (45, 46, 47, each with its own quotation). `pagesOf` (`:182`) then needs a list join: three parts print "pp. 42 and 45 and 46" today. |
| CONSIDER | `acoustic-event-sources.ts:64` | Ruling 22:05 quotes both sentences of the leap line and says "Bozeman 2010, p. 295, alone". The code reads that as the question only and keeps Maxfield 2017, p. 149, on the fact. Brief r3 lists Maxfield as acoustic basis, so the reading is defensible. It needs Dann's one word. |
| CONSIDER | `acoustic-event-sources.ts:53` | `whoop.men.fact` still cites `B-01-05` (p. 184). The desk took that row off the colour lines because it "says where acoustic registers fall" (`:47`). The same reason applies here; `L120-BOZ10-295-hootier` carries the claim alone. |
| CONSIDER | `acoustic-event-sources.ts:59` | `mezzo.question` cites Miller 2008, pp. 90 and 92, which place the change at C4 to D♭4, on a line that names E♭4 to G4. A reader who follows the citation finds a different pitch. |
| CONSIDER | `acoustic-event-sources.ts:52` | `whoop.treble.question` cites `HS-B-069` (pitch meeting the resonance). The file's row for "the vowel opens" is HS-B-068, same page. Miller 1986, p. 74 reads "partly" in the table; the desk note at the file's top accepts it for this question. |
| CONSIDER | `comment-sources.ts:158` | Row id `A-09-05` is the csv's p. 2436 row. The quotation and page are the abstract's (p. 2434), which the file ties to A-09-01. Rename it `L120-JOL04-2434`. |
| CONSIDER | `sources.ts:412, 430` | Richard Miller and Donald Gray Miller both print as "Miller", on adjacent tenor lines. Only the title tells them apart. |
| CONSIDER | `acoustic-event-sources.ts:34-36`; test `:356` | The rulings are dated 2026-12-09 here; the file dates them 2026-12-08, 22:01 and 22:05. |

## 2. French

`i18n.ts` uses no space before `?`, `;`, and `!` (33, 26, and 0 instances; none with a space), a no-break space before `:` (106), and no-break spaces inside « » (12). The drafts follow that. No em dashes. No line speaks as an agent. « professeure ou professeur » matches `welcome.caution`. « ambitus », « friture vocale », « valeurs par défaut », « soutenu », and « sommet de votre ambitus » match the page.

| Tag | Finding |
|---|---|
| BLOCK | `insights.event.mezzo.moved` (`i18n.ts:2150`) carries `*primo passaggio*`. Event runs render through `prose` (`insights/SingerBlock.svelte:65`), and `textParts` (`insights/text-parts.ts:16`) does not read `*…*`. The French prints the asterisks. Split the run with `title: true`, or drop the markers. |

| Key | Current | Proposed |
|---|---|---|
| `whoop.treble.fact`, `whoop.treble.question`, `whoop.men.question` | | fine |
| `whoop.men.fact` | … (une sonorité « hululante »). | fine. CONSIDER: the page calls whoop timbre *youhou*; « hululante » is a new word for Dann to rule. |
| `whoop.bass.fact`, `.many` | … près du sommet de votre ambitus. | fine |
| `whoop.close` | … ce point survient à une hauteur plus grave … | CHANGE: « Pour les voyelles fermées comme [i] et [u], ce point se situe à une hauteur plus grave que pour les voyelles ouvertes. » A point does not "survenir". |
| `handoff.fact` | … la partie la plus puissante du son passe de la deuxième résonance de la voyelle à la première. | fine |
| `handoff.question` | … à rester égal à travers ce changement? | CHANGE: « Qu’est-ce qui aide le son à rester égal pendant ce changement? » « À travers » is a calque. |
| `mezzo.share` | Dans cette mélodie, … | CONSIDER: « Dans cette pièce, … ». The heading above reads « Commentaires sur cette pièce ». |
| `mezzo.question`, `mezzo.place` | | fine |
| `mezzo.moved` | Cette zone part de votre propre *primo passaggio*; … | BLOCK above; the words are fine. |
| `colour.fact`, `colour.question` | | fine |
| `tenorClose.fact` | … plus difficiles à distinguer. | CONSIDER: « … plus difficiles à distinguer les unes des autres. » |
| `tenorClose.question` | | fine |
| `leap.fact`, `leap.lead.one`, `leap.lead.many` | | fine |
| `leap.question` | … à porter à travers le saut? | CHANGE: « Qu’est-ce qui aide la voyelle à traverser le saut? » « Porter à travers » is a calque. |
| `pointer` | | fine |
| `pencil.one`, `pencil.many` | Marquez … dans votre partition. | CHANGE: « Marquez cette note sur votre partition. » and « Marquez ces notes sur votre partition. » One marks on a score. |
| `lead.one`, `lead.many`, `barRange` | | fine |
| `readingTopic.one`, `.many` | | fine |
| `readingTopic.song` | Cette mélodie : | CONSIDER: « Cette pièce : », with `mezzo.share`. |
| `placeholder.event.many`, `.generic` | | fine; they mirror `placeholder.comment`. |

## 3. Verdicts

None found. Every line states a fact or asks a question; "tends to" hedges the two colour claims. One line states a fact Ilya never checks: see the bass line in section 4.

## 4. Detection and grouping

| Tag | Where | Finding |
|---|---|---|
| CHANGE | `insights/acoustic-event-text.ts:84, 232` | `many` is true when a bar label holds a space. A verse tag is "12 · verse 2" (`markup.verseTag`), so one bar in a later verse prints "In bars 12 · verse 2," and "Bars 12 · verse 2:". Decide plural from the count of places and whether a place spans bars. The tests pass `String(k + 1)` only. |
| CHANGE | `insights/acoustic-event-text.ts:180-185, 215` | When the mezzo share line prints alone, `placesPrinted` is 0, and the section closes with "Mark these notes in your score." No note is named. The test at `acoustic-events.test.ts:283` checks the paragraph, not `close`. Print the pencil only when `placesPrinted > 0`. |
| CHANGE | `insights/acoustic-event-text.ts:154`; `insights/acoustic-events.ts:100` | "This note also sits near the top of your range" prints for every bass with a ringed note. Nothing reads `profile.range`. With sampled vowels, or a wide typed range, the sentence can be false. Guard it by the typed ceiling, or print it only for placeholder values. |
| CONSIDER | `insights/acoustic-events.ts:220-233` | A place is consecutive heads that pass. A rest or a phrase break does not end it, so the last note of one phrase and the first of the next, eight bars on, print "bars 14 to 23". Across a repeat or a verse the range can run backward ("16 to 1"). Break runs at the phrase. Untested. |
| CONSIDER | `insights/acoustic-event-text.ts:174-178` | Mezzo places group by `p.vowels[0]`. A run of [i] then [u] prints as "a sustained [i]". |
| CONSIDER | `insights/acoustic-events.ts:169-174` | The leap test uses fR1 and fR1/2 for every voice. A soprano's leap across fR1/2 prints a line whose question cites Bozeman 2010, a paper on the male voice. |
| CONSIDER | `insights/acoustic-event-text.ts:196-201, 212` | When every leap joins a comment and no other note prints, the questions print with no pointer. |

## Order of work

The asterisks; section 4's three CHANGE items; the hand-off rows, the men's question rows, and the Miller 1993 split; then the French.
