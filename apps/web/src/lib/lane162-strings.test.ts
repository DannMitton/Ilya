/**
 * Lane 162: the seven-core-vowel strings (Dann 2026-12-16, rows A to C of `messaging-seven-core_r4`; the remaining lines finished under his
 * delegation at 18:38 UTC and Fable-reviewed). The retired keys are gone in both languages (Dann's one yes, 18:43 UTC), and the new ones are
 * seated in English and French with U+00A0 before each French colon and typographic apostrophes.
 */
import { describe, expect, it } from 'vitest';
import { t } from '$lib/i18n';

const RETIRED = [
	'calib.summary.unstable', 'calib.summary.unstableOne', 'calib.summary.outside', 'calib.summary.outsideNoType', 'calib.summary.outsideZone',
	'calib.summary.outsideZoneOne', 'calib.summary.outsideIgh', 'calib.summary.useEstimate', 'calib.summary.keepOne', 'calib.summary.keepAll',
	'calib.roster.kept', 'capture.finish.useRecorded', 'capture.finish.useRecorded.caption', 'capture.finish.useRecorded.captionLast',
	'capture.hint.placed.typed', 'capture.hint.placed.untyped', 'capture.uncertain', 'pacifier.rolledBack', 'calib.pane.core', 'calib.pane.coreOne',
	'calib.pane.coreGeneric', 'calib.pane.coreGenericOne', 'calib.pane.belowCore', 'calib.pane.belowCoreOne', 'calib.pane.worksOut', 'calib.pane.worksOutOne',
	'profile.statusSetMeasuredSingular', 'profile.provisional.sentenceSingular', 'profile.provisional.sentencePlural', 'calib.roster.reading.provisional',
	'placeholder.line.belowCore', 'placeholder.line.belowCoreOne', 'placeholder.line.markup.belowCore', 'placeholder.line.markup.belowCoreOne',
	'placeholder.comment.generic', 'placeholder.event.many.generic', 'placeholder.borrowing', 'voiceType.borrowing'
];

const NEW = [
	'capture.unclear', 'capture.outsideAdult', 'capture.stuck.core', 'capture.stuck.skip', 'capture.stuck.synthetic', 'capture.stuck.kept', 'capture.stuck.last',
	'capture.stuck.tryAgain', 'capture.stuck.anotherDay', 'capture.skipped.one', 'capture.skipped.many', 'capture.leave.body', 'capture.leave.carryOn',
	'capture.leave.leave', 'capture.count.core', 'capture.hint.toGoOne', 'capture.button.notYet', 'sheet.legend.synthetic'
];

describe('lane 162: retired strings', () => {
	for (const key of RETIRED) {
		it(key, () => {
			expect(t(key, 'en')).toBe(`[MISSING: ${key}]`);
			expect(t(key, 'fr')).toBe(`[MISSING: ${key}]`);
		});
	}
});

describe('lane 162: new strings', () => {
	for (const key of NEW) {
		it(key, () => {
			const en = t(key, 'en');
			const fr = t(key, 'fr');
			expect(en).not.toContain('[MISSING');
			expect(fr).not.toContain('[MISSING');
			expect(fr).not.toMatch(/'/);
			expect(fr).not.toMatch(/[^ ]:/);
		});
	}
	it('A2 and A3, as ratified 18:04 UTC', () => {
		expect(t('capture.unclear', 'en')).toBe('Ilya didn’t get a clear reading that time. Try once more.');
		expect(t('capture.outsideAdult', 'en')).toBe('That reading landed outside the resonances of any adult voice, so Ilya has set it aside. Try once more.');
	});
	it('A4d, Dann’s own draft (18:06 UTC)', () => {
		expect(t('capture.stuck.last', 'en')).toBe('{v} isn’t reading clearly today. Ilya builds your profile from all seven core vowels in one set. Try it again now, or come back another day and start a fresh set.');
	});
});
