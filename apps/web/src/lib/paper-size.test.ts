import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defaultPaperSize, paperStyle } from './paper-size.svelte';

const src = (p: string) => readFileSync(fileURLToPath(new URL(p, import.meta.url)), 'utf8');

/* THE PAPER SIZE IS THE SINGER'S (Dann 2026-11-21 22:26; QUEUE row 203). */
describe('the paper size a browser opens on', () => {
	it.each([
		[['en-CA'], 'letter'],
		[['fr-CA', 'fr', 'en'], 'letter'],
		[['en-US', 'en'], 'letter'],
		[['es-MX'], 'letter'],
		[['fr-FR', 'fr'], 'a4'],
		[['de-DE'], 'a4'],
		[['en-GB'], 'a4'],
		[['ru-RU'], 'a4'],
		[['pt-BR'], 'a4'],
	] as const)('%j opens on %s', (languages, size) => expect(defaultPaperSize(languages)).toBe(size));
	it('takes the first language that names a territory, past one that does not', () => {
		expect(defaultPaperSize(['fr', 'fr-CA'])).toBe('letter');
		expect(defaultPaperSize(['en', 'de-CH'])).toBe('a4');
	});
	it('falls back to the likeliest territory, and to letter where nothing can be read', () => {
		expect(defaultPaperSize(['fr'])).toBe('a4');
		expect(defaultPaperSize(['en'])).toBe('letter');
		expect(defaultPaperSize([])).toBe('letter');
		expect(defaultPaperSize(['not a locale'])).toBe('letter');
	});
});

describe('one page rule, and it follows the choice', () => {
	it('names the exact sheet, with no margin', () => {
		expect(paperStyle('a4')).toContain('@page { size: 210mm 297mm; margin: 0; }');
		expect(paperStyle('letter')).toContain('@page { size: 8.5in 11in; margin: 0; }');
	});
	it('gives Safari on a Mac its margins after the rule they replace: before it, they change nothing', () => {
		const rule = paperStyle('letter');
		expect(rule.indexOf('@page { margin: 36pt 0; }')).toBeGreaterThan(rule.indexOf('margin: 0; }'));
		expect(src('../app.css')).not.toContain('margin: 36pt');
	});
	it('no other file sets a page size, and the page hands the choice to all three documents', () => {
		expect(src('../app.css')).not.toMatch(/^\s*size:/m);
		expect(src('./components/Paper/Paper.svelte')).not.toContain('@page');
		const page = src('../routes/+page.svelte');
		expect(page.match(/pageSize=\{paperSize\.current\}/g)).toHaveLength(3);
		expect(page).not.toContain('pageSize="letter"');
	});
});
