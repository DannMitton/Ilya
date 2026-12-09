/**
 * N.168: the rows the note comments cite, and their citations. The works they
 * cite are in `$lib/sources.ts`.
 *
 * `PRODUCT.md`, "A TRAIL OF BREADCRUMBS: HOW INSIGHTS CITES" (ruled by Dann
 * 2026-09-25 12:38 to 12:47): the comment carries author, short title, year,
 * and page; Further reading carries the full reference once per work and, for
 * each passage, the section heading as printed and a short quotation; a printed Insights ends with "Sources
 * cited", alphabetical, only the works that print cites.
 *
 * EVERY VALUE HERE WAS READ, NEVER SUPPLIED. Rows and quotations are copied
 * from `~/Documents/Voice Pedagogy Library/Insights Research/_extraction/
 * claims_*.csv` (read 2026-09-25). Imprints come from the records named on
 * each work. A field nobody read is `null` and prints nothing: most rows
 * carry no section heading, several PVA2 rows record it as "unclear", and
 * those print none. Titles and quotations stay in English in both languages.
 */

import { WORKS, fullReference, type Run } from '$lib/sources';

/** The works themselves are in `$lib/sources.ts`, which the Guide's Sources reads too (2026-09-30). */
export { WORKS, fullReference, type Work, type Run } from '$lib/sources';

export interface CitedRow {
	/** The extraction row. */
	id: string;
	work: keyof typeof WORKS;
	/** First and last page; equal for a single page. `null` where the source has no page to cite (a figure in a book read without its folios): `locator` prints instead. */
	pages: [number, number] | null;
	/**
	 * A chapter or figure ("ch. 9, Fig. 9.1"), printed in place of pages when no page exists (lane 120; the desk's
	 * answer 6 to Step 0, 2026-12-08, for Miller 2008's locators). As read, in English; never supplied.
	 */
	locator?: string;
	/** As printed; `null` where the row records none or "unclear". */
	heading: string | null;
	/** Copied from the row's `quote` column; `null` where it is empty. */
	quote: string | null;
}

export const ROWS: Record<string, CitedRow> = {
	'MIL04-028': {
		id: 'MIL04-028',
		work: 'miller2004',
		pages: [163, 163],
		heading: null,
		quote: 'If the apex of the tongue remains in the lateral vowel postures while the jaw lowers, you will have the modification for which you are looking.',
	},
	'MIL04-035': {
		id: 'MIL04-035',
		work: 'miller2004',
		pages: [201, 201],
		heading: null,
		quote: 'the second half of each note must remain on the same dynamic level as the first half of the note.',
	},
	'MIL04-033': {
		id: 'MIL04-033',
		work: 'miller2004',
		pages: [166, 168],
		heading: null,
		quote: 'when I sing a sustained high G [G4], the start of the note will sound just fine. Then it makes an ugly crackling sound...',
	},
	'PVA2-B-014': { id: 'PVA2-B-014', work: 'bozeman2025', pages: [65, 65], heading: null, quote: null },
	// The r7 consequence sentences and the [ɛ] lead (`draft-three-comments_r7_2026-09-29.md`), read 2026-09-30.
	'PVA2-A-046': { id: 'PVA2-A-046', work: 'bozeman2025', pages: [45, 45], heading: null, quote: null },
	'PVA2-C-025': { id: 'PVA2-C-025', work: 'bozeman2025', pages: [94, 94], heading: null, quote: null },
	// The row's quote column holds only the section heading, so no quotation prints.
	'KVP2-022': { id: 'KVP2-022', work: 'bozeman2021', pages: [97, 97], heading: 'Typical Pitfalls: Timbral Thinness', quote: null },
	'KVP2-026': {
		id: 'KVP2-026',
		work: 'bozeman2021',
		pages: [115, 115],
		heading: 'Acoustic Registration Summarized',
		quote: 'If two or more harmonics are below the first resonance, the singer is in open timbre',
	},
	'KVP2-037': {
		id: 'KVP2-037',
		work: 'bozeman2021',
		pages: [18, 19],
		heading: 'Maintaining an Open Throat Across Range',
		quote: 'in fairly close vowel posture until the second harmonic being sung turns over',
	},
	'RMR-057': {
		id: 'RMR-057',
		work: 'miller1986',
		// Row 8c, 2026-10-02: the earlier quotation (pp. 157 to 158) argued against modification to the schwa and did not support the comment. This one was read by the desk, PDF p. 179.
		pages: [158, 158],
		heading: null,
		quote: 'natural modification of the vowel will inevitably result in the mounting scale',
	},
	'MCK-049': {
		id: 'MCK-049',
		work: 'mckinney1994',
		pages: [189, 189],
		heading: null,
		quote: 'think of it as a note that requires more energy, more space, and more depth, with a smooth connection from the previous note.',
	},
	'REID-057': {
		id: 'REID-057',
		work: 'reid1975',
		pages: [66, 66],
		heading: null,
		quote: 'there will be no real reason for modifying the vowel any longer',
	},
	'REID-054': {
		id: 'REID-054',
		work: 'reid1975',
		pages: [65, 65],
		heading: null,
		quote: 'vowel is incapable of being articulated in the upper tonal regions',
	},
	'HS-B-058': { id: 'HS-B-058', work: 'howell2025', pages: [182, 182], heading: null, quote: null },
	'MIL04-010': {
		id: 'MIL04-010',
		work: 'miller2004',
		pages: [78, 79],
		heading: null,
		quote: 'This fine baritone began to cover excessively. He experienced considerable throat tension',
	},
	'MIL04-017': {
		id: 'MIL04-017',
		work: 'miller2004',
		pages: [137, 137],
		heading: null,
		quote: 'no two singers handle it completely alike',
	},
	'MIL04-008': {
		id: 'MIL04-008',
		work: 'miller2004',
		pages: [76, 77],
		heading: null,
		quote: 'the most egregious culprit in upper resonance energy reduction is the final member of the back-vowel series, the vowel /u/.',
	},
	// Lane 120 (INSIGHTS acoustic events): the rows of the desk's file, `docs/sessions/citations-lane-120_r1_2026-12-09.md`. Ids are the
	// library's csv claim ids where the file gives one; `L120-` ids are the lane's, for rows the file reads without one. Quotations verbatim.
	'L120-MIL86-074': { id: 'L120-MIL86-074', work: 'miller1986', pages: [74, 74], heading: null, quote: 'Opening the mouth for ascending pitch answers the need to match frequencies when the fundamental frequency in singing is higher than the first formant in most spoken vowels.' },
	'L120-BOZ17-004-women': { id: 'L120-BOZ17-004-women', work: 'bozeman2017', pages: [4, 4], heading: null, quote: 'For women, in order to maintain and track whoop timbre, opening commences from the pitch of the first formant of each vowel.' },
	'L120-BOZ17-004-men': { id: 'L120-BOZ17-004-men', work: 'bozeman2017', pages: [4, 4], heading: null, quote: 'For men this opening of the closest vowels commences well before reaching the pitch of the first formant in order to avoid whoop timbre.' },
	'L120-BOZ17-005-close': { id: 'L120-BOZ17-005-close', work: 'bozeman2017', pages: [5, 5], heading: null, quote: 'close vowels need to be opened earlier (lower), before the sung pitch reaches the first formant to avoid whoop timbre' },
	'L120-BOZ17-005-migration': { id: 'L120-BOZ17-005-migration', work: 'bozeman2017', pages: [5, 5], heading: null, quote: 'As harmonics approach and cross the first formant, there is inevitable passive vowel modification or migration.' },
	'HS-B-069': { id: 'HS-B-069', work: 'howell2025', pages: [206, 206], heading: null, quote: 'Once you sing the pitch of that resonance, the fundamental (1fo) contributes a complementary warm vowel color in most cases.' },
	'MACA-004': { id: 'MACA-004', work: 'bozeman2010', pages: [292, 292], heading: null, quote: 'once the second harmonic approaches the peak frequency of the first formant, a strong acoustic F1/H2 coupling occurs' },
	'L120-BOZ10-293': { id: 'L120-BOZ10-293', work: 'bozeman2010', pages: [293, 293], heading: null, quote: 'Close vowels have lower first formants. Therefore open vowels will seem to have shifted somewhat toward a closer vowel upon turning' },
	'L120-BOZ10-295-leap': { id: 'L120-BOZ10-295-leap', work: 'bozeman2010', pages: [295, 295], heading: null, quote: 'Exercises that leap above a point of turning and back on the same vowel, attempting initially to maintain tube shape' },
	'B-01-05': { id: 'B-01-05', work: 'bozeman2022', pages: [184, 184], heading: null, quote: 'They occur at locations that are completely predictable per voice type and vowel, since they occur relative to first formant locations' },
	'B-01-07': { id: 'B-01-07', work: 'bozeman2022', pages: [185, 185], heading: null, quote: 'The migration of auditory roughness (from buzzy to smooth) is therefore stronger in the treble voice transition in the Eb4 to G4 range.' },
	'L120-MIL93-042': { id: 'L120-MIL93-042', work: 'miller1993', pages: [42, 42], heading: null, quote: 'In a mounting scale, front close vowels usually modify “downward” toward a neighbor vowel, as indicated by the “more open” arrow in the schematic design of Figure 3.2.' },
	'L120-MIL93-045': { id: 'L120-MIL93-045', work: 'miller1993', pages: [45, 47], heading: null, quote: 'In every case, though, the vowel will undergo some modification as the mouth opens for ascending pitch.' },
	'RIS-A-035': { id: 'RIS-A-035', work: 'miller2008', pages: [70, 70], heading: null, quote: 'it is not surprising that vowels are difficult to distinguish as pitch rises still further' },
	'L120-MIL08-ch9': { id: 'L120-MIL08-ch9', work: 'miller2008', pages: null, locator: 'ch. 9', heading: null, quote: null },
	'L120-MIL08-071': { id: 'L120-MIL08-071', work: 'miller2008', pages: [71, 71], heading: null, quote: null },
	'RIS-A-045': { id: 'RIS-A-045', work: 'miller2008', pages: [90, 90], heading: null, quote: 'the abrupt change in the vibratory pattern of the vocal folds that occurs between C4 and D4-flat' },
	'L120-MIL08-092': { id: 'L120-MIL08-092', work: 'miller2008', pages: [92, 92], heading: null, quote: 'the mezzo’s principal registration change comes between C4 and D4-flat, while the tenor waits until F4-G4 to “turn over.”' },
	'A-09-05': { id: 'A-09-05', work: 'joliveau2004', pages: [2434, 2434], heading: null, quote: 'when f 0 exceeded the value of R1 observed at low pitch, R1 increased with f 0 so that R1 was approximately equal to f 0' },
	'A-05-01': { id: 'A-05-01', work: 'garnier2010', pages: [3771, 3771], heading: null, quote: 'Adjustment of R1 near to f 0 (R1 : f 0 tuning) was observed below C6 to D6 (~1000–1200 Hz) for both expert and non-expert singers.' },
	'A-05-13': { id: 'A-05-13', work: 'garnier2010', pages: [3777, 3777], heading: null, quote: 'Some singers (NE3, AD2, PR4) showed a nearly continuous increase of lip opening area over the whole pitch range in which they tuned R1 to f 0' },
	'L120-HEN11-1030': { id: 'L120-HEN11-1030', work: 'henrich2011', pages: [1030, 1031], heading: null, quote: 'Consequently the lower value of R1 for “who’d” meant that R1:f0 tuning commenced at a lower pitch for this vowel and extended over a greater range.' },
	'A-14-05': { id: 'A-14-05', work: 'maxfield2017', pages: [149, 149], heading: null, quote: '85% of fo instabilities aligned with a crossing of one of the first four harmonics with the first three formants' },
};

export function pagesText(row: CitedRow, language: 'en' | 'fr'): string {
	if (!row.pages) return row.locator ?? '';
	const [a, b] = row.pages;
	if (a === b) return `p. ${a}`;
	return language === 'fr' ? `p. ${a}-${b}` : `pp. ${a} to ${b}`;
}

/**
 * The pages of several rows of one work, as one citation prints them: "p. 94",
 * "pp. 97 and 115", "pp. 18 to 19"; French « p. 97 et 115 », « p. 18-19 ».
 */
export function pagesOf(rows: readonly CitedRow[], language: 'en' | 'fr'): string {
	if (rows.length === 1) return pagesText(rows[0], language);
	const span = ([a, b]: [number, number]) => (a === b ? `${a}` : language === 'fr' ? `${a}-${b}` : `${a} to ${b}`);
	const paged = rows.filter((r): r is CitedRow & { pages: [number, number] } => r.pages !== null);
	const located = rows.filter((r) => r.pages === null).map((r) => r.locator ?? '');
	const parts = [...paged].sort((x, y) => x.pages[0] - y.pages[0]).map((r) => span(r.pages));
	const pages = parts.length === 0 ? '' : parts.length === 1 ? pagesText(paged[0], language) : language === 'fr' ? `p. ${parts.join(' et ')}` : `pp. ${parts.join(' and ')}`;
	return [pages, ...located].filter(Boolean).join(', ');
}

/**
 * The short citation, "(Miller, *Solutions for Singers*, 2004, p. 163)". After
 * an attributed opener ("Miller suggests"), the author drops (templates §5).
 * Several rows of one work share one citation, their pages joined (r7:
 * "(Bozeman, *Kinesthetic Voice Pedagogy 2*, 2021, pp. 97 and 115)").
 */
export function shortCitation(rowIds: string | readonly string[], language: 'en' | 'fr', dropAuthor = false): Run[] {
	const rows = (typeof rowIds === 'string' ? [rowIds] : rowIds).map((id) => ROWS[id]);
	const w = WORKS[rows[0].work];
	return [
		{ text: dropAuthor ? '(' : `(${w.author}, ` },
		{ text: w.shortTitle, title: true },
		{ text: `, ${w.year}, ${pagesOf(rows, language)})` },
	];
}

/**
 * Several works in one parenthesis, each as `shortCitation` prints it, joined by semicolons:
 * "(Miller, *The Structure of Singing*, 1986, p. 74; Howell, *Hearing Singing*, 2025, p. 206)". Rows of one work
 * share its entry. Works in the order first met. Empty where no row is given (lane 120: an owed citation prints nothing).
 */
export function shortCitations(rowIds: readonly string[], language: 'en' | 'fr'): Run[] {
	const byWork = new Map<string, string[]>();
	for (const id of rowIds) {
		const row = ROWS[id];
		if (!row) continue;
		byWork.set(row.work, [...(byWork.get(row.work) ?? []), id]);
	}
	const out: Run[] = [];
	[...byWork.values()].forEach((ids, n) => {
		const one = shortCitation(ids, language);
		if (n > 0) one[0] = { text: `; ${one[0].text.slice(1)}` };
		if (n < byWork.size - 1) one[one.length - 1] = { text: one[one.length - 1].text.slice(0, -1) };
		out.push(...one);
	});
	return out;
}

/**
 * One cited row as a passage of Further reading: the page, the heading if read,
 * the quotation if read, comma-separated. The quotation sets in “ ” in English
 * and in « » with no-break spaces in French, as it did (OQLF, `CONTRACT.md` §7).
 */
export function passageText(rowId: string, language: 'en' | 'fr'): string {
	const row = ROWS[rowId];
	const parts = [pagesText(row, language)];
	if (row.heading) parts.push(row.heading);
	// A quotation inside the quotation: single marks in English (lane 120: Henrich 2011's “who’d”); French keeps “ ” inside « ».
	if (row.quote) parts.push(language === 'fr' ? `«\u00a0${row.quote}\u00a0»` : `“${row.quote.replace(/“/g, '‘').replace(/”/g, '’')}”`);
	return parts.join(', ');
}

/** The works a set of rows cites, alphabetical by author then year, each once. */
export function worksCited(rowIds: Iterable<string>): string[] {
	const keys = new Set<string>();
	for (const id of rowIds) if (ROWS[id]) keys.add(ROWS[id].work);
	return [...keys].sort((a, b) => WORKS[a].authorFull.localeCompare(WORKS[b].authorFull, 'en') || WORKS[a].year - WORKS[b].year);
}
