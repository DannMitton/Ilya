import { describe, expect, it } from 'vitest';
import { GraysonEngine } from '../src/engine';

describe('applyCasePattern: a word whose ё is restored keeps its case and its closing marks', () => {
	it.each([
		['путем…', 'путём', 'путём…'],
		['Прошел,', 'прошёл', 'Прошёл,'],
		['зарею”', 'зарёю', 'зарёю”'],
		['ПУТЕМ!', 'путём', 'ПУТЁМ!'],
	])('%s with %s is %s', (typed, canonical, shown) => {
		expect(GraysonEngine.applyCasePattern(typed, canonical)).toBe(shown);
	});
});
