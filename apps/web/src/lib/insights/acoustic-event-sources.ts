/**
 * The citations of the acoustic-event lines (brief r3, "The cue register", the "Cue support" and "Acoustic basis" columns). Every question cites a teacher-researcher (Dann, 2026-12-08 15:37 Toronto); every
 * fact cites its acoustic basis. A citation prints with its line, in the short form (`shortCitations`); Further
 * reading carries the full reference and the passage once per work.
 *
 * THE ROWS are the desk's, read on the Mac where the library is (imprints, pages, quotations), delivered as
 * `docs/sessions/citations-lane-120_r1_2026-12-09.md`. No value here is invented. A slot with no row prints its line
 * without a citation and is named in `OWED_EVENT_CITATIONS`; the test fails if a slot names a row `ROWS` does not
 * hold, or a row whose work `WORKS` does not hold.
 */

/** The cited lines: one slot per line of the cue register. */
export type EventLine =
	| 'whoop.treble.fact'
	| 'whoop.treble.question'
	| 'whoop.men.fact'
	| 'whoop.men.question'
	| 'whoop.close'
	| 'handoff.fact'
	| 'handoff.question'
	| 'mezzo.fact'
	| 'mezzo.question'
	| 'colour.fact'
	| 'colour.question'
	| 'tenorClose.fact'
	| 'tenorClose.question'
	| 'leap.fact'
	| 'leap.question'
	| 'sopranoMiddle'
	| 'voicedOnset.en'
	| 'voicedOnset.fr'
	| 'pretonicYa'
	| 'mezzoClimb'
	| 'tenorE4'
	| 'belowSecondo'
	| 'contraltoChange'
	| 'highLine'
	| 'cluster.fact';

/**
 * The rows each line cites, by row id in `ROWS`, from the desk's file `docs/sessions/citations-lane-120_r1_2026-12-09.md`.
 * Only rows the file reads "yes" for the line's own claim are cited (the desk's answer to Step 1). Against brief r3:
 *
 * - `tenorClose.fact`: D. G. Miller 2008, p. 70, in place of Howie and Delattre 1962 (Dann's ruling, 2026-12-09).
 * - `tenorClose.question`: R. Miller 1993, pp. 42 and 45 to 47; p. 48 dropped (Dann's ruling, 2026-12-09).
 * - `leap.question`: Bozeman 2010, p. 295, alone; Bozeman 2017, p. 5, dropped (Dann's ruling, 2026-12-09).
 * - `whoop.men.fact`: Bozeman 2010, p. 295 (the "hootier" resonance; desk, 2026-12-09). The desk's file reads Bozeman 2022, p. 184, for it too; no row holds that page.
 * - `whoop.men.question`: Bozeman 2017, p. 4. R. Miller 1993's pp. 122 and 123 read "no"; p. 39 is not in the file.
 * - `whoop.close`: Bozeman 2017, p. 5 (the file's "yes" row for this claim; p. 4 reads "partly"), and Henrich et al. 2011, pp. 1030 to 1031, the [u] line only.
 * - `whoop.treble.fact`: Garnier et al. 2010, pp. 3771 and 3777; p. 3778 is a "should", not an observation, and is cited nowhere.
 * - `handoff.*`: D. G. Miller 2008, pp. 70 and 71 (the fact; the desk read both from the library PDF, 2026-12-09) and p. 70 (the question).
 * - `mezzo.question`: Bozeman 2022, p. 185, and D. G. Miller 2008, pp. 90 and 92 (the file's rows for ch. 11). Miller places the
 *   mezzo's registration change between C4 and D♭4, below Bozeman's E♭4 to G4.
 * - `colour.*` (desk, 2026-12-09): the fact cites Bozeman 2010, p. 292 (the second harmonic meets the first formant) and p. 293
 *   (the vowel shifts toward a closer vowel upon turning); the question, Bozeman 2017, p. 5, and Bozeman 2010, p. 295 (the turn is gradual).
 *   Bozeman 2022, p. 184, says where acoustic registers fall, not that colour changes, so it no longer sits on these lines. "Darken" is
 *   Ilya's word, not Bozeman's (the file's note on Bozeman 2010, p. 293).
 */
export const EVENT_CITATIONS: Record<EventLine, readonly string[]> = {
	'whoop.treble.fact': ['A-09-05', 'A-05-01', 'A-05-13'],
	'whoop.treble.question': ['L120-MIL86-074', 'L120-BOZ17-004-women', 'HS-B-069'],
	'whoop.men.fact': ['L120-BOZ10-295-hootier'],
	'whoop.men.question': ['L120-BOZ17-004-men'],
	'whoop.close': ['L120-BOZ17-005-close', 'L120-HEN11-1030'],
	'handoff.fact': ['L120-MIL08-070-shift', 'L120-MIL08-071-dominance'],
	'handoff.question': ['L120-MIL08-070-shift'],
	'mezzo.fact': ['B-01-07'],
	'mezzo.question': ['B-01-07', 'RIS-A-045', 'L120-MIL08-092'],
	'colour.fact': ['MACA-004', 'L120-BOZ10-293'],
	'colour.question': ['L120-BOZ17-005-migration', 'MACA-007'],
	'tenorClose.fact': ['RIS-A-035'],
	'tenorClose.question': ['L120-MIL93-042', 'L120-MIL93-045', 'L120-MIL93-046', 'L120-MIL93-047'],
	'leap.fact': ['L120-BOZ10-295-leap'],
	'leap.question': ['L120-BOZ10-295-leap'],
	// The teachers' and researchers' lines (Dann, 2026-12-26). Their sentences name author, year, and page in the ruled words (`i18n.ts`), so these
	// rows feed Further reading, and a test holds the two together. Garcia is cited from the edition in the reader's language (RULED).
	sopranoMiddle: ['MIL00-116-lyric', 'MIL00-116'],
	'voicedOnset.en': ['NIX02-219', 'GARND-047'],
	'voicedOnset.fr': ['NIX02-219', 'GAR01-055'],
	pretonicYa: ['KON20-073', 'KON20-078-e', 'KON20-078'],
	mezzoClimb: ['LAU21-024'],
	tenorE4: ['MIL93-055'],
	belowSecondo: ['NIX02-218'],
	contraltoChange: ['MIL00-145'],
	highLine: ['FAU86-025'],
	'cluster.fact': ['GRL-310'],
};

/** Slots still waiting for a row, with what they wait for. Empty since the desk's citation file (2026-12-09). */
export const OWED_EVENT_CITATIONS: Partial<Record<EventLine, string>> = {};
