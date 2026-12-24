/**
 * Labels and messages that a singer read as something else (lane 201). The words are DRAFT until Dann rules, so
 * these check what each must say, not its exact wording.
 */
import { describe, expect, it } from 'vitest';
import { t } from './i18n';

describe('the accent toggle under IPA names the Russian it changes, not the IPA (fault 10)', () => {
	for (const family of ['cosmetic.stressAcutes', 'display.stressDiacritics']) {
		it(family, () => {
			for (const side of ['left', 'right']) {
				expect(t(`${family}.${side}`, 'en')).toMatch(/Russian/);
				expect(t(`${family}.${side}`, 'fr')).toMatch(/[Rr]usse/);
			}
			for (const lang of ['en', 'fr'] as const) expect(t(`${family}.right`, lang)).toContain('а\u0301');
		});
	}
});

it('a file that is not a score is refused with the way to add a poem (fault 13)', () => {
	expect(t('upload.err.unrecognised', 'en')).toMatch(/poem.*paste/i);
	expect(t('upload.err.unrecognised', 'fr')).toMatch(/poème.*collez/i);
});
