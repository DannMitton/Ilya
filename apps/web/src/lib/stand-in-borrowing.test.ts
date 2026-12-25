/**
 * LANE 162 (Dann 2026-12-16 05:35 to 05:37 UTC): every page that uses research-based values names the voice type the singer CHOSE. Contralto and
 * mezzo-soprano are "a perfect overlap" for now, and so are countertenor and bass-baritone with their neighbours: no app line singles out a type
 * or explains a borrowing. The borrowing lines (`placeholder.borrowing`, `voiceType.borrowing`, ratified 2026-11-19) are retired; only the sheet's
 * sources note (`sheet.provenance`) and the GUIDE Reference still name the staff the values come from.
 *
 * Replaces lane 71's test of QUEUE row 167, whose principle (a sentence never says the values are the singer's own type's when they are a
 * neighbour's) Dann superseded with this ruling. Lives at the root of `lib/`, outside the six modules, because it reads MELODY, INSIGHTS, the
 * VOICE pane, and the chart together (`scripts/ratchets.mjs`, MODULES).
 * Reads `VoiceTypeIntake.svelte` and `VoiceTypeFirst.svelte` as text, for a borrowing line that came back.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { stringKeys, t, type Language } from '$lib/i18n';
import { hasPlaceholderProfile, PLACEHOLDER_PROFILE_TYPES, standInBucket } from '$lib/voice/engine/stand-ins';
import { TIER1, OTHER, borrowedStaffLabel, chosenTypeLabel, fillVoiceType } from '$lib/voice/voiceTypes';
import { profileSubtitle } from '$lib/melody/subtitle';
import { genericLede, placeholderLabel } from '$lib/insights/identity';
import { paneSentence } from '$lib/components/Drawer/voice-pane';
import { sheetProvenance } from '$lib/voice/chart/screen-logic';

const LANGS: Language[] = ['en', 'fr'];
const EIGHT = TIER1.filter((id) => id !== 'not-sure');
const NAME: Record<string, Record<Language, string>> = {
	soprano: { en: 'soprano', fr: 'soprano' },
	'mezzo-soprano': { en: 'mezzo-soprano', fr: 'mezzo-soprano' },
	contralto: { en: 'contralto', fr: 'contralto' },
	countertenor: { en: 'countertenor', fr: 'contre-ténor' },
	tenor: { en: 'tenor', fr: 'ténor' },
	baritone: { en: 'baritone', fr: 'baryton' },
	'bass-baritone': { en: 'bass-baritone', fr: 'baryton-basse' },
	bass: { en: 'bass', fr: 'basse' },
};

type Choice = { voiceType?: string; voiceTypeSpecific?: string; voiceTypeOther?: string };
/** Every sentence that says whose research-based values a page uses, through the page's own function. */
function sites(choice: Choice | undefined, language: Language): Record<string, string> {
	const label = placeholderLabel(true, choice, language);
	return {
		'MELODY subtitle': profileSubtitle({ generic: true, voiceType: choice, language }),
		'INSIGHTS lede': genericLede(true, choice, language) ?? '',
		'vowel chart caption': label ? fillVoiceType(t('insights.r2.vowels.against.generic', language), label, language) : '',
		'VOICE pane': paneSentence({ usable: 0, core: [], voiceType: choice?.voiceType, restWorkedOut: false }, language),
	};
}

describe('the gate: eight declared types hold research-based values', () => {
	it('all eight ids return true, and "Not sure", no type, and an unknown id return false', () => {
		expect([...PLACEHOLDER_PROFILE_TYPES].sort()).toEqual([...EIGHT].sort());
		for (const id of PLACEHOLDER_PROFILE_TYPES) expect(hasPlaceholderProfile(id), id).toBe(true);
		for (const id of ['not-sure', undefined, '', 'castrato']) expect(hasPlaceholderProfile(id), String(id)).toBe(false);
	});
});

describe('every page names the type she chose', () => {
	for (const language of LANGS) {
		it(`${language}: all eight types, by their own Tier 1 name, on every site`, () => {
			for (const id of EIGHT) {
				const label = chosenTypeLabel(id, language)!;
				expect(label.toLowerCase(), id).toBe(NAME[id][language]);
				for (const [site, text] of Object.entries(sites({ voiceType: id }, language))) expect(text.toLowerCase(), `${id} ${site}`).toContain(NAME[id][language]);
			}
		});
		it(`${language}: a Tier 2 label or Other's own words never reach the fill; "Not sure", no type, and an unknown id fill nothing`, () => {
			for (const v of [{ voiceTypeSpecific: OTHER, voiceTypeOther: 'My Own Name' }, { voiceTypeSpecific: 'octavist' }, { voiceTypeSpecific: 'haute-contre' }]) {
				expect(placeholderLabel(true, { voiceType: 'bass', ...v }, language)).toBe(chosenTypeLabel('bass', language));
				expect(Object.values(sites({ voiceType: 'bass', ...v }, language)).join(' ')).not.toMatch(/My Own Name|octavist|octaviste|haute-contre/i);
			}
			for (const id of ['not-sure', undefined, '', 'castrato']) {
				expect(chosenTypeLabel(id, language), String(id)).toBeUndefined();
				expect(placeholderLabel(true, { voiceType: id, voiceTypeSpecific: OTHER, voiceTypeOther: 'Russian Bass' }, language), String(id)).toBeUndefined();
			}
		});
		it(`${language}: no site carries a brace, for every id`, () => {
			for (const id of [...TIER1, undefined, '', 'castrato']) for (const [site, text] of Object.entries(sites({ voiceType: id }, language))) expect(text, `${String(id)} ${site}`).not.toMatch(/[{}]/);
		});
	}
});

describe('the borrowing lines are retired (Dann 2026-12-16 05:36 UTC)', () => {
	it('placeholder.borrowing and voiceType.borrowing are gone from the string table', () => {
		const keys = new Set(stringKeys());
		for (const k of ['placeholder.borrowing', 'voiceType.borrowing']) expect(keys.has(k), k).toBe(false);
	});
	it('no page sentence explains a borrowing', () => {
		for (const language of LANGS) {
			for (const id of EIGHT) {
				const text = Object.values(sites({ voiceType: id }, language)).join(' ');
				expect(text, `${id} ${language}`).not.toMatch(/has not yet published|n’a pas encore publié|its mezzo|ses valeurs de/i);
			}
		}
	});
	it('neither picker reads a borrowing note any more', () => {
		for (const file of ['src/lib/voice/VoiceTypeIntake.svelte', 'src/lib/voice/VoiceTypeFirst.svelte']) {
			const src = readFileSync(file, 'utf8');
			expect(src, file).not.toMatch(/voiceTypeBorrowingNote|voiceType\.borrowing/);
		}
	});
});

describe('only the sheet’s sources note names the staff', () => {
	it('and the staff it names is the one the values come from', () => {
		for (const [borrows, from] of [['contralto', 'mezzo-soprano'], ['bass-baritone', 'bass']] as const) {
			expect(borrowedStaffLabel(borrows, 'en')).toBe(t(`voiceType.staff.${from}`, 'en'));
			expect(standInBucket(borrows)).toBe(standInBucket(from));
		}
		expect(borrowedStaffLabel('countertenor', 'en')).toBe(t('voiceType.staff.mezzo-tenor', 'en'));
		for (const shared of ['mezzo-soprano', 'tenor']) expect(standInBucket('countertenor')).toBe(standInBucket(shared));
	});
	for (const language of LANGS) {
		it(`${language}: a contralto's sources note names the mezzo-soprano staff; "Not sure" takes the undeclared form`, () => {
			expect(borrowedStaffLabel('contralto', language)).toBe(t('voiceType.staff.mezzo-soprano', language));
			expect(sheetProvenance('contralto', language)).toContain(borrowedStaffLabel('contralto', language)!);
			expect(sheetProvenance('not-sure', language)).toBe(t('sheet.provenance.undeclared', language));
			expect(sheetProvenance('bass', language)).not.toMatch(/[{}]/);
		});
	}
});
