/** The words under the notes: the singer's placements over the engine's reading, one rule for every verse. */
import { beforeAll, describe, expect, it } from 'vitest';
import { derivedId, type ParsedScore } from '@ilya/score-parser';
import { buildUnderlayResolvers } from '$lib/score/vowel-resolver';
import type { Pairing } from '$lib/score/pairings';
import { loadShardDictionary } from '$lib/shipped-dictionary.support';
import { loadFixture } from '$lib/score/row108.support';
import { verseOneChannels, verseWords } from './verse-words';

beforeAll(() => void loadShardDictionary(), 60_000);

const PREFS = { reducedVowel: false, geminate: false, shcha: false, palatalNasal: false, reconstitution: false };
const placed: Pairing = { kind: 'syllable', cyrillic: 'дом', ipa: 'ˈdom', vowel: 'o', origin: { lineIndex: 0, wordIndex: 0, slotIndex: 0, word: 'дом' } };

async function song() {
	const score: ParsedScore = await loadFixture('../../../../../../../packages/score-parser/src/fixtures/strophic-repeat.musicxml');
	const resolvers = buildUnderlayResolvers(score, 1, { openSyllabification: false });
	const sung = score.vocalLine.filter((ev) => resolvers.ipa(ev)).map((ev) => ev.id);
	return { score, resolvers, sung };
}

describe('the words under the notes', () => {
	it('a placed syllable outranks the reading, and a blank note has none', async () => {
		const { score, resolvers, sung } = await song();
		const [a, b, c] = sung;
		const words = verseWords(score, resolvers, { notationPrefs: PREFS, pairings: { [a]: placed, [b]: { kind: 'melisma' } }, blankUnderlay: new Set([b]) });
		expect(words.ipa[a]).toBe('ˈdom');
		expect(b in words.ipa).toBe(false);
		expect(words.ipa[c]).toBe(resolvers.ipa(score.vocalLine.find((ev) => ev.id === c)!));
	});
	it('reads a later verse under its own ids', async () => {
		const { score, resolvers, sung } = await song();
		const id = derivedId(sung[0], 2);
		const words = verseWords(score, resolvers, { notationPrefs: PREFS, pairings: { [sung[0]]: placed } }, (own) => derivedId(own, 2));
		expect(words.ipa[id]).toBe(resolvers.ipa(score.vocalLine.find((ev) => ev.id === sung[0])!));
		expect(Object.keys(words.ipa).every((key) => key.endsWith('~v2'))).toBe(true);
	});
	it('writes an empty string on a blank note, so that no line prints there, and carries a melisma', async () => {
		const { score, resolvers, sung } = await song();
		const channels = verseOneChannels(score, resolvers, { notationPrefs: PREFS, pairings: { [sung[1]]: { kind: 'melisma' } }, blankUnderlay: new Set([sung[1]]), showStressDiacritics: false });
		expect(channels.ipaPreview?.[sung[1]]).toBe('');
		expect(channels.cyrPreview?.[sung[1]]).toBe('');
		expect([...(channels.melismaPreview ?? [])]).toEqual([sung[1]]);
	});
	it('has no channel where there is nothing to print', async () => {
		const { score, resolvers } = await song();
		const channels = verseOneChannels({ ...score, vocalLine: [] }, resolvers, { notationPrefs: PREFS, showStressDiacritics: true });
		expect(Object.values(channels).every((channel) => channel === undefined)).toBe(true);
	});
});
