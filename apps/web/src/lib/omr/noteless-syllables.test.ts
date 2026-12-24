/**
 * ONE VOWEL PER NOTE, FROM THE READER'S BOXES TO THE PAGE (N.204, row K-B1). A line with one syllable more than its notes is read, seated,
 * written, joined, and brought in, and the finished score is checked: no note has two vowels, every other syllable is under the note the
 * print gave it, and the text and the IPA have the whole word.
 */
import { describe, expect, it } from 'vitest';
import { MusicXmlScoreParser, type ScoreParser } from '@ilya/score-parser';
import { countVowelLetters } from '@ilya/dictionary';
import { parseXml } from '$lib/score/ingestion/mini-dom';
import { ingestScoreFile, type IngestDeps } from '$lib/score/ingestion/ingest';
import { buildUnderlayResolvers, collectScoreWords, scoreWordsText } from '$lib/score/vowel-resolver';
import { decodeNoteless, encodeNoteless, markNoteless, readNotelessField, type NotelessAt } from './carried-words';
import { joinPages } from './join-pages';
import { applyUnderlay } from './underlay-song';
import type { UnderlayPage } from './underlay-page';
import type { Word } from './underlay-words';

const musicxmlParser: ScoreParser = { canParse: () => true, parse: (i) => new MusicXmlScoreParser().parse({ ...i, data: parseXml(i.data as string) as unknown as Document }) };
const deps = { scoreReader: { convert: async () => '', dispose: () => {} }, musicxmlParser } as unknown as IngestDeps;
const note = (lyric = '') => `<note><pitch><step>C</step><octave>4</octave></pitch><duration>1</duration><type>quarter</type>${lyric}</note>`;
const page = (notes: string[]) => `<?xml version="1.0" encoding="UTF-8"?><score-partwise version="4.0"><identification><encoding><software>homr</software></encoding></identification><part-list><score-part id="P1"><part-name>Voice</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions><key><fifths>0</fifths></key><time><beats>${notes.length}</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>${notes.join('')}</measure></part></score-partwise>`;
const underlay = (words: Word[]): UnderlayPage => ({ words, systems: [{ written: true, bars: [1, 1], why: null }], stats: { unseated: 0 }, ms: { prepare: 0, read: 0, seat: 0 } }) as unknown as UnderlayPage;
const word = (first: number, syllables: string[], noteless?: Word['noteless']): Word => ({
	syllables: syllables.map((text, i) => ({ note: first + i, text, syllabic: syllables.length === 1 ? 'single' : i === 0 ? 'begin' : i === syllables.length - 1 ? 'end' : 'middle', sustained: false })),
	...(noteless ? { noteless } : {}),
});

async function arrive(xml: string) {
	const out = await ingestScoreFile(new File([xml], 'song.musicxml'), deps);
	if (!out.ok) throw new Error(JSON.stringify(out.error));
	return out.ingested.result.score;
}
const shown = async (xml: string) => {
	const score = await arrive(xml);
	const { ipa } = buildUnderlayResolvers(score, 1);
	return { score, under: score.vocalLine.map((e) => e.syllable?.text ?? null), ipa: score.vocalLine.map((e) => ipa(e) ?? null), text: scoreWordsText(collectScoreWords(score, 1)) };
};

describe('a syllable no note took, from the seat to the page', () => {
	it('keeps its word whole, keeps every other syllable on its note, and gives each its own sound', async () => {
		const pages = [page([note(), note(), note()]), page([note(), note(), note(), note()])];
		const applied = applyUnderlay(pages, [underlay([word(0, ['ты']), word(1, ['ми', 'лый'])]), underlay([word(0, ['пе', 'е'], [{ before: 1, text: 'чаль' }, { before: 1, text: 'ны' }]), word(2, ['мо', 'я'])])]);
		expect(applied.carried).toEqual({ words: [], given: 4, syllables: 7, noteless: [{ at: 4, before: true, text: 'чаль' }, { at: 4, before: true, text: 'ны' }] });
		const got = await shown(markNoteless(joinPages(applied.xmls), applied.carried).xml);
		expect(got.under).toEqual(['ты', 'ми', 'лый', 'пе', 'е', 'мо', 'я']);
		expect(got.text).toBe('ты милый печальные моя');
		expect(got.ipa.every((x) => x !== null)).toBe(true);
	});

	it('stands at the start or the end of its word too', async () => {
		const applied = applyUnderlay([page([note(), note(), note()])], [underlay([word(0, ['бя'], [{ before: 0, text: 'те' }]), word(1, ['ми'], [{ before: 1, text: 'лый,' }]), word(2, ['мой'])])]);
		const got = await shown(markNoteless(joinPages(applied.xmls), applied.carried).xml);
		expect(got.under).toEqual(['бя', 'ми', 'мой']);
		expect(got.text).toBe('тебя милый, мой');
		const words = collectScoreWords(got.score, 1);
		expect(words.map((w) => w.slots.map((s) => s.length))).toEqual([[0, 1], [1, 0], [1]]);
		expect(words.map((w) => w.cells.length)).toEqual([1, 1, 1]);
	});

	it('a scan kept by an earlier build, with two vowels on a note, moves nothing when it is opened again', async () => {
		const lyric = (text: string, syllabic: string) => note(`<lyric number="1"><syllabic>${syllabic}</syllabic><text>${text}</text></lyric>`);
		const xml = page([lyric('бы', 'begin'), lyric('ющем', 'middle'), lyric('ся', 'end'), lyric('серд', 'begin'), lyric('це', 'end')]);
		const print = await shown(xml);
		expect(print.under).toEqual(['бы', 'ю', 'ся', 'серд', 'це']);
		expect(print.text).toBe('быющемся сердце');
		// A typed file is Dann's other rule: the second vowel moves one note right, and the rest follow.
		expect((await shown(xml.replace('homr', 'Finale'))).under).toEqual(['бы', 'ю', 'щем', 'ся', 'серд']);
	});

	it('lets no note of a print leave with two vowels, whatever the kept file holds', async () => {
		const lyric = (text: string) => note(`<lyric number="1"><syllabic>single</syllabic><text>${text}</text></lyric>`);
		const { score } = await shown(page(['мнѣчто', 'иноя', 'аеио', 'ѣе,', 'мой'].map(lyric)));
		expect(score.vocalLine.map((e) => countVowelLetters(e.syllable!.text))).toEqual([1, 1, 1, 1, 1]);
	});
});

describe('the field that carries them', () => {
	const some: NotelessAt[] = [{ at: 4, before: true, text: 'чаль' }, { at: 12, before: false, text: 'е,|:%' }];
	it('reads back what it wrote, and nothing from what it did not', () => {
		expect(decodeNoteless(encodeNoteless(some))).toEqual(some);
		expect(decodeNoteless('4:x:чаль')).toEqual([]);
		expect(decodeNoteless('')).toEqual([]);
	});
	it('is not written where the joined text holds another number of syllables than the pages gave', () => {
		const xml = page([note('<lyric number="1"><syllabic>single</syllabic><text>ты</text></lyric>')]);
		const off = markNoteless(xml, { words: [], given: 1, syllables: 2, noteless: [{ at: 0, before: false, text: 'но' }] });
		expect(off.xml).toBe(xml);
		expect(off.line).toContain('1 syllable with no note not carried');
		expect(readNotelessField(markNoteless(xml, { words: [], given: 1, syllables: 1, noteless: [{ at: 0, before: false, text: 'но' }] }).xml)).toHaveLength(1);
	});
});
