import { describe, expect, it } from 'vitest';
import { changeScreen, readTrial } from './motion-trial';

describe('the row 56 motion trial', () => {
	it('reads the three ways and nothing else', () => {
		expect(['?motion=blend', '?a=1&motion=slide', '?motion=still'].map(readTrial)).toEqual(['blend', 'slide', 'still']);
		expect(['', '?motion=', '?motion=spin'].map(readTrial)).toEqual([null, null, null]);
	});

	it('leaves the change to the page where no trial is on', () => {
		let changed = false;
		expect(changeScreen(() => { changed = true; }, true)).toBe(false);
		expect(changed).toBe(false);
	});
});
