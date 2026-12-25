/**
 * THE VOWEL-SPACE DETAIL, held to the ratified board and to the palette (brief section 5). The drawing is a copied SVG, one fixed crop of Ilya's own chart; this test proves
 * that the copy has not drifted from the board and that a retune of the palette cannot leave the sheet behind. It reads source files, as `welcome-sheet.test.ts` does (runes are inert
 * under vitest and `apps/web` has no DOM environment).
 *
 * THE ONE DIFFERENCE from the board is the root `<svg>`'s `width`, `height`, and inline `style`, which positioned it in pixels at a 760 px sheet; the component's `.detail` class
 * sets them in container units so the detail scales with the sheet (brief section 8). Every child (the seven ellipses, the polyline, the three circles, the three texts) is compared
 * byte for byte once whitespace is normalized, and the root's `viewBox` and `aria-hidden` are pinned.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const here = (p: string) => new URL(p, import.meta.url);
const sheet = readFileSync(here('./WelcomeSheet.svelte'), 'utf8');
const appCss = readFileSync(here('../../../app.css'), 'utf8');
const boardLines = (lang: 'en' | 'fr') =>
	readFileSync(here(`../../../../../../docs/sessions/welcome-sheet/ilya-welcome-2026-12-03-${lang}.html`), 'utf8').split('\n').slice(18, 34);
const normalize = (s: string) => s.replace(/\s+/g, ' ').replace(/> </g, '><').trim();

/** A palette colour, as `app.css` writes it. */
const token = (name: string): string => {
	const m = appCss.match(new RegExp(`\\n\\t--${name}:\\s*([^;]+);`));
	if (!m) throw new Error(`token not found: ${name}`);
	const v = m[1].trim();
	const ref = v.match(/^var\(--([\w-]+)\)$/);
	return ref ? token(ref[1]) : v.match(/^#[0-9a-fA-F]{6}/)![0];
};

/** The component's `<svg class="detail" ...>` through its closing tag, each `var(--name)` read as the colour it names. */
const componentSvg = sheet.match(/<svg class="detail"[\s\S]*?<\/svg>/)![0].replace(/var\(--([\w-]+)\)/g, (_, name) => token(name));
const boardSvg = boardLines('en').join('\n');

describe('the detail is the ratified board\'s SVG', () => {
	it('the board\'s lines 19 to 34 are identical in both languages and hash to the md5 the brief names', () => {
		expect(boardLines('en')).toEqual(boardLines('fr'));
		expect(createHash('md5').update(boardSvg + '\n').digest('hex')).toBe('5a4fef2b2a0666e8599e385adca7ec8b');
	});
	it('every child of the component\'s SVG equals the board\'s once whitespace is normalized', () => {
		const strip = (svg: string) => normalize(svg.trim().replace(/^<svg[^>]*>/, ''));
		expect(strip(componentSvg)).toBe(strip(boardSvg));
	});
	it('the root keeps the board\'s viewBox and aria-hidden, and differs only in the three attributes the scaling replaces', () => {
		const root = (svg: string) => svg.trim().match(/^<svg[^>]*>/)![0];
		expect(root(boardSvg)).toBe('<svg viewBox="300 100 340 250" width="571" height="420" style="position: absolute; left: -115px; top: -95px" aria-hidden="true">');
		expect(normalize(root(componentSvg))).toBe('<svg class="detail" viewBox="300 100 340 250" aria-hidden="true">');
	});
	it('the three text elements take Source Sans 3 from the component\'s own rule, `var(--font-sans)`', () => {
		expect(sheet).toMatch(/\.detail text \{\s*font-family: var\(--font-sans\);\s*\}/);
	});
});

describe('the detail scales with the sheet: s is the sheet\'s width over 760', () => {
	it('width 571 s, left minus 115 s, top minus 95 s, in container widths', () => {
		const css = sheet.match(/\.detail \{([^}]*)\}/)![1];
		const cqw = (prop: string) => Number(css.match(new RegExp(`${prop}:\\s*(-?[\\d.]+)cqw`))![1]);
		expect(cqw('width')).toBeCloseTo((571 / 760) * 100, 4);
		expect(cqw('left')).toBeCloseTo((-115 / 760) * 100, 4);
		expect(cqw('top')).toBeCloseTo((-95 / 760) * 100, 4);
		expect(cqw('height')).toBeCloseTo((420 / 760) * 100, 4);
	});
});

describe('the detail\'s colours are the palette\'s, written against the sets', () => {
	const attrs = (tag: string, attr: string): string[] => [...componentSvg.matchAll(new RegExp(`<${tag}\\b[^>]*?\\s${attr}="([^"]*)"`, 'g'))].map((m) => m[1].toUpperCase());
	it('the ellipse fills are exactly the personal zone, open-e, dark-a, o, and u', () => {
		expect(new Set(attrs('ellipse', 'fill'))).toEqual(new Set(['zone-personal', 'zone-open-e', 'zone-dark-a', 'zone-o', 'zone-u'].map((n) => token(n).toUpperCase())));
	});
	it('`--zone-personal` resolves through `--lavender-jewel`', () => {
		expect(appCss).toMatch(/--zone-personal:\s*var\(--lavender-jewel\);/);
		expect(token('zone-personal')).toBe(token('lavender-jewel').toUpperCase());
	});
	it('every circle fill is `--lavender-jewel`', () => {
		const fills = attrs('circle', 'fill');
		expect(fills).toHaveLength(3);
		for (const f of fills) expect(f).toBe(token('lavender-jewel').toUpperCase());
	});
	it('every #FAF8F5 stroke is `--drawer-bg`', () => {
		const strokes = [...componentSvg.matchAll(/stroke(?:="|: )(#[0-9a-fA-F]{6})/g)].map((m) => m[1].toUpperCase()).filter((c) => c === '#FAF8F5');
		expect(strokes.length).toBeGreaterThan(0);
		for (const s of strokes) expect(s).toBe(token('drawer-bg').toUpperCase());
	});
	it('every text fill is `--ink-primary`', () => {
		const fills = attrs('text', 'fill');
		expect(fills).toHaveLength(3);
		for (const f of fills) expect(f).toBe(token('ink-primary').toUpperCase());
	});
});
