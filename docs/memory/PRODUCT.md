# PRODUCT — what Ilya is

Open this before forming any opinion about what Ilya should do or look like.

---

## NO HYPHENS IN IPA. Ruled by Dann 2026-12-01 02:40

**His words, transcribed as written:** *"We fdon't use hyphens in IPA"*.

**The rule.** Ilya draws no hyphen on an IPA row, anywhere and for any reason: not between the syllables of a word, not at a system's end where a word carries on, and not at the start of a Loupe measure whose syllable continues a word. Syllable division on the IPA row is carried by the spacing and by the stress marks, as the field sets it. **A proposal to put a hyphen on an IPA row is answered by this section and is not put to him again.**

**The tree already agrees, which is why this was found rather than broken.** The renderer draws its hyphens at one height, `hyphenY = cyrY - 4` (`packages/score-parser/src/staff-renderer.ts:3309`), taken from the Cyrillic baseline, so no IPA row in Ilya has ever carried one.

**Occasion.** The desk wrote a brief adding a leading hyphen to the Loupe's first syllable where it continues a word, and put it on both rows without checking either the renderer or the convention. Fable caught the tree half; Dann ruled the convention half. The lane carries the Cyrillic row alone.

## AN ERROR IS TOLERABLE IN PROPORTION TO WHAT CORRECTIONS CAN DO ABOUT IT. Ruled by Dann 2026-12-01 02:03

**His words, transcribed as written:** *"My willingness to accept error is directly proportional to the ability of Corrections to rectify it."*

**What it decides.** An error a singer can put right is a cost; an error she cannot is a defect. So the question about any reading fault is never "does Ilya ever get this wrong", it is "what can she do about it when Ilya does". **Before any work is proposed on a reading fault, say what Corrections can do about that fault today**, and rank the work by that answer and not by how wrong the reading looks.

**Its first use, the same minute it was ruled, on the three faults of 2026-12-01.** (a) Fifteen syllables sit on no note: she selects the note and taps the grey syllable (N.147, Dann 2026-09-17), so the error is rectifiable and the work is wayfinding, telling her they exist, and not the reading. (b) Three syllables carry two vowels on one note: Corrections holds no verb that divides a syllable (its lyric verbs are the melisma and the two shifts, `i18n.ts:668-670`), but the Lyrics box is editable and holds the word, measured in the running app 2026-12-01 02:0x (`readOnly` false, 466 characters, opening «Средь шумнаго бала случайно, вътревогѣмірской су еты»), so she types the space and the word's seats are then hers to redo. (c) A whole unseated word's letters are thrown away (`apps/web/src/lib/omr/underlay-words.ts:89-90`), so they are in no text on her screen; the print is, in the Loupe's aperture, so she can read them off it and type them.

**The ranking the measure gives, and it is cost and not possibility:** (a) one tap; (b) an edit in Lyrics plus that word's seats again; (c) noticing that something is absent at all, finding it on the print, and typing it. **All three are rectifiable. What separates (c) is that it is the only one she cannot see**, and an error she cannot see is one this principle cannot reach. So an absence outranks a visible fault, and the work that makes an absence visible outranks the work that prevents it. **DESK CORRECTION, 2026-12-01 02:0x:** the first wording of this paragraph said nothing in Corrections could recover the thrown-away letters, which was the desk reasoning from the code without looking at her screen, where the print sits.

**What it says about a repair, and this is the part that bites.** A repair that makes a fault LESS rectifiable is worse than the fault. Withholding a bad syllable is a repair of that kind wherever its letters then reach no text, which is why the carrier comes before the refusal.

**Occasion.** Dann stated it unprompted while the desk was weighing how hard to push on the one-vowel-per-note refusal. Transcribed by the desk; his to amend.

## Why Ilya exists: a legacy others can build on. Stated by Dann 2026-09-17

**His words:** *"This is my legacy. I want it to be good, to be useful, and to help
future folks innovate to other language bases."*

Three tests for any choice, in his order: is it good, is it useful, and does it
leave a path for someone building the same thing for another language.

**What the tree says today, read 2026-09-17:** the licence is MIT (`LICENSE:1`).
`CONTRIBUTING.md:9` closes Ilya itself to any phonological authority but
Grayson's, which is right for Ilya, and says nothing about how to build a sibling
for another language. Which parts of the tree are Russian-specific and which
would carry over is NOT ESTABLISHED. **Not release work** under the freeze rule;
caught in `INBOX.md` for after 2026-10-30.

---

## Ilya is already public. Stated by Dann 2026-09-16

**His words:** *"a first public Ilya already exists and has been available since
January. We are working on its next iteration."*

The work on branch `Shane` is the NEXT iteration of a public tool. **"The release"
in any file here means shipping that iteration, never a first release.** The desk
called it "a first public Ilya" on 2026-09-16, copying `STATE.md`, and he had to
correct it.

---

## Ilya reads the text AND the singer. Added 2026-09-16 after Dann caught the omission

**Why this section exists:** on 2026-09-16 the desk summarized Ilya from the
section after this one and left out the voice profile entirely, because that
section does not mention it. Dann asked whether that was a reasonable omission. It
was not.

**The two halves:**

1. **The text.** Ilya transcribes Russian into IPA in Grayson's ten vowels, sets
   the syllables under the notes, and prints a study page.
2. **The singer.** Through the device's microphone, the calibration wizard (named
   "Your Resonances" for the singer, `apps/web/src/lib/voice/CalibrationWizard.svelte:2-4`)
   records the singer sustaining each vowel over a fixed 3.0 s arc (`:13`), from
   live audio (`:22-24`), and keeps a profile per named voice (`:33-35`). The
   measured formants give an fR1 per vowel
   (`buildVoiceProfileSnapshot` in `apps/web/src/lib/analysis/analyze-score-adapter.ts`).

**Markup and Insights join them.** Dann's words, 2026-09-16: *"Ilya performs transcriptions
automatically whener text is input, and it only uses Grayson's ten-vowel schema.
This is the data that interfaces with the user's formant profile and range
data."*

**Who says what. Corrected by Dann 2026-09-16:** *"Markup reports what that
shows, and Insights offers helpful advice for the user."* **Markup** (the ruled
name for Score markup) reports the crossing on the page. **Insights** offers the
singer helpful advice, as insight and not intervention (section of that name).
The desk had first given the reporting job to Insights.

**So a summary of Ilya that names only the text half is wrong.** The desk wrote
the description in this section from the code (DESK DEFAULT, 2026-09-16); the
quotation is Dann's.

---

## Once there is data to process, Ilya processes it. Stated by Dann 2026-09-16

**His words:** *"once there is data to process, Ilya should process it."* And, on
removing **Continue to analysis** and **Transcribe and fit**: *"By getting rid of
the two buttons I think we are establishing Ilya's robust response and I like
that very much, the appearance of instantaneity."*

**The default:** text transcribes when it arrives, a score draws when it is
dropped, and a poem and a melody are paired as soon as both exist, in either
order. No button stands between the singer's material and the result. **The
condition for departing from it:** Ilya still stops to ask where it needs an
answer only the singer has (a picture's clef and key), or before it would
destroy the singer's own work (the replace dialog).

**This supersedes** his ruling of 2026-09-07 that the Transcribe button "keeps its
explicit act", and it leaves the drawer grammar's filled-pill row (section "The
drawer grammar and the path") without **Transcribe and fit**; the Input surface
now has no primary pill.

---

## What Ilya produces. SETTLED. Do not reopen

**A study edition whose paper is a GUI.**

- **Transcribe owns every text operation. Fit owns every notation operation.**
- Verse 1 only.
- **Fit reads ONE line, never the harmony.**
- Desktop keeps WYSIWYG. Portrait mobile does not. **Rotating is the mode switch on
  both.**
- **The portrait scroll is never printed. Print renders the paper.**
- **Portrait treatment C, ruled 2026-08-18.** Portrait's arrival view is the
  fitted true page (whole, shadowed, owning its header block and colophon; the
  attribution lives in that colophon). One tap enters a **reading aid** that
  wears no paper dress and is labelled as an aid; one tap returns. The
  "designed for desktop" interstitial is retired. Rotation stays the mode
  switch. Record: `docs/sessions/fable-gui-session-record_2026-08-18.md`.
- **DRAWER MANIPULATES. PAGE DISPLAYS AND PRINTS.**
- **THE NOTES NEVER MOVE; THE SYLLABLES SLIDE ALONG THEM.** Ruled by Dann,
  2026-08-13, adopting Finale's grammar. The engraving is the composer's and
  is never a function of the text. This is why the pairing is a correction
  layer keyed by event id and never writes to `ParsedScore`, and it is why
  every Shift Lyrics operation is a permutation of a map: free to undo, and
  testable without a browser.

  **AMENDED 2026-09-14 BY DANN, and the amendment is load-bearing.** His
  words: *"Sometimes I want the notes to move to accommodate legibility in the
  text underlay. The engraving is not the composer's; it is a highly edited
  aspect of the musico-textual object that is subject to our scholarly
  intervention. We can freely rearrange the page layout and measure
  distribution to accommodate legibility and logic. We don't want to interfere
  with these elements without justification."*

  **So page layout, measure distribution, and horizontal spacing are editorial
  and may be changed for legibility. The standard is justification, not
  prohibition.** What the 2026-08-13 ruling still carries is the mechanism it
  was written to explain: the pairing remains a correction layer keyed by
  event id and never writes to `ParsedScore`.

  **Do not quote the 2026-08-13 sentence as a wall.** Dann's words the same
  night: *"this is why I hate these absolute edicts as rulings."*

  **AGENCY IS ITSELF THE JUSTIFICATION. Ruled by Dann 2026-09-14, closing the
  question the amendment above opens.** His words: *"the standard for the
  respacing is your eye, not merely correctness, and that is enough
  justification. We are giving the user agency."* And, on the layout control
  he numbered as N.115: *"you could achieve some unholy collisions that way,
  but that was part of offering the user control."*

  So where a layout intervention is the singer's own act, the justification
  the amendment asks for is the act itself. **Ilya does not refuse it, does not
  mark it, and does not ask.** The no-unsure-mark rule of CONTRACT §6 applies
  here as it does everywhere else.

The portrait HTML scroll is an accommodation to a phone's form factor. In Dann's
words: *"Let's not confuse our GUIs with the actual musico-textual object."*

---

## The tabs

**NAMES CORRECTED 2026-09-21, transcribed from Dann's ratification of 2026-09-13 and
built in `5f7be82`.** This table had read `Transcribe · Fit · Learn · Guide` since it was
written, which was three names out of date and named a Fit tab that does not exist.

| tab | French | what it is |
|---|---|---|
| **Text** | « Texte » | Russian text to Grayson-faithful IPA. Photographed Cyrillic text ships too, via tesseract.js. |
| **Markup** | « Annotation » | The score carrying the singer's words and marks. Wire id `markup` (`shane` before N.174, still read by `restoreSurface`). |
| **Insights** | « Aperçus » | Does this piece suit my voice? Forecasts, never declares. |
| **Learn** | « Leçons » | Seven sections, Grayson throughout. Shipped. |
| **Guide** | « Guide » | How to use it, and why it chose that. |

**The drawer band is `Voice` / « Voix »** (N.150, ruled 2026-09-20 and ratified by Dann on
screen). **`Melody` / « Mélodie » was ratified 2026-09-13 and never built**; the newer
ruling stands and nothing should build Melody.

**Fit is the tool's name, not a tab.** Ruled by Dann 2026-07-13, invariant in French, and
restated as current at `i18n.ts:115`. It folded into Voice and Markup, so a string sending
a singer *to* Fit is wrong while a string saying Fit measures their voice is not.
**AMENDED BY N.174, 2026-09-27:** the code no longer names Fit; `i18n.ts` keeps this
ruling as history. The Guide's shown "Fit" headings are N.154's, owed to Dann.

**THE TAB PADDING IS ONE VALUE AT EVERY WIDTH. Ratified by Dann 2026-09-21** when he asked
*"We will have consistenct etween desktop and miobile, right?"* and accepted that it is.
`.pair-member`'s `padding: 0.3rem 0.5rem` sits in `DeskHead.svelte`'s base rule and **no
media query may narrow it per breakpoint.** At a 390 px viewport the 0.5 rem is what makes
French fit at all: at the previous 0.7 rem the French pair ran 4.31 px over a 342 px head,
and before the rename it overflowed by 107 px with `Insights` clipped off the screen
entirely. **The padding is load-bearing, not cosmetic.**

---

## Closed and not to be reopened

- The mobile-versus-desktop asymmetry.
- The portrait attribution.
- Three desks.
- Full-ink.
- The 44 px handle.
- The boxed pair.
- **That print renders the paper.**
- **A mark on the page saying Ilya is unsure.** Struck in E.47. A mark that appears
  on everything says nothing, and a misplaced syllable is something Dann can see.
- **MIDI. RULED OUT BY DANN 2026-10-01 01:25:** *"We remove MIDI from the app entirely. NO beta, no further development."* Supersedes N.58's deferral to future development (2026-08-21) and the tracker's "PDF, photograph, and MIDI stay in it." Ilya never read MIDI files: it detects one and refuses it with `upload.err.midi` (`ScoreUploader.svelte:831-832`). **DESK DEFAULT:** that refusal stays, so a singer who drops a MIDI file is told why and what to export instead. MIDI note numbers used for pitch inside the analysis are not the file format and are untouched.

---

## Ten vowels, Grayson's, and no others. Ruled by Dann, restated 2026-09-16

**Ilya works in Grayson's ten prescriptive sung vowels and meets no other vowel.** Dann's words, 2026-09-16: *"Ilya will never encounter [ɔ] because it is not one of the ten prescriptive vowel targets devised by Grayson. Ilya is constrained to Grayson's ten-vowel schema, and will only ever encounter these ten vowels and no others."* The set is `VOWELS` in `apps/web/src/lib/voice/engine/types.ts:26`. The vowel resolver drops any other glyph (`vowel-resolver.ts:105-116`, `:314`).

**He had to say this twice.** On 2026-09-16 the desk wrote that an [ɔ] advice case "can never fire on a Russian score", as if that were a finding. It is the design. **How it holds, in Dann's words, 2026-09-16:** *"Ilya performs transcriptions automatically whener text is input, and it only uses Grayson's ten-vowel schema. This is the data that interfaces with the user's formant profile and range data."* So no later stage needs its own guard. This changes only if Dann changes the schema.

**Why the glyph for Russian stressed <o> is [o]:** Grayson, *Russian Lyric Diction* (2012), Appendix K, "The Story of /o/", pp. 359 to 397. On pp. 395 to 396 he describes Russian /o/ as a fusion vowel: the lips and back of the tongue form a closed /o/, and the front of the tongue shapes an open /ɔ/. On pp. 396 to 397 he chooses [o], because in his view the [ɔ] symbol makes singers widen the lip rounding far too much. He names the compromise: a singer may not lower the tongue enough to sound authentically Russian, and erring too closed is better than too open. On p. 397 he adds the concession: /o/ is mono-phonemic in Russian, so a singer may shape it rounder or less round, and with a higher or lower tongue, for tone, as long as it stays somewhat rounded and does not sound like /ɑ/. The extremes of the range open up, and the highest notes are often sung essentially as /ɑ/ by singers of any nationality. Read by the desk 2026-09-16 from the text layer, where the IPA font is keyboard-mapped; the /ɑ/ reading of p. 397 matches a rendered read of 2026-07-21 (`claude/sonnet-memo-grayson-boa-cover-sourcing_2026-07-21.md`).

## What Insights is for. Ruled by Dann 2026-09-23 14:54, REVISED BY HIM 16:14

**THE CURRENT STATEMENT, his words, 2026-09-23 16:13, ratified 16:14:**

> *"Insights combines Ilya's strengths (the diction values that the Text tab supplies, the acoustic points of turning that Markup shows, and the declared range, passaggi, and sampled vowel resonances provided through the singer's intake process) to assess how well the singer is likely to negotiate a Russian piece as written. Insights forecasts how a voice will likely meet the pitches, vowels, and dynamics of a score. This allows Insights to offer judicious advice such as favourable transpositions if they exist. Every piece of advice is grounded in the literature of the field, or in a reasoned extension of it that shows its steps. The teacher's informed ear always has the last word."*

**Three omissions are deliberate, his rulings of 16:14.** (1) "Never declares a verdict" is out of the statement: *"I have alwasy hated that line and I am glad it is gone."* The desk's reading, not ruled: the principle survives in "forecasts" and "likely"; only the line is gone. (2) Time is out of the statement, not out of the work: *"It does not dissipate as a contributing concept, I just don't think it mneeds mention here."* (3) "A voice" and "a score" are generic on purpose: *"we're trying to have any singer situate themselves as our user."* Drafted over five rounds; the desk offered wording at each, and the final text is his.

**The superseded 14:54 statement, kept for the record.** The desk offered a draft assembled from his earlier rulings; he rewrote it, and this text is his:

> *"Insights can help a singer to evaluate how [a] Russian piece suits their own measured voice: what the piece will ask of them and how well they are likely to negotiate its demands. Insights can forecast from the user's declared range, passaggi, and sampled vowel resonances to offer advice (including favourable transpositions), but it never declares a verdict. While every piece of advice from Insights is grounded in the literature of the field, the teacher's informed ear has the last word."*

The bracketed article is the desk's, added for grammar. **Who offered what:** the draft was the desk's; the wording and the two additions (how well the singer is likely to negotiate the demands, and favourable transpositions) are his.

**What it replaces.** It supersedes the research plan's scope of 2026-09-15, "Triggers: vowel plus pitch" (`~/Documents/Voice Pedagogy Library/Insights Research/Insights-Research-Plan.md`, decision 1). Vowel plus pitch is now one of the demands Insights forecasts, beside tessitura and passaggio share, phonation time, leaps, phrase length, and dynamics (dynamics added by Dann 2026-09-23 14:50). The rulings below it stand: no voice type named (plan ruling 10, 2026-09-16), insight and not intervention, cited advice only, no belting.

**The collection map it drives:** `~/Documents/Voice Pedagogy Library/Insights Research/insights-backbone-map_r1_2026-09-23.md`.

## How Insights reads a score: the frame. Ratified by Dann 2026-09-23 16:24

> Every note of a score fixes three things: a pitch, a vowel, and a dynamic. Reid treats these as the singer's only usable control factors: change one, and the others must accommodate. Insights reads these three as the composer set them, note by note, and forecasts what each combination asks of the singer's voice, acoustically and in registration. Where the literature supports it, that forecast becomes actionable advice.

**Who offered what.** Reid's triad as the frame is Dann's idea (2026-09-23 14:56), and so is dynamics as a full member of it (15:44). The wording was drafted jointly over five rounds; the final text is the desk's revision of his sentence, which he ratified. Reid is cited as pedagogy, not voice science (Dann, 15:53), through Howell 2025 pp. 180 to 182 until his own pages are read. **Held for element 4, the voice of the advice:** what advice may address, and that the singer's latitude differs across pitch, vowel, and dynamic (the dynamic is the composer's). Struck from the frame by Dann 16:17 and 16:21, not rejected.

## How Insights works: the chain. Ratified by Dann 2026-09-23 17:15. An internal document

> Insights works on its own from three stores: an inventory of facts from the literature, a set of principles that govern what it says, and a store of connections, each linking a condition in the score and the singer's voice to an observation. It assumes that the singer's goal is to perform confidently, expressively, and sustainably, and any observation's relevance is tied to these goals. An observation appears only when this singer's voice and this score meet a connection's condition; a fact that is true but does not touch this voice or this piece stays silent. A few relevant observations serve the singer better than an onslaught data dump that is merely true. Insights identifies its sources, and ranks how strong the evidence behind an observation is, separately from what it advises. Where a connection joins what separate authors say, or reasons past what any of them states, its steps are articulated, and Dann vets it once, before it enters the store. Each value that a connection reads is marked by its origin: sung, derived, or generic. The singer can see every term that produced an observation.

**Who offered what.** The three stores, autonomy, the relevance gate, and the singer's goal are Dann's (16:46 to 16:53; "sustainably" his, 16:53). Ranking evidence separately from advice and the few-over-many sentence came from the desk's precedent survey (`~/Documents/Voice Pedagogy Library/Insights Research/_synthesis/memo-sonnet-precedents_r1_2026-09-23.md`: GRADE, and clinical alert fatigue); the final text is his. "Dann vets it once" means at design time, never at runtime.

**Ranking sources when they disagree. Dann 2026-09-23 17:13, ratified with the desk's nuance 17:15.** Sources are weighed by provenance, peer review and institutional affiliation, veracity, and place on the timeline. **Default:** newer work outranks older. **Condition for departing:** not when the newer work misreads the older. Disagreement between sources is tension in the literature, not a flaw (restating the 2026-09-16 ruling that a difference is shown to the singer as information).

**Sung, derived, generic** mark the origin of the singer's own values, mainly fR1 per vowel: sung is measured from the singer's recording; derived is calculated from their other vowels (`engine/derivations.ts`); generic is Bozeman's value standing in until the singer samples that vowel (2026-09-16, research plan rulings 8 and 12). Plainer words for the screen, such as measured, calculated, estimated, are a later question.

**Settled the same session:** a misread score is corrected by the singer in the Loupe, and a picture-read score already carries a warning (`i18n.ts:902`). The fact store records what authors say, not the underlying principles, so it keeps dates and editions (Dann: "Platonic reflections change but the underlying principles don't").

## How Insights speaks: the voice of the advice. Ratified by Dann 2026-09-23 17:21

> Insights says what the music allows and what tends to help, never what the singer must do. Its model is Dann's own sentence: "This leap can be exploited to camouflage the timbral differences between these two pitch/vowel combinations." A hazard is forecast together with what helps; an opportunity is named together with what it allows. Advice concerns pitch, vowel, or dynamic, and the singer's latitude differs with each: a transposition moves the whole piece, a vowel may lean toward a neighbour, and a dynamic belongs to the composer, so advice concerns how to meet it. A vowel Insights names is a target reached with subtlety, never a substitute for the one Grayson prescribes. Where sources differ, Insights says so. It writes for a receptive singer, in plain words current in the field, in both of Canada's official languages. Insights offers the insight and its citation, not the lesson behind it; the reasoning lives in the connection, and a singer who wants the acoustics can follow the citation, or turn to Learn.

**ITS AUTHORIAL VOICE. Stated by Dann 2026-09-23 17:28:** *"I want it to sound like me. friendly, Calm Authority. Approchable, critiquable."* So Insights reads as Dann would say it to a student: friendly and approachable, with the calm authority of Ilya's design philosophy ("Calm Authority", `GuideContent.svelte:516`), and open to challenge, which its visible sources make possible. His words; the desk's gloss of "critiquable" (open to challenge because every claim shows its source) is a DESK reading.

**Added 17:25, ratified by Dann:** the last sentence (the desk's wording, his idea at 17:24: *"people are coming to Insights for insights! Not for a pedagogy or acoustic lesson"*). His condition: advice must be *"unassailably traceable"*. **DESK DEFAULT on how:** the reasoning is stored as data in each connection record (its causal chain and the fact rows it rests on, each with source, page, and quotation), not only as code comments, so the trail from observation to page survives any rewrite of the code and could be shown later.

**Who offered what.** The wording is the desk's, gathered from his rulings of 2026-08-07, 2026-09-16, 2026-09-22, and 2026-09-23 (15:53, the two registers); the model sentence is his (00:43); he ratified the whole, including the latitude sentence he had struck from the frame at 16:17 as out of place there.

## How Insights stays trustworthy. Ratified by Dann 2026-09-23 17:26

> Before a connection enters the store, it is tested against known answers: it must fire where the literature and Dann's own analyses say it should, and stay silent where they say it should not. The first known answers are the sixteen songs analysed for one measured voice in Mitton (2020). A treble voice follows, so the tests do not share Dann's blind spots. Each fact carries its date and edition. When a fact is revised, every connection that rests on it is found and rechecked before Insights uses it again. Insights also keeps count of how many observations a typical piece produces; if they multiply past usefulness, the connections are tightened.

**Who offered what.** The wording is the desk's; the gaps it answers came from the desk's precedent survey and Dann's replies of 17:13. **Open, not ruled:** which treble voice (nearest candidate on record: Godin's measured soprano profile, Godin and Howell 2015 poster, per `claude/fit-acoustic-framework_2026-07-20.md` §2); the number behind "past usefulness", set once real scores run.

**THE FIVE ELEMENTS ARE COMPLETE, 2026-09-23:** purpose ("What Insights is for"), frame ("How Insights reads a score"), chain ("How Insights works"), voice ("How Insights speaks"), and trust (this section). The working draft they replace is `~/Documents/Voice Pedagogy Library/Insights Research/insights-principles_working_r1_2026-09-23.md`.

## Universal relations, individual values. The principle ratified by Dann 2026-09-23 20:49; the three kinds of claim are a DESK DEFAULT

> The universal things are relations, not values. The physics that links pitch, vowel, and dynamic to what a voice does holds for every singer: the turn where 2fo passes fR1, about 6 to 9 dB for each doubling of lung pressure (Titze 2013, p. 191), harmonics as whole multiples of fo. The values those relations act on belong to one body: where each vowel's fR1 sits, where the passaggi fall, what a forte costs. Insights therefore makes three kinds of claim, strongest first: (1) a universal relation applied to this singer's own measured values; (2) a trend widely reported whose size varies from singer to singer, stated as a direction, never as a number for this singer; (3) nothing, where neither exists.

**Who offered what.** The idea is Dann's (20:47 to 20:48): individual morphology means "trends and widely applicable generalizations as opposed to universally quantifiable touchstones." The sentence "The universal things are relations, not values" and the three kinds of claim are the desk's wording; he ratified the sentence at 20:49 (*"Correct!"*). **Condition for departing:** a relation shown to vary between singers is demoted to a trend.

**What it means for dynamics.** A marked dynamic is relative to the singer and the piece, never a decibel value, so Insights forecasts dynamics as direction (louder costs more pressure, and more at higher pitch: Cleveland 1992 p. 25; Titze 2013 p. 191). Absolute figures would need the singer's own voice range profile (Titze and Maxfield 2021); whether Ilya's microphone can measure one is NOT ESTABLISHED.

## No faults, no diagnosis: coordination is assessed. Ruled by Dann 2026-09-23 22:39

Dann's words: *"I absolutely reject the label "faults" and the verb "diagnose". There are no faults, just optimal and less optimal coordination, and I adopt the attitude of the Ontario College of Registered Massage Therapists in reserving "diagnosis" for the legitimate certified medical profession, not voice teaching which at best is para-medical. We do not diagnose: we assess."*

**The default:** Insights, its copy in both languages, and the desk's own records say "optimal" and "less optimal coordination", and "assess" or "assessment". Never "fault", "flaw", "diagnose", or "diagnosis". **Condition for departing:** a source's own words, quoted verbatim and attributed to that author (for example McKinney's title and terms), which stay as written in `quote` fields and citations.

**Who offered what.** The ruling and its wording are Dann's. It sits beside "Insights gives insight, not intervention" (2026-09-16) and "How Insights speaks" (2026-09-23 17:21).

## Ilya serves every voice; Dann is the exemplar for basses. Ruled by Dann 2026-09-24 00:34

Dann's words: *"Ilya will serve all voice types. I'm happy to be the exemplar for basses with the caveat that we need to heartily account for the issues faced by all of the other voice types as well... Ilya isn't about serving me specifically. It is about becoming an asset to the singing community at large."* And, 00:22: outside his own low male voice he leans on the literature.

**The default:** every connection is written for any voice, against the singer's own declared passaggi and measured resonances; Dann's values appear only as one worked example. Known-answer tests run across six test voices (bass, baritone, tenor, contralto, mezzo, soprano) built from the literature (DESK DEFAULT for the six, 00:36), never shown to a singer as labels. **Condition for departing:** none stated.

## A singer-specific claim is a template, and every populated sentence is checked. Ruled by Dann 2026-09-24 00:36 and 00:38

Dann's words: *"We can only declare this ... if it applies exactly to the singer being addressed ... as code it should be algebraic and populated by the singer's specific values as they relate to the source in the literature."* And: *"It will be tempting to dumbly populate these kinds of conditional template sentences with values and call it a day. That is insufficient. After such a statement is populated, the sentence itself must be evaluated to be plausible against the core source claim."*

**The default:** each clause is computed from this singer's values and appears only when its own test holds; wording follows the value's origin (sung: stated; derived or generic: "likely", or the clause is dropped). After population, before display, three checks (the desk's proposal, 00:38): (1) scope, the populated case lies inside the conditions under which the source observed the relation (voice, pitch region, vowel class, register, loudness), else suppressed or marked as outside what the source studied; (2) sense, values agree with the words and with human physiology, and no clause contradicts another (the N.164 failure); (3) cross-check, no two observations on the same note or phrase tell the singer opposite things; where sources differ, that is shown as information. Thresholds such as "a harmonic sits on a resonance" are build defaults until a source sets them, and are marked so.

**Who offered what.** The rulings and their words are Dann's; the three-check structure and the six test voices are the desk's proposals. **Dann ratified the direction 2026-09-24 00:40:** *"I like the direction you plan... This makes me feel much more comfortable using constructs borrowed from the literature but personalized to the user's values."* The working method is in `~/Documents/Voice Pedagogy Library/Insights Research/plan-intake_r1_2026-09-23.md`, "Revision, 2026-09-24 00:45".

**Why it matters, Dann's sentence, 00:42** (his revision of a desk sentence): *"Staying faithful to what the field actually knows, while fitting it to one singer's body as they attempt to negotiate the technical demands of specific Russian vocal repertoire, is what makes Insights worth trusting."*

## What Ilya is for, and why a data dump defeats it. Stated by Dann 2026-09-24 22:35

His words, verbatim:

> *"Ilya's purpose is not to self-perpetuate Ilya. Ilya's purpose is to meet the needs of the singers who want to sing Russian vocal repertoire. Ilya eliminates the language barrier with its transcriptions. Ilya curates potential technical hurdles not in general terms, but in personalized bespoke terms since Ilya intakes the user's formant profile and applies it against the piece under examination. Then Ilya makes suggestions (anything from this looks like a great fit for you, to this should be perfect for you transposed down/up x steps, to this song's range is too wide for you to accommodate from the information you provided, and everything in between) that help the user locate, learn, and negotiate Russian vocal repertoire. These purposes are undermined when we data dump."*

Two typing slips are corrected in the quotation ("great fit", "everything in between"); nothing else is changed.

**The method that follows from it, ruled by Dann 22:35 ("God yes: Start from the problems singers actually bring!"):** an Insights connection starts from a problem singers actually bring, as the pedagogy literature records it (Miller, McKinney, Reid and their kind), then finds where Ilya can detect that problem's conditions in a score for this singer's voice. The acoustic sources come last, as explanation and support. It reverses the method used until 2026-09-24, which started from an acoustic event and looked for a reason to care. **Who offered what:** the reversal was Dann's observation at 22:24 (*"Miller and McKinney and Reid's content all responds nicely to 'why should I care' as a singer"*); the desk named it as a method, and he ratified it.

## Every observation answers "why should I care?" Ruled by Dann 2026-09-24 22:19 to 22:23

**The filter.** Every line Insights shows answers the singer's question "why should I care?" in plain words, in one of two forms:

- **Something to try:** a cited adjustment for this note that helps the singer sing more expressively with less effort.
- **Notice this:** an occasional line, marked as information and never as a veiled intervention, naming a real acoustic effect on this note together with what it means for the singer's sound or effort.

A comment that cannot say why the singer should care stays silent.

**"Why should I care?" is the desk's test, never the singer's text. Dann, 2026-09-25 02:41:** *"Let's not be so transparent as to allow 'Why should you care' into user-facing communication, though, ok?"* The reason is built into the comment's wording; the phrase itself never appears on screen, in either language.

**Dann's words.** 22:17: *"I am not interested in Ilya trying to sell the value of acoustic voice pedagogy. I am interested in gleaning the useful bits from acoustic voice pedagogy that lead to effective interventions and actionable adjustments the singer can experiment with to help them sing more expressively with less effort."* 22:19: *"I am in favour of an occasional 'notice this'-type commentary if an acoustic property or process is interesting. But it should be flagged as enlightening information, not a veiled pedagogical intervention... I'm not interested in weighing down our sophisticated app with AI filler."* 22:21, correcting the desk's narrower test (that the singer must be able to hear or feel the effect): an imperceptible fact *"might actually be of interest IF WE CAN ARTICULATE WHY THEY SHOULD CARE."*

**Where "why should I care" usually comes from, Dann 22:23:** *"because the note is so high, or this note usually feels great on x vowel but y vowel makes it more of a challenge and this modification should help (or paying special attention to preserving the vocal tract shape without changing should help, either is possible)."* So the usual reasons are extremity, and contrast between vowels on the same pitch; and the helpful response may be a modification or a deliberately preserved vocal tract shape, whichever a source supports.

**What prompted it.** Fable's P1a draft of 2026-09-24 (`~/Documents/Voice Pedagogy Library/Insights Research/_synthesis/draft-p1a_r1_2026-09-24.md`) commented on Dann's [o] on D♭4, a note with no difficulty to address, and would have implied an intervention where none was needed.

**Who offered what.** The need, the two forms, the "why should I care" correction, and the reasons are Dann's. The wording of the filter is the desk's, ratified by his "Right!" at 22:23. It applies "How Insights speaks" (2026-09-23 17:21) rather than replacing it.

## INSIGHTS ADVISES WHERE A SOURCE SUPPORTS IT. Stated by Dann 2026-09-16 as "insight, not intervention"; AMENDED BY HIM 2026-09-23 at 00:49 and again at 15:53. THE AMENDMENTS GOVERN

**Read this paragraph before quoting anything below it.** The current rule is the one in this heading: **INSIGHTS advises wherever a source supports it, and every piece of advice carries its attribution on its face. No source, no advice.** Dann's own words of 2026-11-23 21:22, transcribed as written: *"We went to great pains to construct a pedagogical commentary that triggers under certain contitions. That aspect of the toll offers advice."* The tree agrees: `apps/web/src/lib/analysis/advice-resolver.ts:1-2` calls itself the analysis's prescriptive layer and populates `vowelModification` on every event a sourced advice case matches, and `apps/web/src/lib/analysis/gates.ts:1-20` is N.173's curation, whose own words are that the box points out what may need coaching.

**Why this heading was rewritten, 2026-11-23 21:2x.** The heading read "Insights gives insight, not intervention", which is the 2026-09-16 wording that Dann himself retired twice in September, inside this very section. A desk grepping headings therefore found a prohibition that had not been in force for two months and put it to him as a standing constraint on what he was building. **A heading that contradicts its own section is a trap, and the fault was the heading, not the reader of it.** Tether 17 exists for this: a ruling is a source, not law, and what amended it is checked before it is quoted.

A vowel an Insight names is a conceptual target, reached with subtlety, and the teacher's informed ear decides. Dann's words: *"The informed ear of a teacher should be the decising factor, and obviously that lies beyond Ilya's capabilities. We are not looking for Insights to replace informed pedagogical intervention. we are looking for Insights to provide.... insght."* A named target may be any vowel on Jones's quadrilateral, not only Grayson's ten, because the prescription follows Grayson and the performance does not have to. Record: `~/Documents/Voice Pedagogy Library/Insights Research/_synthesis/review-01b.md` S3.

**AMENDED BY DANN 2026-09-23 00:49: CITED ADVICE IS ALLOWED.** His words: *"It is justifiable for Insights to offer cited advice where the literature supports it. We do not want one baseless claim in Ilya. Users (singers) are wildly opinionated, and many users will feel challenged by what Ilya offers in Insights. We prepare for this with unassailable attribution whenever Ilya offers advice."* **The default is now:** Insights may advise where a source supports it, and every piece of advice carries its attribution on its face. **The condition for departing from it:** no source, no advice. The 2026-09-16 principle that the teacher's informed ear decides is not revoked by this amendment. Model register, his sentence of 2026-09-23 00:43: *"This leap can be exploited to camouflage the timbral differences between these two pitch/vowel combinations."* Record: `../sessions/method-leaps_r1_2026-09-22.md`, addenda 5 to 7.

**AMENDED BY DANN 2026-09-23 15:53: THE HAZARD-ONLY RULE IS RETIRED.** The rule of 2026-07-20 (`claude/fit-acoustic-framework_2026-07-20.md` §4) emitted advice only on a genuine hazard. **The default now:** Insights advises wherever a source supports it, in two registers. A hazard is forecast with what helps; an opportunity is named with what it allows. Neither treats expression as a fault. **The condition for departing from it:** no source, no advice. Who offered what: the two-register wording is the desk's; the retirement is his. His words: *"whatever I was afraid of by installiung this prohibition is well and truly in our rearview mirror by now."*

## No belting. Ruled by Dann 2026-09-16

Ilya gives no belting advice. Dann's words: *"No belting voice, this is not a colour that is recruited for classical vocal rep."* A default for classical repertoire. It would change only if Ilya served repertoire that recruits the colour.

---

## The turning layer. Ruled by Dann 2026-09-02

A turning pitch marks where the voice turns, not how long it stays. It has a
pitch and nothing else, so it carries no stem, no flag, no beam, and no dot,
ever. Its whole extent is an accidental and a head, which Dann calls a
"biglyph" against the sung note's "triglyph" of accidental, head, and dots.
Each is a semantic unit; no mark from one may sit inside the other. A turning pitch is a property of the vowel that corresponds to the note it
follows (his words, 2026-09-02); that
relation is semantic, and the page shows it by proximity: a displaced
turning unit sits close after its parent and visibly further from what
follows (his ruling, 2026-09-02). At a
unison or a second the turning unit is always displaced to the right of the
sung unit, never left; at a third or more it aligns vertically. This departs
from Gould 103 on purpose; his words: "I realize this may be at odds with
Gould, but I find this acceptable for our purposes." Built under N.106.

## Ilya does the correct work up front. Ruled by Dann 2026-09-15

**His words:** *"This is also why we invested so much energy in creating controls
for the user to correct such errors. The infrastructure is already in place. I just
want Ilya to do the correct work up front; to my mind this reinforces user
confidence in Ilya rather than undermining it while requiring manual
intervention."*

**THE CORRECTION SURFACE IS A SAFETY NET, NOT THE PLAN.** Ilya already tells the
singer that its placements are proposals, and it already gives them the means to
change every one. **That is not a licence to propose badly.** A singer who has to
repair the same class of error on every score learns that Ilya does not understand
the music, and no amount of correctability buys that back.

**HOW TO APPLY IT.** Where Ilya can know the right answer from the score, it does
the right thing rather than proposing a plausible one and relying on the
correction path. **A rule Ilya can read out of the notation is not a matter of
taste and should not be delegated to the singer.** Where Ilya genuinely cannot
know, it proposes, says so once, and leaves the controls to hand.

**What prompted it, 2026-09-15:** N.142, where Ilya seats syllables on tied
continuations because it counts noteheads rather than reading ties. The controls to
fix that by hand already exist. Dann's point is that they should not be needed.

## The page and the loupe answer to different things. Ruled by Dann 2026-09-15

**His words, and they are the principle:** *"I can accept that a measure in the
Loupe could be drawn differently to accommodate our requirements while its
counterpart on the page obeys the page's music spacing and layout. That seems
proper and good to me. The page needs to serve the demands of the piece, while
the Loupe needs to juggle the vagaries of the individual measure."*

**THE PAGE SERVES THE PIECE.** Its spacing, its measure distribution and its
system breaks answer to the whole work. They are editorial and may be changed with
justification (his ruling of 2026-09-14, recorded above), but they are changed for
the sake of the piece.

**THE LOUPE SERVES ONE MEASURE.** It may space that measure differently from the
page, to make the measure readable and to make Ilya's own marks fit around it.

**WHAT THIS GIVES UP, recorded so the trade is on its face.** The loupe is
currently a CROP of the page's SVG, which guarantees that what the singer examines
is exactly what prints. **Where the loupe re-spaces, that guarantee goes.** Dann
ruled it knowing that; the desk had argued the other way, treating the guarantee
as the thing to protect, and his division of labour is the better account: two
jobs, two drawings.

**IT IS PERMISSION, NOT AN INSTRUCTION. The cheap route is still tried first.**
Nothing should be re-spaced that can be solved by moving Ilya's own marks. **As of
2026-09-15 nothing requires it:** N.141's step 2 reached zero collisions and zero
truncations on both scores by giving the loupe its own selection mark, so its step
3 was not built.

**Where it bears on open items:** N.141 step 3, and N.140, whose scroll-below-a-floor
design has a second answer under this principle, namely re-spacing the measure for
the width available.

## The squircle. Ruled by Dann 2026-08-27 and 2026-09-15

**IT IS IDENTITY, NOT DECORATION.** Ruled 2026-08-27: the squircle is a key germ
of Ilya's visual vocabulary. It is not one marker's shape, and it is not
ornament. **It governs where rounded forms appear across the product.** This
REFINES the three-radii rule in the drawer grammar table rather than contradicting
it; the radii say what values exist, this says what the shape means.

**ITS PURPOSE IS ARRESTING FOCUS.** Ruled 2026-09-15, in his words: *"The purpose
of the squircle is to create arresting focus for the user, something they can't
ignore and that focuses their attention. The negative space inside a squircle
gives breath, and as long as it reads proportionately, I believe it still aligns
with Calm Authority."*

**IT CARRIES NO FILL, AND THAT IS DELIBERATE.** Dann, 2026-09-15: *"Ilya is a
grandchild of my dissertation and I decided arbitrarily not to fill the squircles
in Ilya. I think it reads cleanly and aligns with Calm Authority."* The mark in his
doctoral edition is a red stroke with a light red fill; Ilya's is
`fill: none` with a `--lavender` stroke (`VoiceProfilePane.svelte`,
`rect[data-selection-ring]`).

**AMENDED BY DANN 2026-10-08 23:09 to 23:15: ONE FILLED SQUIRCLE, ON THE PAPER ONLY.** A bar Ilya asks the singer to confirm carries a filled squircle with no border, in the tab's own wash (`--lavender-wash` on Markup), behind the bar's music, as a layer that never prints. His words: *"Can't we identify measures to look at with a filled squricle?"* and *"we wouldn't need a border. The fill could be that lovely mild tint that we discovered yesterday"* (transcribed as written). The reason given below still holds where it applies: the ring on live notation, in the Loupe and on a taken note, keeps no fill. The full record is `OPEN.md`, THE CORRECTIONS REDESIGN, item 10.

**The two marks do different jobs, which is the justification even though he
reached it by eye.** His annotates a region on a static page, where a wash reads as
commentary laid over the music. **Ilya's sits on live notation the singer is
working in**, and a fill of any weight tints the notation inside it, so the mark
would compete with the ink it exists to point at. An outline points without
colouring.

**SO THE NEGATIVE SPACE IS THE POINT, AND IT IS NOT WASTE.** A squircle that looks
larger than its contents require is doing its job. **The condition he attached is
PROPORTION, and it is judged by his eye, not by a number.** Per CONTRACT §1.19
this is a stated default with its condition, not an edict: a squircle that stops
reading proportionately is a case to bring him, not a rule to enforce against
him.

**WHAT THIS SETTLED, the same day.** The selection squircle takes its top from the
highest note on its system, so **one tall stem raises every box on that system**.
Dann ruled that acceptable on the reasoning above rather than as a concession.

**The selection squircle's own grammar is an item, not a product rule**, and lives
in `OPEN.md` §N.141: what it encloses, that it is never truncated, what may
collide with it, and the difference between its behaviour on the page and in the
loupe.

## Naming, ruled

`Russian-o` / `o russe`. `cardinal-u` / `u cardinal`. **The French is LOWERCASE.**

**"Primo passaggio" and "secondo passaggio" in full, never "primo" or "secondo" alone. Ruled by Dann 2026-10-12 11:49** (*"I think I prefer primo passaggio and secondo passaggio in full"*), after he said at 11:46 he was uneasy with "secondo" used as an abbreviation. The desk offered three options (full terms everywhere; full in prose, short on figure labels; "lower" and "upper passaggio") and recommended the first. Default, with its condition: where a figure label cannot fit the full term at phone width, that case comes to Dann with a picture rather than being shortened silently. Applies in both languages (French italic: « *primo passaggio* », « *secondo passaggio* ») and to the desk's own writing.
Do not rename a vowel.

**The code names the three documents as the singer reads them: Text, Markup, and Insights.** Numbered by Dann as N.174, 2026-09-26 23:14 (*"the three names Text Markup and Insights could feature in the code correction"*); built and walked 2026-09-27. "Shane" survives only as history: the git branch, the records, and one line in `ARCHITECTURE.md`. The module split (`score`, `voice`, `reader`, `analysis`, `markup`, `insights`) was the desk's, on his *"your choice"*, with `analysis` proposed by Fable.

**The Paper GUI. Ruled by Dann 2026-09-28 21:14:** *"Use Paper GUI throughout as the umbrella term for the three documents Ilya offers for print. Individually these documents are Text, Markup, and Insights."* A printed page of one of them is still "a page".

**The Transposition ruler. Ruled by Dann 2026-09-28 21:14:** *"I prefer Transposition ruler to key ruler because it is named for its function. Please adopt this everywhere."* N.94's control. Older records and the drawings `drawing-key-ruler_r1` to `r4` keep "key ruler" as written.

**SUPERSEDED 2026-10-14 21:57: the Guide heading becomes "What Insights forecasts" / « Ce que prévoient les Aperçus »** (Dann, option 1 of the desk's two, after he struck the same slogan from paragraph A as posturing with no consequence; QUEUE row 97). The older ruling, kept as history: **"Insights forecasts, it does not declare."** Ruled by Dann 2026-09-27 in Code's N.174 D.3 thread, replacing "Fit forecasts, it does not declare" where the code quotes the principle. The Guide's shown heading still says Fit and is N.154's.

---

## Where the code lives

There is exactly **one route**, `apps/web/src/routes/+page.svelte`. Its size is
not written here, because a number here goes stale: `scripts/ratchets.json` holds
its ceiling, which may fall and never rise (corrected 2026-09-26, audit branch;
this line read 1,948 lines when the file was 6,225).

| file | folder |
|---|---|
| `Paper.svelte`, `WordStack.svelte` | `apps/web/src/lib/components/Paper/` |
| `InspectorPanel.svelte`, `Drawer.svelte`, `TabBar.svelte` | `apps/web/src/lib/components/Drawer/` |
| `ScoreUploader.svelte`, `vowel-resolver.ts`, `pairings.ts` | `apps/web/src/lib/score/` |
| `MarkupPane.svelte` (was `VoiceProfilePane.svelte`) | `apps/web/src/lib/markup/` |
| `profileStore.ts` | `apps/web/src/lib/voice/` |

`apps/web/static/data` is a symlink to the repository root's `data/`.

---
*SOURCED from `claude/e48-thread-opener_v1_2026-08-13.md`, read in full 2026-08-13.*


## The drawer grammar and the path. Ruled 2026-09-09 and 2026-09-10

### The grammar. Ratified from `docs/sessions/drawing-calibration-surface_r1_2026-09-10.html`, Plate 1

| measure | value | source, read 2026-09-10 |
|---|---|---|
| The left edge of everything | `--band-inset`, 18 px | `app.css` token (N.114b); `.group-band { padding: 0 18px }` `Drawer.svelte:980-994`; `.band-body { margin: 0 18px }` `:1064-1066` |
| Air under a band | 0.35rem, the fields' own gap | `MetadataFields.svelte:176-180`; the band's next sibling, N.114b item 2 |
| Air between rows | 8 px | `IntakePanel.svelte:779-783`, `:853-857` |
| A band | 40 px, full-strength hue, white 0.7rem 600 uppercase 0.12em | `Drawer.svelte:980-994`, Dann's option A of 2026-09-02 |
| A station row that opens | sentence-case name left, count and chevron right, hairline below | `StationHeader.svelte`; the syllable line's row, N.114 |
| A pill, ghost | outlined, pill ends, horizontal padding = band inset | `IntakePanel.svelte:753-768`; `.head-pill` N.114b item 5 |
| A pill, filled | one per surface, the primary, last | Transcribe and fit; Finish; Re-calibrate |
| Text verbs | receipt-scoped only: Clear, Replace, Revert, Reset | `.receipt-btn`, `.btn-reset` |
| Alignment | flush left on the inset; nothing centred | every band on the front side; desk inference as a rule, since no document states it |
| Radii | three: 0 paper, small controls (3 to 4 px), pills 999. **[AUDIT 2026-09-30: amended 2026-09-02, a fourth radius of 20 px for surfaces, *"20 looks terrific"*, `../sessions/LOG.md:3351`; `OPEN.md` §RULINGS HOMED, PART 2]** | slate, 2026-08-18 |
| Accent | one per surface; lavender on Score markup and its takeover | slate; `--lang-chip-*` tokens |
| Alignment, ratified | flush left on the inset, nothing centred, drawer-wide | Dann, ruled 2026-09-10 |

The last row ratifies Plate 1's own alignment row, which the drawing itself had entered as desk inference and put to Dann as Plate 5's first question.

### The path

The drawer is a path read top to bottom: Piece, Input, Text, Score markup, Voice.

**THE TREE, checked by the desk 2026-09-28 at `2535f88`:** the drawer shows three bands, Piece, Input, and Voice (`Drawer.svelte:516`, `:539`, `:553`; the third's id is `scoreMarkup`, its label « Voix » / "Voice", `i18n.ts:57`). The five-stop path above is the 2026-09-10 ratification as written; what folded it to three is NOT ESTABLISHED by the desk. The line is kept, not rewritten.

The state line a band shows closed is the collapsed form of that band; open, the content itself is the state. This corrects the desk's earlier rule and was accepted from Design's reply, ruled 2026-09-10.

At rest, nothing in the drawer is filled; exactly one thing is next, and only that one thing is filled, one primary pill per surface, last in its row.

Once a syllable is placed, the singer's content stays black; unplaced content sits in tertiary ink, and the count beside it, not a per-syllable word, carries its state on the page. Ruled 2026-09-10: no word on every unplaced syllable, because annotating everything says nothing; per-syllable state lives in the accessible label only.

An empty drawer opens Input alone; Piece and Score markup show their band and nothing else. Ruled 2026-09-10, accepted from Design's reply.

On a phone, a step's primary action lands the singer on the page itself, and Back brings them home. Ruled 2026-09-10, from Design's reply; marked to be read against the portrait C ruling of 2026-08-18 before it is built.

Whether "done" goes quiet once a step completes is NOT ESTABLISHED in the sources read for this transcription.

### The two sets of words. N.121, ruled in part 2026-09-10

The singer must never be surprised by which words end up under the notes.

A score that arrives carrying words, into an empty poem box, fills that box and tags the poem receipt "from score", the Piece fields' own pattern.

Ilya asks no question when this happens.

A singer's own words are never overwritten.

There is no difference reporting, ever, and no narration on a score's arrival.

Dann's earlier sketch of an in-place question asking which words to keep is withdrawn.

**A score that arrives carrying words seats them on its own notes. Ruled by Dann
2026-09-14.** This overturns the desk inference at `+page.svelte:3004-3008`,
which held that Ilya must not place where the score already speaks, and which
labelled itself an inference rather than a ruling. Ilya copies the mapping the
file already states, note by note, rather than counting syllables from the top.
Dann's words: *"this saves the user the manual labour while they retain control
of small inevitable fixes."* The singer's corrections remain the authority over
anything Ilya seats.

**A NOTE DEMANDS A VOWEL, AND ILYA'S RULE SUPERSEDES THE FILE. Ruled by Dann
2026-09-14.** His words: *"in Russian, no note can be set without a vowel to
sing it on. Since that clitic has no vowel, it can never be assigned alone to a
note. A note predicates a vowel."* And: *"Ilya's rule needs to supersede this
kind of latent nonsense."*

**Stated generally, in his words 2026-09-14:** *"a vowelless clitic can never
hold a note alone. By itself. Because it has no vowel. That clitic and all other
vowelless clitics will always concatenate to a parent syllable WITH a vowel.
Because we sing on vowels."* The rule is about every vowelless clitic, not about
`в`.

So a file that puts any vowelless clitic on a note of its own is wrong, and Ilya
concatenates it to its vowel-bearing parent without asking and without a mark.
This is not Ilya second-guessing an engraving. It is Ilya refusing to draw
something that cannot be sung.

**Measured on his own engraving, 2026-09-14**, `Mussorgsky - Sunless 01 - Within
Four Walls (engraved).musicxml`: verse 1, the Cyrillic, gives `в` its own note
36 and is one note ahead of verse 2, the IPA, which folds the same clitic into
`ˈvʲbʲu` on note 37 and is correct. The two underlays in one file disagree for
at least notes 30 to 36, visible in Dorico's own render of the file.

### Rulings on the drawer's surfaces, 2026-09-09 and 2026-09-10

- 2026-09-09: the Voice station in Score markup stays expanded always; its chevron is struck.
- 2026-09-09: the intake hint moves to sit directly under the textarea, above the receipts, as the field's caption, its wording unchanged.
- **[SUPERSEDED, found by the audit of 2026-09-30: Dann 2026-09-17, *"get it off that header entirely"*, moved Undo and Redo into the loupe's bar (`../sessions/brief-n149-both-modes_r1_2026-09-20.md`:26; `OPEN.md` §N.149). The line below is history.]** 2026-09-09 and 2026-09-10: Undo and Redo move to the top bar, right end, fixed, as two pills tangent to the card, horizontal padding equal to the band inset; the dock's own Undo row goes.
- 2026-09-10: Start placement over is a ghost pill in the open syllable line's row.
- 2026-09-10: Export and import order is Export all songs, Export this song, Import a song.
- 2026-09-10: the calibration surface's collapse row is removed.
- 2026-09-10: on the calibration summary, Start over is a ghost pill beside the filled Finish pill.
- 2026-09-10: lyric hands sit first in Corrections, always, in fixed order; Design's proposal to swap their position by state was rejected.
- 2026-09-10: the METADATA label on the Piece band is struck; the metadata body shows whenever Piece is open, and collapsing Piece is the collapse.
- 2026-09-10: no word is drawn on every unplaced syllable; the count plus black-or-grey ink carries it on the page.

### Named exemptions

The ⓘ on the Russian-o roster row is the one named exemption to slate rule 11, "siblings behave identically." It opens the sung-[o] Learn note, ruled 2026-07-11, and was kept against Design's proposed removal, ruled 2026-09-10.

The drawer also carries two existing 44 px touch-target exemptions, ruled in E.36: the table-of-contents rows and the stress circles. These are cited here as already settled, not restated or reopened.

### Strings ruled with their French, 2026-09-10

Shown to Dann as the FRENCH TABLE. He approved « saisir » explicitly ("that's what I was reaching for"); every other row stands unless he names it.

| English | French | source |
|---|---|---|
| Calibrate | Calibrer | adopted, from Recalibrer |
| 37 / 94 placed | 37 / 94 placées | coined |
| 2 of 7 changed | 2 sur 7 modifiés | NOT ESTABLISHED (adopted or coined) |
| 2 notes corrected | 2 notes corrigées | NOT ESTABLISHED (adopted or coined) |
| Type or paste the poem. | Saisissez ou collez le poème. | adopted, « saisir » and « coller » from the tree; « saisir » explicitly approved |
| Drop the score here. | Déposez la partition ici. | adopted, « déposer » from the tree |
| Voice: Dann · 10 of 10 | Voix : Dann · 10 sur 10 | NOT ESTABLISHED (adopted or coined) |

*Section appended 2026-09-10 from `docs/sessions/product-addition-drawer-grammar_r1_2026-09-10.md`, transcribed by Sonnet from STATE.md, INBOX.md, the desk critique, and the drawing r1 Plate 1; three gaps the agent flagged were filled by the desk from the session record.*

## THE TEXT AND THE NOTES. Ruled by Dann 2026-09-17. Binds every item that touches either

Dann's own framing, the same night: *"the text is linear and inviolable... we'd
like to keep the Input field's text intact through our Loupe machinations."*
These three rules are what that means, and they are already how the tree behaves:
the syllable queue is derived from the poem on every render and a placement never
consumes a syllable.

1. **The poem in Input is the text, and only Input changes it.** No action in the
   loupe writes, deletes or reorders a syllable of the poem. A loupe edit
   therefore cannot leave the poem with a gap or a non sequitur.
2. **A syllable on a note is a placement, not a copy.** Delete the note and the
   placement goes with it; the syllable is still in the poem, unplaced, and the
   row draws it grey. Unplaced is grey and placed is black (N.114 ruling 4,
   2026-09-07).
3. **Deleting text happens in Input, and the notes it sat on go quiet.** Ruled
   2026-09-07 and built: a deleted word vacates its notes rather than sliding the
   rest of the line along.

**Where the protection goes.** One act in this model destroys work: deleting text
in Input that carries placements. That act says how many placed syllables it will
free before it happens. Everything in the loupe is a placement, and Undo restores
it.

**And the protection stops there. Ruled by Dann 2026-09-17:** *"a syllable on the
wrong note should be user error. At some point we have to allow the user to be
human and make mistakes. We can't save the user from their own calamity."* So
Ilya does not warn about a placement that is merely wrong, does not second-guess
a singer's edit, and does not mark uncertainty it cannot justify.

## WHAT THE STRESS ACUTES ARE FOR. Ruled by Dann 2026-09-21, and it is his

His words, given while N.119 was being briefed:

> *"the acute accent only applies to orthographic renderings; the IPA line features stress
> marks on stressed syllables for this purpose. The acutes are a courtesy for those who
> are trying to master their Cyrillic literacy. They help non-native users know without a
> doubt which syllable is stressed, simply by paying attention to the Cyrillic."*

**Three things follow, and they are the reason the build has the shape it has.**

1. **The acute belongs to the Cyrillic and never to the IPA.** The IPA already carries the
   engine's own stress mark. A toggle that marks both would be saying the same thing
   twice, and a toggle that marks the IPA instead is marking a row that already says it.
2. **The mark is read on its own.** A singer builds Cyrillic literacy by attending to the
   Cyrillic alone, so the acute has to be right without the IPA beside it. On the score,
   where the Cyrillic is drawn per syllable, an acute on the wrong syllable does not
   merely fail to help; it teaches the wrong thing.
3. **This is why the suppressions are not an optimization.** `WordStack.svelte:55-61`
   withholds the acute on a clitic and on a word whose stress is inferred, and its comment
   calls the acute *"a confidence signal"*. Under this ruling that comment is the product
   rule: Ilya marks stress where it knows, and stays silent where it is guessing, because
   a learner cannot tell a confident mark from a hopeful one.

**`ё` is always printed with its dieresis, RULED by Dann 2026-10-20 03:29:** *"as a scholarly tool for non-Russian singers we always want diereses expressed in print."* (on the desk's note that the print titles song 2 «Веселый час»). DESK DEFAULT 03:3x: it governs every Cyrillic word Ilya prints (Text, Markup, Insights, the title, the running head), including where the source omits it, as a scan of a Soviet or pre-1918 print often does; whether each surface does so today is QUEUE row 147. Condition for departing: none stated.

**`ё` never takes an acute**, being inherently stressed (`WordStack.svelte:70-71`).

## WHAT RECONSTITUTION IS. Stated by Dann 2026-09-21, and the account is his

**His words, given while N.158 was being written:**

> *"Reconstitution has to do with vowel reduction. Grayson offers rules for vowel reduction
> (i.e. akanye, ekyane, and ikanye; the reduction of unstressed vowels in relation to their
> stressed counterpart). Reconstitution rolls back that layer of reduction to restore more
> distinct vowel values."*

**Two things bound it, and both are already in LEARN.**

1. **The one-way door** (`LearnContent.svelte:3023`): `[ʌ]` reconstitutes to `/ɑ/` and never
   to `/o/`.
2. **Ilya departs from Grayson on exactly one point**, ruled by Dann and argued in LEARN at
   `:3029-3031`: unstressed ⟨е⟩ after ⟨ж⟩, ⟨ш⟩ or ⟨ц⟩ reconstitutes to `[ɛ]`.

**Whoever builds anything that touches reconstitution reads that passage first.**

**Transcribed here at the close of 2026-09-21**, out of `OPEN.md` §N.158, before that section
moved to the archive. It is a statement about what Ilya does, so it belongs in this file
rather than in a closed item.

## THE WORK, AND ITS TWO VIEWS. Ruled by Dann 2026-09-21, and it is the frame for the rest

**This is Dann's model, in his own words, and it is his invention rather than the desk's.**
The desk had been trying to reconcile two documents. He replaced the problem.

> *"this gets simpler when we consider the Platonic musico-textual creation that both
> surfaces (Transcription and Markup) are reflections of. Why don't you conceptually start
> there instead of trying to fuse two disparate sources?"*

And, extending it the same minute:

> *"Thinking of it as reflections of a musico-textual object will allow us to easily process
> different text underlays for familiar melodies, and new melodies for familiar texts. There
> is no conflict here, just a bunch of musico-textual objects that need careful profiling."*

**THE MODEL. There is one work: a text joined to a music. Transcription and Score markup are
two views of it. Neither view owns anything; both render.** A text and a music are separately
reusable: two verses are one music with two texts, and a poem set by two composers is one
text with two musics.

**Three things follow, and they are why this is a product statement and not an architecture
note.**

1. **A setting is a decision about the work, not about a page.** "This syllable sings on this
   note" is true whether or not anyone is looking at a score.
2. **The Notation toggles belong to the work.** They are decisions about how the song is
   sung. **So a view that ignores them is not rendering the work.** Score markup obeying them
   is correctness, not a feature. **Ruled by Dann 2026-09-21, 01:37:** *"We must have Score
   Markup respond instantaneously to the Notation toggles just like Transcription does."*
3. **The work has one text, now.** **Ruled by Dann 2026-09-21, 02:12:** *"I don't think the
   user cares about which syllable was seated in another poem? That is irrelevant to their
   need for accurate representation of the poem they arrive with now."* So there is no
   category called "seated under an older poem". A seat resolves against the work's current
   text or it does not.

**WHAT DANN ASKED FOR, and it is the measure this work is held to.** His words, 2026-09-21:
*"Seamlessness, instantaneous correct information, carefully rendered and defensible."*

**THE EVIDENCE THAT THE TREE ALREADY WANTS THIS**, read 2026-09-21 at `b543620`. The engine
is verse-aware in seven places (`analyzePerVerse`, and a `verseNumber` parameter on
`buildUnderlayResolvers`, `collectScoreWords`, `readScoreText`, `findCliticFolds`,
`seatScoreWords` and `watchlist.ts:333`), and `analyze-per-verse.ts` states the model in its
own header: *"Each verse sings the same notes with different text."* **The stored song record
contains the word "verse" zero times**, and every one of those calls takes the default of 1.
The model is in the engine and flattened at the storage layer.

**The item that acts on this is N.160**, specified in `OPEN.md`, with the converged plan in
`../sessions/memo-n160b-the-approach_r1_2026-09-21.md`.

---

## WHAT THE SINGER MAY DO TO A SCORE, AND WHAT COMES OUT. Ruled by Dann 2026-09-17

**TRANSCRIBED HERE 2026-09-22, and this is a move, not a new ruling.** All four lived only
inside `OPEN.md` §N.151, a 695-line spec that nothing in the read order pointed at, so four
rules governing the whole app were reachable only by opening one item. **They are Dann's
own words and his own rulings; the desk offered none of them.**

### 1. WYSIWYG means what it says

**Dann, 2026-09-17:** *"Ilya's WYSIWYG GUI is exactly that: if it appears on Ilya's page,
it can be printed."*

So a mark that draws on the page prints, and anything that cannot print does not belong on
the page. This is the same rule as `CONTRACT.md` §6's *"do not put a control on the
paper"*, read from the other side.

### 2. There is no stopping rule, and that is deliberate

**Dann, 2026-09-17:** *"I don't see a stopping rule or boundary for the user. They should
be able to intentionally break a score or even recompose one... they maybe able to enter a
melody from scratch using Ilya only as the composition device! Why not?"*

**So the edit set is NOT fenced by "repair only."** Any design that refuses an edit because
it is not a repair is arguing with this ruling.

**The desk's note, carried with it and marked as the desk's:** composing from scratch needs
measures and a meter to exist before a note can be placed, and **nothing in the tree creates
an empty song's first measure.** That gap is named, not solved.

### 3. The edited score comes back out, as an edited copy, and the singer's own tempo counts

**Dann, 2026-09-17:** *"Ideally a corrected score comes back out of Ilya, but we conceded
that it is an edited copy. The user may decide to impose tempo markings that reflect their
personal performance practice but are not strictly attributable to the composer. This is
permissible, and it will affect their (the user's) phonation time computation so we allow
it, as a nod to the actual performance as opposed to the Platonic ideal high-fidelity
composition."*

- **Ilya exports what the singer corrected, and the export says it is an edited copy.** It
  is never presented as the composer's text.
- **A tempo the singer imposes is legitimate input**, even where no composer wrote one,
  because Ilya is describing the performance the singer intends.
- **Consequence, and it follows from "Why Ilya exists":** every phonation-time figure
  resting on a singer's own tempo says so where the figure is read, and the export carries
  the same statement in its file. An uncited number is the thing Ilya exists to refuse.
- **Tempo is a first-class, singer-editable fact, not an import-only one.** Dann the same
  day: *"I think the user needs to be able to go in and apply tempo markings anywhere in
  the score, whether the composer placed them or not."*

### 4. Files: deliberate destruction only

**Dann, 2026-09-17:** *"if the singer wants to overwrite the file, they should be able to.
Or even delete it and start again. What we don't want is the unwitting deletion or
overwriting of files the user still wants."*

Replace and Delete stay, each behind a clear act. **The bar is on the UNWITTING loss, never
on the deliberate one.**

### What stays in N.151 rather than here

The measure-edit surface's own design, the over-full measure tolerance and its flag, the
caret rulings, and the composer's-notation constraint. **Those bind one item. These four
bind Ilya.**

---

## WHAT THE READER ALREADY HAS, ILYA DOES NOT THROW AWAY AND GUESS BACK BY RULE. Offered by the desk 2026-10-19 15:25, ruled by Dann 15:26

His words: *"You and I agree, abd thanks for phrasing this better than I Did"* (transcribed as written), on the desk's sentence, with his reasoning of 15:25: *"if the OMR detects elements, those elements have a higher change of being correct if we preserve them."* A read score starts as an accurate replication of the print (N.190, Dann 13:09): its printed accidentals, slurs, accents, staccati, and other note markings are kept from the reader's output and drawn as printed; Ilya's own rules (`advanceAccidentalState`, the melisma slur) serve only what the singer enters. The condition, the desk's and agreed in the same exchange: a kind of mark is drawn once its measured accuracy on Dann's proofed pages earns it, so a detection error is not drawn as the composer's. Specs: `OPEN.md` N.188, N.190.

## ILYA SORTS WHAT IT IS GIVEN, AND NEVER SAYS SO. Ruled by Dann 2026-09-16

**TRANSCRIBED HERE 2026-09-22 from `OPEN.md` §N.146 before that spec was archived.** Dann's
words, his rulings; the design they produced was the desk's, adopted on his instruction.

**The principle.** *"can we make it so that Ilya autodetects content? I want to remove this
cognitive burden from the user and lay it on Ilya instead. Help!"*

**And Ilya does not narrate the sorting.** He struck the desk's proposed receipt switch the
same night: *"Why do we need these labels at all? Why doesn't Ilya just process whatever it
can without advertising that it is changing tactics mid-process?"* **So: no switch, no
label, no question.** Ilya tries the likelier reading first and falls back silently.

**A PAGE WITH A POEM ABOVE THE MUSIC IS A SCORE.** *"the house style for many International
scores format it this way, with the poem under the title followed by the score. Ilya should
be prepared for this and treat it as a score because the text underlay sometimes varies
slightly (repetition, omission) from the poem."* **Staves anywhere on the page decide it,
whatever text sits above them.**

**The accepted risk, in his own reasoning:** *"if Ilya misjudges a page, I suspect the user
will try again? I don't see how the user can make Ilya process something it can't
process?"* The same file gives the same answer, so the singer's real exits are the existing
ones: paste or type the poem, or drop the score in another format.

**This is the intake half of "Once there is data to process, Ilya processes it", above.**

---

## THE SYLLABLES LIVE IN THE LOUPE, NOT THE DRAWER. Ruled by Dann 2026-09-17

**TRANSCRIBED HERE 2026-09-22 from `OPEN.md` §N.147 before that spec was archived.** N.147
shipped in `55c04d9` and Dann walked it, **so these are built, not pending.** They are here
because they bind anything that later touches the loupe or the drawer's Input section.
**Read with "The page and the loupe answer to different things", above.**

**The finding that produced them, Dann 2026-09-16, "unacceptable":** a tap on a note in the
loupe both selected it and placed the armed syllable, so moving around the loupe reassigned
syllables by accident.

**The five ruled defaults:**

1. **The syllable line leaves the drawer entirely and lives in the loupe.** The drawer's
   Input section keeps the source text only, in the input field. **His reason: two copies of
   the syllabified text confuse the singer**, and moving between drawer and loupe to place
   syllables is inconvenient, worst on a phone. **This REVERSES N.114's placement**, ruled
   2026-09-07 and 2026-09-09. **Revisit only if singers lose an overview they need.**
2. **In the loupe it is an accordion expansion under the notes**, and the loupe is a
   satellite of the drawer: a control surface. **It departs from the loupe's one constant
   height when open**, which is a named exception to that rule, not an oversight.
3. **No syllable is focused or armed by default**, so nothing can be placed by accident.
   This is the cure for the finding above and must survive any redesign.
4. **The syllables scroll when height is short.**
5. **The loupe's notation keeps its IPA under the notes**, on the underlay's near line above
   the Cyrillic. **His reason, and it is the substantive one: the interface ties pitch to
   vowel, and IPA, not spelling, gives the vowel.** The Syllables row itself stays Cyrillic
   only, and a placement brings the syllable's correct, in-context IPA to the note.

**Ratified by Dann on the drawings, 2026-09-17:** treatment 1, Hairline. A hairline under
the notes, then a SYLLABLES disclosure row in the loupe's tag style with a chevron, then the
syllables on the loupe's paper.

**French: « Syllabes », ruled by Dann 2026-09-17.** "Syllables" is the desk's coined English
label and he ruled its French. **Belongs with "Strings ruled with their French", above.**

**Still true and carried from the spec:** placed syllables are black and unplaced are
tertiary grey, per N.114 ruling 4 (Dann 2026-09-07, *"Committed is black"*). The desk's
first draft said the reverse and he corrected it the same day.

---

## BOTH LANGUAGES, START TO FINISH. Stated by Dann 2026-09-22

**His words:** *"I know you're aware of thew importance of French parity, and that French
users aren't jsut capricious humans who insist on imposing French when they can really
speak English. Some can, some can't. We render our app in both of Canada's official
languages from start to finish."*

**What this settles, and it is a weighting, not a new feature.**

- **A French string is not a convenience for someone who could have read the English.** Some
  singers cannot. **So an English string reaching a French session is a singer receiving
  nothing**, not a singer receiving something slightly wrong.
- **"Start to finish" includes the screens nobody designs:** waiting lines, status text,
  error messages, accessible names. **A minute of English on a loading screen is a minute of
  silence for that singer.**
- **It bears directly on how N.131 is weighed.** French parity items are not cosmetic, and
  a parity failure whose cause is timing rather than a missing translation is the same
  failure to the singer.

### PARITY IS CONTENT AND REGISTER, NOT WORD FOR WORD. Ruled by Dann 2026-12-01 22:19, the second saying of the evening

**His words, transcribed as written:** *"The English and French should agree in content and register, if not specidically in idion and delivery."*

**What it settles.** The two documents teach the same things, to the same reader, in the same voice. **What may differ is idiom and delivery**, which is what a translator owes a language rather than a licence to say something else. So an idiomatic French sentence that carries the English sentence's content and register is right, and a literal one that reads as a calque is wrong; the test is what the reader learns and how she is spoken to, never a word count or a sentence map.

**What it makes a defect.** A passage that teaches something in one language and not the other, or that teaches something different under the same picture, is a parity failure even when both passages are well written and both are true. **Occasion, 2026-12-01 22:1x:** the Guide's figure 25 carries a screenshot of the custom gloss field; the English caption (`GuideContent.svelte:493`) teaches the custom gloss and the French (`:183`) teaches that «ё» always carries the stress. Both are true, neither is a mistranslation, and a grep of the file finds the «ё» lesson in French alone. His own reply when the desk reported it: *"This should nnot be."* The two Guides are written as separate blocks in one file, so a sentence can diverge in one and not the other with nothing to catch it.

**What the desk owes under it.** Any audit that compares the two documents compares what each TEACHES, section by section, and not only whether every string has a translation. A missing teaching is a parity failure of the same kind as a missing string.

**What it does NOT do:** it does not make every untranslated string release-blocking.
`SEQUENCE.md` dependency 6 still holds, N.130 inside the release and N.131 outside it, and
Dann has not moved that. **It raises the weight of a parity failure, not the schedule.**

**SAID AGAIN 2026-12-01 18:28, AND IT ADDS THE REASON. His words, transcribed as written:**
*"Ilya must work in French and English equally well. In Canada, French citizens have the
right to service in their preferred official lanaguage. I would like to align Ilya with
this. French is not a second thought. It deserves our respect and our efforts to achieve
parity with Ilya's English content."* With 2026-09-22 above and his ask of 2026-11-25
(`OPEN.md`, "Can you make sure our audit catches these disparities and remedies them?"),
this is the third saying, so it stands as a rule under `CONTRACT.md` section 1 item 6.

**Occasion, and it is the desk's own framing that drew it.** The desk measured the French
gap with one instrument, the French slot repeating the English word for word, found three
entries in `i18n.ts` (`input.transcribe:289`, `loupe.printZoomOut:757`,
`loupe.printZoomIn:758`), and reported that as the state of the French. **That instrument
measures the floor, not parity.** It cannot see French that is grammatical and wrong in
register, a desk proposal he never ratified (`group.scoreMarkup:163` « VOIX »), an English
string that moved while its French stayed (`OWED.md`, `fit.heading`), prose outside the
string table (`LearnContent.svelte` 4,097 lines, `GuideContent.svelte` 669 lines), OQLF
typography, or the 〈е〉 case of 2026-11-25 where the French carried an example the English
had lost. **Parity is measured against the English content, not against the presence of a
French string.** Transcribed by the desk under section 1 item 6; his to strike or reword.

---

### Transposition moves every note by the same interval. Ruled by Dann 2026-09-28 21:35

**His words:** *"Western musical notation for the period of art song in Ilya's scope uses functional harmony. We have to preserve the functional harmony implied by the original key... in C, Ab is modal borrowing of the bVI-chord, which resolves to a dominant. On the other hand in C, a G# reads as the applied dominant V/vi, and resolves up... it makes sense not to rewrite enharmonics: we need to move every single note in the piece by the same interval and quality."*

**The rule (desk's distillation, 21:36):** every note moves by the same interval, number and quality; the key signature moves the same way; each note keeps the function its spelling gave it, so a resulting double flat or double sharp is correct and stays. A hand-set spelling moves like any other note. **Default exception, Dann's loose rule of thumb, not a hard line:** *"we can't arbitrarily mess around with enharmonic spellings until we get into triple flats, really."* A note that would need a triple accidental takes its enharmonic with fewer.

**Too many double flats is answered by the enharmonic twin key**, a shift of the whole score by a diminished second (Dann, 21:36), which keeps every function. The Transposition ruler already offers the twins side by side (r4). Sources: Gould rule 66 (p. 437, per the extraction); `spellPitch`'s own header, which cannot see the harmony (`transposition.ts:176-182`); MuseScore's default of keeping double accidentals.

### Acoustic symbols follow Titze et al. 2015. Typography checked 2026-09-28

Ruled natively 2026-09-16. Read from Table I, p. 3006, by the desk 2026-09-28: italic *f* with an upright subscript, *f*<sub>R1</sub>, *f*<sub>o</sub>, 2*f*<sub>o</sub>, n*f*<sub>o</sub>; formants *F*<sub>1</sub>. Resonance (fR) and formant (F) are kept apart; harmonics are multiples of fo, never fn. Where a surface cannot carry markup, plain "fR1" and "fo". The intake question was reworded to match, 2026-09-29 00:06 and 00:07 (English and French ratified by Dann).

### The watch box's heading. Ruled by Dann 2026-09-28

"For your consideration" (Dann's English, 19:47), « À considérer » (the desk's proposal, ruled 19:48). Replaces "Places to watch" / « Points à surveiller ». **Not in the tree until a grep shows it**; briefed in `../sessions/brief-code-fr-semicolon-space_r1_2026-09-28.md`. The optional intro line under it is held, on the desk's recommendation, until Dann reads the gated box.

### The folded watch line's lead. Ruled by Dann 2026-09-28 20:44

`watch.lead.one` "Bar {bar}" / « Mesure {bar} » (adopted from every `watch.line.*` template) and `watch.lead.many` "Bars {bars}" / « Mesures {bars} » (coined, its plural). Drafted by Code, checked by the desk, ratified by Dann (*"ratify both"*). A folded line reads « Mesures 31 et 41 : … »; the bars are joined by the browser's own French list, « 3, 7 et 9 ».

### The `#` phonation-break mark. Seated 2026-09-28 at N.171's close

- **What `#` is. Dann, 2026-07-30** (quoted at `packages/score-parser/src/diction-marks.ts:8-11`): *"# means a break in phonation, a lift or an interruption as opposed to continuous phonation. Its function is to signal the stopping of assimilative processes. But alone, # has no phonetic/phonemic value."* And: *"# should never take a syllable slot."* The mark joins the syllable before it and is never discarded.
- **It changes no calculation. Dann, 2026-09-24 21:59:** *"Just be sure that the newly situated octothorpes have zero effect on correct duration counts or other calculations."* Only which vowel a note is counted under may move; a test enforces it (N.171, shipped `6ede257`).

### SUPERSEDED 2026-09-30 21:39. Canadian French spacing follows the OQLF table

**Dann, 2026-09-30 21:39:** *"Ilya agrees with whatever the conventions for modern Canadian French demand."* The OQLF (*Vitrine linguistique*, « Espacement avant et après les signes de ponctuation et les symboles », read by the desk 21:47) *« opte pour l'absence d'espace devant le point-virgule, le point d'exclamation et le point d'interrogation »*; a no-break space before « : », « % », « $ », and inside « ». **No space before « ; », « ? », « ! ».** This restores 2026-08-21 and reverses the entry below, **which was the desk's amenity and misdescribed the OQLF** as preferring the *espace fine*. Brief: `../sessions/brief-code-french-spacing-oqlf_r1_2026-09-30.md`.

### (Superseded) French spacing before the semicolon. Ruled by Dann 2026-09-28 19:42

Offered by the desk; ruled in by Dann (*"yes"*). **Default:** a narrow no-break space
(U+202F, written `\u202f` in `i18n.ts`) before every French semicolon, following the
OQLF's *espace fine* before « ; », « ? » and « ! ». The colon keeps its no-break space
(U+00A0). At the ruling the tree spaced its 19 French semicolons three ways: 14 with none,
3 with U+00A0, 2 with U+202F. **Not in the tree until a grep shows it.** The ruling named
the semicolon; « ? » and « ! » are the OQLF's pairing, not yet brought to Dann.

## CLARITY FOR A RECEPTIVE USER, NOT COMPACTNESS. Ruled by Dann 2026-09-22

**His words:** *"The riegister we are looking for is not compactness for the sake of
comprehension. It is clarity for a receptive user."*

**And the test he applied to reach it:** *"Because 'phonation mass' is not a term from the
literature and it's not a familiar term in the field, we can't justify it."*

**So, for every string a singer reads:**

- **A term Ilya cannot justify does not go on the page.** Not from the literature and not
  current in the field means it is jargon, whoever coined it. **This binds the desk's own
  coinages hardest**, because they arrive dressed as precision.
- **Length is not the enemy. Obscurity is.** Given a short phrase the singer must decode and
  a longer one they simply understand, **take the longer one.** He chose "What is flagged,
  by how much of the piece you spend on it" over "longest first", which was four words
  shorter and which the desk had recommended.
- **The reader is receptive, not impatient.** A singer reading their own results has come to
  understand something. Write for that person.

**This is not licence to pad.** The same ruling struck a clause entirely: "lighter by
phonation mass" left the remainder sentence rather than being reworded, **because the
sentence did not need the measurement at all.** Say the thing that is needed, in words that
are understood, and stop.

**Where it came from:** the desk coined "phonation mass" in the N.127 design brief of
2026-09-11, a code comment then attributed it to Dann's ruling, and he did not recognize the
phrase when he met it on 2026-09-22. **The metric is real and unchanged; only its name was
invented.** See `OWED.md`.

---

## THE CODE IS NOT A CONSTRAINT ON THE PRODUCT. Ruled by Dann 2026-09-22

> *"If she has a compelling idea, we will figure out how to assimilate it into Ilya.
> Prioritize the needs of the user rather than the needs of the programmer or the code.
> There is always a way to accomplish an objective with the code."*

**Said of the St-Pierre research, and it generalizes.** Dann amended the desk's own sentence
— *"so the proposal does not promise things the tree cannot compute"* — to read **"cannot
compute YET."**

### What this binds

**"The tree does not do that" is a cost, not a verdict.** When the desk weighs an idea, the
question is whether the user needs it, not whether the parser already carries it. If the
answer is yes and the parser does not, **the parser is the thing that moves.**

**This does not license promising the user anything.** WRITTEN and DONE are unchanged, and
nothing ships on an intention. It changes what the desk is allowed to *refuse*: a refusal
must rest on the product, not on the build.

### The three refusals that survive it

1. **The element is about somebody other than the singer** — the pianist's difficulty, the
   reader's difficulty.
2. **The element pronounces on the singer** rather than forecasting. `PRODUCT.md`
   §"Insights gives insight, not intervention" and §"What Ilya produces".
3. **Dann has ruled against its shape.** The summed difficulty grade, for one.

### The refusal it struck on the day it was made

**Dynamics**, refused in `proposal-st-pierre-elements-for-ilya_r1` partly because
`ParsedScore` carries no dynamics at all. **That is a parser gap and is now a build cost.**
Re-opened in r2 as a question of worth. **Not ruled either way.**

### It may want a tether number

**This is a rule about how the desk reasons, which is `CONTRACT.md`'s subject, not this
file's.** It is transcribed here because it was ruled about the product. **Dann's to decide
whether it becomes tether 23.**

## "SUSTAINED", NEVER "HELD". Ruled by Dann 2026-09-25 12:15

**His words:** *"when user-facing text expresses an idea like this, I want us to use 'sustained' instead of 'held'. This slight shift is common in the field to imply organic movement instead of static holding."*

**Scope:** every singer-facing string, in every document and in the intake. Code identifiers (`held` in `NoteCondition`, `heldBasis`) are not user-facing and stay. **The shipped strings already comply:** no English value in `i18n.ts` says "held" of a note (grep, 2026-09-25). **The French is « prolonger », ruled by Dann 2026-09-25 13:04** (*"the image feels transitive to me"*): « se prolonge » for a note, so it does not read as lengthened beyond what is written (the desk's form), and « prolongée(s) » as an adjective.

## UNITY IN VARIETY. Stated by Dann 2026-09-25 12:21, and the principle is his

**His words:** *"One of the very old definitions of music at its most central form is 'unity in variety.' This is the same principle when it comes to these helpful prompts from Ilya to the user: unity in variety. The unity is helpful, evidence-based suggestions grounded in the voice pedagogy literature. The variety is the user's need for the appearance of spontaneous conversation and personal connection."*

**What it binds, DESK READING for him to correct:** the variety lives only in the wording (openers, closers, sentence shape). It never changes the substance or the strength of a claim: two wordings of one suggestion carry the same evidence and the same hedge. A variant that sounds more confident, or less, than its source is a change to the unity, not to the variety.

**How it is built. Dann 2026-09-25 12:25:** *"those wordings and suggestions arrive as algebraic components that have been triggered by the intersection of conditions supplied by the user (range, formant profile, expertise self-reporting etc) and conditions supplied by the composer and poet (pitch and vowel). I expect Ilya to be able to express the very same idea differently with clarity... We want to serve the user, and offer the user as human an interaction as Ilya is capable of."* **Desk corollaries, accepted in the same exchange:** variety comes from combining small sets per slot (frame shape, challenge clause, opener, closer), so it multiplies while vetting only adds (3 frames, 7 openers, and 3 closers give 63 surfaces from 13 strings); every part is vetted once by Dann, in both languages; each French part is checked against every referent it can meet, not only the example on the page.

## A SUGGESTION IS AN OFFER THE SINGER MAY DECLINE. Ruled by Dann 2026-09-25 12:17 to 12:19

**His words, 12:17:** *"We want to avoid declaring pedagogical interventions as a certainty even if they are grounded in the literature, and always prioritize the user's agency."* The direction is his. The desk proposed the opener set, the closers, and the rotation, and he accepted them at 12:19 (*"you are headed in the right direction"*), with "Miller suggests" added. **The set is a working draft to refine, not a closed list.**

- **Every "something to try" is phrased as an offer, never a command,** and its outcome is phrased as a possibility ("which can help"), never a promise ("stays", "happens on its own").
- **Openers, all taking the same phrase after them:** "You might try letting…" (SUPERSEDED 2026-09-29 22:51: no "try" in what Insights says to the singer, honouring Dayme pp. 21 to 22 as stance, `OPEN.md` §N.168; noted by the desk 2026-10-14); "Consider letting…"; "You could experiment with letting…"; "One thing to explore is letting…"; "If it suits your voice, try letting…"; "An option here is letting…"; and the attributed form, "[Author] suggests letting…", which puts the advice in the source's mouth (the citation then drops the repeated author name). **DESK READING of "Yes to Miller suggests": it joins the set as one more opener, not as the only form.**
- **Closers:** "…which can help…"; "…and notice whether…"; "…to see whether…". The "notice whether" form turns the suggestion into an experiment the singer judges.
- **DESK DEFAULT 2026-09-25 12:20, after Dann singled out "notice whether" as the tone he wants:** where the outcome is something the singer can hear or feel, the closer is "…and notice whether…"; the other two closers are used only where it is not. Reversible.
- **Rotation (desk proposal, accepted):** by the comment's place on the page, so neighbours differ and the same page always reads the same. **CORRECTED BY THE DESK 2026-09-25 12:27, DESK DEFAULT:** place alone makes every song's first comment open the same way, which across a library is the machine tell. The rotation starts from a value derived from the song, then steps by place: stable per page, different across songs. **Plus a page rule:** no two comments on one page share an opener, closer, or frame shape. **Plus a corpus test:** render every comment across the test corpus and flag any construction that repeats too often. **No runtime rewriting by a model:** it would break design-time vetting (the design rule of 2026-09-11, every line computed or sourced), offline use, and the unity half (desk critique, 12:27). **Corrected 12:35:** the desk also cited the printed sentence "Nothing on this page is hand-written" as a reason; Dann does not require that sentence, and the desk recommends removing it (STATE.md). No opener that makes an unsourced claim ("Many singers find…").
- **Every opener and closer needs a French twin, ruled by Dann.** Not yet drafted.

## A TRAIL OF BREADCRUMBS: HOW INSIGHTS CITES. Ruled by Dann 2026-09-25 12:38 to 12:47

**His principle, 12:38:** *"leaving a trail of breadcrumbs for users to follow back to the primary sources... We are writing for active singers and their teachers... It's not cute to make these people work harder to locate and verify our claims on their own."* Builds on his two-layer ruling of 03:06 (`OPEN.md` §N.173).

- **Every comment carries a short citation: author, short title, year, page.** "(Miller, *Solutions for Singers*, 2004, p. 163)". The year is the desk's addition, accepted 12:47, because page numbers move between editions.
- **On screen, the tap is the footnote:** it shows the full reference (author, full title, edition, publisher, year, page, section heading as printed, ISBN or DOI, and a short quotation read on the page image).
- **On paper, a printed Insights ends with "Sources cited":** alphabetical, only the works cited in that print, each in full, **in its own squircle**, apart from the advisory text (Dann, 12:47). No numbered notes: the short citation already names the source. The desk proposed the list; Dann ruled it in and added the squircle.
- **The Guide carries the complete Sources bibliography** in its Licensing and Acknowledgements section (Dann, 12:44).
- **A printed Insights stands on its own** (Dann, 12:47, "yes"): a singer who has never opened Ilya can follow every citation and apply at least some of the advice, even without the acoustics behind it.
- **Scoped by Dann 12:53: Insights is a personal document, written for the singer it was made for.** *"We can't worry that the text we produce must be equally comprehensible to everybody... if the user/student is troubled by a term, this makes an excellent point of conversation and inquiry with their IRL teacher."* So the citations stand on their own; the vocabulary need not. Field terms such as Bozeman's "turns" stay, with their citation, and are not glossed for a hypothetical other reader.

## THE SAME POINT IN THREE REGISTERS. Proposed by Dann 2026-09-25 12:51 to 12:55; the shape is the desk's, by his delegation

**His words, 12:55:** *"modulating register to suit self-declared user competence in acoustics allows Ilya to convey exactly the same point at possibly five levels of complexity... two different users, one expert, one neophyte, may examine the same piece... yet receive two differently-worded Insights outputs."* And, delegating the shape: *"You figure out what's appropriate and build that."*

- **Three registers for the visible line (desk's choice):** plain (what the singer hears and feels), working (the field's terms, e.g. Bozeman's "turns"), technical (the mechanism, e.g. the second harmonic passing the first resonance).
- **Its own intake question**, because acoustics fluency is a different axis from singing skill (N.172's questions). Five anchored points map to three registers: 1 and 2 plain, 3 working, 4 and 5 technical. "Not sure" counts as point 2 and a skip as point 3, as for every intake question (Dann, 2026-09-24 23:22 and 23:37).
- **Unity holds across registers:** each register's line describes the same event and rests on the same extraction row and page. A plain line that makes a different claim is a defect.
- **Build order (desk):** the slots carry a register key from the first slice; the working register is written first; plain and technical follow without a rebuild.

## COMMENTS APPEAR IN THE ORDER THE SINGER MEETS THEM. Proposed by Dann 2026-09-25 12:58

**His words:** *"Why don't we just address them sequentially from start to finish as one moves through the piece? This should also helpfully situate multi-verse advice where challenging vowels meet pitches that do not flag earlier combinations."*

- **Desk refinement, same exchange:** the budget still selects by stakes (N.173); the selected comments are then shown in performance order, repeats and later verses unrolled, so a verse-2 comment sits where the singer reaches it.


## THE SYMBOL IS THE TARGET, PHYSICALLY AND CONCEPTUALLY. Stated by Dann 2026-09-29 21:55 to 21:59; the modification rule was offered by the desk and ruled in by Dann

**Dann's words:** *"Just because Grayson has reduced the IPA glyph inventory for sung Russian does not mean that the singer must only ever produce verifiable values that align with Grayson. Singers are human beings with access to the full potential of the human body and the vocal tract shapes that go with it."* And: *"the symbol is the target, both physically and conceptually. The conceptual intention to produce [i] will withstand the actual production of [æ] in its place"*, as sopranos above the staff do, *"where semantics and semiotics and memory and expectation come into play."*

**Refined by Dann 2026-09-29 22:01, his words:** *"The symbol is the target, and modification is a required move away from it, while the singer nevertheless commits to that target while allowing another vocal tract shape that accomodates resonant singing to stand in for the cardinal value that might otherwise be expected at a lower fo."*

**Default:** Ilya prints Grayson's symbol. At pitches where the target cannot be produced as at a lower fo, moving away from it is required, and the singer keeps the target in mind while another vocal tract shape stands in for it (for example [u] opened toward [ʊ], [a] brightened toward [æ], [i] toward a variant of [æ] above the staff), to sidestep a collision of fo with fR1 or to track a helpful resonance strategy.

**How this sits with "A suggestion is an offer the singer may decline" (2026-09-25), DESK READING, free to wave off:** that a move away from the target is needed is a physical fact Insights may state; which shape the singer chooses stays an offer, never an instruction.

**The condition that bounds it (desk's proposal, ruled in):** modify freely within a vowel's own space; take care where the change would signal a different consonant or a different word (for example [ɨ] toward [i], «быть» and «бить»). That a brightened [ɑ] may blur the hard-consonant cue is a DESK INFERENCE, not a sourced claim.

**When a change is a problem, Dann 2026-09-29 22:05, his words:** *"An unnecessary vowel change at the top of the voice [is] a sign of a coordination problem. When a modified vowel starts to affect the way a listener understands the text, that to me is evidence of the coordination problem."* And: *"those who are terrific at coordinating these slight or radical changes can reject the fact that they are doing them. Singers are weird."* So the test is the outcome for the listener, not whether a change happened. This amends Smith's position (pp. 109-110) rather than adopting it.

**Insights informs; it does not argue. Dann 2026-09-29 22:07, his words:** *"Ilya does not exist to argue or antagonize such singers. I think the best we can hope for is to offer reliable, evidence-based information and hope that a curious singer who doesn't yet understand will seek to inform themselves further? That's why our strong citation practice is so important. I want Ilya users to know where to look to learn more."* Read with "A trail of breadcrumbs: how Insights cites" (2026-09-25). DESK PROPOSAL for the wording, not ruled: describe what happens acoustically at that pitch in general terms, never tell the singer what their own voice is doing or that their sense of it is wrong, and always give the source.

**Sources in the 2026-09-29 harvest:** Jones p. 144 ([u] toward [ʊ] on the top of a rising third); Miller, *Training Tenor Voices* p. 43 (lyric tenor modification spread across D4 to G4); Miller, *Securing Baritone...* p. 57 (the point varies by singer); Titze and Verdolini Abbott pp. 349-350 (fo crossing F1 destabilizes a glide). Herbst, "Registers: The Snake Pit of Voice Pedagogy", *Journal of Singing* 77 (2020-21): Part 1 pp. 176-177 (felt vibrations are feedback, not mechanism) and pp. 178-179 (listener expectation shapes what is heard; expert listeners split); Part 2 pp. 348-349 (vowel colour tunes resonance) and p. 354 (the singer may not need to know). Read by the desk 2026-09-29 22:09; Dann tied points 2 and 4 to "Insights informs; it does not argue". Harvest files in `~/Documents/Voice Pedagogy Library/Insights Research/_synthesis/`.

## HOW TWO SOURCES ARE USED: DAYME AND BOLLA. Ruled by Dann 2026-09-29; the wording of both was offered by the desk

**Dayme, *Dynamics of the Singing Voice* (2009).** Ruled 21:05, on the desk's words: used *"for tone and for teaching stance, and never as a source for a claim about the voice."* Her voice claims enter only as the study she cites; anything resting on her energy-field framing is excluded. Condition for departing: none stated.

**Bolla, *A Conspectus of Russian Speech Sounds* (1981).** Stated by Dann 21:26 to 21:30: Bolla is speech phonetics from one informant, accepted *"while interpreting it through a lens for healthy singing."* **Bolla is the source for where the tongue sits.** *"Lip-rounding, and whether a consonant is palatalized for each sound are regulated by Grayson. So is the pattern of reduction."* Where the two differ, the difference is recorded and curated for the Ilya user; Grayson is the authority for Ilya's symbols. Resonant singing adds its own shaping across the vocal tract; the singing sources govern that.


## THE FIRST MOMENTS OF CALIBRATION MUST BE EASY AND PAINLESS. Stated by Dann 2026-09-30 12:40

His words: *"I accept that I have a low voice. But I do not accept that my low voice is anomalous. Many many basses will use this tool. We must be prepared to meet them where they are. This is the very first vowel Ilya asks for as a sample. We must not let the very first few moments of a new experience (having a formant reading done) be negative for the user. This must be easy and painless. It is painful now. Fix this."*

Prompted by his own [i]: a loud, well-produced fry read 186 Hz and was met with "That reading looks unlikely", on the first vowel of the ritual (2026-09-30 12:35). Read with his courtesy-verification principle (2026-09-29 23:23, `OPEN.md` §N.168): verify without blocking; evidence decides, not policing. Default: nothing in the capture flow tells a singer their voice looks wrong; a question about a reading, if any, comes later and asks. The condition that would justify departing from it: a reading that cannot be a voice at all (a dead input), which the silence floor already handles.


**RULED 2026-09-30 12:43** (options offered by the desk): the singer is asked their voice type before the first vowel, "I don't know" a reasonable answer (*"a support to Ilya to reach for plausible parameters"*); and nothing stops the capture: an out-of-band reading is asked about once, at the summary. Brief `../sessions/brief-code-calibration-first-moments_r1_2026-09-30.md`.


## COLLEAGUES' RECORDINGS ARE NEVER PUBLIC. Ruled by Dann 2026-09-30 13:14

His words: *"Colleagues' recordings will never be public!"* Asked by the desk from Fable's critique (`../sessions/critique-intake-plan-fable_r1_2026-09-30.md`). Ilya is open source, so anything committed is public and permanent. **The rule:** real singers' recordings live only in a private store Dann controls; the repository holds synthetic fixtures and, for real takes, only their expected values and checksums; each volunteer signs a short bilingual consent naming the storage and how to withdraw; adults only. No exception is stated; any would be Dann's alone.

## ITALICS ON FOREIGN WORDS IN THE FRENCH. Ruled by Dann 2026-10-01 02:58

**His words:** *"I agree with Roberge on Italian musical terms, and otherwise we defer to OQLF."* Who offered the options: the desk (`../sessions/memo-overnight-A16_r1_2026-10-01.md`). Who ruled: Dann.

- **Italian musical terms follow Roberge's GDRM:** « On compose en italique les indications de tempo, de dynamique et d'expression » (https://roberge.mus.ulaval.ca/gdrm/08-itali.htm, read by the desk 2026-10-01). So *passaggio*, *zona di passaggio*, *legato*, *crescendo*, *decrescendo*, *piano*, *forte* take italics.
- **Every other foreign word follows the OQLF:** italic if not francized, roman if in common use in French (https://vitrinelinguistique.oqlf.gouv.qc.ca/24351/, read by the desk 2026-10-01). A word in French form (tessiture, mélisme, friture) is French and stays roman.
- The default with its condition, per tether 19: a term the two sources treat differently, or one the OQLF itself calls uncertain (« l'usage hésite parfois »), comes to Dann as a case.

## « FRITURE VOCALE », NEVER « FRY ». Ruled by Dann 2026-10-01 03:00 and 03:02

**His words, 03:00:** *"fry is an anglicisme which we do not want, nor a calque."* The desk then reported that « friture vocale » is itself a calque, but an attested one (French Wikipedia, "Laryngalisation": « La laryngalisation, voix craquée ou friture vocale (en anglais : creaky voice ou vocal fry) »), and offered keeping it or switching to « voix craquée ». **He chose 1 at 03:02: keep « friture vocale ».** Who offered: the desk. Who ruled: Dann.

- Ilya's French says « friture vocale », then « friture ». « Fry » and « vocal fry » never appear in the French, parenthetical included.
- The calibration question becomes « Qu'est-ce que la friture vocale? » (`i18n.ts:1068`, `calib.welcome.fryQuestion`; OQLF spacing, no space before « ? »).
- The Guide's « échantillons de fry » (`GuideContent.svelte:61`) leaves with the N.84 rewrite.
- Consistent with the fry essay's French, ratified 2026-09-30 19:45.

## "THE INFORMED EAR" IN FRENCH: « L'OREILLE AVERTIE ». Ratified by Dann 2026-10-01 03:18

Offered by the desk with three alternatives (« exercée », « éduquée », « sage »). Usito's sense 2 of « averti »: « Qui est expérimenté et a un jugement sûr », « public averti ». **His reservation, kept on record:** *"I'm just itchy about avertissement meaning warning. I don't want to imply The Warned Ear, but I think l'oreille avertie is probably the best we can hope for."* Usito's sense 1 is « informé et sur ses gardes »; a better French may replace it if one is found. Feminine: « oreille avertie ». **Confirmed by Dann 03:19:** *"Yes, discerning is a very good modal translation for the kind of informed I mean. I ratify l'oreille avertie."*

## How an Insights page is organized. Ratified by Dann 2026-10-11 03:53

**The structural guide for any edit to Insights' content.** Offered by the desk at 03:52 when Dann asked whether the page's parts follow a logic; ratified in his words: *"moments, totals and sources makes sense. and I love that the conclusions are unboxed and take priority above the squircles. This is very good logic... We will want to align with these structural guides."* The names "conclusion", "moments", "totals", and "sources" are the desk's coinage, used for this guide only; the page prints none of them as headers.

1. **The conclusion, unboxed and first.** The verdict ("How this key sits for you") and its reasons, grouped in the ruled order: range, what another key would change, what practice changes (`OPEN.md`, the purpose ratified 2026-10-10 23:17, point 4). This is the only part of the page that concludes anything.
2. **Squircle 1, the moments: where in the score.** "Where this piece meets your voice": single events, each tied to a bar, a note, and a vowel; local and actionable.
3. **Squircle 2, the totals: how much, across the whole piece.** "The measures behind these reasons": the cycle dose, seconds per pitch, time per vowel against its turn; the evidence the reasons' figures come from.
4. **Squircle 3, the sources: why, and where to read further.** "More to explore, and why": further approaches per moment, with full references; printed as endnotes (Dann 2026-10-09 13:03).

**The test for new content:** a new element goes where its kind lives. A conclusion goes unboxed at the top; a located event goes with the moments; a whole-piece figure goes with the totals; a reference or a further approach goes with the sources. Something that fits none of the four is a case to bring to Dann, not a fifth box.

**Considered and not taken, 2026-10-11:** the desk's proposal to swap squircles 1 and 2 (totals before moments). Dann kept moments, totals, sources.


## Tessitura, as Ilya uses the word

**AMENDED by Dann 2026-10-11 16:39, after reading Hoch (2014) and the Académie (both under this heading): the word has two senses, a singer's and a piece's, and the claim that it applies to melodies only is withdrawn (*"I sounds like I was wrong"*). The ruling stands on clarity: Ilya names the two spans it compares differently.** Stated by Dann 2026-10-11 16:15. Tessitura, as Ilya uses it, belongs to a piece: the region of the song in which the voice is most active (spends the most time), thought of as a span of adjacent pitches. It is hard to pin down. Ilya estimates it with Vieira Pacheco's method (`pachecoTessitura`, `apps/web/src/lib/insights/insights.ts:384`), which is one way among several; Ilya stays open to other experts' methods. The singer's own zone is the most comfortable part of their range, which may not match a piece's tessitura. His rewordings of two sources: McKinney (1994, p. 111) "that part of the range which is receiving the most use" is better said as the region of the song in which the voice is most active; Titze (2008) "the tessitura of a singer may not match the tessitura of the song" is better said as "the most comfortable part of a singer's range may not match the tessitura of the song".

**Ruled by Dann 2026-10-11 16:16:** *"comfortable working zone" is totall appropriate wording to describe this area of a singer's range. I don'thtink tessitura applies to people, it applies to melodies.* (transcribed as written). So every singer-facing string that calls the singer's zone "tessitura" becomes "comfortable working zone"; "tessitura" stays for a piece or a melody. Code identifiers (`tessituraLow`, `tessituraHigh`) are not singer-facing and stay. Who offered the change: the desk (2026-10-11 16:15, option 1); the wording is Dann's. Strings and French draft: `../sessions/draft-comfortable-working-zone-strings_r1_2026-10-11.md`.

**French RATIFIED by Dann 2026-10-11 16:25:** « zone de travail confortable », as drafted in `../sessions/draft-comfortable-working-zone-strings_r1_2026-10-11.md`, every row. The desk recommended it over « zone de chant confortable » and « lyrique »; Dann: *"Ok you wore me down. I ratify « zone de travail confortable »"*. Brief: `../sessions/brief-code-comfortable-working-zone_r1_2026-10-11.md` (QUEUE row 73).

**French authorities on « tessiture », read by the desk 2026-10-11 16:30 at Dann's request.** Académie française, 9e éd. (2024), https://www.dictionnaire-academie.fr/article/A9T0838: sense 1 (musique) is a voice's or an instrument's: « Partie de l'échelle sonore allant du grave à l'aigu, dans laquelle se situe ou se déploie une voix, un instrument ; étendue des sons pouvant être produits par une voix, un instrument » (« La tessiture d'un ténor, d'une soprano »); sense 2, « par extension », is a piece's: « Étendue des sons qui reviennent le plus souvent dans un morceau » (« La tessiture de cet air d'opéra ne convient pas à sa voix »). OQLF GDT (2014), « soprano » and « mezzo-soprano » fiches, define each voice by its « tessiture ». So French authorities apply the word to a voice first and to a piece by extension; Ilya's French uses only sense 2, which the Académie supports. Not read: Larousse (truncated teaser only), TLFi (fetch failed).

**English, read 2026-10-11 16:33 for comparison.** Merriam-Webster: "the general range of a melody or voice part"; specifically "the part of the register in which most of the tones of a melody or voice part lie" (its usage citations also apply it to singers, e.g. "across her full tessitura"). Britannica: "the general range of pitches found in a melody or vocal part"; "which part of the range is most consistently used". So the English dictionaries define a melody's or a part's; the French put the voice first. Dann 16:31: the Académie's sense 1 reads as range (« ambitus »); its sense 2 is correct.

**Hoch, *A Dictionary for the Modern Singer* (Rowman & Littlefield, 2014), p. 177, photographed by Dann 2026-10-11 16:37, read by the desk from the photograph.** "tessitura. The limited range of notes in which a singer feels most comfortable singing for extended periods of time. While many classically trained singers possess at least a two-octave range, most trained singers would fatigue if they sang in the wrong tessitura (either too high or too low) for an extended period of time. Tessitura is also the property of a musical score, referring to the range of notes in which a piece of music primarily "lies" (or "sits"). Voice teachers often examine scores to determine whether the tessitura is right for the singer to whom he or she is assigning the song or aria." (Hoch's parenthesis is a dash pair in print.) So an English singing dictionary puts the singer first and the score second. Its first sense is close to Ilya's "comfortable working zone" ("most comfortable singing for extended periods of time").

## Markup is a scholarly edition, not a performance score

**Said by Dann 2026-10-11 20:15**, on agreeing that the notes make room for the red crossing ring (`OPEN.md`, "THE RED CROSSING RING STANDS OUTSIDE THE SELECTION RING"): *"I feel comfortable with this because we are not generating performance scores, we are generating scholarly editions for thoughtful inspection."* (transcribed with his typing corrected). The desk reads it as a default, with its condition per tether 19: where the analysis needs room on the page, the engraving may give it, as long as the score stays legible to a singer (the acceptance criterion in `AGENTS.md`); a departure from performance-score spacing is not a fault on Markup.

## No empty space mid-document: how Text, Markup, and Insights fill their pages

**Asked by Dann 2026-10-11 21:38 to 21:46, on Insights for *Without Sun*, no. 1 (four pages, three gaps of 120 to 395 px measured in his Chrome at 21:39):** *"I'm noticing that the typesetting and graphs impose voids in the document and I want to eliminate them. What rule or process can we adopt that will allow most of Ilya's output to occupy page real estate responsibly?"* Scope (21:46): Text, Markup, and Insights; the last page may end short; Text's concession of its sixth system and Insights' page-breaking squircles stay. **The rules below were devised by the desk (21:47 to 21:50, after Dann asked for its advice on what was foreign to him) and RATIFIED by Dann 21:50** (*"Yes I accept the strategy you devised. Ratified!"*). Who offered it: the desk. Who ruled it in: Dann. Each is a default with its condition, per tether 19.

1. **Nothing changes order.** Music systems keep their sequence; prose keeps its sequence. Only figures move.
2. **Boxes and prose break across pages**, between paragraphs, list items, and suggestions, and inside a paragraph between lines, with at least two lines on each page. Never inside a figure or a music system. A heading never ends a page.
3. **Figures float.** A figure stays where it falls if it fits; otherwise it goes to the top of the next page and the prose after it moves up. Never more than one page, and never ahead of the text that introduces it.
4. **Pages of music share out their leftover space** evenly between the systems on the page, up to a maximum gap between systems; beyond it the rest stays at the foot. The maximum is a desk default, shown to Dann in pictures. Whether Gould states vertical justification is NOT ESTABLISHED; cite only the extraction, or mark it JUDGEMENT.
5. **Type does not shrink.**
6. **Ilya checks itself.** A test fails when any page but the last is more than a set share empty (15 percent to start, a desk default checked against real songs).

7. **Insights' notes are endnotes, RULED by Dann 2026-10-11 21:54** on the desk's recommendation (he asked at 21:53 whether endnotes would be wiser than footnotes for referential content). A section headed "Notes" / « Notes » sits at the end, before "Further reading": the numbered notes (today, Pacheco's definition of tessitura, `1`), their markers unchanged in the text, and the method line as the last item, no longer above page 1's footer. Why: footnotes take varying room from their own page, which fights the page-filling rules; the document is short; and Insights already closes with endnotes. Default, with its condition: a note the reader cannot do without on that page may be argued back to a footnote.

The brief is QUEUE row 79.

## Correspondence between the documents: the singer finds what Ilya discusses

**Asked by Dann 2026-10-11 22:01 to 22:03:** *"I want the user to be able to locate whatever Ilya discusses quickly and easily."* Three rules offered by the desk (22:05) and adopted by Dann 22:16 *"for now... We may massage them and modify them as we discuss"*. Defaults, open to revision.

1. **One address everywhere: the bar number.** Text, Markup, Insights, and Corrections point with "bar N". Bar numbers print as Gould and Ilya already do: at the start of each system and after a multimeasure rest (Dann 22:05: *"Musicians are accustomed to counting measures"*; the desk's proposal to number every bar was declined).
2. **When Insights discusses one note, it names bar, pitch, and syllable** (for example "m. 6 · A3 · ду [u]"), so the singer counts to the bar and finds the note by the word under it.
3. **Whatever Markup marks in red, Insights discusses.**

Also ruled 22:01: Insights' summary line says a note "sits close to" a vowel's first resonance (« s'approche de »), not "meets", because it counts every comment resting on fR1 while Markup's red ring marks only fo within a semitone of fR1.

## What a red squircle marks: a notable coordination demand. Ratified by Dann 2026-10-14 13:59

> **A red squircle marks a notable coordination demand: a place where this piece, as it stands in your score, asks your voice for a nuanced coordination that the voice literature singles out for attention. Insights describes each demand in plain terms, offers a cited strategy, and leaves the judgment to the informed ear.**

**Kept by Dann 15:43 over the desk's amendment of 15:4x**, which applied his rule of 15:39 that constructs take no agency: *"We can accept [this wording] simply becasue it reads better and parses more readily to a new reader than youir alternative... which is a bit breathless and jangly IMO"*. So the rule is a default, and readability for a new reader is a condition for departing from it.

Drafted in dialogue 13:20 to 13:59 (`../sessions/draft-markup-insights-one-set_r1_2026-10-14.md`). Who offered what: "coordination demand" was coined by the desk from Dann's ruled "coordination" (2026-09-23 22:39) and "demands" (2026-10-11 22:16); "notable", "nuanced", "describes in plain terms" (the desk's phrase, accepted), and "your voice" over "your voice type" are Dann's; "singles out for attention" and "as it stands in your score" are the desk's. Dann: *"Terrific!"*

- **Red is rare by design.** Dann 13:29: *"We are not looking for excuses or opportunities to populate scores wiht red squircles."* The prototype is his thesis (2020), Appendices B and C: five crossings in *Sunless*, one in op. 52 no. 1 (p. 206).
- **A squircle may bound a passage**, not only a note (Dann 13:29; his example, a leap of a major seventh).
- **"Your voice", not "your voice type", in what the singer reads** (Dann 13:51: *"we serve all the human voice types but I am wary of implying discrete cohorts that function differently"*). "Voice type" stays for a class compared or described as a class. The voice-family table decides what is watched, behind the page.
- **The mark follows the singer's score**, not the composer's print: a transposition, a chosen ossia, a traditional interpolation, or an edit changes what gets red (Dann 13:58). Choosing one ossia sibling removes the squircle its sibling would have carried (Dann 13:59).
- **Two tiers, no second mark** (desk's recommendation 14:00, ruled by Dann 14:06): Markup carries only the red; every other observation Insights makes points by "bar N", and on screen a tap on it opens Markup at that bar without leaving a mark. Dann: *"I agree with not littering the page with coded sigla... Here in Markup I think it would be traffic on the page competing unjustly."* Insights explains each squircle as its starting point and goes on to further observations. Treble voices may differ in how often squircles appear (for example if formant-tuning strategies earn them); left to be found.
- **Explain a demand once, in full, then point back to it** (Dann 2026-10-14 about 14:13, on Insights' repeats; transcribed 2026-10-19 23:3x from the audit of dropped requests, `../sessions/audit-opus-unbuilt-requests_r1_2026-10-19.md`, item 1, after the desk read his words in that day's chat; `STATE-archive.md:655` had said it was transcribed, and it was not). The full entry is written once, explained and cited, with the later bars tacked on: *"Fully express the first challenge, explain and cite, and tack on to it (see also mm. x, y, and z)"*. A later entry carries the citation by reference: *"A later entry points back to the fully-realized entry with citations ... we are essentiually creating literary pointers to prose memory locations."* "See above" is out because it is directional; *"any other identifier will do: See point 1 (if we arrange Inishts in an ordinal list)"* (transcribed as written). Nothing in "A trail of breadcrumbs" changes. In the same exchange: *"We need some kind of sensitivity to an editing pass that humanizes Insights' text."* Not built (QUEUE row 130). Condition for departing: none stated yet; a default under tether 19.
- **Many songs will carry no red squircle, and that is expected** (Dann 15:46: *"There is a very real possiblity that Markup will not produce a red Squircle for many songs and that is ok"*). Insights then confirms the fit with its reasons, per the purpose ratified 2026-10-10 23:17, point 5 (`OPEN.md`).
- **A red squircle may also mark an opportunity** (Dann 15:45, over the desk's recommendation to keep red for demands only): *"a red squircle can mark an opportnity on its own, or demands."* Insights' prose says which it is.
- **The style rules are defaults; the finished prose is judged by ear** (Dann 15:45): *"let the finished prose breathe; sometimes this means contradicting the guidelines to achieve that human qulality."* The voice rules (`../sessions/memo-dann-authorial-voice_r2_2026-10-14.md`) guide a draft; his ratification of each paragraph is the test.
- **Condition for departing:** none stated yet; this is a default under tether 19.

## What Ilya watches for depends on the voice

**Said by Dann 2026-10-11 22:09 to 22:16.** Context, his words: in his dissertation's sixteen markups (the Mussorgsky and Kabalevsky cycles) red squircles are few; *"The squircles show collisions of fR1 and fo, which in a bass voice is a notable event requiring adjustment. This criteria doesn't work with treble voices where they routinely sing at and above the pitch of turning: if so, treble printouts would be full of red squircles and large regions of whoop timbre... So it serves basses. But it would not serve sopranos."* The need: *"Help me develop that so that users of every voice type benefit from Ilya's insights and markups."*

- **The singer's question, offered by the desk 22:10, embraced by Dann 22:16:** "Show me the places in this piece where my voice, specifically, has something to manage."
- **What makes an event notable, a living definition (desk 22:10, Dann's open third clause 22:16):** an event is notable for a voice when (1) it is uncommon for that voice, (2) the literature says it calls for an adjustment in that voice, or (3) a reason still to be found in discussion.
- **How Ilya applies it (desk 22:10; Dann 22:16 *"I like your idea of a voice type lookup table"*):** a table of notable events by voice family, built from the literature, decides what to watch; the piece's own demands (how often, how long, how loud, for this voice) decide how much it matters (Dann 22:16: *"Yes to the demands of the melodic writing"*).
- **Seeds named by Dann 22:16:** the soprano's middle voice (his recollection, about D4 to F4, exact values to come from the literature; already on record: Dann ruled on 2026-09-25 at 02:44 to 02:45 that "the treble middle voice counts as a register demand, as Miller's weak region (MIL04-021) plus the passaggio edges", `OPEN.md`, N.173); tenors and formant tuning, sometimes on fR2, after Bozeman.
- **The families are the choral categories, Dann 2026-10-11 22:31:** soprano, mezzo-soprano, contralto, countertenor, tenor, baritone, bass. Subtypes (soubrette, coloratura, dramatic, Falcon, and the like) sit under their family, and *"a soubrette and a dramatic may not respond to the same advice"*, so a source that distinguishes them is kept distinct. He expects *"many good and many conflicting resources for us to curate"*: conflicts are recorded side by side, not resolved by the desk.
- **Next:** a literature extraction by voice family from his library, Downloads, and the existing `Insights Research` harvest.
- **Soprano, ruled 2026-10-12 00:34.** The desk offered eight events from draft r2 (`Insights Research/_synthesis/draft-voice-families_r2_2026-10-11.md`, soprano section, read whole), grouped and named by the desk: (1) low notes, chest or mixture, at E♭4 and below; (2) the weak note of the lower middle, C#5 to B4 by voice size; (3) the upper passaggio, F5 to G5 by voice weight; (4) a closed vowel set high; (5) above the first-resonance limit, then flageolet; (6) leaps that cross a register; (7) load: long, loud, or high-lying writing; (8) soft singing high in the range. The desk recommended 1 to 4 and 6. **Dann, 00:34: *"all of them? Although Ilya isn't yet equipped with sensitivity to dynamics but that innovation is coming."*** (typing corrected). So all eight are watched for a soprano; 7 and 8 take their dynamic half when Ilya reads dynamics (N.177, N.178). Conflicts inside each event stay side by side in the draft. Who offered the grouping: the desk. Who ruled it in: Dann.
- **Mezzo-soprano, ruled 2026-10-12 00:36.** The desk offered the same eight events at the mezzo's pitches (draft r2, mezzo and treble (shared) sections, read whole): chest to E4 (F4); the weak note about B4 to B♭4; the secondo between E5 (F5) and F5 (F#5); flageolet B5 or C6 (Miller's figure and text disagree). Dann, 00:36: *"yes"*. **DESK DEFAULT offered in the same message, not objected to:** for every treble voice, what makes event 1 matter in a piece is Jones's list (2017, pp. 170 to 171): a forte, an isolated note, close downward steps, a large downward leap, the end of a long breath line, an open vowel; the forte waits for N.177. The remedy dispute at the primary transition (soften to hide it, Henrich; keep loudness, D. Miller and Schutte 2005) stays side by side.
- **Contralto, ruled 2026-10-12 00:48.** The same eight events, at the pitches of Richard Miller, *Training Soprano Voices* (2000), Fig. 2.8, p. 25, and p. 145, both checked on Dann's photos (IMG_6172, IMG_6086): event 1's zone F4 to G4 (A♭4), where the Lower Middle begins and chest ends; the secondo D5 to E♭5; the upper range E♭5 to A♭5; flageolet A5 or B♭5, 'seldom developed'. Event 2's weak note stays without a pitch until a source prints one. McKinney's and Howell's ordering (contralto transition lowest) stays beside Miller's in the draft. Offered by the desk 00:48; Dann: *"yes"*. **Not ruled, DESK INFERENCE offered 00:44 to 00:46:** each panel's overlap of chest and Lower Middle (soprano B♭4 below: B♭3 to E♭4; mezzo C4 to E4 (F4); contralto F4 to G4 (A♭4)) is a zone where the singer chooses chest or a head-based mixture, and Miller's primo arrow marks where chest has to stop for the voice's weight (pp. 26, 144, 145). Dann did not confirm it.
- **Countertenor, HELD 2026-10-12 00:52 (DESK DEFAULT), not ruled.** Dann, 00:51: wary of pronouncing on countertenors without solid literature; most countertenors and male altos are, in his understanding, baritones who cultivate head voice and falsetto; pitch overlap with the mezzo may not mean the same acoustic transitions. Read whole by the desk: Chenez 2011 (11 singers; transitions B3 to E4, F#4 to A4, C#5 to E5; 'registers similar' to the mezzo, but resonance strategies differ, attributed to lower male formants), Echternach et al. 2011 (JOV 25(6), 7 male altos, MRI; instructed shift B3 to C4), Howell 2015 (lecture-recital; formant events individual). Only the register pitches are recorded as supported; resonance events (3, 4) are not borrowed from the mezzo. Owed: fetch, file, and read Sundberg and Høgset 2001 (LPV 26) and Tom et al. 2001 (JASA 109); Herbst et al. 2009 and Braithwaite 2020 are in the library, unread. **Dann, 00:52:** White has written on countertenors, and a countertenor colleague of his frowns on White's assertions, so he is sceptical of them; nothing by White is in the library (searched 00:53). **Dann, 00:53**, of Chenez's finding that no countertenor showed the mezzo's dominant fifth harmonic at the chest transition, attributed to lower male formants: *"Yes, this seems likely."* So the countertenor's resonance events stay his own, not the mezzo's. **Added 01:15:** Thoresen 2012 (DMA, *Teaching Countertenors*, Dann's Dissertations folder, read whole by a Sonnet helper): chest to reinforced falsetto 'usually somewhere between c4 and e4' (p. 69, unsourced); secondo near C5 for a contralto-like and near E5 for a mezzo-like countertenor (p. 68, citing Miller, *Structure of Singing*, p. 135); vowel modification toward schwa is 'in my experience'. The White Dann's colleague frowns on is likely Ernest G. White, *Sinus Tone Production* (1938), which Thoresen rejects; Thoresen says Giles's method is built on it (p. 7), so Giles 1994 carries the same caution. Leads with Dann's NATS access: Miller, 'Countertenoring', JOS 57(2), 2000; McCoy, 'Falsetto and the Male High Voice', JOS 59(5), 2003. Henrich Bernardoni et al. 2014 (JASA 135) and Henrich et al. 2011 (JASA 129) filed in the library 2026-10-12. TPL's Academic OneFile holds neither LPV nor JASA (searched in Dann's session 01:08, with JOS as positive control). **Dann, 00:57:** *"Yes to your whole Functional Difference section."*
- **Tenor, ruled 2026-10-12 00:57.** The same eight events, with Richard Miller's passaggio pitches by category (*Training Tenor Voices*, 1993, pp. 9 to 13: tenorino E4 and A4; leggiero E♭4 and A♭4; lirico D4 and G4; spinto C#4 and F#4; robusto and usual Heldentenor C4 and F4; some Heldentenors near B♭3 and E♭4). For men event 1 is chest carried past the primo, not chest chosen low. **DESK DEFAULT:** lirico pitches unless the singer says otherwise; how the singer says it is a later design question. Dann, 00:58: *"yes the same eight events apply to the tenor, with Miller's pitches by category"*. Started 22:33: a Sonnet sort of the 883 harvested claims that name a voice type (of 1,701), into a draft table per family.
- **Baritone, ruled 2026-10-12 11:42.** The same eight events, with Richard Miller's lyric-baritone pitches as the default unless the singer says otherwise (*Securing Baritone, Bass-Baritone, and Bass Voices*, 2008, p. 57: primo 'the B3 region', secondo 'around E4 or E♭4', worked as E♭4, pp. 70, 78-79; the dramatic baritone's modification from about B♭3). Event 2 has no pitch (no source prints one). **Plus a ninth, the low edge** (offered by the desk; ruled in by Dann): a note near the voice's floor, after Miller, *JOS* 56(3), 2000, p. 51 (some professional baritones have trouble with B♭2; a young baritone's A2 or A♭2 can disappear). The other secondo figures (Bozeman 2008, E-F4; D4 to A♭4 in three sources) and the two ring bands (2800-3200 Hz, Miller 2008; 2500-2700 Hz, Dmitriev and Kiselev in Yan et al. 2013) stay side by side in draft r3. Presented from `../sessions/present-voice-families-baritone-bass_r1_2026-10-12.md`; Dann: *"yes"*.
- **Bass, ruled 2026-10-12 11:44.** The same eight events plus the low edge, nine in all, with the bass-baritone's pitches as the default unless the singer says otherwise (Miller 2008: primo A3, p. 79; secondo D4, pp. 79, 83, 85; modification from A♭3 or G3, p. 58; Bozeman, *Choral Journal* 48(12), 2008, pp. 60, 66: a low bass's passaggio A3 to D4, turning-zone top D-D♯4). **Event 5, the first resonance met, is weighted as the bass's own**, because it is uncommon in the bass (Wolfe et al. 2008, p. 17), which is Dann's own reason for his red squircles (2026-10-11 22:09). The low edge: notated floors D2, E2, F♯2, C2 and a young low bass's ceiling of C4 (Ord, *JOS*, 1995). Kept side by side, not resolved: the bass secondo (D4 against D♭4 by Miller's arithmetic, D4 or E♭4 in D. Miller 2000); Strohbass and fry (Miller 2000; Miller 1986; Leyerle in Nix et al. 2005). Basso cantante and basso profondo: NOT ESTABLISHED. Dann: *"yes"*. **With this, every family is ruled except the countertenor, which stays HELD.**

## A hue names one idea. Ruled by Dann 2026-09-13

Transcribed 2026-10-12 by the desk (Opus) from `INBOX.md` (the line of 2026-09-13, "THE COLOUR STORY, SETTLED"), as `SCHEDULE.md` week 5's housekeeping (COLOUR-7). Nothing was reworded that changes its sense.

**The principle, in his framing:** a hue names ONE idea, and a band takes the hue of the idea it holds, wherever that band appears. A hue travelling into another room is not a collision; it is the system working.

**The map, as ruled:** sage = the words (Text, the Input band); lavender = notation and voice (Markup, its band, the turning layer, the pacifier); cobalt = information (the Guide, the Piece band; Piece stays cobalt, ruled); rose = your voice, explained (Insights); umber = the book (Learn). The one move the ruling required was Learn from rose to umber, because rose was carrying two ideas.

**In the tree, read 2026-10-12:** `apps/web/src/app.css:33-39` states the principle ("A hue names one idea: sage the words, rose your voice, cobalt information, lavender the melody, umber the book") and cites the spec, `docs/sessions/spec-colour_r1_2026-09-13.md`; `--umber` is Learn's accent (`app.css:58-59`). The tree's comment says "lavender the melody" where the ruling says "notation and voice"; the desk reads these as one idea and changes neither.

Who offered it: Dann, correcting the desk, which had wrongly called cobalt on Piece a collision (withdrawn 2026-09-13).

## The target, in Dann's words. Ruled 2026-10-18 18:44

*"a colleague drops a photocopied scan or pdf [amended by Dann 18:48: "scan, PDF, or photograph"] of a Russian song, and Ilya gives back the correct transcription (Text), the marked-up melody with the sung syllables seated under it, in IPA and syllabified modern Cyrillic (Markup), reading at least 9 of 10 syllables without anyone typing the poem, and reasonable, relevant, and human-sounding insights germane to the user's voice and the piece in the key presented (Insights)."*

Who offered it: the desk read THE ONE THING back to him widened from the notes to the words; he amended it to name all three tabs. The same minute he re-dated 2026-10-30 as the day he shares Ilya with colleagues, not the release (`SCHEDULE.md`).

## WHAT ILYA IS, AND HOW IT TREATS A SINGER'S DATA. Stated by Dann 2026-10-20 23:54 to 2026-10-21 00:05

**His words, 23:54:** *"Ilya will not commercialise. I delibneratly deisnged ilya from the beginning as free and open source,. my contribution to our field"* (transcribed as written). **His words, 00:03, on why the sharing questions settled:** *"I think what settles it for me is that the user initiates the contact, we don't solicit therir data"*. **His words, 00:05:** *"ever and anything are scary words for me. I'm mainly interested in providing an excellent app that is useful and flexible and expandable. Sometimes that means accepting data from users. I'm not interested in mailing lists or commercializing the app. I'm interested in making the most robust tool we can make, in the hope that it eliminates any credible boundary (other than a foundational education in IPA) to accessing Russian vocal lit"*.

**The principles, each a default with the condition that would justify departing from it (`CONTRACT.md` tether 19):**
- Ilya is free and open source and is not commercialised. Condition for departing: none stated by Dann.
- The singer initiates the contact, and Ilya does not solicit a singer's data. By default a Send sits quietly where the singer has already opened the word or the voice, and Ilya does not prompt, count, or badge. A prompt may appear where it serves the singer's own task, when Dann rules that one in by name. DESK DEFAULT wording of the condition, his to overrule.
- Ilya's purpose: the most robust tool that can be made, useful, flexible, and expandable, so that no credible boundary remains to Russian vocal literature other than a foundational education in IPA. It may accept data a singer chooses to send. It keeps no mailing list.
- Ilya's output supports the study of a score the singer holds and does not replace it. His words, 23:53: *"Classical singers require the full score to responsibloy study and perform. Ilya provides a kind of scholarly support."* A one-line statement of purpose in the Guide and the footer was a DESK lead and is DROPPED by Dann 2026-10-21 20:36: no sentence goes into the Guide or the footer; his own words of 23:53 above are the position (`OPEN.md`, "THE STATEMENT OF PURPOSE"). A grep of the renderer is owed before any published sentence says no piano staff is drawn.

**Where each is already applied:** a singer-pressed Send of one correction pair is allowed, amended into the text-seating design by name (`OPEN.md`, N.135 stage 3, item 7); a voice profile card is a separate artifact from the binder, made and sent by the student, and the binder's no-sharing header stands (`INBOX.md` 2026-10-20 23:46 to 23:49).

## A CLICK ON AN EDITABLE ELEMENT OFFERS ITS CARD. Ruled by Dann 2026-10-21 00:52 to 01:07

**REVISED BY DANN 2026-10-21 01:28, NOT YET RE-RULED: treat the whole section below as under reconsideration.** His words: *"Look, we don't really need the card. Clicking the clef can invoke the right section of Corrections to alter the clef. That way we cna be consistent and stop trying to electrifyb the entire WYSIWYG."* (transcribed as written). What survives of 00:52 to 01:07 is not settled; the next desk asks him one question before any build: does a click on a word open the right section of the existing controls (the Inspector for a word, Corrections for a clef), with no new card?

**His words, 00:52:** *"I want the entire WYSIWYG made live so that the user doesn't have to dig through controls to find anything if they dont want to: a click will just invoke the right control in the right state to address the element they clicked."* And: *"Offering the user context-appropriate cards is already something Ilya does with its on-score Clef selector. Mobile can achieve this. Let's lean into it. The user can always go the long way and invoke Loupe, Corrections, and so on. BUt I think having ILya offer a curated list that responds to context is superior from the perspective of rthe user. Let's prioritize the user experience and give Calm Authority, simplicity, and ease."* On the cue, 01:05: *"Nothing. I'm happy letting this aspect be part of the user's progressive disclosure... Let it be a process of discovery. We will fully document all finctioanlity in GUIDE"* (all transcribed as written).

**The rule:** each editable element on the Paper offers a card of the edits that apply to it, in the state it is in; the Inspector, the Loupe, and Corrections remain the long way. Nothing marks a pressable word on a phone; the Guide documents every card, in both languages. Three conditions, ratified 01:07: opening a card changes nothing; every change a card makes has its own way back; a scroll or a drag that starts on a word opens no card. Every card closes by an X in its top right corner, by a press outside it, and by Escape. The first edit is the # break (QUEUE row 152, N.194). Design: `../sessions/design-click-to-card-text-words_r1_2026-10-21.md`.


## ILYA ENCOUNTERS THE VOICE AS IT IS. Ruled by Dann 2026-11-13 12:29 to 12:34; the four clauses were offered by the desk

His words, transcribed as written: *"I feel like Ilya outght ot be able to resond to the voice agnostically, ecumenically? ... I want the tool to =encounter the voice openly and helpfully."* (12:29); *"Yes to Ilya encoutners the voice as it is. This is our gospel :)"* (12:34). Occasion: M0 (`OPEN.md`, N.199, M0 MEASURED): the extractor looked for the asked vowel's expected peak (`apps/web/src/lib/voice/engine/extract.ts:135`, `:159`, read 2026-11-13) and so confirmed a wrong vowel; Dann 12:29: *"Today the expectation reaches into the measurement and shapes the answer" <--- this is what nhas been nothering me.*

1. **The measurement is agnostic.** No vowel, no voice type, and no other singer's voice reaches into it; only the physical limits of a human tract and of the instrument.
2. **The status is the measurement's own** (12:34: *"yes the status is the measurements own"*). Captured or provisional comes from the quality of the evidence alone, never from a band.
3. **The neighbourhood is a description set beside the reading, never applied to it.** It never demotes, discards, or blocks a reading. Dann 12:34: *"the neighbourhoood ovoid is a description dressed up like a prescriptive shape... this is subtle because we want to offer reassurance to the user while they produce their authentic phonation. My bias an optimism make be believe most educated singers (and that is our user cohort at a minimum) can phonate on vowels on demand. their values will agree with the reality of their vocal tracts. This is right and good. Ilya needs to make sens eof their output and wranlge it usefully for MELODY and INSIGHTS. All in the service of the user who doens't need to know anything about how Ilya is working."*
4. **The voice type is scaffolding only** (12:34: *"Yes the voice type is scaffoldiong only."*): placeholders before the singer sings, and the drawn zones. Once the singer's own vowels exist, their voice is the reference.

Related, same session: a sample the singer gives is real data and outranks Ilya's placeholders; Ilya is a tool, not an inviolable authority; a mismatched vowel is met once at the summary with keep or sing again, and is never reassigned (`OPEN.md`, N.199, 12:16 to 12:20). Consequence owed in code: the extractor measures without priors, and the plausibility guard stops demoting readings; Insights' use of "plausible or kept" readings changes with it and is measured before it ships.

## THE PAGE IS THE FOCUS SURFACE; THE DRAWER HOLDS THE NECESSARY CONTROLS. Stated by Dann 2026-11-14 08:21

His words, transcribed as written: *"The WYSIWYG is the focus surface, the Drawer are necessary controls."* Occasion (`INBOX.md`, 2026-11-14 08:21): the desk had offered a previous and next pair on the word stack, so that a singer could step through words without returning to the page; Dann: *"Each new word costs a trip back tot he page seems ok to me?"* The desk withdrew the offer. What it means for a design: a control that lets the singer work without looking at the page is weighed against this before it is offered. Not walked: whether the trip costs more on a phone. Homed here by the desk 2026-11-14 19:5x from the phone thread's record.

## ILYA'S NAME AND ITS VERSION. Ruled by Dann 2026-11-15 13:31 and 13:35; the design was offered by the desk

His ask, 13:22, transcribed as written: *"We call it Ilya 2026A in the footer and in the Ilya sigil. I'm re4thinking that and I need your help. Currently a version of Ilya exists in the wild as a transcription-only app. This release dignificantly expands Ilya's functionality. Should we just call it Ilya or should we append a years marker and/or a version letter within that year? Help me integrate version control and coherent branding for the usership"*. Occasion: the public app at ilya.dannmitton.com showed "2026A" in its sigil (seen by the desk 13:2x), and the release's code carried the same label in the same three places, so two different Ilyas would have shared one label.

His ruling, 13:31, transcribed as written: *"I like your suggestions and We adopt all of them."*; *"I like that the qualifying concatenated letter advances each time `main` moves! Excellent"*; *"I like structured planned announcements to coincide with a new alphabetic marker"*; *"Yes to footer, about, exports, and citations. Very good."*; *"Yes let's call the formatted branding identifier the sigil (not badge or mark), that will make sure we're always talking about that aspect of the brand's visual identify."*; *"pelase implement you ideas within our Calmn Authority aestehtic and application: Ilya alone in the sigil and the page logo, with 2026b in the footer and the About line"*.

1. **The name is *Ilya*, alone.** The sigil carries the name and nothing else.
2. **"The sigil"** is the word for the formatted branding identifier, the bracketed [*Ilya*] (his word); never "the badge" or "the mark". The desk reads it as naming the device wherever it stands, in the app bar and at the head of a page; his to correct.
3. **The version is a year and a letter.** It shows where someone asks which *Ilya* made a thing: the footer of every page, the About entry in the GUIDE, the files *Ilya* exports, and the citation.
4. **The letter advances each time `main` moves, and at no other time.** The release of 2026-11-20 is 2026b.
5. **Each new letter comes with a planned announcement.**
6. **Every standing surface states the current licence only.** Dann 13:32, transcribed as written: *"Do we have to be this specific: "2026a and earlier under MIT, 2026b onward under AGPL."? Cant we just say the current license? Who does the histortical information benefit?"*; 13:35: *"Proceed"*, on the desk's answer that the history serves only the holder of an older copy, whose rights rest on that copy's own licence file. The by-version boundary was the desk's idea and is withdrawn. The change of licence is said once, in the 2026b announcement.

Spec, drafts, and build: `OPEN.md`, N.202.
