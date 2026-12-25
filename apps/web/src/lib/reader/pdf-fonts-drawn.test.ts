import { describe, expect, it } from 'vitest';
import { undrawnFont } from './pdf-fonts-drawn';

const font = (over: object = {}) => ({ loadedName: 'g_d0_f1', name: 'ABCDEF+MScore', compiledGlyphs: { a: {}, b: {} }, ...over });
const store = (entries: Record<string, unknown>) => new Map(Object.entries(entries));
const paths = { g_d0_f1_path_a: {}, g_d0_f1_path_b: {} };

describe('undrawnFont: pdf.js leaves letters out without an error', () => {
	it('is null where every letter asked for has its outline, and on a page with no font', () => {
		expect(undrawnFont(store({ g_d0_f1: font(), ...paths }))).toBeNull();
		expect(undrawnFont(store({ img_p0_1: { bitmap: null } }))).toBeNull();
	});
	it('names a font the worker could not build', () => {
		expect(undrawnFont(store({ g_d0_f1: 'Math.sumPrecise is not a function' }))).toContain('sumPrecise');
		expect(undrawnFont(store({ g_font_error: 'Font "F1" is not available.' }))).toContain('not available');
	});
	it('names a font with one letter missing', () => {
		expect(undrawnFont(store({ g_d0_f1: font(), g_d0_f1_path_a: {} }))).toBe('1 of the letters of MScore have no outline');
	});
	it('stops on a music font that is not in the PDF, and not on a text font', () => {
		expect(undrawnFont(store({ g_d0_f1: font({ missingFile: true, name: 'Maestro' }) }))).toContain('Maestro');
		expect(undrawnFont(store({ g_d0_f1: font({ missingFile: true, name: 'Times-Roman' }) }))).toBeNull();
	});
});
