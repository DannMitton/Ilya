/**
 * Lane 107: the zone note (brief `brief-code-reading-outside-its-zone_r4_2026-12-06.md`; wording ratified by Dann 2026-12-07 00:47 UTC). The summary names, once,
 * the sung readings of the six core vowels of a declared type that land outside their own coloured oval, and offers Keep or Re-take. It describes and never
 * changes a reading.
 */
import { describe, expect, it } from 'vitest';
import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';
import { t } from '$lib/i18n';
import type { CalibratedFormant, Vowel } from './engine/types';
import { keepReading } from './engine/plausibility';
import { computeZones } from './chart/zones';
import { openRetake } from './chart/opening';
import { farOffIgh, markUseEstimate, outsideNote, outsideVowels, zoneExcursions } from './outside';

/** The vowels the zone note names, in `order` (the live `zoneExcursions`, mapped to its vowels). */
const outsideZoneVowels = (profile: Parameters<typeof zoneExcursions>[0], order: Parameters<typeof zoneExcursions>[1], voiceType?: string) => zoneExcursions(profile, order, voiceType).map((e) => e.vowel);
import { MEMO } from './chart/memo-readings.fixture';
import OutsideNote from './OutsideNote.svelte';
import SummaryNotes from './SummaryNotes.svelte';

const r = (f1: number, f2: number, extra: Partial<CalibratedFormant> = {}): CalibratedFormant =>
	({ f1, f2, f2Quality: 'clear', confidence: 'high', reading: 'captured', source: 'measured-user', ...extra }) as CalibratedFormant;
const ORDER: Vowel[] = ['i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u', 'ɨ', 'ɪ', 'ʌ'];
type Profile = Partial<Record<Vowel, CalibratedFormant>>;
const zoneOf = (p: Profile, type: string, v: Vowel) => computeZones(p, type).zones.find((z) => z.vowel === v)!;
const ST = 2 ** (1 / 12);
// A bass's six core vowels (Mitton 2020, Table 5.3), as `outside-igh.test.ts` builds them: inside every bass oval.
const SIX: Profile = { i: r(296, 1705), e: r(381, 1532), ɛ: r(577, 1311), ɑ: r(617, 1013), o: r(489, 826), u: r(346, 804) };
const O_FAR = r(334, 2241); // Dann's stored [o] (`OPEN.md:4130`), caught only on fR2.

describe('which readings the zone note names', () => {
	it('the memo\'s readings under bass: the six core results gate and give an empty list; [a] and [ʌ] sit on placeholder ovals', () => {
		expect(outsideZoneVowels(MEMO, ORDER, 'bass')).toEqual([]);
		for (const v of ['i', 'e', 'ɛ', 'ɑ', 'o', 'u'] as Vowel[]) expect(zoneOf(MEMO, 'bass', v).basis, v).toBe('guard');
		expect(zoneOf(MEMO, 'bass', 'a').basis).toBe('placeholder');
		expect(zoneOf(MEMO, 'bass', 'ʌ').basis).toBe('placeholder');
	});

	it('his stored [o], 334 and 2241 Hz, alone under bass, is named', () => {
		expect(outsideZoneVowels({ o: O_FAR }, ORDER, 'bass')).toEqual(['o']);
	});

	it('names no reading with no type, "Not sure", or an id that never routes; a countertenor\'s list equals a tenor\'s', () => {
		const p: Profile = { ...SIX, o: O_FAR, i: r(900, 3000) };
		expect(outsideZoneVowels(p, ORDER, 'bass')).toEqual(['i', 'o']);
		expect(outsideZoneVowels(p, ORDER, undefined)).toEqual([]);
		expect(outsideZoneVowels(p, ORDER, 'not-sure')).toEqual([]);
		expect(outsideZoneVowels(p, ORDER, 'basso-cantante')).toEqual([]);
		expect(outsideZoneVowels({ o: O_FAR }, ORDER, undefined)).toEqual([]);
		expect(outsideZoneVowels(p, ORDER, 'countertenor')).toEqual(outsideZoneVowels(p, ORDER, 'tenor'));
	});

	it('a soprano\'s [i] and [u] one semitone past their ceilings, fR2 at the centre, are named in order; the same values under bass too', () => {
		const zi = zoneOf({}, 'soprano', 'i'), zu = zoneOf({}, 'soprano', 'u');
		const p: Profile = { u: r(zu.f1High * ST, zu.f2Centre), i: r(zi.f1High * ST, zi.f2Centre) };
		expect(outsideZoneVowels(p, ORDER, 'soprano')).toEqual(['i', 'u']);
		expect(outsideZoneVowels(p, ORDER, 'bass')).toEqual(['i', 'u']);
	});

	it('a soprano\'s [e] at the centre of its window, fR2 3 semitones above the centre, is named', () => {
		const z = zoneOf({}, 'soprano', 'e');
		expect(outsideZoneVowels({ e: r(Math.sqrt(z.f1Low * z.f1High), z.f2Centre * ST ** 3) }, ORDER, 'soprano')).toEqual(['e']);
		expect(outsideZoneVowels({ e: r(Math.sqrt(z.f1Low * z.f1High), z.f2Centre * ST ** 2) }, ORDER, 'soprano')).toEqual([]);
	});

	it('a lavender vowel far off its oval is never named, on a guard oval or a placeholder one', () => {
		const far: Profile = { a: r(2000, 4000), ʌ: r(150, 400), ɪ: r(1500, 300) };
		expect(outsideZoneVowels(far, ORDER, 'bass')).toEqual([]);
		const personal = { ...SIX, ...far };
		expect(computeZones(personal, 'bass').zones.find((z) => z.vowel === 'a')!.basis).toBe('guard');
		expect(outsideZoneVowels(personal, ORDER, 'bass')).toEqual([]);
	});

	it('a far-off [ɨ] is named by its own note only; an [ɨ] on "Use Ilya\'s estimate for now" by none', () => {
		const p: Profile = { ...SIX, ɨ: r(557, 1546) };
		expect(farOffIgh(p)).toBe(true);
		expect(outsideZoneVowels(p, ORDER, 'bass')).toEqual([]);
		const est = markUseEstimate(p);
		expect(farOffIgh(est)).toBe(false);
		expect(outsideZoneVowels(est, ORDER, 'bass')).toEqual([]);
		expect(outsideVowels(est, ORDER)).toEqual([]);
	});

	it('a kept reading is not named; an unstable reading outside its oval is named by the unstable note only', () => {
		expect(outsideZoneVowels({ o: keepReading(O_FAR) }, ORDER, 'bass')).toEqual([]);
		const shaky: Profile = { o: { ...O_FAR, confidence: 'low', reading: 'provisional' } };
		expect(outsideVowels(shaky, ORDER)).toEqual(['o']);
		expect(outsideZoneVowels(shaky, ORDER, 'bass')).toEqual([]);
		// Keep there quiets both.
		const kept = { o: keepReading(shaky.o!) };
		expect(outsideVowels(kept, ORDER)).toEqual([]);
		expect(outsideZoneVowels(kept, ORDER, 'bass')).toEqual([]);
	});

	it('a reading with no fR2 is named only when its fR1 leaves the window', () => {
		const z = zoneOf({}, 'bass', 'o');
		const noF2 = (f1: number) => ({ f1, f2Quality: 'absent', confidence: 'high', reading: 'captured', source: 'measured-user' }) as CalibratedFormant;
		expect(outsideZoneVowels({ o: noF2(Math.sqrt(z.f1Low * z.f1High)) }, ORDER, 'bass')).toEqual([]);
		expect(outsideZoneVowels({ o: noF2(z.f1High * ST) }, ORDER, 'bass')).toEqual(['o']);
		expect(outsideZoneVowels({ o: { ...noF2(z.f1Low), f2: 0 } }, ORDER, 'bass')).toEqual([]);
		// A positive fR2 marked absent is drawn as a dot, so it is judged as one.
		expect(outsideZoneVowels({ o: { ...O_FAR, f2Quality: 'absent' } }, ORDER, 'bass')).toEqual(['o']);
	});

	it('reports each excursion with its zone and distance, for the console line', () => {
		const [e] = zoneExcursions({ o: O_FAR }, ORDER, 'bass');
		expect(e.vowel).toBe('o');
		expect(e.dot).toEqual({ vowel: 'o', f1: 334, f2: 2241 });
		expect(e.zone.basis).toBe('guard');
		expect(e.distanceSquared).toBeGreaterThan(1);
	});
});

describe('Keep and Re-take, at function level', () => {
	it('Keep quiets the note and changes no number', () => {
		const p: Profile = { ...SIX, o: O_FAR };
		const kept = { ...p, o: keepReading(p.o!) };
		expect(outsideZoneVowels(kept, ORDER, 'bass')).toEqual([]);
		expect(kept.o!.f1).toBe(334);
		expect(kept.o!.f2).toBe(2241);
		expect(computeZones(kept, 'bass')).toEqual(computeZones(p, 'bass'));
	});
	it('Re-take opens a pass over the vowels named', () => {
		const zi = zoneOf({}, 'bass', 'i');
		const named = outsideZoneVowels({ ...SIX, i: r(zi.f1High * ST, zi.f2Centre), o: O_FAR }, ORDER, 'bass');
		expect(named).toEqual(['i', 'o']);
		expect(openRetake(named)).toEqual({ start: 'i', pass: ['i', 'o'] });
	});
});

describe('the note', () => {
	const tag = createRawSnippet((g: () => Vowel) => ({ render: () => `<span class="tag">[${g()}]</span>` }));
	const buttons = (h: string) => [...h.matchAll(/<button[^>]*>([^<]*)<\/button>/g)].map((m) => m[1]);
	const clean = (h: string) => h.replace(/<!--[^>]*-->/g, '').replace(/&#39;|&#x27;/g, "'");
	it('takes its own keys, one and many', () => {
		expect(outsideNote('zone', 1)).toEqual({ key: 'calib.summary.outsideZoneOne' });
		expect(outsideNote('zone', 2)).toEqual({ key: 'calib.summary.outsideZone' });
	});
	it('names its vowels where {vowels} stands, with Keep and Re-take', () => {
		const one = clean(render(OutsideNote, { props: { kind: 'zone', vowels: ['o'], language: 'en', tag, onkeep: () => {}, onretake: () => {} } }).body);
		const [, after] = t('calib.summary.outsideZoneOne', 'en').split('{vowels}');
		expect(one).toContain(`<span class="tag">[o]</span>${after}`);
		expect(buttons(one)).toEqual(['Keep it', t('calib.common.retake', 'en')]);
		const two = clean(render(OutsideNote, { props: { kind: 'zone', vowels: ['i', 'o'], language: 'fr', tag, onkeep: () => {}, onretake: () => {} } }).body);
		expect(two).toContain('<span class="tag">[i]</span>, <span class="tag">[o]</span> se situent hors des plages');
		expect(buttons(two)).toEqual(['Les garder', t('calib.common.retake', 'fr')]);
	});
	it('the summary shows the three notes in order, one note per vowel', () => {
		const p: Profile = { ...SIX, e: r(381, 1532, { confidence: 'low', reading: 'provisional' }), o: O_FAR, ɨ: r(557, 1546) };
		const h = clean(render(SummaryNotes, { props: { profile: p, voiceType: 'bass', language: 'en', order: ORDER, tag, onkeep: () => {}, onretake: () => {}, onuseestimate: () => {} } }).body);
		const at = (s: string) => h.indexOf(s);
		expect(at('Your current [ɨ]')).toBeGreaterThanOrEqual(0);
		expect(at('This reading was unstable')).toBeGreaterThan(at('Your current [ɨ]'));
		expect(at('came out outside the range')).toBeGreaterThan(at('This reading was unstable'));
		expect(h.match(/role="status"/g)).toHaveLength(3);
	});
	it('shows no note on a summary with nothing outside', () => {
		const h = render(SummaryNotes, { props: { profile: SIX, voiceType: 'bass', language: 'en', order: ORDER, tag, onkeep: () => {}, onretake: () => {}, onuseestimate: () => {} } }).body;
		expect(h).not.toContain('outside-note');
	});
});
