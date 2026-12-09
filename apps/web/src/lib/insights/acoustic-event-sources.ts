/**
 * The citations of the acoustic-event lines (lane 120; brief r3, "The cue register", the "Cue support" and
 * "Acoustic basis" columns). Every question cites a teacher-researcher (Dann 2026-12-08 15:37 Toronto); every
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
	| 'leap.question';

/**
 * The rows each line cites, by row id in `ROWS`, from the desk's file `docs/sessions/citations-lane-120_r1_2026-12-09.md`.
 * Only rows the file reads "yes" for the line's own claim are cited (the desk's answer to Step 1). Against brief r3:
 *
 * - `tenorClose.fact`: D. G. Miller 2008, p. 70, in place of Howie and Delattre 1962 (Dann's ruling, 2026-12-09).
 * - `tenorClose.question`: R. Miller 1993, pp. 42 and 45 to 47; p. 48 dropped (Dann's ruling, 2026-12-09).
 * - `leap.question`: Bozeman 2010, p. 295, alone; Bozeman 2017, p. 5, dropped (Dann's ruling, 2026-12-09).
 * - `whoop.men.fact`: Bozeman 2022, p. 184 only (p. 185's "yes" row is the treble zone, not this claim).
 * - `whoop.men.question`: Bozeman 2017, p. 4, and Bozeman 2010, pp. 292 and 293. R. Miller 1993's pp. 122 and 123 read "no"; p. 39 is not in the file.
 * - `whoop.close`: Bozeman 2017, p. 5 (the file's "yes" row for this claim; p. 4 reads "partly"), and Henrich et al. 2011, pp. 1030 to 1031, the [u] line only.
 * - `whoop.treble.fact`: Garnier et al. 2010, pp. 3771 and 3777; p. 3778 is a "should", not an observation, and is cited nowhere.
 * - `handoff.*`: D. G. Miller 2008, ch. 9 (fact, a locator: the file reads no page for it) and p. 71, where Fig. 9.1 is printed (question).
 *   The file gives no "yes" or "no" for item 5's claim; the desk may want to confirm both.
 * - `mezzo.question`: Bozeman 2022, p. 185, and D. G. Miller 2008, pp. 90 and 92 (the file's rows for ch. 11). Miller places the
 *   mezzo's registration change between C4 and D♭4, below Bozeman's E♭4 to G4.
 * - `colour.*`: the fact cites Bozeman 2022, p. 184; the question, Bozeman 2017, p. 5, and Bozeman 2022, p. 184. "Darken" is
 *   Ilya's word, not Bozeman's (the file's note on Bozeman 2010, p. 293).
 */
export const EVENT_CITATIONS: Record<EventLine, readonly string[]> = {
	'whoop.treble.fact': ['A-09-05', 'A-05-01', 'A-05-13'],
	'whoop.treble.question': ['L120-MIL86-074', 'L120-BOZ17-004-women', 'HS-B-069'],
	'whoop.men.fact': ['B-01-05'],
	'whoop.men.question': ['L120-BOZ17-004-men', 'MACA-004', 'L120-BOZ10-293'],
	'whoop.close': ['L120-BOZ17-005-close', 'L120-HEN11-1030'],
	'handoff.fact': ['L120-MIL08-ch9'],
	'handoff.question': ['L120-MIL08-071'],
	'mezzo.fact': ['B-01-07'],
	'mezzo.question': ['B-01-07', 'RIS-A-045', 'L120-MIL08-092'],
	'colour.fact': ['B-01-05'],
	'colour.question': ['L120-BOZ17-005-migration', 'B-01-05'],
	'tenorClose.fact': ['RIS-A-035'],
	'tenorClose.question': ['L120-MIL93-042', 'L120-MIL93-045'],
	'leap.fact': ['A-14-05'],
	'leap.question': ['L120-BOZ10-295-leap'],
};

/** Slots still waiting for a row, with what they wait for. Empty since the desk's citation file (2026-12-09). */
export const OWED_EVENT_CITATIONS: Partial<Record<EventLine, string>> = {};
