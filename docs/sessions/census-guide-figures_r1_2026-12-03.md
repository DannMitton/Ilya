# The Guide's figures: what they show, how old they are, and what ships unseen

r1, written by the desk 2026-12-03 03:0x to 03:2x. **Looked at on the running preview and measured
on disk.** Plan items B2 and E2 both take their work from this. Nothing here is taken from the
record.

**The instrument.** The newest READY `Shane` preview,
`ilya-5mk0kke9b-dannmittons-projects.vercel.app`, deployment `dpl_7emwWgJMVT5QuBh79CP8B2kAbYEh`,
built from `Shane` at `61b2233e`. Chrome on Dann's machine, window 1316 by 903. Files measured in
the working tree at `100163da`.

## The four facts

**1. Every figure in the Guide is dated 2026-06-12 02:54.** All 39 files in
`apps/web/static/guide/` carry that one timestamp. The ratified names a singer reads today all
post-date it.

**2. The two languages share one image set, and it is in English.** `GuideContent.svelte` holds 30
`<img>` tags pointing at 15 distinct files, each referenced exactly twice, once in the French
section and once in the English. **So a French singer is shown an English interface in every figure
of the guided tour.**

**3. 24 of the 39 files ship and are never shown.** Referenced: 15 files, 521,318 bytes.
Unreferenced: 24 files, **746,880 bytes**. All 39: 1,268,198 bytes. **59 per cent of the Guide's
shipped image weight is never drawn**, and the byte count is stated here because nothing goes into
`static/` without one (`CONTRACT.md` §8). No referenced file is missing, so no figure is broken.

**4. Figure 1's caption contradicts its own image, and both contradict the app.** Seen on screen in
French at `#guide-walkthrough`:

- **The image, `guide-step-01.webp`,** shows a Drawer of METADATA, ANALYSIS and NOTATION; three
  tabs at the foot reading TRANSCRIPTION, LEARN and GUIDE; English field labels; and on the page
  the sentence *"Enter your Cyrillic text in the drawer on the left."*
- **Its French caption** (`GuideContent.svelte:115`) reads « Le Tiroir est organisé en trois
  sections : Métadonnées, Analyse et Notation. Les quatre onglets au bas de l'écran permettent de
  naviguer entre les quatre espaces d'Ilya : Transcription, Fit, Leçons et Guide. » **Four tabs
  against the image's three, and it names Fit.**
- **The app**, seen the same session, has a DRAWER of REPERTOIRE, PIÈCE, ENTRÉE, ANALYSE and VOIX;
  TEXTE, CHANT and APERÇUS at the head of the page with LEÇONS and GUIDE at its right; and
  `paper.blank` in place of the sentence in the image, which was retired on 2026-11-19.
- **"Fit" is a retired name** that QUEUE row 97 took out of everything a singer reads, ratified
  2026-10-14.

## What this settles, and what it does not

**SETTLED: every figure must be recaptured.** That is plan item E2 and it was already its work. What
this census adds is that the figures are not merely stale in detail: they show a different
application, so no caption repair can rescue them.

**SETTLED: the captions are their own job, and they cannot wait for E2.** Plan item B2 reads each
section for what it TEACHES. Figure 1's caption teaches a Drawer and a tab set that have not existed
since the summer, and it will still teach them after the images are retaken unless it is rewritten.
**The caption is prose and cheap; the image is not. That is the plan's own rule 2.**

**SETTLED, AND THE DECISION IS TAKEN: the French figures get their own capture.** One image set for
two languages is the reason a French singer sees English chrome. Capturing both doubles E2's image
count from 15 to 30. **DESK DEFAULT, his to overrule**, taken rather than asked because it is one
extra capture pass inside a pass that is happening anyway and nothing about it is irreversible, and
because his ruling of 2026-12-03 00:36 on the saved file's name already states the principle: a
French user is not served English where she expects French.

**NOT ESTABLISHED: what the other 14 referenced figures show.** Only figure 1 was opened and read
against its caption this session. The remaining fourteen are named in `GuideContent.svelte` and were
not opened. **One pass with the tour scrolled end to end settles it, in both languages, and it is
the desk's.**

**NARROWED, 03:2x: the fourteen other IMAGES are still unopened, but all thirty alt texts and their
captions have now been read**, and they settle most of what the images would have shown. **Every one
of the fifteen figures is described in words that name things Ilya retired.** Read from
`GuideContent.svelte`, French at `:114` to `:192` and English at `:424` to `:502`:

| what the alt text or caption says | what it is now |
|---|---|
| "the Drawer" / « le Tiroir », in almost every figure | the surface he renamed CONTROLS / « LES COMMANDES » on 2026-11-18 |
| "three Drawer sections and four navigation tabs" / « trois sections et quatre onglets » (`:114`, `:424`) | five sections, and TEXT, MELODY, INSIGHTS with LEARN and GUIDE at the page's right, seen this session |
| "the paper document" / « le document papier » (`:114`, `:424`, `:434`) | THE PAGE / « la page », settled under `CONTRACT.md` §1 item 6a |
| "The Metadata section" / « La section Métadonnées » (`:143`, `:453`) | retired. `retired-names.test.ts:42` holds `meta.heading` as "the retired section name", kept exempt and **not drawn** |
| "the Transcribe button" / « le bouton Transcrire » (`:153`, `:463`) | retired. `retired-names.test.ts:40` holds `input.transcribe` as "the retired button label... Not drawn" |
| "The LEARN tab active... visible in the Drawer" (`:131`, `:441`) | LEARN is not a tab in the DRAWER; it sits at the page's right, seen this session |
| "the text input area" / « la zone de texte » (`:153`, `:463`) | INPUT, with its POEM and LYRICS pair |

**So two of the names in these captions are ones a test in this repository already certifies as
retired and undrawn.** The figures do not merely show an older layout; their words teach controls
that no longer exist by names the project has already removed from everything else a singer reads.

**What opening the fourteen images would still add:** whether any figure shows something the caption
does not mention, and what the three Inspector and Dictionary figures look like now. **Worth one
pass, and it belongs with B2's rewrite rather than before it**, since the captions have to be
rewritten whatever the images show.


**NOT ESTABLISHED: whether the 24 unreferenced files were ever referenced**, or are captures taken
for figures that were never written. Their names interleave with the referenced ones
(`guide-step-03`, `05`, `07`, `09` and so on), which suggests a tour that was cut down rather than
files left by accident. **Reading the git history of `GuideContent.svelte` settles it; it is cheap
and it was not done tonight.**

## What follows, in order

1. **B2 rewrites the captions** against what Ilya shows now, English first, as marked drafts for the
   French. **Before** the images are retaken, because prose is cheap to change.
2. **One image set or two: taken as two, DESK DEFAULT.** Thirty figures, not fifteen.
3. **E2 captures every figure in one pass from the frozen build**, after D3, as the plan has it.
4. **The 24 unreferenced files leave `static/`** in whichever lane next touches the Guide, with the
   byte count in its report. Nothing else in the repository points at them.
