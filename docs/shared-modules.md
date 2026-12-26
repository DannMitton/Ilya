# Shared modules: call these, do not copy them

Each rule in this list is written once. Before you write a helper, look here. If the rule exists, import it. If you find a second copy, delete it and call the one here.

`tests/shared-modules.test.ts` reads this file: it fails when a module moves or a name in the second column is no longer exported.

Import anything in `packages/` by its package name (`@ilya/score-parser`, `@ilya/phonology`), never by a path.

## Notes, bars, and rhythm

| Module | Call | For |
|---|---|---|
| `packages/score-parser/src/pitch.ts` | `pitchToMidi`, `midiToPitch`, `hzOf`, `pitchToHz`, `centsBetween` | Pitch arithmetic |
| `packages/score-parser/src/fraction.ts` | `addFrac`, `subFrac`, `mulFrac`, `fracCompare`, `fractionToNumber` | Exact lengths and positions |
| `packages/score-parser/src/note-values.ts` | `NOTE_VALUES`, `noteLength`, `hasStem` | Note values and dots |
| `packages/score-parser/src/sustain.ts` | `isLongSustain`, `soundedNotes` | When a note counts as sustained, and a tied note at its whole length |
| `packages/score-parser/src/bar-number.ts` | `barNumberOf` | The bar number a singer reads |
| `packages/score-parser/src/tacet-run.ts` | `tacetRuns` | A run of silent bars |
| `packages/score-parser/src/grace.ts` | `graceGroupsOf` | Which grace notes belong to which note |
| `packages/score-parser/src/verses.ts` | `verseEntryOf` | One verse's words under a note |
| `packages/score-parser/src/render-score.ts` | `derivedId`, `copyIdOf`, `sourceIdOf`, `versePlaceOf` | A note's id in a later verse, its id without its verse, and its verse |
| `packages/score-parser/src/parser-core.ts` | `chooseVocalPart`, `syllableId`, `keepVerses` | What the MusicXML and MNX readers share |

## Drawing the score

| Module | Call | For |
|---|---|---|
| `packages/score-parser/src/ink.ts` | `INK`, `STAVE_INK`, `IPA_INK` | The notation's colours |
| `packages/score-parser/src/underlay-channels.ts` | `wordUnder`, `wordRunsOn`, `joinsWord` | The words, IPA, and glosses under the notes |
| `packages/score-parser/src/staff-drawing.ts` | `staffDrawing` | A drawn system: its markup, its box, its staff line, and its first word. Read these, never the markup |
| `apps/web/src/lib/score/event-ink.ts` | `ownMarks`, `marksIn`, `staffOfHit`, `glyphInk`, `glyphRise`, `drawnBox`, `drawnSpan`, `barlineOf`, `isHitRect` | A drawn note's own ink, the staff it stands on, and the barlines |
| `apps/web/src/lib/score/notation-fonts.ts` | `NOTATION_FACE` | The face the notation is set in |
| `apps/web/src/lib/score/follow-page.svelte.ts` | `followPage` | A layer that stays over a place on the page as it scrolls |
| `packages/score-parser/src/draw-underlay.ts` | `hyphenMark` | A hyphen between syllables |
| `packages/score-parser/src/primitive-marks.ts` | `primitiveMark` | Marks drawn without the music font |
| `packages/score-parser/src/barline-geometry.ts` | `closingBarlineStrokes` | The final barline |
| `packages/score-parser/src/smufl-metadata.ts` | `accidentalClearance` | Room for an accidental |

## Words and text

| Module | Call | For |
|---|---|---|
| `apps/web/src/lib/phrasing.ts` | `fill`, `fillSlots`, `fillMarks`, `joinList`, `deBefore` | Filling a sentence and joining a list, in both languages |
| `apps/web/src/lib/text-diff.ts` | `wordKey` | The key of a word in the text |
| `apps/web/src/lib/score/slot-queue.ts` | `slotKey`, `pairingFromSlot` | The key of a syllable, and the record of a seated one. `pairings.ts` is the door to it, and to `melisma-runs.ts`, `drawn-underlay.ts`, and `shift-lyrics.ts` |
| `apps/web/src/lib/stress-source.ts` | `STRESS_SOURCES`, `USER_STRESS_SOURCES`, `MARKED_STRESS_SOURCES` | Where a word's stress came from |
| `packages/dictionary/src/word-marks.ts` | `stripMarks`, `stripDashes`, `isMark`, `endsInMark`, `TRAILING_MARKS` | The punctuation around a word |
| `apps/web/src/lib/clitic-merge.ts` | `joinProclitic`, `joinEnclitic` | Joining «в» or «же» to its neighbour |
| `apps/web/src/lib/text/syntactic-break-unit.ts` | `unitEnd` | Which words lean on a neighbour |
| `apps/web/src/lib/text/gloss-survival.ts` | `glossAnchorForm`, `glossesStillAt` | Comparing words without case or ё |
| `apps/web/src/lib/text/break-glue.ts` | `NBSP` | The no-break space |
| `apps/web/src/lib/error-message.ts` | `messageOf` | The words of any error |
| `apps/web/src/lib/device-store.ts` | `recall`, `remember`, `browserStore` | What this device remembers between visits, where storage may refuse |
| `apps/web/src/lib/portal.ts` | `portal` | Moving a layer to the end of the page, clear of what holds it |
| `apps/web/src/lib/input-modality.ts` | `TAP_FLOOR_PX`, `watchCoarsePointer` | The least size a finger can press, and whether a finger is in use |

## Corrections, scans, and the voice

| Module | Call | For |
|---|---|---|
| `apps/web/src/lib/score/correction.ts` | `withField` | Changing one field of a correction |
| `apps/web/src/lib/score/standing.ts` | `leftTheLine`, `standingEntries` | The notes still on the line after corrections |
| `apps/web/src/lib/omr/worker-client.ts` | `workerClient` | Talking to a scan Worker |
| `apps/web/src/lib/omr/grey-page.ts` | `decodeGreyPage` | A page picture as grey pixels |
| `apps/web/src/lib/omr/first-part.ts` | `firstPartText` | The first part of a MusicXML file |
| `apps/web/src/lib/omr/misc-field.ts` | `readMiscField`, `setMiscField` | Ilya's own fields inside a MusicXML file |
| `apps/web/src/lib/voice/engine/clock.ts` | `SWEEP_MS`, `GATE_WINDOW_MS`, `MIC_FAILURES` | The recording clock |
| `apps/web/src/lib/voice/engine/mic-graph.ts` | `MicGraph` | Opening and releasing the microphone |
| `apps/web/src/lib/voice/engine/take-buffer.ts` | `TakeBuffer` | The audio that a take has kept |

## Test helpers and scripts

| Module | Call | For |
|---|---|---|
| `packages/score-parser/src/mini-xml.test-support.ts` | `parseXml` | Reading MusicXML in a test |
| `packages/score-parser/src/mnx-fixture.test-support.ts` | `mainFixture` | The MNX test score |
| `packages/score-parser/src/approval/approval.test-support.ts` | `normalizeSyllableIds`, `stableStringify` | Approval tests |
| `scripts/dictionary-manifest.mjs` | `withShards` | Writing the dictionary's file list |

One component belongs here too: `apps/web/src/lib/components/Paper/VerseSheet.svelte` draws every TEXT page.
