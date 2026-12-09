/**
 * The citations of the acoustic-event lines (lane 120; brief r3, "The cue register", the "Cue support" and
 * "Acoustic basis" columns). Every question cites a teacher-researcher (Dann 2026-12-08 15:37 Toronto); every
 * fact cites its acoustic basis. A citation prints with its line, in the short form (`shortCitations`); Further
 * reading carries the full reference and the passage once per work.
 *
 * THE ROWS ARE OWED. The desk reads every row on the Mac where the library is (imprints, pages, quotations) and
 * delivers them as `docs/sessions/citations-lane-120_r1_<date>.md` (the desk's answer 6 to Step 0, 2026-12-08).
 * No value here is invented: until a row is in `ROWS` (`comment-sources.ts`), its slot lists nothing, and the line
 * prints without that citation. `OWED_EVENT_CITATIONS` says what each slot waits for; the test of this file fails
 * if a slot names a row `ROWS` does not hold, and lists what is still owed.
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

/** The rows each line cites, by row id in `ROWS`. Empty until the desk's citation file fills it. */
export const EVENT_CITATIONS: Record<EventLine, readonly string[]> = {
	'whoop.treble.fact': [],
	'whoop.treble.question': [],
	'whoop.men.fact': [],
	'whoop.men.question': [],
	'whoop.close': [],
	'handoff.fact': [],
	'handoff.question': [],
	'mezzo.fact': [],
	'mezzo.question': [],
	'colour.fact': [],
	'colour.question': [],
	'tenorClose.fact': [],
	'tenorClose.question': [],
	'leap.fact': [],
	'leap.question': [],
};

/** What each slot cites, as the brief's table names it. A slot leaves this list when its rows arrive. */
export const OWED_EVENT_CITATIONS: Record<EventLine, string> = {
	'whoop.treble.fact': 'Joliveau et al. 2004, p. 2434; Garnier et al. 2010, pp. 3771 and 3777',
	'whoop.treble.question': 'Miller 1986, The Structure of Singing, p. 74; Bozeman 2017, "Studio Metaphors for Acoustic Pedagogy", VoicePrints, p. 4; Howell 2025, Hearing Singing, p. 206',
	'whoop.men.fact': 'Bozeman 2022, pp. 184 and 185',
	'whoop.men.question': 'Bozeman 2017, VoicePrints, pp. 4 and 5; Bozeman 2010, pp. 292 and 293; Miller 1993, Training Tenor Voices, pp. 39, 122, and 123',
	'whoop.close': 'Bozeman 2017, VoicePrints, p. 4; Henrich et al. 2011, §III.C',
	'handoff.fact': 'Miller 2008, ch. 9',
	'handoff.question': 'Miller 2008, ch. 9, Fig. 9.1',
	'mezzo.fact': 'Bozeman 2022, p. 185',
	'mezzo.question': 'Bozeman 2022, p. 185; Miller 2008, ch. 11',
	'colour.fact': 'Bozeman 2022',
	'colour.question': 'Bozeman 2017, VoicePrints, pp. 4 and 5; Bozeman 2022, pp. 184 and 185',
	'tenorClose.fact': 'Howie and Delattre 1962',
	'tenorClose.question': 'Miller 1993, Training Tenor Voices, pp. 42, 45 to 47, and 48',
	'leap.fact': 'Maxfield et al. 2017, p. 149',
	'leap.question': 'Bozeman 2010, p. 295; Bozeman 2017, VoicePrints, p. 5',
};
