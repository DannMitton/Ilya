/**
 * The teachers' and researchers' lines (`voice-lines.ts`): each fires on its case, stays silent on its near miss, and keeps to its voice.
 * Thresholds and spans are read from the constants, so a later ruling moves the constant and the tests follow. The ruled
 * words are pinned here as Dann ruled them on 2026-12-26, with his examples in the blanks.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { aggregatePhonation, analyzeScore, noteConditions, pitchToMidi, type NoteCondition, type PhonationTotals, type Pitch, type VoiceProfileSnapshot } from '@ilya/score-parser';
import { t, type Language } from '$lib/i18n';
import { fill } from '$lib/phrasing';
import { sungReading } from '$lib/analysis/sung-reading';
import type { SungSyllable } from '$lib/analysis/sung-syllables';
import { noteFacts } from './comments';
import { headsOf } from './acoustic-events';
import { eventPage, runsText } from './acoustic-event-text';
import { EVENT_CITATIONS, type EventLine } from './acoustic-event-sources';
import { ROWS, WORKS } from './comment-sources';
import { yearText } from '../sources';
import { loadShardDictionary } from '../shipped-dictionary.support';
import { scoreFromText } from '../score/ingestion/parse-score.support';
import {
	BELOW_SECONDO_SEMITONES,
	BELOW_SECONDO_SHARE,
	CONTRALTO_CHANGE,
	CONTRALTO_CHANGE_SHARE,
	HIGH_LINE_SHARE,
	MEZZO_CHANGE_LOW,
	SOPRANO_MIDDLE,
	SOPRANO_MIDDLE_SHARE,
	TENOR_E4,
	TENOR_G4,
	contraltoChange,
	highLineShare,
	voiceLines,
	type VoiceLine,
} from './voice-lines';

const P = (step: Pitch['step'], octave: number, alter = 0): Pitch => ({ step, octave, alter });
const HIGH: VoiceProfileSnapshot = { fR1: {}, passaggio: { primo: P('E', 4, -1), secondo: P('F', 5) } };
const TENOR: VoiceProfileSnapshot = { fR1: {}, passaggio: { primo: P('D', 4), secondo: P('G', 4) } };
const NONE: VoiceProfileSnapshot = { fR1: {} };
const F5 = 77;

interface N {
	midi: number;
	phrase?: number;
	bar?: number;
	/** A syllable starts here: its IPA, its Cyrillic, and its word. */
	s?: [string, string, string];
	/** No vowel is sung here. */
	mute?: boolean;
}

const notes = (rows: N[]): NoteCondition[] =>
	rows.map((r, i) => ({
		eventId: `e${i}`,
		order: i,
		measureIndex: r.bar ?? i,
		midi: r.midi,
		...(r.mute ? {} : { vowel: 'i' }),
		held: false,
		heldBasis: 'is-long-sustain',
		phrase: { index: r.phrase ?? 0, position: 'middle', quavers: 0 },
		quavers: 1,
		onsetPhonationQuavers: i,
	})) as NoteCondition[];

/** Sung time in quavers, one entry for each pitch. */
const time = (by: Record<number, number>): PhonationTotals => {
	const entries = Object.entries(by).map(([m, q]) => [Number(m), { numerator: q, denominator: 1 }] as const);
	return { total: { numerator: entries.reduce((n, [, q]) => n + q.numerator, 0), denominator: 1 }, byPitch: new Map(entries) } as unknown as PhonationTotals;
};
/** A song of 1,200 quavers with `share` of them at `midi`, and the rest on a pitch no line reads. */
const shareAt = (midi: number, share: number) => time({ [midi]: Math.round(1200 * share), 40: 1200 - Math.round(1200 * share) });

const lines = (rows: N[], voiceType: string | undefined, profile: VoiceProfileSnapshot = HIGH, total = time({ 40: 1 })): VoiceLine[] =>
	voiceLines({
		heads: headsOf(noteFacts(notes(rows), profile)),
		profile,
		voiceType,
		time: total,
		syllableOf: (id): SungSyllable | undefined => {
			const s = rows[Number(id.slice(1))].s;
			return s && { ipa: s[0], cyrillic: s[1], word: s[2] };
		},
	});
const items = (l: VoiceLine[]) => l.map((x) => x.item);

describe('the lines that read sung time', () => {
	const cases: Array<[string, string, VoiceProfileSnapshot, number, number, number]> = [
		['sopranoMiddle', 'soprano', NONE, pitchToMidi(SOPRANO_MIDDLE.low), pitchToMidi(SOPRANO_MIDDLE.high), SOPRANO_MIDDLE_SHARE],
		['contraltoChange', 'contralto', NONE, pitchToMidi(CONTRALTO_CHANGE.low), pitchToMidi(CONTRALTO_CHANGE.high), CONTRALTO_CHANGE_SHARE],
		['belowSecondo', 'baritone', HIGH, F5 - BELOW_SECONDO_SEMITONES, F5 - 1, BELOW_SECONDO_SHARE],
	];
	it.each(cases)('%s prints from its share, at both ends of its span, and not past them', (item, voice, profile, low, high, share) => {
		for (const m of [low, high]) {
			expect(items(lines([], voice, profile, shareAt(m, share)))).toEqual([item]);
			expect(items(lines([], voice, profile, shareAt(m, share - 0.01)))).toEqual([]);
		}
		for (const m of [low - 1, high + 1]) expect(items(lines([], voice, profile, shareAt(m, 1)))).toEqual([]);
	});
	it('the soprano and contralto lines keep to their voices', () => {
		for (const v of ['mezzo-soprano', 'countertenor', 'tenor', 'baritone', 'bass-baritone', 'bass', 'not-sure', undefined])
			for (const z of [SOPRANO_MIDDLE, CONTRALTO_CHANGE]) expect(items(lines([], v, NONE, shareAt(pitchToMidi(z.high), 1)))).toEqual([]);
	});
	it("the contralto's span follows the primo she typed, at the same width", () => {
		const z = contraltoChange({ ...NONE, passaggio: { primo: P('F', 4, 1), secondo: P('F', 5) } });
		expect([pitchToMidi(z.low), pitchToMidi(z.high)]).toEqual([66, 68]);
		expect(contraltoChange(NONE)).toBe(CONTRALTO_CHANGE);
	});
	it("is silent where the contralto's own primo lies no higher than the mezzo's, since the line says hers does", () => {
		const typed = (primo: Pitch): VoiceProfileSnapshot => ({ ...NONE, passaggio: { primo, secondo: P('D', 6) } });
		expect(items(lines([], 'contralto', typed(MEZZO_CHANGE_LOW), shareAt(pitchToMidi(MEZZO_CHANGE_LOW), 1)))).toEqual([]);
		expect(items(lines([], 'contralto', typed(P('F', 4)), shareAt(65, 1)))).toEqual(['contraltoChange']);
	});
	it('the zone under the secondo needs a typed secondo', () => {
		expect(items(lines([], 'baritone', NONE, shareAt(F5 - 1, 1)))).toEqual([]);
	});
});

describe("the mezzo's climb", () => {
	const climb = (phrase: number, top = F5): N[] => [{ midi: F5 - 5, phrase }, { midi: F5 - 7, phrase }, { midi: top, phrase }];
	it('counts phrases that go from under the secondo to it or past it, from two', () => {
		expect(lines([...climb(0), ...climb(1, F5 + 2)], 'mezzo-soprano')).toEqual([{ item: 'mezzoClimb', phrases: 2 }]);
		expect(lines(climb(0), 'mezzo-soprano')).toEqual([]);
		expect(lines([...climb(0), ...climb(1, F5 - 1)], 'mezzo-soprano')).toEqual([]);
	});
	it('does not count a phrase that starts at the top and comes down, nor a climb made across two phrases', () => {
		const down = (phrase: number): N[] => [{ midi: F5, phrase }, { midi: F5 - 5, phrase }];
		expect(lines([...down(0), ...down(1), ...down(2)], 'mezzo-soprano')).toEqual([]);
	});
	it('prints for a mezzo-soprano alone', () => {
		for (const v of ['soprano', 'contralto', 'tenor', undefined]) expect(items(lines([...climb(0), ...climb(1)], v))).toEqual([]);
	});
	it('takes the place of the zone under the secondo', () => {
		const low = shareAt(F5 - 1, 1);
		expect(items(lines([...climb(0), ...climb(1)], 'mezzo-soprano', HIGH, low))).toEqual(['mezzoClimb']);
		expect(items(lines(climb(0), 'mezzo-soprano', HIGH, low))).toEqual(['belowSecondo']);
	});
});

describe("the tenor's E4", () => {
	const [E, G] = [pitchToMidi(TENOR_E4), pitchToMidi(TENOR_G4)];
	const go = (...midis: number[]) => lines(midis.map((midi) => ({ midi })), 'tenor', TENOR);
	const bars = (l: VoiceLine[]) => l.map((x) => (x.item === 'tenorE4' ? [x.up.k, x.down.k] : x.item));
	it('names the E4 on the way up and the first E4 on the way back', () => {
		expect(bars(go(60, E, 65, G, 65, E, 60))).toEqual([[1, 5]]);
		expect(bars(go(E, G, E))).toEqual([[0, 2]]);
		// A top above G4, with G4 sung on the way.
		expect(bars(go(E, G, 69, G, E))).toEqual([[0, 4]]);
	});
	it('needs both directions, in that order, and an unbroken line', () => {
		expect(go(E, 65, G, 60)).toEqual([]);
		expect(go(G, 65, E, 65, G)).toEqual([]);
		expect(go(E, 65, 64 - 2, G, E)).toEqual([]);
	});
	it('needs G4 itself: a line that leaps past it is another pattern', () => {
		expect(go(E, 69, E)).toEqual([]);
	});
	it('reads inside one phrase, and prints for a tenor alone', () => {
		const rows: N[] = [{ midi: E, phrase: 0 }, { midi: G, phrase: 1 }, { midi: E, phrase: 2 }];
		expect(lines(rows, 'tenor', TENOR)).toEqual([]);
		expect(lines([{ midi: E }, { midi: G }, { midi: E }], 'baritone', TENOR)).toEqual([]);
	});
	it('takes the place of the zone under the secondo', () => {
		const rows: N[] = [{ midi: E }, { midi: G }, { midi: E }];
		expect(items(lines(rows, 'tenor', TENOR, shareAt(G - 1, 1)))).toEqual(['tenorE4']);
	});
});

describe('the consonant that starts a high note', () => {
	const at = (ipa: string, midi = F5): N => ({ midi, s: [ipa, 'x', 'w'] });
	const said = (rows: N[]) => lines(rows, undefined).map((l) => (l.item === 'voicedOnset' ? [l.consonant, l.head.k] : l.item));
	it('names m, n, d, and b, plain or palatalized', () => {
		for (const [ipa, c] of [['ˈmɑ', 'm'], ['nʲɛ', 'nʲ'], ['ˈɲɛ', 'ɲ'], ['da', 'd'], ['ˈbʲe', 'bʲ'], ['mnʌ', 'm']]) expect(said([at(ipa)])).toEqual([[c, 0]]);
	});
	it('passes over every other start, an affricate and an [m] inside the syllable among them', () => {
		for (const ipa of ['ɑm', 'ˈza', 'vɑ', 'lɑ', 'd͡za', 'dzɑ', 'smɑ', 'pɑ', 'ɡɑ']) expect(said([at(ipa)])).toEqual([]);
	});
	it('prints one for the song: the highest, and the first of equals', () => {
		expect(said([at('ma'), at('ba', F5 + 2), at('da', F5 + 2), at('na', F5 + 1)])).toEqual([['b', 1]]);
	});
	it('starts at the secondo, and needs one', () => {
		expect(said([at('ma', F5 - 1)])).toEqual([]);
		expect(items(lines([at('ma')], undefined, NONE))).toEqual([]);
	});
});

describe('я before the stress on a higher note', () => {
	const said = (rows: N[]) => lines(rows, undefined, NONE).map((l) => (l.item === 'pretonicYa' ? [l.word, l.vowel, l.head.k] : l.item));
	it('names the word, whole and without the punctuation round it', () => {
		expect(said([{ midi: 62, s: ['ɡlʲi', '«гля', 'w'] }, { midi: 60, s: ['ˈdʲe', 'дѣ', 'w'] }, { midi: 60, s: ['lʲi', 'ли,', 'w'] }])).toEqual([['глядѣли', 'i', 0]]);
	});
	it('is silent on a я that is level with the stress or under it, stressed, or two syllables before it', () => {
		const word = (ya: number, stress: number): N[] => [{ midi: ya, s: ['ɡlʲi', 'гля', 'w'] }, { midi: stress, s: ['ˈdʲe', 'дел', 'w'] }];
		expect(said(word(60, 60))).toEqual([]);
		expect(said(word(59, 60))).toEqual([]);
		expect(said([{ midi: 62, s: ['ˈmʲa', 'мя', 'w'] }, { midi: 60, s: ['tʌ', 'та', 'w'] }])).toEqual([]);
		expect(said([{ midi: 64, s: ['ɪ', 'я', 'w'] }, { midi: 62, s: ['zɨ', 'зы', 'w'] }, { midi: 60, s: ['ˈka', 'ка', 'w'] }])).toEqual([]);
	});
	it('does not read across two words', () => {
		expect(said([{ midi: 62, s: ['ja', 'я', 'a'] }, { midi: 60, s: ['ˈbɨl', 'был', 'b'] }])).toEqual([]);
	});
	it('reads every note of a syllable sung on several', () => {
		const word = (second: number): N[] => [{ midi: 64, s: ['ɡlʲi', 'гля', 'w'] }, { midi: second }, { midi: 60, s: ['ˈdʲel', 'дел', 'w'] }];
		expect(said(word(62))).toEqual([['глядел', 'i', 0]]);
		expect(said(word(59))).toEqual([]);
	});
	it('names one word, once, where the word is sung twice', () => {
		const word: N[] = [{ midi: 62, s: ['ɡlʲi', 'гля', 'w'] }, { midi: 60, s: ['ˈdʲel', 'дел', 'w'] }];
		expect(said([...word, { midi: 60, s: ['i', 'и', 'v'] }, ...word])).toEqual([['глядел', 'i', 0]]);
	});
});

describe('the high line', () => {
	it('reads the time above the typed zone, from its share', () => {
		const zone = { high: P('E', 5) };
		expect(highLineShare(shareAt(77, HIGH_LINE_SHARE), zone)).toBeCloseTo(HIGH_LINE_SHARE);
		expect(highLineShare(shareAt(77, HIGH_LINE_SHARE - 0.01), zone)).toBeNull();
		expect(highLineShare(shareAt(76, 1), zone)).toBeNull();
		expect(highLineShare(shareAt(77, 1), undefined)).toBeNull();
	});
});

// ── The words ────────────────────────────────────────────────────────

const RULED: Array<[string, Record<string, string>, string, string]> = [
	['insights.event.sopranoMiddle', { low: 'B4', high: 'C♯5' },
		'About 30% of your singing in this song lies between B4 and C♯5. Sopranos often experience a register shift here, midway through the middle voice (Miller 2000, p. 116). What helps your tone stay even through these notes?',
		'Environ 30 % de votre chant dans cette pièce se situe entre B4 et C♯5. Les sopranos y ressentent souvent un changement de registre, au milieu du médium (Miller 2000, p. 116). Qu’est-ce qui aide votre son à rester égal dans ces notes?'],
	['insights.event.voicedOnset', { bar: '6', consonant: 'b' },
		'In bar 6, [b] starts a high note. Nix (2002, p. 219) writes that voiced consonants “can be quite problematic on high pitches”. Garcia (n.d., p. 47) writes that [m], [n], [d], and [b] “greatly assist the utterance of high notes”. Which do you find here?',
		'À la mesure 6, [b] commence une note aiguë. Selon Nix (2002, p. 219), les consonnes sonores peuvent poser problème dans l’aigu. Selon Garcia (1901, p. 55), le léger bruit de [m], [n], [d] ou [b] peut « dans quelques cas » faciliter l’attaque de la note élevée. Que constatez-vous ici?'],
	['insights.event.pretonicYa', { bar: '28', word: 'глядѣлъ', vowel: 'i' },
		'In bar 28, the я of “глядѣлъ” comes before the stress, on a higher note than the stressed syllable. *Ilya* writes [i]. In recordings of Russian art songs, singers reduced я more often in such places, usually toward [e], though they varied widely (Konoshenko 2020, pp. 73, 78). Which colour serves the word and the note for you?',
		'À la mesure 28, le я de « глядѣлъ » précède l’accent, sur une note plus haute que la syllabe accentuée. *Ilya* écrit [i]. Dans des enregistrements de mélodies russes, les interprètes réduisaient plus souvent le я à de tels endroits, en général vers [e], avec de grandes différences d’une personne à l’autre (Konoshenko 2020, p. 73, 78). Quelle couleur sert le mot et la note, selon vous?'],
	['insights.event.mezzoClimb', {},
		'Three phrases in this song climb to your secondo passaggio or past it. For a mezzo-soprano, that climb moves away from the “comfort zone”, and may ask more of you than of a soprano (Lauricella 2021, p. 24). How does your voice change as the line rises?',
		'Trois phrases de cette pièce montent jusqu’à votre *secondo passaggio* ou au-delà. Chez la mezzo-soprano, cette montée s’éloigne de la zone de confort, et elle peut vous demander davantage qu’à une soprano (Lauricella 2021, p. 24). Comment votre voix change-t-elle quand la ligne monte?'],
	['insights.event.tenorE4', { up: '12', down: '14' },
		'The line rises through E4 to G4 in bar 12, and comes back down through E4 in bar 14. In exercises on this pattern, tenors’ E4 “not infrequently” has the better timbre on the way down from G4 (Miller 1993, p. 55). What can your falling E4 teach your rising one?',
		'La ligne monte au G4 en passant par le E4 à la mesure 12, puis redescend par le E4 à la mesure 14. Dans les exercices sur ce motif, il n’est pas rare que le E4 du ténor ait un meilleur timbre en redescendant du G4 (Miller 1993, p. 55). Que peut apprendre votre E4 de la descente à celui de la montée?'],
	['insights.event.belowSecondo', {},
		'About 30% of your singing in this song lies just below your secondo passaggio. A great deal of full-voiced singing here can invite a singer “to carry a heavy production higher than is optimal” (Nix 2002, p. 218). Where in this song could you lighten your sound?',
		'Environ 30 % de votre chant dans cette pièce se situe juste sous votre *secondo passaggio*. Chanter beaucoup à pleine voix dans cette zone peut inciter à porter une émission lourde plus haut qu’il n’est souhaitable (Nix 2002, p. 218). Où pourriez-vous alléger votre son dans cette pièce?'],
	['insights.event.contraltoChange', { low: 'F4', high: 'G4' },
		'About 30% of your singing in this song lies between F4 and G4. The lower register change may come here for a true contralto, a little higher than for a mezzo-soprano (Miller 2000, p. 145). What helps your colour stay even through these notes?',
		'Environ 30 % de votre chant dans cette pièce se situe entre F4 et G4. Chez la vraie contralto, le changement de registre du grave peut se produire ici, un peu plus haut que chez la mezzo-soprano (Miller 2000, p. 145). Qu’est-ce qui aide votre couleur à rester égale dans ces notes?'],
	['insights.verdict.highLine', {},
		'Every note of this song fits your range, yet about 30% of your singing lies above your comfortable working zone. Faure (1886, p. 25) calls it a serious mistake to judge a piece by its extreme notes and forget its tessitura. Where does the line come down and let you recover?',
		'Toutes les notes de cette pièce sont dans votre étendue, mais environ 30 % de votre chant se situe au-dessus de votre zone de travail confortable. Selon Faure (1886, p. 25), c’est « une grave erreur » de juger un morceau d’après ses notes extrêmes en oubliant sa tessiture. Où la ligne redescend-elle pour vous laisser récupérer?'],
];

describe('the words', () => {
	const plain = (s: string) => s.replaceAll('\u00a0', ' ');
	it.each(RULED)('%s is the ruled line, English and French', (key, vars, en, fr) => {
		const where = (language: Language) => fill(t('insights.event.lead.one', language), { bars: vars.bar ?? '' }); // the bar alone: `place-text.test.ts` has the beat and the word
		expect(plain(fill(t(key, 'en'), { share: '30%', count: 'Three', where: where('en'), ...vars }))).toBe(en);
		expect(plain(fill(t(key, 'fr'), { share: '30 %', count: 'Trois', where: where('fr'), ...vars }))).toBe(fr);
	});

	const page = (l: VoiceLine[], language: Language, intake?: never) =>
		eventPage({ events: { landmarks: {} as never, places: [], mezzoShare: null, replaces: new Map() }, lines: l, language, intake, barOf: (k) => String(k + 1), commentIds: new Set() });
	const text = (l: VoiceLine[], language: Language) => page(l, language).notes.flatMap((n) => n.paragraphs.map(runsText));

	it('fills its blanks in both languages', () => {
		const l = lines([], 'soprano', NONE, shareAt(71, 0.304));
		expect(text(l, 'en')[0]).toMatch(/^About 30% of your singing in this song lies between B4 and C♯5\./);
		expect(text(l, 'fr')[0]).toMatch(/^Environ 30\u00a0% de votre chant dans cette pièce se situe entre B4 et C♯5\./);
	});
	it('counts phrases in words, to twenty', () => {
		const l = (phrases: number): VoiceLine[] => [{ item: 'mezzoClimb', phrases }];
		expect(text(l(2), 'en')[0]).toMatch(/^Two phrases /);
		expect(text(l(2), 'fr')[0]).toMatch(/^Deux phrases /);
		expect(text(l(21), 'fr')[0]).toMatch(/^21 phrases /);
	});
	it("names one bar once where the tenor's E4 rises and falls in it", () => {
		const rows = (down: number): N[] => [{ midi: 64, bar: 11 }, { midi: 67, bar: 11 }, { midi: 64, bar: down }];
		expect(text(lines(rows(11), 'tenor', TENOR), 'en')[0]).toMatch(/^In bar 12, the line rises through E4 to G4, and comes back down through E4\. In exercises/);
		expect(text(lines(rows(11), 'tenor', TENOR), 'fr')[0]).toMatch(/^À la mesure 12, la ligne monte au G4 en passant par le E4, puis redescend par le E4\. Dans/);
		expect(text(lines(rows(13), 'tenor', TENOR), 'en')[0]).toMatch(/in bar 12, .* in bar 14\./);
	});
	it('ends the section with the pointer, and with the pencil where a line names a note', () => {
		const share = page(lines([], 'soprano', NONE, shareAt(71, 1)), 'en').notes[0];
		expect(runsText(share.close!)).toBe(t('insights.event.pointer', 'en'));
		const ya = page(lines([{ midi: 62, s: ['ɡlʲi', 'гля', 'w'] }, { midi: 60, s: ['ˈdʲel', 'дел', 'w'] }], undefined, NONE), 'en').notes[0];
		expect(runsText(ya.close!)).toBe(`${t('insights.event.pointer', 'en')} ${t('insights.event.pencil.one', 'en')}`);
	});
	it('the register lines answer to the passaggio topic, and the lines about words do not', () => {
		const off = { topics: { passaggi: false } } as never;
		const l: VoiceLine[] = [{ item: 'mezzoClimb', phrases: 2 }, ...lines([{ midi: F5, s: ['ma', 'ма', 'w'] }], undefined)];
		const p = page(l, 'en', off);
		expect(p.notes.map((n) => n.item)).toEqual(['voicedOnset']);
		expect(p.hidden).toBe(1);
	});
	it("take no slot of the comments' budget, so no comment gives way to them", () => {
		expect(page([{ item: 'mezzoClimb', phrases: 2 }], 'en').budgetSlots).toBe(0);
	});
	it('no line invites a singer to lengthen a consonant (Dann, 2026-12-26)', () => {
		for (const [key] of RULED) {
			expect(t(key, 'en')).not.toMatch(/length|longer|double|hold/i);
			expect(t(key, 'fr')).not.toMatch(/allong|prolong|doubl/i);
		}
	});
});

describe('the sources', () => {
	const slots: Array<[EventLine, string, Language]> = [
		['sopranoMiddle', 'insights.event.sopranoMiddle', 'en'],
		['voicedOnset.en', 'insights.event.voicedOnset', 'en'],
		['voicedOnset.fr', 'insights.event.voicedOnset', 'fr'],
		['pretonicYa', 'insights.event.pretonicYa', 'en'],
		['mezzoClimb', 'insights.event.mezzoClimb', 'en'],
		['tenorE4', 'insights.event.tenorE4', 'en'],
		['belowSecondo', 'insights.event.belowSecondo', 'en'],
		['contraltoChange', 'insights.event.contraltoChange', 'en'],
		['highLine', 'insights.verdict.highLine', 'en'],
	];
	it.each(slots)('%s: Further reading holds each work and page the sentence names, and no other', (slot, key, language) => {
		const text = t(key, language).replaceAll('\u00a0', ' ');
		const named = [...text.matchAll(/(\p{Lu}\p{L}+) \(?(\d{4}|n\.d\.), pp?\. ([\d, ]+)/gu)].flatMap((m) => m[3].split(',').map((p) => p.trim()).filter(Boolean).map((p) => `${m[1]} ${m[2]} ${p}`));
		const held = EVENT_CITATIONS[slot].map((id) => `${WORKS[ROWS[id].work].author} ${yearText(WORKS[ROWS[id].work], 'en')} ${ROWS[id].pages![0]}`);
		expect(new Set(named)).toEqual(new Set(held));
	});
});

describe('on real songs', () => {
	beforeAll(() => loadShardDictionary());
	const ROOT = fileURLToPath(new URL('../score/ingestion/fixtures/', import.meta.url));
	const song = async (file: string, profile: VoiceProfileSnapshot, voiceType?: string) => {
		const sung = sungReading(await scoreFromText(readFileSync(join(ROOT, file), 'utf8'), file), { openSyllabification: false });
		const analyzed = analyzeScore(sung.analysisScore, profile, sung.vowelResolver);
		const { notes: read } = noteConditions(sung.analysisScore, profile, analyzed.events, { vowelForEvent: sung.vowelResolver, barsFrom: sung.score });
		return voiceLines({ heads: headsOf(noteFacts(read, profile)), profile, voiceType, time: aggregatePhonation(sung.analysisScore), syllableOf: sung.syllableOf });
	};
	it('Tchaikovsky op. 38 no. 3: я of «глядели», bar 28', async () => {
		const [ya] = await song('tchaikovsky-op38-3-voice.musicxml', NONE);
		expect(ya).toMatchObject({ item: 'pretonicYa', word: 'глядели', vowel: 'i', head: { f: { note: { measureIndex: 27 } } } });
	});
	it('Sunless 1: [b] of «бо» on its high note, bar 6', async () => {
		const [b] = await song('sunless-01-engraved.musicxml', { ...NONE, passaggio: { primo: P('A', 3), secondo: P('D', 4) } });
		expect(b).toMatchObject({ item: 'voicedOnset', consonant: 'b', head: { f: { note: { measureIndex: 5 } } } });
	});
});
