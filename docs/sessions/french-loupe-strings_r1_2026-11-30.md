# The seven Loupe strings, English and French, for Dann's sitting

r1, 2026-11-30, by the Opus desk. **Nothing here is ratified.** The English is the desk's and the French is
drafted from this file's own French, as `CONTRACT.md` §7 requires. Dann rules on each one.

**No glossary file exists in the tree to cite.** The previous desk recorded that at `i18n.ts:752` and the desk
confirmed it this session. So every French line below names the string in `apps/web/src/lib/i18n.ts` it was
built from, and that is the source.

## One decision that covers three of the seven, and it is a collision

`CONTRACT.md` §1 item 6a lists as settled and never to be asked: **"the page" and « la page » name the Paper,
everywhere, the legend included.** Three of these strings use those same words for the scanned print instead:
`loupe.printUnplaced` as it stands, and the two new zoom strings as the appliance brief drafts them.

The Loupe's own key family already has another word for the scan, in both languages: **"the print" and
« l’imprimé »**, at `loupe.recentre` (`i18n.ts:744`) and `loupe.apertureResize` (`:753`), and the upload banner
says « voir l’imprimé de votre partition » (`:1572`). The previous desk had already flagged half of this as an
open choice on `loupe.printUnplaced` (`:742`).

**The desk's recommendation: "the print" and « l’imprimé » in all three, which leaves "the page" to the Paper
alone.** One word from Dann settles all three. The alternative he flagged earlier, « sur la partition », is
listed with each string below.

## The five lane A owes

### 1. `loupe.printUnplaced` (`i18n.ts:743`)

- English, as drafted: "Ilya could not place this bar on the page."
- English, the desk's proposal: "Ilya could not place this bar on the print."
- French, as drafted: « Ilya n’a pas pu situer cette mesure sur la page. »
- French, the desk's proposal: « Ilya n’a pas pu situer cette mesure sur l’imprimé. »
- Built from: « Ilya n’a pas pu ... » at `upload.err.imageHeic` and `upload.err.pictureUnclear`; « mesure » at
  the ratified `loupe.checkPrev` (`:738`).
- **Open, his:** « situer » or « placer ». And « sur l’imprimé », « sur la page », or « sur la partition ».

### 2. `loupe.recentre` (`:744`)

- English: "Put the print back on this bar"
- French: « Ramener l’imprimé sur cette mesure »
- Built from: « l’imprimé de votre partition » at `upload.banner.wordsPartlyRead` (`:1572`); « mesure » as above.
- **Open, his:** nothing flagged. « Recentrer » does not appear anywhere in the file, so the desk did not use it.

### 3. `loupe.stepPrev` (`:748`)

- English: "Previous bar"
- French: « Mesure précédente »
- Built from: the ratified `loupe.checkPrev` (`:738`, ratified 2026-11-04) with « à vérifier » removed, because
  the arrows now walk every bar and not only the flagged ones.
- **Open, his:** nothing.

### 4. `loupe.stepNext` (`:749`)

- English: "Next bar"
- French: « Mesure suivante »
- Built from: the ratified `loupe.checkNext` (`:739`) with « à vérifier » removed.
- **Open, his:** nothing.

### 5. `loupe.apertureResize` (`:753`)

- English: "Resize the print window"
- French: « Redimensionner la fenêtre de l’imprimé »
- Built from: « l’imprimé » as above. « Redimensionner » and « fenêtre » are not a ratified pair for this
  control, and neither word is used this way elsewhere in the file.
- **Deliberately avoided:** « hauteur ». In this file that word carries PITCH (`loupe.station.pitchTakes`), and
  this control sets a window's height.
- **Open, his:** « fenêtre » or « cadre ». And « Redimensionner » or « Ajuster ».

## The two lane 92 owes

The appliance brief r4 drafts the English and tells Code to invent no French.

### 6. `loupe.printZoomOut`

- English, as drafted in the brief: "Show more of the page"
- English, the desk's proposal: "Show more of the print"
- French, the desk's draft: « Élargir la vue de l’imprimé »
- Built from: « l’imprimé » as above. **Deliberately not** « Réduire le zoom », which is `loupe.zoomOut`
  (`:551`) and belongs to the engraving's zoom, not the print's; a singer who meets both pairs in one Loupe
  needs them to read as two different things.
- **Open, his:** whether the pair should instead echo « Réduire le zoom » and « Agrandir le zoom » and be told
  apart by position alone.

### 7. `loupe.printZoomIn`

- English, as drafted in the brief: "Show the page closer"
- English, the desk's proposal: "Show the print closer"
- French, the desk's draft: « Rapprocher la vue de l’imprimé »
- Built from: as above, and paired with entry 6 so the two are parallel.
- **Open, his:** as entry 6.

## The agreement check, as §7 requires

Every referent checked. « l’imprimé » is a masculine singular noun, and no adjective or past participle in
these drafts agrees with it. « la vue » is feminine singular and takes « Élargir » and « Rapprocher », both
infinitives, so neither agrees with anything. « Mesure précédente » and « Mesure suivante » agree with
« mesure », feminine singular, as the two ratified strings they came from already do. No string here names a
person, so the inclusive-pair rule does not reach any of them. No string here carries a colon, a semicolon, a
question mark, an exclamation mark, or guillemets, so OQLF spacing does not bite.

## The eighth item, which is not a string but rides in this sitting

**Whether `loupe.checkPrev` and `loupe.checkNext` retire.** Dann ratified both with their French on
2026-11-04. They are used nowhere in the app and are pinned only by `loupe-print.svelte.test.ts:367-370`, so
they are dead code, and the record marks their retirement as his to rule rather than the desk's. The appliance
brief leaves them untouched for that reason.
