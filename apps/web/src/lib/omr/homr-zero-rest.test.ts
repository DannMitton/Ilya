/**
 * Lane 175: homr-web 0.2.0-ilya.8 leaves out a rest that lasts 0 (a grace rest
 * the transformer misread) instead of asserting, so one such symbol no longer
 * loses the whole page. homr main's writer threw
 * "AssertionError: a rest group lasts 0" here (CHANGES-ilya.md, 0.2.0-ilya.8).
 */
import { describe, expect, it } from 'vitest';
import { createEncodedSymbol, generateMusicXmlMain, type EncodedSymbol } from 'homr-web/internal';

const clef = createEncodedSymbol('clef_G2', { position: 'upper' });
const note = (rhythm: string, pitch: string) => createEncodedSymbol(rhythm, { pitch: pitch as EncodedSymbol['pitch'], position: 'upper' });
const rest = (rhythm: string) => createEncodedSymbol(rhythm, { position: 'upper' });
const chord = createEncodedSymbol('chord');
const barline = createEncodedSymbol('barline');

const write = (voice: EncodedSymbol[]) => {
	const log: string[] = [];
	const xml = generateMusicXmlMain([voice], 'test', (line: string) => log.push(line));
	return { xml, log };
};

const count = (xml: string, tag: string) => (xml.match(new RegExp(`<${tag}[ />]`, 'g')) ?? []).length;

describe('homr-web writes a page that holds a rest lasting 0', () => {
	it('keeps the page, its notes, and its other rests, and leaves out the grace rest', () => {
		const voice = [clef, note('note_4', 'C4'), chord, rest('rest_8G'), note('note_4', 'D4'), rest('rest_2'), barline];
		const { xml, log } = write(voice);
		expect(count(xml, 'note')).toBe(3);
		expect(count(xml, 'rest')).toBe(1);
		expect(xml).toContain('<step>C</step>');
		expect(xml).toContain('<step>D</step>');
		expect(log.some((line) => line.includes('rest that lasts 0 left out'))).toBe(true);
	});

	it('keeps a page whose only symbol at that place is the grace rest', () => {
		const voice = [clef, note('note_4', 'E4'), rest('rest_16G'), note('note_2.', 'F4'), barline];
		const { xml } = write(voice);
		expect(count(xml, 'note')).toBe(2);
		expect(count(xml, 'rest')).toBe(0);
	});

	it('writes a chord with no rest lasting 0 as before', () => {
		const voice = [clef, note('note_4', 'G4'), chord, rest('rest_4'), note('note_2.', 'A4'), barline];
		const { xml, log } = write(voice);
		expect(count(xml, 'note')).toBe(3);
		expect(count(xml, 'rest')).toBe(1);
		expect(log.some((line) => line.includes('lasts 0'))).toBe(false);
	});
});
