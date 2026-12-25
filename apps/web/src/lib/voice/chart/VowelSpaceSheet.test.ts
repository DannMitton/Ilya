/**
 * N.199 Step 2: the sheet, rendered on the server (no browser): what it draws for a stored profile, and what it must never say.
 * The pixels (letter page, legibility at 390 px and 484 px) are measured in the browser in Step 6.
 */
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import type { CalibratedFormant, Vowel } from '../engine/types';
import { VOWELS } from '../engine/types';
import VowelSpaceSheet from './VowelSpaceSheet.svelte';
import { t } from '$lib/i18n';

const f = (f1: number, f2?: number): CalibratedFormant =>
	({ f1, ...(f2 === undefined ? {} : { f2 }), f2Quality: f2 === undefined ? 'absent' : 'clear', confidence: 'high', reading: 'captured', source: 'measured-user' }) as CalibratedFormant;
const BASS: Record<Vowel, CalibratedFormant> = {
	i: f(296, 1705), e: f(381, 1532), ɪ: f(393, 1600), ɨ: f(404, 1100), ɛ: f(577, 1311),
	a: f(711, 1113), ɑ: f(617, 1013), ʌ: f(616, 1167), o: f(489, 826), u: f(346, 804)
};
const pick = (...vs: Vowel[]) => Object.fromEntries(vs.map((v) => [v, BASS[v]])) as Partial<Record<Vowel, CalibratedFormant>>;
const html = (props: Record<string, unknown>) => render(VowelSpaceSheet, { props: { profile: {}, voiceType: 'bass', language: 'en', ...props } as never }).body;
const count = (h: string, re: RegExp) => (h.match(re) ?? []).length;

describe('the sheet', () => {
	it('draws a zone for each of the ten vowels, with nothing sung', () => {
		const h = html({});
		for (const v of VOWELS) expect(h).toContain(`data-zone="${v}"`);
		expect(count(h, /data-zone=/g)).toBe(10);
		expect(count(h, /data-placeholder=/g)).toBe(10);
		expect(count(h, /data-sung=/g)).toBe(0);
		// N.203 lane 60 Step 5: the table has ten rows even with nothing recorded, each a placeholder with a hollow mark.
		expect(count(h, /data-row=/g)).toBe(10);
		expect(count(h, /<tr data-row="[^"]+" class="[^"]*\bplaced"/g)).toBe(10);
	});

	it('draws a filled dot for each sung vowel; during intake no hollow dot beside them; once personal a hollow one for each synthetic vowel, never both for one vowel (lane 162)', () => {
		const h = html({ profile: pick('i', 'e', 'u') });
		expect(count(h, /data-sung=/g)).toBe(3);
		expect(count(h, /data-placeholder=/g)).toBe(0);
		const seven = html({ profile: pick('i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u') });
		expect(count(seven, /data-sung=/g)).toBe(7);
		expect(count(seven, /data-placeholder=/g)).toBe(3);
		for (const v of ['i', 'e', 'u'] as Vowel[]) expect(seven).not.toContain(`data-placeholder="${v}"`);
	});

	it('dashes the hull until all ten are sung, then draws it whole', () => {
		const nine = html({ profile: pick('i', 'e', 'ɪ', 'ɨ', 'ɛ', 'a', 'ɑ', 'ʌ', 'o') });
		expect(nine).toMatch(/class="[^"]*hull[^"]*dashed/);
		const ten = html({ profile: BASS });
		expect(ten).toMatch(/class="[^"]*hull/);
		expect(ten).not.toMatch(/class="[^"]*hull[^"]*dashed/);
		expect(count(ten, /data-placeholder=/g)).toBe(0);
		// With two sung there is no hull at all.
		expect(html({ profile: pick('i', 'u') })).not.toMatch(/<polygon/);
	});

	it('prints each reading as Hz, note, and signed cents, in Grayson’s order, and a missing fR2 as the tree’s Try again', () => {
		const h = html({ profile: { ...pick('u', 'i'), e: f(381) } });
		expect(h).toContain('296 Hz');
		expect(h).toContain('D4 +14');
		expect(h).toContain('Try again');
		const order = ['296 Hz', '381 Hz', '346 Hz'].map((s) => h.indexOf(s));
		expect(order).toEqual([...order].sort((a, b) => a - b));
		expect(order.every((i) => i > 0)).toBe(true);
	});

	it('carries the legend’s four entries, the provenance line, and the symbol for fR1 and fR2', () => {
		const h = html({ profile: {} }).replace(/&#39;|&#x27;/g, "'");
		for (const k of ['sheet.legend.sung', 'sheet.legend.placeholder', 'sheet.legend.hull'] as const) expect(h).toContain(t(k, 'en'));
		// Lane 162 (B10): once personal the hollow dot is a synthetic value; during intake there is none, so no entry for it.
		const seven = html({ profile: pick('i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u') }).replace(/&#39;|&#x27;/g, "'");
		expect(seven).toContain(t('sheet.legend.synthetic', 'en'));
		expect(seven).not.toContain(t('sheet.legend.placeholder', 'en'));
		expect(html({ profile: pick('i') }).replace(/&#39;|&#x27;/g, "'")).not.toContain(t('sheet.legend.placeholder', 'en'));
		// Lane 106: the ruled provenance (2026-12-04 19:39) names Vennard, Bozeman's bands, Mitton (2020), and the staff; it no longer cites p. 35.
		expect(h).toContain('Vennard');
		expect(h).toContain('Bozeman');
		expect(h).toContain('scaled by Ilya to the bass staff');
		expect(h).toContain('Mitton (2020)');
		expect(h).not.toContain(t('sheet.legend.noZones', 'en'));
		expect(h).toContain('aria-label="f R 1"');
		expect(h).toContain('aria-label="f R 2"');
	});

	it('says nothing that reads as a goal or a verdict', () => {
		const text = html({ profile: pick('i', 'e', 'u') }).replace(/<[^>]*>/g, ' ').toLowerCase();
		expect(text).not.toMatch(/\bgoals?\b|\btargets?\b|\bwrong\b|\bimplausible\b|\bfault/);
	});

	it('holds no control at all, on the screen copy or on paper (the print button is the wizard\u2019s own, CONTRACT.md:222)', () => {
		expect(html({})).not.toContain('<button');
		expect(html({ forPrint: true, onLearnNote: () => {} })).not.toContain('<button');
		expect(html({ forPrint: true })).toContain('for-print');
	});

	it('works for every voice type and none, with nothing sung: a placeholder for every declared type, none for no type or "Not sure" (lane 106; rewritten)', () => {
		for (const voiceType of [undefined, 'soprano', 'mezzo-soprano', 'contralto', 'countertenor', 'tenor', 'baritone', 'bass-baritone', 'bass', 'not-sure']) {
			const h = html({ voiceType });
			expect(count(h, /data-placeholder=/g), String(voiceType)).toBe(voiceType === undefined || voiceType === 'not-sure' ? 0 : 10);
		}
	});

	it('names the voice when given one', () => {
		expect(html({ voiceName: 'Dann' })).toContain('Dann');
	});
});

describe('the summary’s one table (N.203 lane 60, Step 5)', () => {
	const marked = (v: Vowel, extra: Partial<CalibratedFormant>) => ({ ...BASS[v], ...extra }) as CalibratedFormant;
	it('rows fill item by item during intake; once personal, ten rows, a hollow mark named "synthetic value" for the rest (lane 162, A14)', () => {
		expect(count(html({ profile: pick('i', 'e') }), /data-row=/g)).toBe(2);
		const h = html({ profile: pick('i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u') });
		expect(count(h, /data-row=/g)).toBe(10);
		expect(count(h, /<tr data-row="[^"]+" class="[^"]*\bplaced"/g)).toBe(3);
		expect(count(h, /aria-label="synthetic value"/g)).toBe(3);
		expect(html({ profile: pick('i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u'), language: 'fr' })).toContain('aria-label="valeur de synthèse"');
		expect(count(html({ profile: {} }), /aria-label="not yet recorded"/g)).toBe(10);
	});
	it('prints the roster’s marks only where they apply', () => {
		const none = html({ profile: pick('i', 'o') }).replace(/&#39;|&#x27;/g, "'");
		expect(none).not.toContain(t('calib.roster.noiseFloorLabel', 'en'));
		const h = html({ profile: { i: marked('i', { reading: 'provisional' }), e: marked('e', { plausibilityOverride: true }), o: marked('o', { noiseFloor: 'unmeasured' }) } }).replace(/&#39;|&#x27;/g, "'");
		// Lane 162: an unclear take is never stored, so the "Provisional" mark is retired; an old stored one prints none.
		expect(count(h, /Provisional/g)).toBe(0);
		// Lane 67: the "Beyond Ilya's reference values" mark is retired; a kept reading carries no mark of its own.
		expect(h).not.toContain(t('calib.roster.kept', 'en'));
		expect(h).toContain(t('calib.roster.noiseFloorLabel', 'en'));
	});
	it('draws the ⓘ beside [o] only when handed a handler, and never on paper', () => {
		expect(html({ profile: pick('o') })).not.toContain('row-info');
		expect(count(html({ profile: pick('o'), onLearnNote: () => {} }), /class="row-info[ "]/g)).toBe(1);
		expect(html({ profile: pick('o'), onLearnNote: () => {}, forPrint: true })).not.toContain('row-info');
	});
	it('puts the legend after the table', () => {
		const h = html({ profile: pick('i') });
		expect(h.search(/class="legend[ "]/)).toBeGreaterThan(h.search(/class="readings[ "]/));
		expect(h.search(/class="readings[ "]/)).toBeGreaterThan(0);
	});
});

describe('the sheet’s grid numbers (readings brief, Step 4)', () => {
	const numbersSize = (h: string) => h.match(/<g class="numbers[^"]*"[^>]*font-size="(\d+)"/)?.[1];
	it('on screen are sized by the rendered width (the frame’s own width before it is measured), and in print are 12 units whatever is measured', () => {
		expect(numbersSize(html({ profile: pick('i') }))).toBe('11');
		expect(numbersSize(html({ profile: pick('i'), forPrint: true }))).toBe('12');
	});
});

describe('lane 106, item 1b: a voice with no zone (no type, "Not sure", an unknown id)', () => {
	for (const voiceType of [undefined, 'not-sure', 'castrato']) {
		it(`${voiceType ?? 'no type'}: no zone and no placeholder; the table lists the recorded vowels only; the legend drops the placeholder entry and shows noZones; no sources note`, () => {
			const h = html({ voiceType, profile: pick('i', 'e', 'ɛ', 'u') }).replace(/&#39;|&#x27;/g, "'");
			expect(count(h, /data-zone=/g)).toBe(0);
			expect(count(h, /data-placeholder=/g)).toBe(0);
			expect(count(h, /data-sung=/g)).toBe(4);
			expect([...h.matchAll(/data-row="([^"]+)"/g)].map((m) => m[1])).toEqual(['i', 'e', 'ɛ', 'u']);
			expect(h).not.toContain('aria-label="placeholder"');
			expect(h).not.toContain(t('sheet.legend.placeholder', 'en'));
			expect(h).not.toContain(t('sheet.legend.zones', 'en'));
			expect(h).toContain(t('sheet.legend.noZones', 'en'));
			expect(h).toContain(t('sheet.legend.sung', 'en'));
			expect(h).not.toContain('class="provenance"');
			// With nothing sung: no table at all, and the same legend.
			const empty = html({ voiceType }).replace(/&#39;|&#x27;/g, "'");
			expect(count(empty, /data-row=/g)).toBe(0);
			expect(empty).toContain(t('sheet.legend.noZones', 'en'));
		});
	}
	it('with all seven core vowels recorded and no type: the closest type\'s ovals, a line that says so, and the sources note; with a type, no such line', () => {
		const seven = pick('i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u');
		const plain = (h: string) => h.replace(/&#39;|&#x27;/g, "'");
		for (const voiceType of [undefined, 'not-sure']) {
			const h = plain(html({ voiceType, profile: seven }));
			expect(count(h, /data-zone=/g)).toBe(10);
			expect(h).toContain(t('sheet.legend.closest', 'en'));
			expect(h).toContain('scaled by Ilya to the bass staff');
			expect(h).not.toContain(t('sheet.legend.noZones', 'en'));
		}
		expect(plain(html({ voiceType: 'bass', profile: seven }))).not.toContain(t('sheet.legend.closest', 'en'));
	});
	it('in French, the noZones entry is the draft French', () => {
		expect(html({ voiceType: undefined, language: 'fr', profile: pick('i') }).replace(/&#39;|&#x27;/g, "'")).toContain(t('sheet.legend.noZones', 'fr'));
	});
});
