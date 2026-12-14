import { describe, expect, it } from 'vitest';
import { firstLanguage } from './first-language';

describe('firstLanguage (lane 148 fix 7)', () => {
	it('a saved choice always wins', () => {
		expect(firstLanguage('en', ['fr-CA'])).toBe('en');
		expect(firstLanguage('fr', ['en-US'])).toBe('fr');
	});
	it('with nothing saved, the first fr or en entry decides', () => {
		expect(firstLanguage(null, ['fr-CA', 'en'])).toBe('fr');
		expect(firstLanguage(null, ['de-CH', 'fr', 'en'])).toBe('fr');
		expect(firstLanguage(null, ['en-GB', 'fr'])).toBe('en');
		expect(firstLanguage(null, ['FR-fr'])).toBe('fr');
	});
	it('anything else opens in English', () => {
		expect(firstLanguage(null, ['de', 'ru'])).toBe('en');
		expect(firstLanguage(null, [])).toBe('en');
		expect(firstLanguage(null, undefined)).toBe('en');
		expect(firstLanguage('xx', ['fr'])).toBe('fr');
	});
});
