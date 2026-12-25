/**
 * MELODY keeps its last layouts (`melody-keep.ts`), and never shows an old one. Each change below is made to a real score's real
 * layout: the page the keeper gives must equal a fresh one, and must differ from the page before the change.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { analyzeScore, MusicXmlScoreParser, prepareSmuflFont, transposeScore, type ParsedScore } from '@ilya/score-parser';
import { parseXml } from '$lib/score/ingestion/mini-dom';
import { ENGRAVING_DEFAULTS } from '$lib/score/engraving';
import { loadShippedDictionary } from '$lib/shipped-dictionary.support';
import { paginateMelody, type MelodyPages, type MelodyPagesInput } from './melody-pages';
import { keptPages } from './melody-keep';

const FIX = fileURLToPath(new URL('../../../../../packages/score-parser/src/fixtures/', import.meta.url));
const read = async (name: string): Promise<ParsedScore> =>
	(await new MusicXmlScoreParser().parse({ format: 'musicxml', data: parseXml(readFileSync(FIX + name, 'utf8')) as never } as never)).score;

const strophic = await read('strophic-repeat.musicxml');
const PREFS = { reducedVowel: false, geminate: false, shcha: false, palatalNasal: false, reconstitution: false };
let clock = 0;

/** A visit to MELODY: every object is new and the analysis has a new time, as on a real return. */
function visit(score: ParsedScore = strophic): MelodyPagesInput {
	const copy = structuredClone(score);
	const first = copy.vocalLine.find((e) => e.pitch)!.id;
	return {
		score: copy,
		analyzed: analyzeScore(copy, { fR1: {} }, () => undefined, { generatedAt: new Date(++clock).toISOString() }),
		clef: 'treble',
		pageWidth: 624,
		pageHeight: 727,
		laterPageHeight: 727,
		engraving: { ...ENGRAVING_DEFAULTS },
		channels: { ipaPreview: { [first]: 'mɑ' }, cyrPreview: { [first]: 'ма' }, withheldIpa: new Set<string>(), melismaPreview: new Set<string>() },
		verses: { profile: { fR1: {} }, notationPrefs: { ...PREFS }, openSyllabification: false },
		language: 'en',
	};
}
const changed = (change: (i: MelodyPagesInput) => void) => {
	const i = visit();
	change(i);
	return i;
};
/** What the pane shows from a layout: its pages, and the withheld set that the legend reads. */
const shown = ({ pages, withheld }: MelodyPages) => ({ pages, withheld });
const firstNote = (i: MelodyPagesInput) => i.score.vocalLine.find((e) => e.pitch)!;

const CHANGES: Record<string, () => MelodyPagesInput> = {
	'a note': () => {
		const score = structuredClone(strophic);
		const pitch = score.vocalLine.find((e) => e.pitch)!.pitch!;
		pitch.octave += 1;
		return visit(score);
	},
	'the key': () => visit(transposeScore(strophic, 2)),
	'the clef': () => changed((i) => { i.clef = 'bass'; }),
	'the page width': () => changed((i) => { i.pageWidth = 500; }),
	'the page height': () => changed((i) => { i.pageHeight = 300; i.laterPageHeight = 300; }),
	'the size of the music': () => changed((i) => { i.engraving.lineGap *= 1.2; }),
	'the language': () => changed((i) => { i.language = 'fr'; }),
	'a transcribed sound': () => changed((i) => { i.channels.ipaPreview = { [firstNote(i).id]: 'mo' }; }),
	'a syllable': () => changed((i) => { i.channels.cyrPreview = { [firstNote(i).id]: 'мо' }; }),
	'a withheld sound': () => changed((i) => { i.channels.withheldIpa = new Set([firstNote(i).id]); }),
};

describe('MELODY keeps its last layouts', () => {
	it('gives back the same layout on a return where nothing changed', () => {
		expect(keptPages(visit())).toBe(keptPages(visit()));
	});

	it('keeps the three layouts of one visit', () => {
		const three = () => [862, 756, 727].map((pageHeight) => keptPages({ ...visit(), pageHeight }));
		const before = three();
		three().forEach((pages, i) => expect(pages).toBe(before[i]));
	});

	it.each(Object.keys(CHANGES))('redraws when %s changes, and again when it changes back', (name) => {
		const before = keptPages(visit());
		const after = keptPages(CHANGES[name]());
		expect(shown(after)).toEqual(shown(paginateMelody(CHANGES[name]())));
		expect(shown(after)).not.toEqual(shown(before));
		expect(shown(keptPages(visit()))).toEqual(shown(paginateMelody(visit())));
	});

	it('redraws when the notation font arrives, and lays out again for another font under the same name', () => {
		const meta = JSON.parse(readFileSync(fileURLToPath(new URL('../../../static/fonts/bravura/bravura_metadata.json', import.meta.url)), 'utf8'));
		const withFont = (prepared = prepareSmuflFont(meta)) => ({ ...visit(), font: { prepared, family: 'Bravura' } });
		const bare = keptPages(visit());
		const one = withFont();
		const drawn = keptPages(one);
		expect(drawn.pages).not.toEqual(bare.pages);
		expect(keptPages(withFont(one.font.prepared))).toBe(drawn);
		expect(keptPages(withFont())).not.toBe(drawn);
	});

	it('never keeps a layout whose inputs hold a function', () => {
		const odd = () => changed((i) => { (i.score as unknown as { odd: unknown }).odd = () => 1; });
		expect(keptPages(odd())).not.toBe(keptPages(odd()));
	});

	it('tells a missing value from an unset one, and NaN from null', () => {
		const pages = [{}, { odd: undefined }, { odd: null }, { odd: NaN }].map((extra) => keptPages({ ...visit(), ...extra } as MelodyPagesInput));
		expect(new Set(pages).size).toBe(4);
	});

	// Last, because the dictionary stays loaded. Verse 1's sounds come from the pane, so only a later verse can show this.
	it('redraws a later verse once the dictionary has arrived', () => {
		const before = keptPages(visit());
		loadShippedDictionary();
		const after = keptPages(visit());
		expect(after.pages).toEqual(paginateMelody(visit()).pages);
		expect(after.pages).not.toEqual(before.pages);
	});
});
