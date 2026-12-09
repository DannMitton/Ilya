# Citation rows for lane 120 (works A to L)
Revision 1, 2026-12-09. Read-only pass. Read on this Mac from `~/Documents/Voice Pedagogy Library/` (PDF text layer, or page images where noted) and Dann's photographs `~/Downloads/IMG_6118` to `IMG_6152`. No repository file other than this one was written. Nothing here is supplied from memory: where a value was not read, it is `null` or marked NOT READ.

Conventions. Registry entries follow the `Work` shape in `apps/web/src/lib/sources.ts` (an article puts its journal in `container: { title, volume, pages }`, as `titze2017` does with `volume: '31, no. 3'`). Page numbers are printed folios, with the PDF page noted where they differ. Quotations are verbatim and at most 30 words. Ligatures and OCR artefacts were checked against the page image where the source was OCR. "csv row" is the claim id in `Insights Research/_extraction/claims_*.csv`.


## Rulings on these rows (Dann, 2026-12-08, Toronto)

- 22:01: the tenor close-vowel line's fact ("where vowels become harder to tell apart") is cited to Miller, D. G., 2008, *Resonance in Singing*, p. 70 (RIS-A-035). Miller, R., 1993, pp. 42 and 45 to 47 stay on the question ("What helps the word stay clear?"). p. 48 is dropped. Replaces the brief r3 citation "Miller 1993, pp. 42, 45 to 47, and 48".
- 22:05: the leap line ("This leap crosses a resonance change for the vowel. What helps the vowel carry across the leap?") cites Bozeman 2010, p. 295, alone. Bozeman 2017, p. 5, is dropped (the page does not mention leaps); Bozeman 2017 stays on the treble line through p. 4.
- Desk notes, not rulings: Miller, R., 1986, p. 74 supports opening the mouth as pitch rises (the treble question), not the words "vowel modification"; Henrich 2011 names only [u] among close vowels, and its sentence runs pp. 1030 to 1031; Garnier 2010 p. 3778 gives a narrower pharynx as a strategy that "should" raise R1, not an observation. Gaps: Miller 1993's imprint (no title page photographed), Joliveau's volume and issue (from the file name), Bozeman 2017's year (file 2017, metadata March to April 2016), Maxfield's middle initial.

## Summary of gaps and surprises

- **F (Miller 1993):** no PDF in the library, and no title page or copyright page among the photographs, so publisher, place, ISBN and subtitle are NOT READ. Pages 122 and 123 do NOT support a close-vowel claim: they are about yawning and the larynx.
- **A (Miller 1986 p. 74):** the page supports "opening the mouth as pitch rises toward the first formant", not the words "vowel modification". No csv row exists for p. 74.
- **B (Bozeman 2017):** the page itself prints no volume, issue, or year. The PDF's embedded title reads "Bozeman NYSTA March-April 2016"; the library file name says 2017. The "close vowels reach fR1 lower" idea is stated on p. 5, not p. 4. "A leap crossing a resonance change" is NOT stated on p. 5; only "upward leaps" as a place the pharyngeal affect collapses. Bozeman 2010 p. 295 is the better source for leaps.
- **C (Howell 2025):** the title page prints a subtitle. The existing `howell2025` entry says the subtitle is NOT ESTABLISHED. It can now be established (see C).
- **D:** csv row MACA-007 gives page 290; its quotation is printed on p. 295.
- **I (Garnier):** the PDF is the author's complimentary copy of the journal typeset (page numbers 3771 to 3780 print in the footers). Full author list confirmed.
- **J (Henrich 2011):** only the vowel [u] ("who'd") is in the study; it has no [i]. The sentence runs from the foot of p. 1030 onto p. 1031.
- **K:** the PDF text layer reads cleanly; no image reading was needed for the quotations (the table was checked on the page image).
- **L (Maxfield):** the file is the NIH author manuscript, with no printed journal folios. p. 149 is the article's first page and carries the abstract. The csv rows cite "pdf p." numbers, not journal pages.
- **G:** csv rows disagree with the printed pages by one or two pages (see G).

---

## A. Miller, Richard, 1986, *The Structure of Singing*

Existing entry `miller1986` is already in WORKS (title and copyright pages read by the desk 2026-09-30); no change proposed.

The PDF has no text layer. The page was read by OCR of the page image (PDF page 95 = printed p. 74; offset 21; neighbouring pages checked).

| Page | Quotation | csv row | Supports |
|---|---|---|---|
| 74 | "Opening the mouth for ascending pitch answers the need to match frequencies when the fundamental frequency in singing is higher than the first formant in most spoken vowels." | none | partly: it is about opening the mouth as pitch rises past the spoken first formant. The page does not use "vowel modification". Page 75 adds that raising the first formant lets it "enhance the amplitude of the fundamental" (Sundberg's account) and carries Fig. 5.1. |

---

## B. Bozeman, Kenneth, 2017, "Studio Metaphors for Acoustic Pedagogy", *VoicePrints*

```ts
bozeman2017: {
	key: 'bozeman2017',
	author: 'Bozeman',
	// The byline prints "Kenneth Bozeman" (p. 4); the 2010 and 2022 bylines print "Kenneth W. Bozeman".
	authorFull: 'Bozeman, Kenneth',
	shortTitle: 'Studio Metaphors for Acoustic Pedagogy',
	fullTitle: 'Studio Metaphors for Acoustic Pedagogy',
	// NOT ESTABLISHED from the pages: no date, volume, or issue is printed on pp. 4 to 6. The library file name says 2017;
	// the PDF's embedded title says "Bozeman NYSTA March-April 2016". Dann's brief says 2017.
	year: 2017,
	edition: null,
	place: null,
	publisher: null,
	printing: null,
	isbn: null,
	degree: null,
	// Volume and issue are NOT PRINTED on these pages. pages: the article runs pp. 4 to 6 in the supplied extract.
	container: { title: 'VoicePrints', volume: '', pages: '4–6' },
	url: null,
	group: 'voice',
	record: 'Library, A-C/Bozeman_K (2017) - Studio Metaphors for Acoustic Pedagogy - VoicePrints.pdf (3 pages, printed pp. 4 to 6; folio 4 on the first page); year and volume not printed',
},
```

Printed p. 4 is the first PDF page. The two-column layout interleaves in `-layout` mode; quotations were taken from `-raw` order and the page image.

| Page | Quotation | csv row | Supports |
|---|---|---|---|
| 4 | "For close vowels, the jaw will need to open sooner with ascending pitch, but the tongue height should remain relatively high." | none | partly: close vowels open earlier, but this line does not say why (a lower first formant) |
| 4 | "For women, in order to maintain and track whoop timbre, opening commences from the pitch of the first formant of each vowel." | none | yes (treble: the vowel opens from the pitch of the first formant) |
| 4 | "For men this opening of the closest vowels commences well before reaching the pitch of the first formant in order to avoid whoop timbre." | none | yes (men) |
| 5 | "close vowels need to be opened earlier (lower), before the sung pitch reaches the first formant to avoid whoop timbre" | none | yes for "close vowels such as [i] and [u] reach it at a lower pitch": this is the nearest statement. Also p. 5: men need active modification "primarily for the close vowels /i y u/ ... since they do not sing pitches as high as the first formants of open vowels". |
| 5 | "As harmonics approach and cross the first formant, there is inevitable passive vowel modification or migration." | none | yes for "a resonance change as pitch passes the first formant" |
| 5 | "This often occurs when attempting softer dynamics, when moving from a front vowel to a back vowel, and with upward leaps." | none | no for "a leap crosses a resonance change": the sentence is about the pharyngeal affect collapsing on upward leaps. Use Bozeman 2010 p. 295 for leaps over a point of turning. |

---

## C. Howell, Ian, 2025, *Hearing Singing*

Existing entry `howell2025`. The title page (PDF p. 3) prints: "Hearing Singing / A Guide to Functional Listening and Voice Perception / Ian Howell / Rowman & Littlefield, Lanham, Boulder, New York, London". The copyright page prints "Copyright © 2025", ISBN 9798881804633 (cloth), 9798881804657 (ebook), and "Lanham : Rowman & Littlefield Publishers, 2025". This is a publisher proof (2025-01-16). Proposed changes to the existing entry:

```ts
	// Title page of the publisher proof (PDF p. 3). The two batch records differed, so the proof settles it.
	fullTitle: 'Hearing Singing: A Guide to Functional Listening and Voice Perception',
	isbn: '979-8-8818-0463-3',   // as printed 9798881804633 (cloth); hyphenate by the desk's rule
```

PDF p. 224 = printed p. 206 (folio in the running head; proof ends each page with the production line "Howell_9798881804633.indb 206").

| Page | Quotation | csv row | Supports |
|---|---|---|---|
| 206 | "Once you sing the pitch of that resonance, the fundamental (1fo) contributes a complementary warm vowel color in most cases." | HS-B-069 (p. 206: the treble trajectory below, at, and above fR1) | yes (pitch meeting the first resonance) |
| 206 | "so long as one opens the mouth or spreads the lips to track the first resonance higher than the pitch" | HS-B-068 (p. 206, the [i] and [e] case) | yes (the vowel opens; this sentence is about [i] and [e]) |

---

## D. Bozeman, Kenneth W., 2010, "The Role of the First Formant in Training the Male Singing Voice"

```ts
bozeman2010: {
	key: 'bozeman2010',
	author: 'Bozeman',
	authorFull: 'Bozeman, Kenneth W.',
	shortTitle: 'The Role of the First Formant in Training the Male Singing Voice',
	fullTitle: 'The Role of the First Formant in Training the Male Singing Voice',
	year: 2010,
	edition: null,
	place: null,
	publisher: null,
	printing: null,
	isbn: null,
	degree: null,
	container: { title: 'Journal of Singing', volume: '66, no. 3', pages: '291–297' },
	url: null,
	group: 'voice',
	record: 'Library, A-C/Bozeman_K (2010) ... JOS 066_03.pdf, p. 291 footer: "Journal of Singing, January/February 2010, Volume 66, No. 3, pp. 291-297"',
},
```

PDF page n = printed page 290 + n. The article is in the "Voice Pedagogy" department; the file name's "291-302" is the department's span, and the article's own footer says pp. 291 to 297.

| Page | Quotation | csv row | Supports |
|---|---|---|---|
| 292 | "once the second harmonic approaches the peak frequency of the first formant, a strong acoustic F1/H2 coupling occurs" | MACA-004 (csv p. 291), MACA-008 (p. 292, yell and whoop) | yes (second harmonic meeting fR1) |
| 292 | "A sound in which two or more harmonics are at or below F1 is open in timbre." | none | yes (context for the turn) |
| 293 | "Close vowels have lower first formants. Therefore open vowels will seem to have shifted somewhat toward a closer vowel upon turning" | none | yes (close vowels' lower fR1; the vowel shifts closer at the turn) |
| 293 | "hootier timbre" (item in the printed list "Characteristics of whooping include") | MACA-008 (partly) | partly: p. 293 lists the quality; p. 295 states the "hootier" resonance in full |
| 295 | "All vowels at the point of their turning move from open timbre slightly toward “whoop” timbre." | none | yes (the rounder, "hooty" quality when pitch reaches fR1) |
| 295 | "This shift might cause the tone to feel and sound as if it is farther back, since H1 is approaching F1, which is a “hootier” resonance" | none | yes ("hootier") |
| 295 | "Exercises that leap above a point of turning and back on the same vowel, attempting initially to maintain tube shape" | none | yes (a leap crossing the turn) |
| 295 | "a vowel’s transition is gradual and spreads over an interval of about a major second to a major third" | MACA-007 (csv records p. 290; the sentence is printed on p. 295) | yes, a different point (the turn is gradual); useful for a leap across it |

Note on "darkens (2fo)": p. 293 says the shift is a passive modification toward a closer vowel; it never uses the word "darken". The word is the app's.

---

## E. Bozeman, Kenneth W., 2022, "The Case for Acoustic Registers"

```ts
bozeman2022: {
	key: 'bozeman2022',
	author: 'Bozeman',
	authorFull: 'Bozeman, Kenneth W.',
	shortTitle: 'The Case for Acoustic Registers',
	fullTitle: 'The Case for Acoustic Registers',
	year: 2022,
	edition: null,
	place: null,
	publisher: null,
	printing: null,
	isbn: null,
	degree: null,
	container: { title: 'Journal of Singing', volume: '79, no. 2', pages: '181–187' },
	url: 'https://doi.org/10.53830/TXTB1962',
	group: 'voice',
	record: 'Library, A-C/Bozeman_K (2022) ... JOS 079_02 181-187.pdf, p. 181 footer: "Journal of Singing, November/December 2022, Volume 79, No. 2, pp. 181-187", DOI https://doi.org/10.53830/TXTB1962',
},
```

| Page | Quotation | csv row | Supports |
|---|---|---|---|
| 184 | "They occur at locations that are completely predictable per voice type and vowel, since they occur relative to first formant locations" | B-01-05 (p. 184, no quote recorded) | yes (acoustic registers) |
| 185 | "The migration of auditory roughness (from buzzy to smooth) is therefore stronger in the treble voice transition in the Eb4 to G4 range." | B-01-07 (p. 185, no quote recorded) | yes (the mezzo zone Eb4 to G4) |
| 185 | "close timbre to whoop timbre for the closest vowels—/i/ and /u/—in effect causes a “doubling up” of timbral change between laryngeal and acoustic register change for treble voices" | B-01-07 | partly: it says the change is doubled for treble voices; the quotation above is the one that names the zone |

---

## F. Miller, Richard, 1993, *Training Tenor Voices*

```ts
miller1993: {
	key: 'miller1993',
	author: 'Miller',
	authorFull: 'Miller, Richard',
	shortTitle: 'Training Tenor Voices',
	fullTitle: 'Training Tenor Voices',   // subtitle, if any, NOT READ
	year: 1993,                            // from the brief; copyright page NOT READ
	edition: null,
	place: null,        // NOT READ
	publisher: null,    // NOT READ
	printing: null,
	isbn: null,         // NOT READ
	degree: null,
	container: null,
	url: null,
	group: 'voice',
	record: 'Dann\'s photographs ~/Downloads/IMG_6118 to IMG_6152 (printed folios read; spreads photographed turned 90 degrees); no PDF in the library; title and copyright pages are not among the photographs checked (IMG_6060 to IMG_6117 searched by OCR for "Schirmer", "ISBN", "copyright"; only the Schumann and Handel permission lines matched)',
},
```

Photographs read: IMG_6118 (pp. 38, 39), IMG_6119 (pp. 40, 41), IMG_6120 (pp. 42, 43), IMG_6121 (pp. 44, 45), IMG_6122 (pp. 46, 47), IMG_6123 (pp. 48, 49), IMG_6152 (pp. 122, 123). Each was read on the page image, rotated upright.

| Page | Quotation | csv row | Supports |
|---|---|---|---|
| 39 | "although modified, the vowel does not lose its basic definition except in highest frequencies, and can be distinctly perceived." | none | partly: modification keeps the vowel recognizable; it does not say close vowels grow harder to tell apart |
| 42 | "In a mounting scale, front close vowels usually modify “downward” toward a neighbor vowel, as indicated by the “more open” arrow in the schematic design of Figure 3.2." | none | yes (tenor close-vowel modification) |
| 45 | "The vowel [I] in the second syllable of “amidst” on G4 will be more “open” than if sung an octave lower" | none | yes (a close vowel opens at pitch). Fig. 3.4 on the same page prints speech first formants, male: ee 270, OO 300 Hz (data, not quotation). |
| 46 | "In every case, though, the vowel will undergo some modification as the mouth opens for ascending pitch." | none | yes |
| 47 | "may modify in the direction of greater “openness” in order to match vocal timbre as the vowel emerges from the middle register" | none | yes |
| 48 | "The tenor continues to differentiate the vowels [ɑ] and [e], but the modification process shows a spectral change toward [ɔ] and [ɛ], or even [æ]." | none | partly: he says the tenor still differentiates vowels; the page does not say close vowels above their first resonance become harder to tell apart |
| 122 | "Any tenor trying to “open his throat” through yawning, sighing, and dropping the jaw should take another look at the gola aperta techniques of the historic schools." | none | no for any close-vowel claim: the page is about yawning. It supports the "do not yawn" side of the men's cue only. |
| 123 | "In proper inhalation, the larynx descends slightly and should remain in that position during singing." | none | no for close vowels: it supports the in-breath posture of the men's cue |

The claim "close vowels above their first resonance become harder to tell apart" is NOT stated by Miller 1993 on any page read. The nearest statement in the library is Miller, D. 2008, p. 70 (G below), about sopranos.

---

## G. Miller, Donald Gray, 2008, *Resonance in Singing*

```ts
miller2008: {
	key: 'miller2008',
	author: 'Miller',
	authorFull: 'Miller, Donald Gray',
	shortTitle: 'Resonance in Singing',
	fullTitle: 'Resonance in Singing: Voice Building through Acoustic Feedback',
	year: 2008,
	edition: null,
	// The copyright page prints "First published by Inside View Press, June 2008" and the address 45 Crescent Drive, Princeton, NJ 08540.
	// It prints no place of publication as such, so place stays null.
	place: null,
	publisher: 'Inside View Press',
	printing: null,
	isbn: '978-0-9755307-5-7',
	degree: null,
	container: null,
	url: null,
	group: 'voice',
	record: 'Library, M-O/Miller_D (2008) - Resonance in Singing.pdf, title and copyright pages (text layer); the author is printed "Donald Gray Miller, Ph.D"',
},
```

The PDF is two printed pages per PDF page. PDF 44 = pp. 70 and 71; PDF 54 = pp. 90 and 91; PDF 55 = pp. 92 and 93. The printed folio is at the outer top corner of each half. Pages below were checked on the page images (PDF 44 and PDF 54).

| Page | Quotation | csv row | Supports |
|---|---|---|---|
| 71 | "Fig. 9.1. Spectrogram of fragment of aria “Porgi Amor” showing scale passage F4 to G5 on vowel [a], sung by soprano Elisabeth Schwarzkopf." | none | the printed page of Fig. 9.1 is **71** (figure and caption on the right half of the spread) |
| 70 | "it is not surprising that vowels are difficult to distinguish as pitch rises still further" | RIS-A-035 (csv p. 71; printed p. 70) | yes, and it is the best sentence in the library for "close vowels above their first resonance become harder to tell apart" (it follows: "F1 of the close vowels [i] and [u] must already be doubled to sing the pitch F5 (700 Hz)") |
| 90 | "the abrupt change in the vibratory pattern of the vocal folds that occurs between C4 and D4-flat" | RIS-A-045 (csv p. 90 to 91) | yes (mezzo register change at C4 to D♭4); Fig. 11.3 on the same page prints the C4 and D4-flat spectra |
| 92 | "the mezzo’s principal registration change comes between C4 and D4-flat, while the tenor waits until F4-G4 to “turn over.”" | RIS-A-045 quotes the next sentence ("the change for the mezzo means a categorical reduction in closed quotient") | yes. The csv page for RIS-A-045 (90 to 91) is not the printed page of this sentence (92). |

Chapter 9 begins on p. 70 (table of contents: Registers in Female Voices, 70). Chapter 11, Female Middle Voice, begins on p. 88.

---

## H. Joliveau, Smith, and Wolfe, 2004, "Vocal tract resonances in singing: The soprano voice"

```ts
joliveau2004: {
	key: 'joliveau2004',
	author: 'Joliveau, Smith, and Wolfe',
	authorFull: 'Joliveau, Elodie, John Smith, and Joe Wolfe',
	shortTitle: 'Vocal Tract Resonances in Singing: The Soprano Voice',
	fullTitle: 'Vocal Tract Resonances in Singing: The Soprano Voice',
	year: 2004,
	edition: null,
	place: null,
	publisher: null,
	printing: null,
	isbn: null,
	degree: null,
	container: { title: 'Journal of the Acoustical Society of America', volume: '116, no. 4', pages: '2434–2439' },
	url: 'https://doi.org/10.1121/1.1791717',
	group: 'voice',
	record: 'Library, J-L/Joliveau_E et al (2004) ... JASA 116_04 2434-2439.pdf, first page: byline, "Pages: 2434-2439", DOI 10.1121/1.1791717; volume and issue from the file name and the Garnier citation list (the first page prints "116" only in the file name): CONFIRM against the journal footer',
},
```

Volume and issue: the first page does not print them in the text layer; the footer of PDF p. 1 was not read for "116 (4)". The file name says 116_04, and csv "Joliveau 2004b" says JASA 116(4). CONFIRM.

| Page | Quotation | csv row | Supports |
|---|---|---|---|
| 2434 | "when f 0 exceeded the value of R1 observed at low pitch, R1 increased with f 0 so that R1 was approximately equal to f 0" | A-09-01 (p. 2434; definitions only, not this finding). The same finding is A-09-05 (p. 2436) and, for the short *Nature* paper, A-08-02 (p. 116). | yes (abstract: sopranos tune R1 to fo at high pitch) |

---

## I. Garnier, Henrich, Smith, and Wolfe, 2010, "Vocal tract adjustments in the high soprano range"

```ts
garnier2010: {
	key: 'garnier2010',
	author: 'Garnier, Henrich, Smith, and Wolfe',
	// Byline: Maëva Garnier, Nathalie Henrich, John Smith and Joe Wolfe (the HAL cover prints "Nathalie Henrich Bernardoni"; the typeset article prints "Nathalie Henrich").
	authorFull: 'Garnier, Maëva, Nathalie Henrich, John Smith, and Joe Wolfe',
	shortTitle: 'Vocal Tract Adjustments in the High Soprano Range',
	fullTitle: 'Vocal Tract Adjustments in the High Soprano Range',
	year: 2010,
	edition: null,
	place: null,
	publisher: null,
	printing: null,
	isbn: null,
	degree: null,
	container: { title: 'Journal of the Acoustical Society of America', volume: '127, no. 6', pages: '3771–3780' },
	url: 'https://doi.org/10.1121/1.3419907',
	group: 'voice',
	record: 'Library, Insights Research/Garnier_M et al (2010) ... JASA 127_06 3771-3780.pdf: HAL cover ("2010, 127 (6), pp.3771-3780", DOI 10.1121/1.3419907) and the typeset footers "J. Acoust. Soc. Am., Vol. 127, No. 6, June 2010"',
},
```

Printed page = 3770 + PDF page (PDF 2 = 3771; PDF 8 = 3777; PDF 9 = 3778).

| Page | Quotation | csv row | Supports |
|---|---|---|---|
| 3771 | "Adjustment of R1 near to f 0 (R1 : f 0 tuning) was observed below C6 to D6 (~1000–1200 Hz) for both expert and non-expert singers." | A-05-01 | yes (R1:fo tuning in the high soprano range) |
| 3777 | "Some singers (NE3, AD2, PR4) showed a nearly continuous increase of lip opening area over the whole pitch range in which they tuned R1 to f 0" | A-05-13 (p. 3777, lip area at the start and end of the tuning; no quote recorded) | yes (R1:fo tuning is done by opening the mouth) |
| 3778 | "Reducing the cross section of the pharyngeal cavity would seem to be contrary to the techniques of “yawning” and “covering”" | none | partly: this is item (ii) of the paper's four strategies that "should also" raise the first resonance, and the authors call it surprising against classical teaching. The lead-in on the same page reads: "it should also be raised by the following four strategies". It does not say sopranos were seen doing it. |

---

## J. Henrich, Smith, and Wolfe, 2011, "Vocal tract resonances in singing: Strategies used by sopranos, altos, tenors, and baritones"

```ts
henrich2011: {
	key: 'henrich2011',
	author: 'Henrich, Smith, and Wolfe',
	authorFull: 'Henrich, Nathalie, John Smith, and Joe Wolfe',
	shortTitle: 'Vocal Tract Resonances in Singing: Strategies Used by Sopranos, Altos, Tenors, and Baritones',
	fullTitle: 'Vocal Tract Resonances in Singing: Strategies Used by Sopranos, Altos, Tenors, and Baritones',
	year: 2011,
	edition: null,
	place: null,
	publisher: null,
	printing: null,
	isbn: null,
	degree: null,
	container: { title: 'Journal of the Acoustical Society of America', volume: '129, no. 2', pages: '1024–1035' },
	url: 'https://doi.org/10.1121/1.3518766',
	group: 'voice',
	record: 'Library, G-I/Henrich_N et al (2011) ... JASA 129_02 1024-1035.pdf: first page ("J. Acoust. Soc. Am. 129 (2), February 2011", "Pages: 1024-1035", DOI 10.1121/1.3518766)',
},
```

| Page | Quotation | csv row | Supports |
|---|---|---|---|
| 1030 to 1031 | "Consequently the lower value of R1 for “who’d” meant that R1:f0 tuning commenced at a lower pitch for this vowel and extended over a greater range." | none (the library csvs hold only Henrich 2005 and 2006) | yes for a close vowel, with a limit: §III.C (heading "C. Resonance tuning in the soprano range", p. 1030) studied four vowels ("hard", "heard", "hoard", "who'd"). Only [u] is a close vowel; [i] was not measured. The sentence begins at the foot of p. 1030 and ends at the top of p. 1031. It is about sopranos. |

Pages 1032 and 1033 hold Fig. 9 (nearest harmonic) and the alto, tenor, and baritone discussion; they were not needed for this claim.

---

## K. Howie and Delattre, 1962, "An Experimental Study of the Effect of Pitch on the Intelligibility of Vowels"

```ts
howie1962: {
	key: 'howie1962',
	author: 'Howie and Delattre',
	authorFull: 'Howie, John, and Pierre Delattre',
	shortTitle: 'An Experimental Study of the Effect of Pitch on the Intelligibility of Vowels',
	fullTitle: 'An Experimental Study of the Effect of Pitch on the Intelligibility of Vowels',
	year: 1962,
	edition: null,
	place: null,
	publisher: null,
	printing: null,
	isbn: null,
	degree: null,
	// The pages print "THE BULLETIN" and "MAY 15, 1962" and the page range 6 to 9. They print no volume or issue; "18, no. 4" is from the library file name (JOS 018_04)
	// and agrees with a footnote that gives The Bulletin, XV, 1 for 1958. The words "NATS" and "Journal of Singing" do not print on these pages.
	container: { title: 'The NATS Bulletin', volume: '18, no. 4', pages: '6–9' },
	url: null,
	group: 'voice',
	record: 'Library, G-I/Howie_J_Delattre_P (1962) ... JOS 018_04.pdf, pp. 6 to 9, running foot "THE BULLETIN" and "MAY 15, 1962"; volume and issue from the file name',
},
```

The PDF has four pages (printed 6 to 9). The text layer is clean; the page images of PDF pp. 2 and 4 were read as well. The OCR note about garbling does not apply to this file's text layer.

| Page | Quotation | csv row | Supports |
|---|---|---|---|
| 9 | "(1) that vowels generally lose intelligibility as the pitch rises" | JOSB-007 (the table, csv page "p. [table, unnumbered]") | yes. The table on this page ("Vowels start seriously losing intelligibility when the fundamental reaches these frequencies") gives [i u y] 350 cps, [e o ø] 450, [ɛ ɔ œ] 600, [æ a ɑ] 750 (data). |
| 7 | "the higher the pitch, the poorer the intelligibility" | none | yes |
| 6 | "it is impossible to produce recognizable vowels at musical pitches very much higher than their first formants" | none | yes (the premise) |

Other rows for this paper: JOSB-008 to JOSB-012 (csv pages "PDF p. 3, 4, 6", which do not match the four-page file; the sentences are on printed pp. 8 and 9). JOSB-012 (the close vowels' first formants lie in the tenor range) is on p. 9.

---

## L. Maxfield, Palaparthi, and Titze, 2017, "New Evidence That Nonlinear Source-Filter Coupling Affects Harmonic Intensity and fo Stability During Instances of Harmonics Crossing Formants"

```ts
maxfield2017: {
	key: 'maxfield2017',
	author: 'Maxfield, Palaparthi, and Titze',
	// The manuscript prints "Ingo Titze"; the middle initial R. is from Insights-Research-Sources.csv (as `titze2017` prints it).
	authorFull: 'Maxfield, Lynn M., Anil Palaparthi, and Ingo R. Titze',
	shortTitle: 'New Evidence That Nonlinear Source-Filter Coupling Affects Harmonic Intensity and fo Stability During Instances of Harmonics Crossing Formants',
	fullTitle: 'New Evidence That Nonlinear Source-Filter Coupling Affects Harmonic Intensity and fo Stability During Instances of Harmonics Crossing Formants',
	year: 2017,
	edition: null,
	place: null,
	publisher: null,
	printing: null,
	isbn: null,
	degree: null,
	container: { title: 'Journal of Voice', volume: '31, no. 2', pages: '149–156' },
	url: 'https://doi.org/10.1016/j.jvoice.2016.04.010',
	group: 'voice',
	record: 'Library, Insights Research/Maxfield_L et al (2017) ... JOV 031_02 149-156.pdf: NIH author manuscript, "Published in final edited form as: J Voice. 2017 March; 31(2): 149-156. doi:10.1016/j.jvoice.2016.04.010." The middle name of the first author ("Lynn M.") is not printed in the manuscript; it is from the Sources csv only if the desk confirms it: otherwise print "Maxfield, Lynn"',
},
```

Check the middle initial of the first author before use: the manuscript prints "Lynn Maxfield" only.

The file is the author manuscript with no journal folios; p. 149 is the article's first page, which holds the abstract.

| Page | Quotation | csv row | Supports |
|---|---|---|---|
| 149 | "85% of fo instabilities aligned with a crossing of one of the first four harmonics with the first three formants" | A-14-05 (csv citekey "Maxfield 2016", page "pdf p.7-8"); the 76% figure is A-14-03 | yes (harmonics crossing formants affect fo stability) |
| 149 | "harmonic intensity peaks were asymmetric in 76% of cases" | A-14-03 (page "pdf p.6-7") | yes (affects harmonic intensity) |
