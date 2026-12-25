/**
 * N.199 Step 1: the zones and the placeholder dots. The load-bearing facts: the zone's fR1 window IS the guard's; the
 * zones the voice type fixes do not move as vowels are sung; the placeholders do.
 */
import { describe, expect, it } from 'vitest';
import { VOWELS, type CalibratedFormant, type Vowel } from '../engine/types';
import { anchorF1sFor, checkPlausibility, windowFor } from '../engine/plausibility';
import { resolveVowelValues } from '../engine/resolve-values';
import { FR2_HALF_SPAN_SEMITONES, computeZones, sungDots, type Zone } from './zones';
import { isPersonal } from '../engine/sung';
import { ovalType } from '../engine/type-guess';
import { buildChartModel, CHART_W, CHART_H } from './model';
import { zoneEllipse } from './tap';
import BASE_ZONES from './zones-base-0b94e97f.fixture.json';

const f = (f1: number, f2: number): CalibratedFormant => ({ f1, f2, f2Quality: 'clear', confidence: 'high', reading: 'captured', source: 'measured-user' }) as CalibratedFormant;
const BASS: Record<Vowel, CalibratedFormant> = {
	i: f(296, 1705), e: f(381, 1532), ɪ: f(393, 1600), ɨ: f(404, 1100), ɛ: f(577, 1311),
	a: f(711, 1113), ɑ: f(617, 1013), ʌ: f(616, 1167), o: f(489, 826), u: f(346, 804),
};
const sung = (...vs: Vowel[]) => Object.fromEntries(vs.map((v) => [v, BASS[v]])) as Partial<Record<Vowel, CalibratedFormant>>;
const TYPES: Array<string | undefined> = [undefined, 'soprano', 'mezzo-soprano', 'contralto', 'tenor', 'countertenor', 'baritone', 'bass-baritone', 'bass', 'not-sure'];
const BOZ: Vowel[] = ['i', 'e', 'ɛ', 'ɑ', 'o', 'u'];
const PERSONAL: Vowel[] = ['ɪ', 'ɨ', 'a', 'ʌ'];
const SEVEN: Vowel[] = ['i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u'];
const byVowel = (zs: Zone[]) => Object.fromEntries(zs.map((z) => [z.vowel, z])) as Record<Vowel, Zone>;

describe('the zone set', () => {
	it('has ten zones in Grayson’s order; hollow dots with nothing sung, none during intake, and one per synthetic vowel once personal (lane 162)', () => {
		const { zones, placeholders } = computeZones(sung('i', 'e'), 'bass');
		expect(zones.map((z) => z.vowel)).toEqual([...VOWELS]);
		expect(placeholders).toEqual([]);
		expect(computeZones(sung(...SEVEN), 'bass').placeholders.map((p) => p.vowel)).toEqual(['ɪ', 'ɨ', 'ʌ']);
		expect(computeZones(sung(...SEVEN), 'bass').placeholders.map((p) => p.wide ?? false)).toEqual([false, true, false]);
		expect(computeZones({}, 'bass').placeholders).toHaveLength(10);
		expect(computeZones(BASS, 'bass').placeholders).toHaveLength(0);
	});

	it('gives every zone the one fR2 half-height, a positive window, and a centre', () => {
		for (const type of TYPES) {
			for (const z of computeZones({}, type).zones) {
				expect(z.f2HalfSpanSemitones).toBe(FR2_HALF_SPAN_SEMITONES);
				expect(FR2_HALF_SPAN_SEMITONES).toBe(2.5);
				expect(z.f1High).toBeGreaterThan(z.f1Low);
				expect(z.f2Centre).toBeGreaterThan(0);
			}
		}
	});
});

describe('every area with basis guard is the guard’s window (lane 106, item 4; rewritten)', () => {
	// Every vowel, every bucket, no type; with nothing sung, two core vowels sung (not yet personal), and the five anchors sung (personal).
	for (const type of TYPES) {
		for (const profile of [{}, sung('i', 'ɑ'), sung('i', 'e', 'ɛ', 'ɑ', 'u'), BASS]) {
			it(`${type ?? 'no type'}, ${Object.keys(profile).length} sung`, () => {
				const anchors = anchorF1sFor(profile);
				// With no type and all seven core vowels, the areas are the closest type's (rule 3), so theirs is the window to match.
				const drawn = ovalType(profile, type);
				for (const z of computeZones(profile, type).zones) {
					const w = windowFor(z.vowel, drawn, anchors);
					if (z.basis === 'guard') {
						expect(w).not.toBeNull();
						if (!w) continue;
						expect(z.basis).toBe('guard');
						expect(z.f1Low).toBe(w.low);
						expect(z.f1High).toBe(w.high);
						// Behaviour, not only equality: a reading a hair inside the zone is plausible to the guard, a hair outside is not.
						expect(checkPlausibility(z.f1Low * 1.0002, z.vowel, drawn, anchors).plausibility).toBe('plausible');
						expect(checkPlausibility(z.f1High * 0.9998, z.vowel, drawn, anchors).plausibility).toBe('plausible');
						expect(checkPlausibility(z.f1Low * 0.9998, z.vowel, drawn, anchors).plausibility).toBe('implausible');
						expect(checkPlausibility(z.f1High * 1.0002, z.vowel, drawn, anchors).plausibility).toBe('implausible');
					} else {
						// Round its placeholder: a lavender vowel, unsung, of a voice not yet personal (item 2), or one with no guard window (no anchor sung).
						expect(PERSONAL).toContain(z.vowel);
						expect(z.basis).toBe('placeholder');
						expect(!isPersonal(profile) || w === null).toBe(true);
						if (w === null) expect(checkPlausibility(500, z.vowel, drawn, anchors).plausibility).toBe('unchecked');
					}
				}
			});
		}
	}

	it('a mutant margin fails: the bass [i] zone is D4 less three semitones to E4 plus two, in Hz', () => {
		const z = byVowel(computeZones({}, 'bass').zones).i;
		expect(z.f1Low).toBeCloseTo(246.94, 1);
		expect(z.f1High).toBeCloseTo(370.0, 0);
	});

	it('draws no area on the union bands with no type (lane 106, item 1), while the guard still uses them, so its [e] and [o] share one window', () => {
		expect(computeZones({}, undefined).zones).toEqual([]);
		const we = windowFor('e', undefined, {})!;
		const wo = windowFor('o', undefined, {})!;
		expect(we.low).toBe(wo.low);
		expect(we.high).toBe(wo.high);
		expect(we.voiceTypeBucket).toBe('union');
		expect(checkPlausibility(1063, 'i', undefined, {}).plausibility).toBe('implausible'); // the guard still runs
		const b = byVowel(computeZones({}, 'bass').zones);
		expect(b.e.f1Low).toBe(b.o.f1Low); // the bass bands for [e] and [o] are in fact the same
		const s = byVowel(computeZones({}, 'soprano').zones);
		expect(s.i.f1Low).toBeGreaterThan(b.i.f1Low);
	});
});

describe('zones stay, placeholders move', () => {
	const ORDERS: Vowel[][] = [[], ['i'], ['i', 'e'], ['i', 'e', 'ɛ']];
	for (const type of ['bass', 'tenor', 'soprano', undefined] as Array<string | undefined>) {
		it(`${type ?? 'no type'}: the six Bozeman zones are the same after one, two, and three vowels are sung (a sung vowel 4 st off the template, so a fit that moved would show)`, () => {
			const first = byVowel(computeZones({}, type).zones);
			for (const vs of ORDERS) {
				// Shift every sung value up by four semitones so any fit would move.
				const shifted = Object.fromEntries(
					vs.map((v) => [v, { ...BASS[v], f1: BASS[v].f1 * 1.26, f2: BASS[v].f2! * 1.26 }])
				) as Partial<Record<Vowel, CalibratedFormant>>;
				const now = byVowel(computeZones(shifted, type).zones);
				for (const v of BOZ) expect(now[v], `${v} after ${vs.join('')}`).toEqual(first[v]);
			}
		});
	}

	it('no hollow dot during intake; at seven core vowels the synthetic dots follow her own voice (lane 162)', () => {
		// Different offsets per vowel, so the speaker term (a median) differs from any one ratio.
		const OFFSET: Partial<Record<Vowel, number>> = { i: 1.3, e: 1.1, ɛ: 1.2, a: 1.18, ɑ: 1.22, o: 1.15, u: 1.25 };
		const at = (vs: Vowel[]) => {
			const shifted = Object.fromEntries(vs.map((v) => [v, { ...BASS[v], f1: BASS[v].f1 * OFFSET[v]!, f2: BASS[v].f2! * OFFSET[v]! }])) as Partial<Record<Vowel, CalibratedFormant>>;
			return Object.fromEntries(computeZones(shifted, 'bass').placeholders.map((p) => [p.vowel, p]));
		};
		const p0 = at([]);
		expect(Object.keys(p0)).toHaveLength(10);
		for (const vs of [['i'], ['i', 'e', 'ɛ'], ['i', 'e', 'ɛ', 'a', 'ɑ', 'o']] as Vowel[][]) expect(at(vs), vs.join()).toEqual({});
		const p7 = at(SEVEN);
		expect(Object.keys(p7)).toEqual(['ɪ', 'ɨ', 'ʌ']);
		expect(p7['ɨ'].f1).toBeGreaterThan(p0['ɨ'].f1);
		expect(p7['ɨ'].source).toBe('derived');
	});

	it('equals the forecast’s value: the placeholder is `resolveVowelValues`’s, not a second computation', () => {
		const profile = sung('i', 'u');
		const r = resolveVowelValues(profile, 'bass', { placeholders: 'always' });
		for (const p of computeZones(profile, 'bass').placeholders) {
			expect(p.f1).toBe(r.fR1[p.vowel]);
			expect(p.f2).toBe(r.fR2[p.vowel]);
		}
	});

	it('marks synthetic dots derived, and research-based dots surrogate', () => {
		const ps = Object.fromEntries(computeZones(sung(...SEVEN), 'bass').placeholders.map((p) => [p.vowel, p.source]));
		expect(ps).toEqual({ ɪ: 'derived', ɨ: 'derived', ʌ: 'derived' });
		expect(computeZones({}, 'bass').placeholders.every((p) => p.source === 'surrogate')).toBe(true);
	});
});

describe('the personal vowels', () => {
	it('draw round their placeholder until the voice is personal, an anchor sung or not (lane 106, item 2; rewritten), then take the guard’s window', () => {
		const before = byVowel(computeZones({}, 'bass').zones)['ɨ'];
		expect(before.basis).toBe('placeholder');
		// Not yet personal: [i] sung, and [ɨ]'s area stays round its placeholder, as its dot does.
		const one = byVowel(computeZones(sung('i'), 'bass').zones);
		expect(one['ɨ'].basis).toBe('placeholder');
		expect([one['ɨ'].f1Low, one['ɨ'].f1High]).toEqual([before.f1Low, before.f1High]);
		for (const [anchor, vs] of [['i', ['ɨ', 'ɪ']], ['e', ['ɪ']], ['ɑ', ['a', 'ʌ']]] as Array<[Vowel, Vowel[]]>) {
			for (const v of vs) expect(byVowel(computeZones(sung(anchor), 'bass').zones)[v].basis, `${anchor} ${v}`).toBe('placeholder');
		}
		// Personal (lane 162: all seven core vowels sung): the guard's window on her own anchors. [ɨ] needs [i]; [ɪ] needs [e]; [a] and [ʌ] need [ɑ].
		const five = byVowel(computeZones(sung(...SEVEN), 'bass').zones);
		const anchors = anchorF1sFor(sung(...SEVEN));
		for (const v of ['ɨ', 'ɪ', 'a', 'ʌ'] as Vowel[]) {
			expect(five[v].basis, v).toBe('guard');
			const w = windowFor(v, 'bass', anchors)!;
			expect([five[v].f1Low, five[v].f1High]).toEqual([w.low, w.high]);
		}
	});

	it('the placeholder-basis window is the placeholder with the guard’s margins, both sides of its value', () => {
		const z = byVowel(computeZones({}, 'bass').zones)['ɨ'];
		const v = resolveVowelValues({}, 'bass', { placeholders: 'always' }).fR1['ɨ'];
		expect(z.f1Low).toBeCloseTo(v / Math.pow(2, 3 / 12), 6);
		expect(z.f1High).toBeCloseTo(v * Math.pow(2, 2 / 12), 6);
	});
});

describe('a personal zone stays put when its own vowel is sung (Step 6a)', () => {
	it('the fR2 centre is the same before and after [ɨ], [ɪ], [a], or [ʌ] is sung four semitones off, in every voice type', () => {
		const off = (v: Vowel) => ({ ...BASS[v], f1: BASS[v].f1 * Math.pow(2, 4 / 12), f2: BASS[v].f2! * Math.pow(2, 4 / 12) });
		const anchors = sung(...SEVEN);
		// No type is left out here: it takes the closest type's areas, below.
		for (const type of ['soprano', 'tenor', 'baritone', 'bass', 'contralto']) {
			const before = byVowel(computeZones(anchors, type).zones);
			for (const v of ['ɨ', 'ɪ', 'a', 'ʌ'] as Vowel[]) {
				const after = byVowel(computeZones({ ...anchors, [v]: off(v) }, type).zones);
				expect(after[v].f2Centre, `${type} ${v}`).toBe(before[v].f2Centre);
				expect(after[v].f2Centre).toBe(byVowel(computeZones({}, type).zones)[v].f2Centre);
			}
		}
	});
});

describe('the chart shows a placeholder for every declared type, and none from the average (lane 106; rewritten)', () => {
	it('for contralto, countertenor, and bass-baritone, ten zones and ten placeholders with nothing sung; for not sure, no type, and an unknown id, none', () => {
		for (const type of ['contralto', 'countertenor', 'bass-baritone']) {
			const { zones, placeholders } = computeZones({}, type);
			expect(zones).toHaveLength(10);
			expect(placeholders, String(type)).toHaveLength(10);
			for (const p of placeholders) {
				expect(p.f1).toBeGreaterThan(0);
				expect(p.f2).toBeGreaterThan(0);
			}
		}
		for (const type of ['not-sure', undefined, 'castrato']) expect(computeZones({}, type), String(type)).toEqual({ zones: [], placeholders: [] });
	});
});

describe('lane 106, item 1: no union areas, no average dots', () => {
	for (const type of ['not-sure', undefined, 'castrato']) {
		it(`${type ?? 'no type'}: no zones and no placeholders, with nothing sung and with four core vowels sung; the sung dots are there`, () => {
			for (const profile of [{}, sung('i', 'e', 'ɛ', 'u')]) {
				const m = buildChartModel(profile, type);
				expect(m.zones).toEqual([]);
				expect(m.placeholders).toEqual([]);
				expect(m.sung.map((d) => d.vowel)).toEqual(Object.keys(profile).sort((a, b) => VOWELS.indexOf(a as Vowel) - VOWELS.indexOf(b as Vowel)));
			}
		});
	}

	it('a personal voice with no type, far from every type, draws no zones', () => {
		const far = Object.fromEntries(SEVEN.map((v) => [v, { ...BASS[v], f1: BASS[v].f1 * 2 }]));
		expect(computeZones(far, undefined).zones).toEqual([]);
	});

	it('a personal voice with no type draws the closest type\'s zones (Dann 2026-12-25), and keeps its placeholders, scaled from her own tract', () => {
		const profile = sung(...SEVEN);
		expect(isPersonal(profile)).toBe(true);
		for (const type of ['not-sure', undefined]) {
			const { zones, placeholders } = computeZones(profile, type);
			expect(zones).toEqual(computeZones(profile, 'bass').zones);
			expect(zones).toHaveLength(10);
			expect(placeholders.map((p) => p.vowel)).toEqual(VOWELS.filter((v) => !(v in profile)));
			const r = resolveVowelValues(profile, type, { placeholders: 'always' });
			for (const p of placeholders) expect([p.f1, p.f2]).toEqual([r.fR1[p.vowel], r.fR2[p.vowel]]);
		}
	});

	it('every declared type except countertenor, with nothing sung, draws its zones exactly as on the base (0b94e97f), compared numerically', () => {
		const base = BASE_ZONES as unknown as Record<string, Zone[]>;
		expect(Object.keys(base).sort()).toEqual(['baritone', 'bass', 'bass-baritone', 'contralto', 'mezzo-soprano', 'soprano', 'tenor']);
		for (const [type, zones] of Object.entries(base)) {
			const now = computeZones({}, type).zones;
			expect(now.map((z) => z.vowel), type).toEqual([...VOWELS]);
			for (const z of zones) {
				const n = byVowel(now)[z.vowel];
				for (const k of ['f1Low', 'f1High', 'f2Centre', 'f2HalfSpanSemitones'] as const) expect(n[k], `${type} ${z.vowel} ${k}`).toBe(z[k]);
				expect([n.basis, n.voiceTypeBucket], `${type} ${z.vowel}`).toEqual([z.basis, z.voiceTypeBucket]);
			}
		}
	});
});

describe('lane 106, item 3: the countertenor follows its placeholder staff', () => {
	it('its zones equal a tenor’s, with nothing sung, with two core vowels sung, and with five', () => {
		for (const profile of [{}, sung('i', 'ɑ'), sung('i', 'e', 'ɛ', 'ɑ', 'u')]) expect(computeZones(profile, 'countertenor')).toEqual(computeZones(profile, 'tenor'));
		expect(computeZones({}, 'countertenor').zones.every((z) => z.voiceTypeBucket === 'tenor-mezzo')).toBe(true);
	});
});

/**
 * LANE 106, ITEM 2: A PLACEHOLDER DOT OF A VOICE NOT YET PERSONAL IS NEVER OUTSIDE ITS OWN AREA, by `tap.ts`'s ellipse (`zoneEllipse`, the shape
 * `ChartLayers.svelte` draws), in the capture chart's frame and full view. Every declared Tier 1 type; six test voices (the bass of this file,
 * scaled by 0.85, 1, 1.15, and 1.35, and two voices off every staff: the bass with its fR1 a fourth higher and its fR2 unchanged, and the
 * reverse); every set of zero to four core vowels (57 sets); and Dann's eight readings of 2026-12-03 (`memo-sonnet-readings-against-zones_r1`,
 * coreCount 2). The count of dots checked is pinned so the instrument cannot pass by checking nothing.
 */
describe('lane 106, item 2: every placeholder dot of a voice not yet personal lies inside its own area', () => {
	const DECLARED = ['soprano', 'mezzo-soprano', 'contralto', 'countertenor', 'tenor', 'baritone', 'bass-baritone', 'bass'];
	const CORE: Vowel[] = ['i', 'e', 'ɛ', 'ɑ', 'o', 'u'];
	const scaled = (k1: number, k2: number) =>
		Object.fromEntries(VOWELS.map((v) => [v, { ...BASS[v], f1: BASS[v].f1 * k1, f2: BASS[v].f2! * k2 }])) as Record<Vowel, CalibratedFormant>;
	const VOICES = [scaled(0.85, 0.85), scaled(1, 1), scaled(1.15, 1.15), scaled(1.35, 1.35), scaled(Math.pow(2, 5 / 12), 1), scaled(1, Math.pow(2, 5 / 12))];
	const subsets = (n: number): Vowel[][] => {
		const out: Vowel[][] = [];
		for (let m = 0; m < 1 << CORE.length; m++) {
			const s = CORE.filter((_, i) => m & (1 << i));
			if (s.length <= n) out.push(s);
		}
		return out;
	};
	const prov = (f1: number, f2: number): CalibratedFormant => ({ f1, f2, f2Quality: 'clear', confidence: 'low', reading: 'provisional', source: 'measured-user' }) as CalibratedFormant;
	const DANN: Partial<Record<Vowel, CalibratedFormant>> = {
		i: prov(273, 1658), e: prov(365, 1622), ɛ: f(531, 1352), a: prov(681, 1080), ɑ: prov(586, 999), ʌ: prov(587, 1052), o: f(425, 744), u: prov(289, 702)
	};
	const outside = (profile: Partial<Record<Vowel, CalibratedFormant>>, type: string) => {
		const m = buildChartModel(profile, type);
		const zones = byVowel(m.zones);
		const misses: string[] = [];
		for (const p of m.placeholders) {
			const e = zoneEllipse(zones[p.vowel], m.full, CHART_W, CHART_H);
			const x = (CHART_W * (m.full.u0 - Math.log(p.f2))) / (m.full.u0 - m.full.u1);
			const y = (CHART_H * (Math.log(p.f1) - m.full.v0)) / (m.full.v1 - m.full.v0);
			const d = ((x - e.cx) / e.rx) ** 2 + ((y - e.cy) / e.ry) ** 2;
			if (!(d <= 1 + 1e-9)) misses.push(`${type} ${p.vowel} ${d.toFixed(3)}`);
		}
		return { misses, checked: m.placeholders.length };
	};

	it('nothing sung, one to four core vowels sung, six voices, every declared type: none outside', () => {
		let checked = 0;
		const misses: string[] = [];
		for (const type of DECLARED) {
			for (const voice of VOICES) {
				for (const set of subsets(4)) {
					const profile = Object.fromEntries(set.map((v) => [v, voice[v]])) as Partial<Record<Vowel, CalibratedFormant>>;
					expect(isPersonal(profile)).toBe(false);
					const r = outside(profile, type);
					checked += r.checked;
					misses.push(...r.misses);
				}
			}
		}
		expect(misses).toEqual([]);
		// 8 types, 6 voices, 57 sets. Lane 162: during intake no hollow dot is drawn, so only the empty set's ten are checked.
		expect(checked).toBe(8 * 6 * 10);
	});

	it('Dann’s eight readings without [u] (six core vowels): no hollow dot beside her own, in every declared type (lane 162)', () => {
		const { u: _u, ...six } = DANN;
		expect(isPersonal(six)).toBe(false);
		for (const type of DECLARED) expect(outside(six, type).checked, type).toBe(0);
	});

	it('a sung lavender vowel of a voice not yet personal keeps the template’s oval: [a] and [ʌ] sung, as unsung (delta 1)', () => {
		const { u: _u, ...NOT_PERSONAL } = DANN;
		expect(isPersonal(NOT_PERSONAL)).toBe(false);
		for (const type of ['bass', ...DECLARED]) {
			const sung = byVowel(computeZones(NOT_PERSONAL, type).zones);
			for (const v of ['a', 'ʌ'] as const) {
				const { [v]: _dropped, ...without } = NOT_PERSONAL;
				const unsung = byVowel(computeZones(without, type).zones);
				expect(sung[v].basis, `${type} ${v}`).toBe('placeholder');
				expect(sung[v], `${type} ${v}`).toEqual(unsung[v]);
			}
		}
	});
});

describe('the sung dots', () => {
	it('are the stored readings in Grayson’s order, an estimate left out, and a missing fR2 left off the dot', () => {
		const noF2 = { f1: 381, confidence: 'high', reading: 'captured', source: 'measured-user' } as CalibratedFormant;
		const dots = sungDots({ u: BASS.u, i: BASS.i, e: noF2, ɨ: { ...BASS['ɨ'], reading: 'estimated' } });
		expect(dots).toEqual([
			{ vowel: 'i', f1: 296, f2: 1705 },
			{ vowel: 'e', f1: 381 },
			{ vowel: 'u', f1: 346, f2: 804 }
		]);
	});
});
