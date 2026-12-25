/** N.204, the last of the audit's blockers and arrival faults: rows b-B1, b-B2, f-D-delta2, and f-F4-3, each through the seam a file passes. */
import { describe, expect, it } from 'vitest';
import { MusicXmlScoreParser, type ScoreParser } from '@ilya/score-parser';
import type { ScoreReader } from '$lib/reader/score-reader';
import { processText } from '$lib/pipeline';
import { buildSlotQueue } from '$lib/score/pairings';
import { buildUnderlayResolvers, collectScoreWords } from '$lib/score/vowel-resolver';
import { ingestScoreFile } from './ingest';
import { parseXml } from './mini-dom';

const musicxmlParser: ScoreParser = {
	canParse: () => true,
	parse: (input) => new MusicXmlScoreParser().parse({ ...input, data: parseXml(input.data as string) as unknown as Document }),
};
const scoreReader: ScoreReader = { convert: async () => { throw new Error('not reached'); }, dispose: () => {} };
async function arrive(name: string, text: string) {
	const out = await ingestScoreFile(new File([text], name), { scoreReader, musicxmlParser });
	if (!out.ok) throw new Error(JSON.stringify(out.error));
	return out.ingested.result;
}
const note = (lyric: string) => `<note><pitch><step>C</step><octave>4</octave></pitch><duration>4</duration><type>quarter</type><lyric number="1">${lyric}</lyric></note>`;
const piece = (syllabic: string, text: string) => `<syllabic>${syllabic}</syllabic><text>${text}</text>`;
const xml = (...lyrics: string[]) => `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>V</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>4</divisions><time><beats>${lyrics.length}</beats><beat-type>4</beat-type></time></attributes>${lyrics.map(note).join('')}</measure></part></score-partwise>`;

describe('a leaning word tied to its host by an elision', () => {
	it('is one syllable: «в‿тре-тий» reads as the same score printed with a space', async () => {
		const tied = await arrive('a.musicxml', xml(`${piece('single', 'в')}<elision>‿</elision>${piece('begin', 'тре')}`, piece('end', 'тий'), piece('single', 'день')));
		const spaced = await arrive('a.musicxml', xml(piece('begin', 'в тре'), piece('end', 'тий'), piece('single', 'день')));
		expect(tied.score.vocalLine.map((e) => e.syllable?.text)).toEqual(['в\u00a0тре', 'тий', 'день']);
		const words = (r: typeof tied) => collectScoreWords(r.score, 1).map((w) => w.raw.replace(/\u00a0/g, ' '));
		expect(words(tied)).toEqual(words(spaced));
		const ipa = (r: typeof tied) => r.score.vocalLine.map((e) => buildUnderlayResolvers(r.score, 1).ipa(e));
		expect(ipa(tied)).toEqual(ipa(spaced));
		expect(ipa(tied).every(Boolean)).toBe(true);
	});
	it('stays as the print has it where two vowels are asked of one note, and no vowel is claimed for it', async () => {
		const r = await arrive('a.musicxml', xml(`${piece('single', 'и')}<elision>‿</elision>${piece('single', 'я')}`, piece('single', 'дом')));
		expect(r.score.vocalLine.map((e) => e.syllable?.text)).toEqual(['и‿я', 'дом']);
		expect(buildUnderlayResolvers(r.score, 1).vowel(r.score.vocalLine[0])).toBeUndefined();
	});
});

describe('a slur in an MNX file', () => {
	const ev = (id: string, step: string, text?: string, target?: string) => ({ id, duration: { base: 'quarter' }, notes: [{ pitch: { step, octave: 4 } }], ...(text ? { lyrics: { lines: { v1: { text, type: 'whole' } } } } : {}), ...(target ? { slurs: [{ target }] } : {}) });
	const doc = (target?: string) => JSON.stringify({ mnx: { version: 17 }, global: { measures: [{ time: { count: 4, unit: 4 }, key: { fifths: 0 } }] }, parts: [{ id: 'P1', measures: [{ sequences: [{ content: [ev('a', 'C', 'дом', target), ev('b', 'D'), ev('c', 'E'), ev('d', 'F', 'сад')] }] }] }] });
	const vowels = async (target?: string) => {
		const r = await arrive('a.mnx', doc(target));
		const res = buildUnderlayResolvers(r.score, 1);
		return { v: r.score.vocalLine.map((e) => res.vowel(e)), w: r.warnings.map((x) => x.code), printed: r.score.carriesPrintedSlurs };
	};
	it('sustains its vowel over the notes it covers, as a MusicXML slur does', async () => {
		const got = await vowels('c');
		expect(got.v).toEqual(['o', 'o', 'o', 'ɑ']);
		expect(got.printed).toBe(true);
		expect(got.w).not.toContain('underlay-count');
	});
	it('with no slur, the notes with no syllable still claim no vowel', async () => {
		expect((await vowels()).v).toEqual(['o', undefined, undefined, 'ɑ']);
	});
	it('that ends on nothing in the voice is dropped, and said', async () => {
		const got = await vowels('nowhere');
		expect(got.w).toContain('slur-ends-unpaired');
		expect(got.printed).toBeUndefined();
	});
});

describe('letters with no vowel at the end of a line of the poem', () => {
	it('close its last syllable, so none leaves the page', () => {
		const queue = buildSlotQueue(processText('иду я в\nлес', { language: 'en' }));
		expect(queue.map((s) => s.cyrillic)).toEqual(['и', 'ду', 'я\u00a0в', 'лес']);
	});
});
