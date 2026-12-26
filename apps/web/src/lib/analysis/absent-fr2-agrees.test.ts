/**
 * One reading, one fR2 in every view (audit i-D5). A take can store a number for fR2 and still mark it `absent`. MELODY and INSIGHTS already left that number
 * out and used a synthetic one, while the chart, its list, the printed sheet, and the capture screen showed it as the singer's own. All ask `usableF2` now.
 *
 * THE READING IS MADE UP. None of the 31 takes on record holds a number beside `absent` (the desk's run, 2026-12-26), and today's picker stores none
 * (`analyze.ts`, `pathF2Quality`); the picker that shipped first can.
 */
import { describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import type { CalibratedFormant, Vowel } from '$lib/voice/engine/types';
import { usableF2 } from '$lib/voice/engine/sung';
import { resolveVowelValues } from '$lib/voice/engine/resolve-values';
import { computeZones, sungDots } from '$lib/voice/chart/zones';
import { readingListRows } from '$lib/voice/chart/readings';
import { StubCaptureSession } from '$lib/voice/engine/stub';
import VowelCapture from '$lib/voice/VowelCapture.svelte';
import VowelSpaceSheet from '$lib/voice/chart/VowelSpaceSheet.svelte';
import { capturedReading } from '$lib/voice/captured-reading.support';
import { buildVoiceProfileSnapshot } from './analyze-score-adapter';
import { TYPES } from './adapter-grid';

type Profile = Partial<Record<Vowel, CalibratedFormant>>;
const REST: Profile = {
	i: capturedReading(296, 1705), ɛ: capturedReading(577, 1311), a: capturedReading(711, 1113), ɑ: capturedReading(617, 1013), o: capturedReading(489, 826), u: capturedReading(346, 804)
};
const withE = (e: CalibratedFormant): Profile => ({ ...REST, e });
/** Made up: 2222 Hz, a number no other reading or stand-in holds, marked absent. */
const MARKED = withE(capturedReading(381, 2222, { f2Quality: 'absent' }));
/** The same reading with no number at all. */
const NONE = withE(capturedReading(381));

describe('a made-up reading whose fR2 is marked absent', () => {
	it('has no usable fR2; a marginal one, and one stored before the mark existed, do', () => {
		expect(usableF2({ f2: 2222, f2Quality: 'absent' })).toBeUndefined();
		expect(usableF2({ f2: 2222, f2Quality: 'marginal' })).toBe(2222);
		expect(usableF2({ f2: 2222 })).toBe(2222);
	});

	it('is, in MELODY, INSIGHTS, the chart, and its list, the same reading with no fR2, for every voice type, below seven core vowels and at seven', () => {
		for (const cut of [(p: Profile) => p, ({ a: _a, ...p }: Profile) => p as Profile]) {
			const marked = cut(MARKED), none = cut(NONE);
			for (const type of TYPES) {
				const list = (p: Profile) => readingListRows(p, computeZones(p, type).placeholders);
				expect(buildVoiceProfileSnapshot(marked, undefined, 'made-up', undefined, type), `${type}`).toEqual(buildVoiceProfileSnapshot(none, undefined, 'made-up', undefined, type));
				expect(resolveVowelValues(marked, type), `${type}`).toEqual(resolveVowelValues(none, type));
				expect(computeZones(marked, type), `${type}`).toEqual(computeZones(none, type));
				expect(sungDots(marked)).toEqual(sungDots(none));
				expect(list(marked), `${type}`).toEqual(list(none));
			}
		}
	});

	it('keeps its fR1 as the singer’s own, and the value MELODY and INSIGHTS use is synthetic', () => {
		expect(sungDots(MARKED).find((d) => d.vowel === 'e')).toEqual({ vowel: 'e', f1: 381 });
		const r = resolveVowelValues(MARKED, 'bass');
		expect([r.fR1.e, r.fR1Source.e, r.fR2Source.e]).toEqual([381, 'sung', 'derived']);
		expect(r.fR2.e).not.toBe(2222);
	});

	it('reads the same on the capture screen, whichever vowel is selected, and its number is never printed', () => {
		const html = (profile: Profile, startVowel: Vowel, language: 'en' | 'fr') =>
			render(VowelCapture, {
				props: {
					session: new StubCaptureSession(), language, voiceType: 'bass', profile, startVowel,
					visit: { open: false, sync() {}, resume() {}, destroy() {} }, onCaptured: () => {}, onReturn: () => {}, onClearAll: () => {}
				} as never
			}).body;
		for (const language of ['en', 'fr'] as const)
			for (const v of ['e', 'i'] as const) {
				expect(html(MARKED, v, language)).toBe(html(NONE, v, language));
				expect(html(MARKED, v, language)).not.toContain('2222');
			}
	});

	it('prints the same sheet, and its number is never on it', () => {
		const sheet = (profile: Profile) => render(VowelSpaceSheet, { props: { profile, voiceType: 'bass', language: 'en' } as never }).body;
		expect(sheet(MARKED)).toBe(sheet(NONE));
		expect(sheet(MARKED)).not.toContain('2222');
	});
});
