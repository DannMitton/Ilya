import { expect, it } from 'vitest';
import { median } from './median';

it('is the middle value, or the mean of the middle two, whatever the order, and leaves the list as it was', () => {
	const values = [9, 1, 5];
	expect(median(values)).toBe(5);
	expect(values).toEqual([9, 1, 5]);
	expect(median([4, 1, 3, 2])).toBe(2.5);
	expect(median([])).toBeNaN();
});
