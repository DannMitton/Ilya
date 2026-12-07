# Ilya's interface text: how Ilya names and presents its own parts to a singer

Ratified by Dann 2026-11-01 22:35 ("I just looked and I ratify both"), from the desk's draft r2 of the same evening; ratification is approval at that moment, and the guide changes when consistency or the singer's need calls for it (`docs/memory/CONTRACT.md` §1 item 11a). Drafts r1 and r2, Fable's review, and the rulings behind each rule are in `docs/sessions/` and `docs/memory/INBOX.md` (2026-11-01).

`SKILL.md` keeps the house style for all writing (Canadian spelling, Oxford comma, no em dashes, voice, tense); this page adds what is particular to text a singer reads inside Ilya. Each convention carries its reason. Where a rule describes the tree after a build that has not landed, it says which; the list of those is at the end.

## 1. Scope

Everything a singer reads: every interface string (`apps/web/src/lib/i18n.ts`), every message Ilya shows, the GUIDE, LEARN, and the printed pages, in English and French. Code comments and the contributors' legend follow `code-conventions.md`.

## 2. One term per concept, in both languages

**Rule.** Each part of Ilya has one name in English and one in French, matched one to one. **Reason:** a singer who meets two names looks for two things; the audit found one control under three French names.

**The record.** `apps/web/src/lib/names.ts` is the record. This table is its summary for people, and `apps/web/src/lib/names-table.test.ts` checks the English and French of every row whose key has a record there. `ARCHITECTURE.md`, "Names", is the machine-checked table of the same records.

| concept | key | English | French | gender | capitals |
|---|---|---|---|---|---|
| transcription document | `tab.text` | TEXT | TEXTE | m. | yes |
| score document | `tab.markedScore` | MELODY | CHANT | m. | yes |
| analysis document | `tab.insights` | INSIGHTS | APERÇUS | m. pl. | yes |
| lessons | `tab.learn` | LEARN | LEÇONS | f. pl. | yes |
| help | `tab.guide` | GUIDE | GUIDE | m. | yes |
| the panel of controls | `drawer.pull` | DRAWER | TIROIR | m. | yes (Dann 22:12) |
| piece band | `group.piece` | PIECE | PIÈCE | f. | yes |
| voice band | `group.scoreMarkup` | VOICE | VOIX | f. | yes |
| input band | `group.input` | INPUT | ENTRÉE | f. | yes |
| published text field | `intake.view.poem` | POEM | POÈME | m. | yes |
| sung text field | `intake.view.lyrics` | LYRICS | PAROLES | f. pl. | yes |
| repertoire station | `songs.heading` | REPERTOIRE | RÉPERTOIRE | m. | yes |
| export station | `binder.heading` | EXPORT AND IMPORT | EXPORTATION ET IMPORTATION | f. | yes |
| notation station | `cosmetic.heading` | NOTATION | NOTATION | f. | yes |
| analysis station | `console.placeholder` | ANALYSIS | ANALYSE | f. | yes |
| dictionary tab | `inspector.dictionary` | DICTIONARY | DICTIONNAIRE | m. | yes |
| the magnifier over a note | (component) | LOUPE | LOUPE | f. | yes |
| stations of the LOUPE | `loupe.station.*` | DURATION, PITCH, ACCIDENTAL · ENTRY, UNDERLAY | DURÉE, HAUTEUR, ALTÉRATION · SAISIE, PLACEMENT DES PAROLES | f., except PLACEMENT m. | yes (Dann 22:13) |
| panels of the LOUPE | `loupe.station.corrections`, `loupe.syllables` | CORRECTIONS, SYLLABLES | CORRECTIONS, SYLLABES | f. pl. | yes |
| the sheet under the DRAWER | `drawer.paper`, `a11y.paper` | the page | la page | f. | no: an ordinary word (Dann 22:13) |
| a syllable's place under a note | | placement | placement | m. | no |
| spot controls | `inspector.spot.reduction`, `inspector.spot.reconstitution` | Spot reduction, Spot reconstitution | Réduction ponctuelle, Reconstitution ponctuelle | f. | no: controls (§4) |

Open for Dann (French, flagged by the audit): the storage messages say "syllable placements" / « Vos syllabes »; `a11y.drawer` names the DRAWER "Controls" / « Commandes ». Each needs one ruling.

## 3. Named places in capitals

**"Band" is the build's word, never the singer's** (Dann 2026-11-16 01:14, transcribed as written: *"A reminder that what Ilya calls a band. is not german to the user. Users understand panes and windows and fliedls and blanks."*). A singer-facing string names a DRAWER section by its capitals alone; where a classifier is needed, it is "pane" (« volet » in French, ratified by Dann 2026-11-16 01:20).

**Rule.** A place in Ilya is written in capitals wherever a singer reads it: every row marked "yes" above. French keeps every accent, cedilla, and tréma on capitals (OQLF, Vitrine linguistique, « Accents, trémas et cédilles aux lettres majuscules »). **Reason (Dann 12:19, 13:26):** capitals set the place apart from the ordinary word: open TEXT, but read the text; type in LYRICS, but sing the lyrics.

**What counts as a place:** something on screen, with a visible name, that a singer goes to: a tab, a band, a field, a station, a panel, the DRAWER. A tab, a band, a station, and the DRAWER's pull are places even though a singer taps them: capitals, no chip. Not a control that does something (§4), not a mark on the page, not the page itself.

**Where the capitals live.** The value in `i18n.ts` carries them. CSS `text-transform` may remain where it is, but it is never the only source, so the printed page, a test, and the screen show the same word.

**Legibility, the condition Dann set (13:26):**
- Capitals mark the name only. Articles, prepositions, and possessives stay lower case: "in the LOUPE", « dans le CHANT ».
- No possessive on a place name: "the notation conventions used by MELODY" (Dann 22:10), never "MELODY's".
- Never pluralize a place name. Verb agreement follows the word: "INSIGHTS forecasts", « Les APERÇUS prévoient ».
- In French, prefer a classifier before the name: « le champ ENTRÉE », « l'onglet GUIDE », « la station ANALYSE ». The article agrees with the classifier, the reader learns what kind of place it is, and no apostrophe meets a capital. Where elision cannot be avoided, the apostrophe stays lower case: « l'ENTRÉE », as French sets « l'ONU ».
- **Text only a screen reader speaks stays in ordinary case** (Dann 22:14): `a11y.*` and every `*Aria` key name the place by its word ("Melody" / « Chant »). The capitals' reason is visual; a listener does not hear them, and some screen readers spell short capitalized words letter by letter.
- The same name may appear twice on one screen (the LEARN tab, the contents heading, the page heading): legible, allowed.
- Where capitals would make a sentence hard to read, rewrite the sentence; do not drop the rule.

## 4. Controls, messages, terms, and steps

- **A button** is named by its exact label, in bold inside an outline chip drawn like Ilya's own buttons. **Reason:** the singer matches shape and words to what is on screen; the chip says "this is something you press".
- **A checkbox, a toggle, or a field's label** is named in bold by its exact label, no chip. **Reason:** bold says "find these words on screen".
- **A message Ilya shows** is quoted exactly, in quotation marks (« » in French).
- **A term defined on first use** is italic, once. **A foreign term** in English is italic everywhere, as the French sets it (*zona di passaggio*; Dann 12:22).
- **A directive** is a numbered step, one action per step, the condition before the action.
- **A message says what is there and what to do next** (Dann 2026-11-15; `SKILL.md`, "Say what is there, not what is missing"). A page with nothing to show names what it reads and where the singer gives it. **Reason:** a singer who has done nothing wrong reads "no", "nothing", and "cannot" as a fault, and a sentence about what is missing gives no next step. A refusal that protects the singer's work is still said plainly.
These apply where they help a singer find the way, never as decoration (ratified 2026-10-31).

- **Relevant and actionable** (Dann 2026-11-18 13:28, transcribed as written: *"Our lines must be relevant, and must be curative (curational?). We help the user, not jsut declare that there is a problem."*). A line fits the singer's actual state and ends on what to do next; it never only names a problem.
- **True enough to act on** (Dann 2026-11-18 13:59: *"what the user needs is a statement that ins basically true, while seriving their nee4d for a curated user experience."*). A line is judged by whether the singer can act on it, not by whether it maps every case in the code.
- **Repair the whole sentence, not the figure inside it** (Dann 2026-11-18 20:38, transcribed as written: *"Yes repair this. Are you unclear on the purpose of the user feedback? Please make our process, text, and its purpose align."*). When a line is wrong, the unit of repair is what the line tells the singer about their state and what to do next, never the datum inside it on its own. A fix that corrects a count inside a sentence whose claim is still false has made the sentence more convincing, not more true. Occasion: lane 69's r3 made MELODY's count honest and left "Your profile is now set" on a page shown to a singer with one vowel sampled. Worded by the desk; Dann's to strike.
- **Fry is sampled, never sung** (Dann 2026-11-18 13:53: *"I am wary of using the word sing to desccribe intoning in vocal fry."*). The words for fry are "sample", "fry sample", and "record"; the word "sing" is kept for singing.
- **"Sustain" and "maintain", never "hold"** (Dann 2026-12-04 19:22, transcribed as written: *"we don't tend to use the word 'hold' instructively, because of its static connotations. Singing is mevement, and hold is static."*). An instruction to the singer says "maintain that shape", "sustain the note". **Reason:** the words keep the breath and the tract moving; extends `AGENTS.md`'s "Sustain, never held" (`../memory/INBOX.md:1112`).
- **Positive pedagogy** (Dann 2026-12-04 19:32, transcribed as written: *"I believe in positive pedagogy, and expressing isead in terms of positive cues and action verbs instead of negative cues and prohibitions? Can we adopt that?"*; adopted the same minute). A line says what happens or what to do, with an action verb, and leads with the positive: "Choose a voice type to bring in the coloured ovals", not "Undeclared voices cannot show ovals". A modal like "can" reads as permission, which suits a gate (19:3x). **Truth still binds:** a positive line promises nothing the code does not do (`../memory/INBOX.md:1114`).
- **A notice says what it means, not what is on screen** (Dann 2026-12-07 00:45 to 00:47 UTC, on A5's note; transcribed as written: *"it diverts attantion away form the obviousl interface stare, to its significance for the user and offers a possible explanation to corrobrate teh re-take request"*). A message from Ilya gives the singer the reading's significance and a likely cause, then what to do. It does not restate what the screen already shows.

## 5. Musician's words, not the machine's

A string speaks the notation: a bar, a note, a dotted half, your score (`CONTRACT.md` §3 tether 22). Never a flag, a token, a reading, a seat. Pitches name the letter and the octave index in both languages (A4, C4). « plis vocaux », never « cordes vocales ».

## 6. Where text lives

Every interface string lives in `i18n.ts` and is read through its key; no label is typed into a component as a language choice. **Reason:** one place to change a name, and the tests can see it. Consistency batch 1 moved the labels out of components: the audit's grep found 117 language choices in 20 files and now finds 24 in 14, none of them a label (`report-code-consistency-1-step1_r1_2026-11-01.md`). The GUIDE and LEARN keep their prose in their components, and every place or control they name uses the term in §2.

## 7. French

French follows `CONTRACT.md` §7: OQLF spacing, the feminine-first pair for a person (« votre professeure ou professeur ») or a neutral wording, and Dann rules every French string before it reaches `Shane`. The desk drafts each with a recommendation and its reason.

## 8. How the rules are kept

Tests enforce what a test can see. Today: `apps/web/src/lib/retired-names.test.ts` reads every retired name from `names.ts` and keeps it out of `i18n.ts`, LEARN, and the contributors' legend; the GUIDE is read for the one retired name `Fit` until row 171 adds every pattern. Planned for batch 4: a test that every i18n key has a reader, and a test that every control the GUIDE names matches a drawn label. A rule no test can check is checked in review.

## Not yet true at `9fa20430`

`tab.melody` and the other code names that still say Markup (batch 3); the GUIDE using the names table's terms everywhere (row 171); the unread-key and GUIDE-controls tests (batch 4). Messages that still state what is missing, read at `2c07ab75`: `insights.silence.noScore` (`i18n.ts:1833`), `insights.method.silent` (`:1824`), `profile.withheld.lede` (`:1466`); the whole list is owed (`docs/memory/OPEN.md`, N.203).
