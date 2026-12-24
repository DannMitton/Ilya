/** The consonant clusters (lane 197): what counts as one consonant, what ends a string, and the note they print. */
import { beforeAll, describe, expect, it } from 'vitest';
import { loadFixture } from '$lib/score/row108.support';
import { loadShippedDictionary } from '$lib/shipped-dictionary.support';
import { sungReading } from '$lib/analysis/sung-reading';
import { sungSyllables, type SungSyllable } from '$lib/analysis/sung-syllables';
import { consonantClusters, ipaTokens } from './clusters';
import { eventPage, runsText } from './acoustic-event-text';

const word = (text: string) => ({ text });
const syl = (ipa: string | null, w: { text: string }, breakAfter = false, k = 0): SungSyllable => ({ eventId: `e${k}`, measureIndex: k, order: k, ipa, word: w, breakAfter });
const sounds = (ipa: string) => ipaTokens(ipa).flatMap((x) => (x.kind === 'consonant' ? [x.text] : []));

describe('one consonant', () => {
	it('is a letter with its softness and length, or an affricate; a stress mark is none', () => {
		expect(sounds('ˈvzɡlʲɑt')).toEqual(['v', 'z', 'ɡ', 'lʲ', 't']);
		expect(sounds('tsvʲɛt')).toEqual(['ts', 'vʲ', 't']);
		expect(sounds('ˈtʃʲɑs')).toEqual(['tʃʲ', 's']);
		expect(sounds('ʃʲʃʲɑsʲtʲ')).toEqual(['ʃʲʃʲ', 'sʲ', 'tʲ']);
		expect(sounds('nːʌ')).toEqual(['nː']);
	});
});

describe('a string of consonants', () => {
	const vz = word('взгляд'), a = word('сонм'), b = word('стрел');
	it('is found inside a word', () => {
		expect(consonantClusters([syl('ˈvzɡlʲɑt', vz)]).map((c) => [c.ipa, c.words, c.soft])).toEqual([['vzɡlʲ', ['взгляд'], true]]);
	});
	it('runs on across words, and is placed on the note it leads into', () => {
		const [c] = consonantClusters([syl('ˈsonm', a, false, 1), syl('ˈsʲtʲrʲɛɫ', b, false, 2)]);
		expect([c.ipa, c.words, c.eventId]).toEqual(['nmsʲtʲrʲ', ['сонм', 'стрел'], 'e2']);
	});
	it.each([
		['punctuation, a rest, or a line end', [syl('ˈsonm', a, true), syl('ˈsʲtʲrʲɛɫ', b)]],
		['a typed #', [syl('ˈsonm#', a), syl('ˈsʲtʲrʲɛɫ', b)]],
		['a syllable with no IPA', [syl('ˈsonm', a), syl(null, word('?')), syl('ˈsʲtʲrʲɛɫ', b)]],
	])('ends at %s', (_what, s) => {
		expect(consonantClusters(s as SungSyllable[])).toEqual([]);
	});
	it('counts a long consonant across a seam once, a stop before its affricate once, and no [j]', () => {
		expect(consonantClusters([syl('ɑst', a), syl('tvu', b)])).toEqual([]);
		expect(consonantClusters([syl('ɑrt', a), syl('tsvu', b)])).toEqual([]);
		expect(consonantClusters([syl('oj', a), syl('ˈstrɑ', b)])).toEqual([]);
	});
	it('takes four and leaves three', () => {
		expect(consonantClusters([syl('ˈstrɑx', a)])).toEqual([]);
		expect(consonantClusters([syl('fstrɑ', a)])).toHaveLength(1);
	});
});

describe('a real score', () => {
	beforeAll(() => void loadShippedDictionary());
	it('gives every sung syllable in order with its IPA, and joins «в» to the word it leans on', async () => {
		const sung = sungReading(await loadFixture('sunless-01-engraved.musicxml'), { openSyllabification: false });
		const s = sungSyllables(sung);
		expect(s.length).toBeGreaterThan(50);
		expect(s.filter((x) => x.ipa === null)).toEqual([]);
		expect(s.map((x) => x.order)).toEqual([...s.map((x) => x.order)].sort((p, q) => p - q));
		for (const c of consonantClusters(s)) expect(c.sounds.length).toBeGreaterThanOrEqual(4);
	});
});

describe('the note', () => {
	const clusters = consonantClusters([syl('ˈvzɡlʲɑt', word('взгляд'), true, 6), syl('ˈvzɡlʲɑt', word('Взгляд'), true, 19), syl('fstrɑ', word('в страну'), true, 11)]);
	const page = (language: 'en' | 'fr') =>
		eventPage({ events: { places: [], landmarks: { cue: 'none' }, replaces: new Map() } as never, language, barOf: (k) => String(k + 1), commentIds: new Set(), clusters });
	it('is one for the song: each cluster once with its bars, and a cited fact, with no closing line of its own', () => {
		const p = page('en');
		expect(p.notes).toHaveLength(1);
		expect(p.budgetSlots).toBe(0);
		expect(p.notes[0].close).toBeUndefined();
		expect(runsText(p.notes[0].paragraphs[0])).toBe(
			'Four or more consonants sound in a row here: [vzɡlʲ] in взгляд (bars 7 and 20) and [fstr] in в страну (bar 12). Grayson advises singing such clusters quickly and lightly, as close to the next vowel as possible, as the legato line continues (Grayson 2012, p.\u00a0310).',
		);
		expect([p.notes[0].rows, p.notes[0].softCluster]).toEqual([['GRL-310'], true]);
		expect(p.notes[0].bars).toEqual({ labels: ['7', '20', '12'], many: true });
	});
	it('reads in French, with its spaces and its italic', () => {
		const runs = page('fr').notes[0].paragraphs[0];
		expect(runsText(runs)).toBe(
			'Quatre consonnes ou plus se suivent ici\u00a0: [vzɡlʲ] dans взгляд (mesures 7 et 20) et [fstr] dans в страну (mesure 12). Grayson conseille de chanter ces groupes avec rapidité et légèreté, le plus près possible de la voyelle suivante, tout en maintenant la ligne *legato* (Grayson 2012, p.\u00a0310).',
		);
		expect(runs).toContainEqual({ text: 'legato', title: true });
	});
	it('keeps the same sentence for one place', () => {
		const one = eventPage({ events: { places: [], landmarks: { cue: 'none' } } as never, language: 'en', barOf: (k) => String(k + 1), commentIds: new Set(), clusters: clusters.slice(0, 1) });
		expect(runsText(one.notes[0].paragraphs[0])).toContain('sound in a row here: [vzɡlʲ] in взгляд (bar 7).');
	});
	it('is absent where a song has none', () => {
		expect(eventPage({ events: { places: [], landmarks: { cue: 'none' } } as never, language: 'en', barOf: String, commentIds: new Set(), clusters: [] }).notes).toEqual([]);
	});
});
