/** The key at bar 1 of a song that opens with the piano alone: Tchaikovsky op. 38 no. 6, bars 1 to 10, cut down. */
import { describe, expect, it } from 'vitest';
import { engraveInKey, transpositionRulerStops, type ParsedScore } from '@ilya/score-parser';
import { scoreFromText } from '../score/ingestion/parse-score.support';
import { joinPages } from './join-pages';

const key = (fifths: number) => `<key><fifths>${fifths}</fifths></key>`;
const clef = (sign: string, line: number, n = 1) => `<clef number="${n}"><sign>${sign}</sign><line>${line}</line></clef>`;
const G = clef('G', 2);
const REST = '<note><rest measure="yes"/><duration>8</duration></note>';
const sung = (step: string, alter = 0) =>
	`<note><pitch><step>${step}</step>${alter ? `<alter>${alter}</alter>` : ''}<octave>4</octave></pitch><duration>8</duration><type>half</type></note>`;

/** A part from its bars: what each states, and its notes. The first bar holds homr's divisions and time. */
const part = (id: string, bars: { states?: string; notes: string }[]) =>
	`<part id="${id}">${bars
		.map((b, i) => `<measure number="${i + 1}">${i ? '' : '<attributes><divisions>4</divisions><time><beats>2</beats><beat-type>4</beat-type></time></attributes>'}${b.states ? `<attributes>${b.states}</attributes>` : ''}${b.notes}</measure>`)
		.join('')}</part>`;
const page = (voice: Parameters<typeof part>[1], piano?: Parameters<typeof part>[1]) =>
	`<score-partwise version="4.0"><part-list><score-part id="P1"/>${piano ? '<score-part id="P2"/>' : ''}</part-list>${part('P1', voice)}${piano ? part('P2', piano) : ''}</score-partwise>`;
const joined = (...a: Parameters<typeof page>): Promise<ParsedScore> => scoreFromText(joinPages([page(...a)]));
const keys = (s: ParsedScore) => s.keySignatures.map((k) => [k.measureIndex + 1, k.signature.fifths]);

const OPENING = [{ notes: REST }, { notes: REST }];

describe('a song that opens with the piano alone', () => {
	it('has its key and its clef from bar 1', async () => {
		const xml = joinPages([page([...OPENING, { states: G + key(-3), notes: sung('E', -1) }], [{ states: G + key(-3), notes: sung('C') }, { notes: sung('C') }, { notes: sung('C') }])]);
		const score = await scoreFromText(xml);
		expect(keys(score)).toEqual([[1, -3]]);
		expect(xml.match(/<key>/g)).toHaveLength(1);
		expect(xml.match(/<clef /g)).toHaveLength(1);
		expect(xml.indexOf('<clef ')).toBeLessThan(xml.indexOf('<measure number="2">'));
	});

	it('has it with no piano read, or a piano that says otherwise', async () => {
		const voice = [...OPENING, { states: G + key(1), notes: sung('G') }];
		expect(keys(await joined(voice))).toEqual([[1, 1]]);
		expect(keys(await joined(voice, [{ states: G + key(4), notes: sung('C') }, { notes: sung('C') }, { notes: sung('C') }]))).toEqual([[1, 1]]);
	});

	it('takes no change of key from the prelude, where a misread signature looks the same', async () => {
		const piano = [{ states: G + key(2), notes: sung('D') }, { states: key(1), notes: sung('G') }, { notes: sung('G') }];
		expect(keys(await joined([...OPENING, { states: G + key(1), notes: sung('G') }], piano))).toEqual([[1, 1]]);
	});

	it('leaves a voice whose staff is printed from bar 1 as it is', async () => {
		expect(keys(await joined([{ states: G + key(0), notes: REST }, { notes: REST }, { states: key(1), notes: sung('G') }]))).toEqual([[1, 0], [3, 1]]);
		const noKey = joinPages([page([{ states: G, notes: REST }, { notes: REST }, { states: key(1), notes: sung('G') }])]);
		expect(noKey.indexOf('<key>')).toBeGreaterThan(noKey.indexOf('<measure number="3">'));
	});

	/* The fault a singer could meet: E flat major, up a semitone. The page said four sharps over notes written in flats. */
	it('is transposed with the signature its notes are written in', async () => {
		const score = await joined([...OPENING, { states: G + key(-3), notes: sung('E', -1) }]);
		for (const stop of transpositionRulerStops({ fifths: -3 })) {
			const drawn = engraveInKey(score, stop);
			expect(drawn.keySignatures.map((k) => k.signature.fifths)).toEqual([stop.fifths]);
			// E flat is the key's own tonic, three fifths above its flats' count: it stays the tonic of the new key.
			const note = drawn.vocalLine.find((e) => e.pitch)!.pitch!;
			const fifthsOf = 'FCGDAEB'.indexOf(note.step) - 1 + 7 * (note.alter ?? 0);
			expect(fifthsOf).toBe(stop.fifths);
		}
	});
});
