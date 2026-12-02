/**
 * Lane 1, step 2 (`brief-code-the-words-the-reader-threw-away_r2`): the ingestion reads the field into the score's words. The words
 * come back to `collectScoreWords(score, 1)` and so to `scoreWordsText`, once each, in the print's order, and the arrival's own folds
 * (`withDictionMarksFolded`, `withVowelPerNote`) and every function that derives a score leave them where they were.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MusicXmlScoreParser, engraveInKey, shiftVocalOctave, transposeScore, verseView, type ParsedScore, type ScoreParser } from '@ilya/score-parser';
import { parseXml } from '$lib/score/ingestion/mini-dom';
import { ingestScoreFile, type IngestDeps } from '$lib/score/ingestion/ingest';
import { collectScoreWords, scoreWordsText, type ScoreWithUnseatedWords } from '$lib/score/vowel-resolver';
import { withSingerTempo } from '$lib/tempo/singer-tempo';
import { CARRIED_FIELD, decodeCarried, encodeCarried, readCarriedField, type LeftOutAt } from './carried-words';
import { joinPages } from './join-pages';
import { applyUnderlay } from './underlay-song';
import { voiceNotes } from './underlay-prepare';
import { markCarriedWords } from './carried-words';
import { seatPage, type PageLayout, type RowLayout, type Seams, type UnderlayPage, type WordBox } from './underlay-page';
import { writeLyrics } from './underlay-words';
import { setMiscField } from './unread-bars';

const musicxmlParser: ScoreParser = {
	canParse: () => true,
	parse: (input) => new MusicXmlScoreParser().parse({ ...input, data: parseXml(input.data as string) as unknown as Document }),
};
const ingestDeps = { scoreReader: { convert: async () => { throw new Error('not reached'); }, dispose: () => {} }, musicxmlParser } as unknown as IngestDeps;

async function arrive(text: string): Promise<ParsedScore & { unseatedWords?: unknown }> {
	const out = await ingestScoreFile(new File([text], 'song.musicxml'), ingestDeps);
	if (!out.ok) throw new Error(`ingest failed: ${JSON.stringify(out.error)}`);
	return out.ingested.result.score;
}

/** One part, one measure of quarter notes, a `<lyric>` on each; `tokens` are [text, syllabic]. */
function song(tokens: [string, 'single' | 'begin' | 'middle' | 'end'][], extraNotes = 0): string {
	const note = (lyric: string) => `<note><pitch><step>C</step><octave>4</octave></pitch><duration>1</duration><type>quarter</type>${lyric}</note>`;
	const sung = tokens.map(([text, syllabic]) => note(`<lyric number="1"><syllabic>${syllabic}</syllabic><text>${text}</text></lyric>`));
	const bare = Array.from({ length: extraNotes }, () => note(''));
	return `<?xml version="1.0" encoding="UTF-8"?><score-partwise version="4.0"><identification><encoding/></identification><part-list><score-part id="P1"><part-name>Voice</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>${[...sung, ...bare].join('')}</measure></part></score-partwise>`;
}
const withField = (xml: string, words: LeftOutAt[]) => setMiscField(xml, CARRIED_FIELD, encodeCarried(words));
const lyricsOf = async (xml: string) => scoreWordsText(collectScoreWords(await arrive(xml), 1));
const one = (text: string, at: number, far = false): LeftOutAt => ({ text, at, far });

// One vowel to a note, so the arrival's deal has nothing to move: «шумного» is «шум-но-го», «бала» is «ба-ла».
const PLAIN = song([['Средь', 'single'], ['шум', 'begin'], ['но', 'middle'], ['го', 'end'], ['ба', 'begin'], ['ла', 'end']]);

describe('readCarriedField', () => {
	it('reads what markCarriedWords wrote, in the order written', () => {
		const written = markCarriedWords(PLAIN, { given: 3, words: [one('и', 1), one('Дудка', 2, true)] });
		expect(written.line).toBe('2 unseated words carried in the file');
		expect(readCarriedField(written.xml)).toEqual([one('и', 1), one('Дудка', 2, true)]);
	});

	it('reads nothing from a text with no field, or a field that is not an encoding', () => {
		expect(readCarriedField(PLAIN)).toEqual([]);
		expect(readCarriedField(setMiscField(PLAIN, CARRIED_FIELD, 'not an encoding'))).toEqual([]);
		expect(decodeCarried('not an encoding')).toEqual([]);
	});
});

describe('the ingestion reads the field into the score\'s words', () => {
	it('puts a carried word between the two words it stood between, and its letters appear once', async () => {
		// The reading's words: Средь, шумного, бала. «и» stood after the first.
		expect(await lyricsOf(PLAIN)).toBe('Средь шумного бала');
		const text = await lyricsOf(withField(PLAIN, [one('и', 1)]));
		expect(text).toBe('Средь и шумного бала');
		expect(text.split(' ').filter((w) => w === 'и')).toHaveLength(1);
	});

	it('places a word at the start, at the end, and past the end', async () => {
		expect(await lyricsOf(withField(PLAIN, [one('Ах', 0)]))).toBe('Ах Средь шумного бала');
		expect(await lyricsOf(withField(PLAIN, [one('Ах', 3)]))).toBe('Средь шумного бала Ах');
		expect(await lyricsOf(withField(PLAIN, [one('Ах', 99)]))).toBe('Средь шумного бала Ах');
	});

	it('keeps several carried words, in the print\'s order, including two at one place', async () => {
		const text = await lyricsOf(withField(PLAIN, [one('и', 1), one('да', 1), one('ах', 3)]));
		expect(text).toBe('Средь и да шумного бала ах');
	});

	it('gives the carried word the shape the brief states: letters in raw and clean, in no slot and no cell', async () => {
		const words = collectScoreWords(await arrive(withField(PLAIN, [one('Ёлка,', 1)])), 1);
		const carried = words[1];
		expect(carried).toEqual({ raw: 'Ёлка,', clean: 'ёлка', slots: [], cells: [] });
	});

	it('leaves every other word with the slots and cells it has without the field', async () => {
		const without = collectScoreWords(await arrive(PLAIN), 1);
		const withIt = collectScoreWords(await arrive(withField(PLAIN, [one('и', 1)])), 1);
		expect([withIt[0], withIt[2], withIt[3]]).toEqual(without);
	});

	it('A MUSICXML FILE WITH NO FIELD yields the score and the words it yields today: no property, and the score object itself', async () => {
		const score = await arrive(PLAIN);
		expect('unseatedWords' in score).toBe(false);
		expect(collectScoreWords(score, 1).map((w) => w.raw)).toEqual(['Средь', 'шумного', 'бала']);
	});

	it('survives a second opening: the kept text, ingested again, holds the same words', async () => {
		const kept = withField(PLAIN, [one('и', 1)]);
		const first = await lyricsOf(kept);
		const second = await lyricsOf(kept);
		expect(second).toBe(first);
		expect(second).toBe('Средь и шумного бала');
	});

	it('the field\'s own text is not read as anything else: a word with `&`, `<`, and `|` decodes to its letters, and (step 3) is kept out of the text', async () => {
		const xml = withField(PLAIN, [one('а&б<в|г', 1), one('ёлка', 1)]);
		expect(readCarriedField(xml).map((c) => c.text)).toEqual(['а&б<в|г', 'ёлка']);
		expect((await lyricsOf(xml)).split(' ')).toEqual(['Средь', 'ёлка', 'шумного', 'бала']);
	});
});

describe('the property travels with the score', () => {
	const carriedScore = async (): Promise<ScoreWithUnseatedWords> => (await arrive(withField(PLAIN, [one('и', 1)]))) as ScoreWithUnseatedWords;
	const carriedOf = (s: ParsedScore) => (s as ScoreWithUnseatedWords).unseatedWords?.map((c) => c.word.raw);

	it('survives the arrival\'s `#` fold and its vowel-per-note deal (they ran: the score came back through both)', async () => {
		expect(carriedOf(await carriedScore())).toEqual(['и']);
	});

	it('survives transposeScore', async () => {
		expect(carriedOf(transposeScore(await carriedScore(), 2))).toEqual(['и']);
	});

	it('survives engraveInKey', async () => {
		expect(carriedOf(engraveInKey(await carriedScore(), { semitones: 2, fifths: 2 }))).toEqual(['и']);
	});

	it('survives shiftVocalOctave', async () => {
		expect(carriedOf(shiftVocalOctave(await carriedScore(), 1))).toEqual(['и']);
	});

	it('survives verseView', async () => {
		expect(carriedOf(verseView(await carriedScore(), 1))).toEqual(['и']);
	});

	it('survives withSingerTempo', async () => {
		expect(carriedOf(withSingerTempo(await carriedScore(), { bpm: 90, beatUnit: 'quarter', beatUnitDots: 0 } as never))).toEqual(['и']);
	});

	it('collectScoreWords(parsed, 2) returns no carried word, and verse 1 returns it', async () => {
		const score = await carriedScore();
		expect(collectScoreWords(score, 2)).toEqual([]);
		expect(collectScoreWords(score, 1).map((w) => w.raw)).toContain('и');
		expect(collectScoreWords(verseView(score, 1), 2)).toEqual([]);
	});
});

describe('the place holds through the arrival\'s deal', () => {
	// «тере» is one token of two vowels on one note, and «ж» is a vowelless enclitic that fuses back into «мир» and frees a note: the
	// deal divides «тере» and the later syllables take the later notes (`vowelless-fold.ts`).
	const reading = song([['тере', 'single'], ['мир', 'single'], ['ж', 'single'], ['дом', 'single']]);
	const field = [one('и', 3)];

	it('stands between the same two words before and after the deal', async () => {
		const parsed = await musicxmlParser.parse({ format: 'musicxml', data: reading, sourcePath: 'a.musicxml' });
		const before = collectScoreWords({ ...parsed.score, unseatedWords: [{ at: 3, word: { raw: 'и', clean: 'и', slots: [], cells: [] } }] } as ScoreWithUnseatedWords, 1).map((w) => w.raw);
		// Before the deal the reading has four words and «и» stands between «ж» and «дом».
		expect(before).toEqual(['тере', 'мир', 'ж', 'и', 'дом']);
		const score = await arrive(withField(reading, field));
		// The deal ran: «тере» now sits on two notes, «те» and «ре», and «мир» and «ж» are one word on the third.
		expect(score.vocalLine.slice(0, 3).map((e) => e.syllable?.text)).toEqual(['те', 'ре', 'мир\u00a0ж']);
		// After it the score has three words, and «и» still stands between the word that ends in «ж» and «дом».
		expect(collectScoreWords(score, 1).map((w) => w.raw)).toEqual(['тере', 'мир\u00a0ж', 'и', 'дом']);
	});

	it('counts a vowelless whole word the arrival fused into its neighbour as the two words the reading had', async () => {
		// «в» sits on its own note and is fused forward into «мир» with a no-break space: the score has FOUR words where the reading had five.
		const text = song([['ты', 'single'], ['в', 'single'], ['мир', 'single'], ['дом', 'single']], 1);
		const words = collectScoreWords(await arrive(withField(text, [one('и', 3)])), 1).map((w) => w.raw);
		expect(words).toEqual(['ты', 'в мир', 'и', 'дом']);
	});
});

describe('the place holds through the join', () => {
	const fixture = (name: string) => readFileSync(new URL(`./fixtures/${name}.musicxml`, import.meta.url), 'utf8');
	const word = (note: number, text: string) => ({ syllables: [{ note, text, syllabic: 'single' as const, sustained: false }] });
	const stats = { systems: 1, banded: 1, rows: 1, russianRows: 1, systemsRussian: 1, fallback: 0, tokens: 1, units: 1, cuts: { cut: 0, whole: 1, mismatched: 0 }, seated: 1, unseated: 0, words: 1, known: 1, clitics: { folded: 0, left: 0, ownNote: 0 }, dropped: { vowelless: 0, stray: 0 }, extenders: { extender: 0, joint: 0, longDash: 0, marked: 0 }, inkBands: [], skippedNotes: { grace: 0, chord: 0, wouldSkip: { cue: 0, voice2: 0 } }, vowelBoxes: { placed: 0, fallbackNoMatch: 0, fallbackNoVowel: 0 }, counted: { ownNote: [], manyVowels: { cut: [], merged: [] }, perSystem: [], breaches: [] } } as UnderlayPage['stats'];
	const pageOf = (xml: string, texts: string[], carried?: UnderlayPage['carried']): UnderlayPage => {
		const notes = voiceNotes(xml).filter((n) => !n.rest);
		return { systems: [{ written: true, bars: [1, 1], why: null }], words: texts.map((t, i) => word(notes[i].ordinal, t)), ...(carried ? { carried } : {}), stats, ms: { prepare: 0, read: 0, seat: 0 } };
	};
	const pianoAlone = fixture('tch-2')
		.replace(/<part id="P1">[\s\S]*?<\/part>\s*/, '')
		.replace(/<score-part id="P1">[\s\S]*?<\/score-part>\s*/, '')
		.replace(/id="P2"/g, 'id="P1"');

	async function through(pages: string[], answers: (UnderlayPage | null)[]) {
		const applied = applyUnderlay(pages, answers);
		const joined = joinPages(applied.xmls);
		const marked = markCarriedWords(joined, applied.carried);
		return { marked, text: await lyricsOf(marked.xml) };
	}

	it('on two pages: a word left out on the second page stands after the words of the first', async () => {
		const { marked, text } = await through(
			[fixture('tch-1'), fixture('tch-3')],
			[pageOf(fixture('tch-1'), ['мир', 'ты']), pageOf(fixture('tch-3'), ['дом', 'ах'], [one('и', 1)])],
		);
		expect(marked.line).toBe('1 unseated word carried in the file');
		expect(text).toBe('мир ты дом и ах');
	});

	it('on a page of the piano alone between them: it gives no word and moves none', async () => {
		const { marked, text } = await through(
			[fixture('tch-1'), pianoAlone, fixture('tch-3')],
			[pageOf(fixture('tch-1'), ['мир', 'ты']), pageOf(pianoAlone, ['х', 'у'], [one('ы', 0)]), pageOf(fixture('tch-3'), ['дом', 'ах'], [one('и', 1)])],
		);
		expect(marked.line).toBe('1 unseated word carried in the file');
		expect(text).toBe('мир ты дом и ах');
	});

	it('writes nothing, and the words are as they are today, where the counts differ', async () => {
		const pages = [fixture('tch-1'), fixture('tch-3')];
		const bad = pageOf(pages[1], ['дом'], [one('и', 1)]);
		bad.words.push(word(9999, 'лишнее'));
		const { marked, text } = await through(pages, [pageOf(pages[0], ['мир', 'ты']), bad]);
		expect(marked.line).toContain('not carried');
		expect(text).toBe('мир ты дом');
	});
});

describe('the place holds through a fold the READER made, through applyUnderlay (the production path)', () => {
	// «в» is a vowelless proclitic: the reader fuses it into «мир» with a no-break space, so «в мир» is ONE word of the text written.
	// «ах» is left out, standing after «дом», two seated words after the fold's index plus one: the shape where a seated word stands
	// between the folded pair and the carried word (a carried word directly after the pair, or a pair last, lands right as built).
	const seams: Seams = { isWord: (w) => ['мир', 'дом', 'ты', 'ах'].includes(w), cut: (w) => [w.toLowerCase()], clitics: (ws) => ws.map((w) => (w === 'в' ? 'proclitic' : null)) };
	const row: RowLayout = { id: 0, transform: { scale: 1, pad: 16, angle: 0, width: 1200, height: 42 }, offsetX: 0, offsetY: 265 };
	const box = (text: string, x0: number, x1: number): WordBox => ({ text, x0: x0 + 16, x1: x1 + 16, y0: 16, y1: 48 });
	const seatedPage = (printed: WordBox[], xs: number[]): UnderlayPage => ({ ...seatPage({ width: 1200, height: 1100, unfound: 0, systems: [{ staffSpace: 30, hasBand: true, rows: [row], notes: xs.map((x, i) => ({ id: i, x, bar: 1 })) }] }, [printed], seams), ms: { prepare: 0, read: 0, seat: 0 } });

	it('one page: «ах» stands after «дом», not before it', async () => {
		const seated = seatedPage([box('в', 80, 100), box('мир', 190, 230), box('дом', 290, 330), box('ах', 340, 370), box('ты', 390, 420)], [200, 300, 400]);
		// The preconditions, so a test that proves nothing fails loudly.
		expect(seated.stats.clitics.folded).toBe(1);
		expect(seated.words[0].syllables[0].text).toContain('\u00a0');
		expect(seated.carried![0].text).toBe('ах');
		expect(seated.carried![0].at).toBe(2);
		const page = song([], 3);
		const applied = applyUnderlay([page], [seated]);
		const marked = markCarriedWords(joinPages(applied.xmls), applied.carried);
		expect(marked.line).toBe('1 unseated word carried in the file');
		expect(await lyricsOf(marked.xml)).toBe('в\u00a0мир дом ах ты');
	});

	it('two pages: the fold on the first, «ах» left out on the second, stands after «дом»', async () => {
		const first = seatedPage([box('в', 80, 100), box('мир', 190, 230)], [200]);
		const second = seatedPage([box('дом', 90, 130), box('ах', 140, 170), box('ты', 190, 220)], [100, 200]);
		expect(first.stats.clitics.folded).toBe(1);
		expect(first.words[0].syllables[0].text).toContain('\u00a0');
		expect(second.carried![0].at).toBe(1);
		const applied = applyUnderlay([song([], 1), song([], 2)], [first, second]);
		const marked = markCarriedWords(joinPages(applied.xmls), applied.carried);
		expect(marked.line).toBe('1 unseated word carried in the file');
		expect(await lyricsOf(marked.xml)).toBe('в\u00a0мир дом ах ты');
	});
});

describe('a token the fold takes is not carried, and its letters are in her text once', () => {
	const known = new Set(['шумного', 'бала', 'средь']);
	const pieces: Record<string, string[]> = { шумного: ['шум', 'но', 'го'], бала: ['ба', 'ла'] };
	const seams: Seams = { isWord: (w) => known.has(w), cut: (w) => pieces[w.toLowerCase()] ?? [w.toLowerCase()] };
	const row: RowLayout = { id: 0, transform: { scale: 1, pad: 16, angle: 0, width: 1200, height: 42 }, offsetX: 0, offsetY: 265 };
	const box = (text: string, x0: number, x1: number): WordBox => ({ text, x0: x0 + 16, x1: x1 + 16, y0: 16, y1: 48 });

	it('«шумного» on five notes: «но» is left over and joins «ного»; the field has no entry and the text has the word once', async () => {
		const layout: PageLayout = { width: 1200, height: 1100, unfound: 0, systems: [{ staffSpace: 30, hasBand: true, rows: [row], notes: [100, 200, 300, 400, 500].map((x, i) => ({ id: i, x, bar: 1 })) }] };
		const seated = seatPage(layout, [[box('Средь', 90, 110), box('шумного', 180, 320), box('бала', 380, 520)]], seams);
		expect(seated.stats.unseated).toBe(1);
		expect(seated.carried).toBeUndefined();
		const written = writeLyrics(song([], 5), seated.words);
		const marked = markCarriedWords(written, { given: seated.words.length, words: [] });
		expect(marked.xml).not.toContain(CARRIED_FIELD);
		const text = await lyricsOf(marked.xml);
		// The text is the text of the file as it is today, with nothing carried, and the word whose token the fold took is in it once.
		expect(marked.xml).toBe(written);
		expect(text.split('шумного')).toHaveLength(2);
		// NOT THIS LANE'S: the fold made «ного» a syllable of two vowels on one note, and the arrival's own deal (lane 3's to remove) then
		// pushes the last syllable off the last note that held text. Measured here: «ла» is not drawn, with or without this lane.
		expect(text).toBe('Средь шумного ба');
	});

	it('and a word the fold did not take is in her text once, beside it', async () => {
		const layout: PageLayout = { width: 1200, height: 1100, unfound: 0, systems: [{ staffSpace: 30, hasBand: true, rows: [row], notes: [100, 300].map((x, i) => ({ id: i, x, bar: 1 })) }] };
		const seated = seatPage(layout, [[box('Средь', 90, 110), box('бала', 190, 210), box('Средь', 290, 310)]], seams);
		expect(seated.carried).toEqual([{ text: 'бала', at: 1, far: false }]);
		const written = writeLyrics(song([], 2), seated.words);
		const marked = markCarriedWords(written, { given: seated.words.length, words: seated.carried!.map((c) => ({ at: c.at, text: c.text, far: c.far })) });
		expect(await lyricsOf(marked.xml)).toBe('Средь бала Средь');
	});
});
