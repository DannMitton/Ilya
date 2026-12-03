# The desk's walk: the three blank documents, both languages

r1, 2026-12-03 03:3x. Plan item D1, first batch. **This is a look, not a read**: everything in the
findings below was seen on a running build, and where a cause is named it carries a line read this
session.

**The instrument.** The newest READY `Shane` preview,
`https://ilya-5mk0kke9b-dannmittons-projects.vercel.app`, deployment
`dpl_7emwWgJMVT5QuBh79CP8B2kAbYEh`, built from `Shane` at `61b2233e` (N.253). Chrome on Dann's
machine, window 1316 by 903, driven by the desk. **The preview carries no homr models**
(`ENVIRONMENT.md`), so nothing here involves a scan.

**What was opened:** the welcome sheet; TEXT, MELODY and INSIGHTS in their blank state in English;
APERÇUS, CHANT and the DRAWER in French; the page footer at full scroll in French.

**Not opened, and why:** the Loupe and anything it draws, because `cloud-lane-99` is rewriting
`Loupe.svelte` tonight and a screen about to change is a screen walked twice. The printed sheet,
which needs a print dialogue the desk does not open. Everything behind a score, because loading one
on a preview without the models is not the path a singer uses.

## Findings, for his sitting

**1. TASTE. INSIGHTS announces a negative state in the slot where the other two documents describe
themselves.** On a page where nothing has been set up, INSIGHTS' subtitle reads
`INSIGHTS FOR YOUR VOICE · NOT CALIBRATED`, and « APERÇUS POUR VOTRE VOIX · SANS CALIBRATION ».
MELODY's reads `RESONANCE PROFILE: A MAP OF YOUR VOICE'S RESONANCES`; TEXT's reads
`COMPOSER, OPUS, AND POET INFORMATION`. So a singer opening INSIGHTS for the first time is told what
Ilya lacks before she is told what the document does, and the squircle below already tells her what
to do. The string is `insights.identityUncalibrated` (`i18n.ts:1826`), chosen at
`insights/identity.ts:29`. **Whether that line should say anything at all on a never-calibrated page
is his.** The empty `{voiceType}` collapses cleanly, with one separator and no gap, in both
languages.

**2. TASTE, English only. The same closing clause takes a comma on two documents and not on the
third.** MELODY and INSIGHTS end *"and add a score in INPUT, to begin."* TEXT ends *"in INPUT to
begin."* **The French is internally consistent and correct**: « ... dans ENTRÉE pour commencer. »
takes no comma, and « et » joins two items without one. So this is an English-side difference on the
three pages he has asked to present consistently, most recently on 2026-11-22 02:20. One comma
either way.

**3. TASTE. The page footer prints the version with a capital letter, against the ruled string.**
`version.ts:10` holds `export const ILYA_VERSION = '2026b';` as the one home of the version (N.202).
The footer renders `ILYA 2026B`, because `ReadingPaper.svelte:145` and `:440` set
`text-transform: uppercase` on that line. A singer reading the version off the page writes 2026B;
`CITATION.cff` and the citation will carry 2026b. **One letter, and it is his whether the footer is
exempt from the uppercase or the version is cased differently there.**

**4. DEFECT. The install prompt breaks the no-em-dash rule, in both languages, in a sentence every
new visitor reads.** Seen on the running preview: the card reads « Installez Ilya sur cet appareil
pour disposer de votre propre espace de travail persistant — fonctionne aussi hors ligne. »
Confirmed in source at `components/InstallPrompt.svelte:46`, and the English twin at `:36` carries
the same construction: *"Install Ilya on this device for your own persistent workspace — it works
offline too."* **The house style is no em dashes, ever.** The repair is one sentence split in two, in
each language, and the French reaches him as a draft.

**5. DEFECT. The install prompt's French heading carries a straight apostrophe.**
`components/InstallPrompt.svelte:45` holds `"Faites d'<em>Ilya</em> le vôtre"` with U+0027, where
every other French apostrophe in the same block uses U+2019 (« écran d'accueil », « barre
d'adresse », « l'écran d'accueil »). **It is the lone outlier in its own file, which is the
signature of a hand-typed line**, and it is the fault the project has been bitten by repeatedly.

**6. THE STRUCTURAL FINDING BEHIND BOTH, AND IT IS THE ONE THAT MATTERS.** Those sixteen strings
live in `InstallPrompt.svelte` itself, not in `i18n.ts`. **They have no translation key**, so no
string census, no OQLF check, and no retired-names test reaches them. The Guide's captions are the
same shape. **A sweep is running tonight to find every such string and every em dash in text a
singer reads**, filed as `memo-sonnet-em-dash-sweep_r1_2026-12-03.md` when it lands.

**7. TASTE, small. The iOS instructions name Apple's controls by position**, as in *"Tap the Share
button below"* and *"at the right inside the address bar"* (`InstallPrompt.svelte:40`, `:41`). House
style forbids directional language, and these describe another company's interface where a direction
may be the only honest instruction. **His call.**

**8. For the record, not a finding: the Guide's figures describe an older Ilya.** The DRAWER on
screen carries REPERTOIRE, PIECE, INPUT, ANALYSIS and VOICE, in that order, in both languages.
`GuideContent.svelte:115` and `:425` tell a singer it carries Metadata, Analysis and Notation, and
`:425` names the retired tab "Fit" and calls the page "the WYSIWYG Paper". **This belongs to plan
item B2 and to the rename lane**, and it is recorded in `ENVIRONMENT.md` under
`A STRING COST MEASURE THAT SEARCHES i18n.ts MISSES THE GUIDE'S INLINE CAPTIONS`.

## What I checked and found correct, so his walk need not

These were suspected on the screen and each was settled by reading. **None is a defect.**

- **The squircle's vertical placement.** It reads as sitting low on a 903 px window. Measured on the
  scrolled page: the footer rule at 710, the squircle spanning 310 to 403, centre 356, and the title
  rule just above the viewport top, so it is centred between the two exactly as his ruling of
  2026-11-19 08:49 asks. The impression comes from the page being taller than the window.
- **MELODY shows a NOTES block on a blank page and INSIGHTS shows none.** By design:
  `BlankState.svelte:16` gives MELODY's notes as `notes` and lets INSIGHTS pass its own as
  `children`, and `:40` records that an empty NOTES draws no wrapper. INSIGHTS has nothing to say
  there before a score and a voice exist.
- **"Made with love n Canada" on the welcome sheet.** A misread at low resolution. It reads *"Made
  with love in Canada, in English and French"*.
- **The blank-state text itself.** `paper.blank` and `paper.blank.ask` render on TEXT exactly as
  ratified, INPUT is a link, and no sentence on any of the three names a direction.
- **OQLF typography in French.** The no-break space before the colon holds on CHANT's subtitle, and
  the typographic apostrophe holds through the French NOTES paragraph and the footer.
- **The French section names and tabs.** RÉPERTOIRE, PIÈCE, ENTRÉE, ANALYSE, VOIX; TEXTE, CHANT,
  APERÇUS, LEÇONS, GUIDE.
- **The version on this build.** The footer reads 2026B, so the preview is 2026b and not the 2026a
  the live alias serves.

## What is NOT ESTABLISHED

- **Everything behind a loaded score**, which is most of Ilya. This batch is the blank state only.
- **The phone**, at any width. Not opened.
- **The printed sheet**, which takes a print dialogue.
- **Whether the French squircle's second paragraph wrapping to two lines where the English wraps to
  one is within the shared-properties catalogue.** The box grows downward by design
  (`BlankState.svelte:12-13`), so the first line holds its height; whether the resulting difference
  in box height is a listed shared property was not checked against
  `catalogue-shared-properties_r1_2026-11-22.md`.
