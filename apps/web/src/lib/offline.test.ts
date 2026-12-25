import { describe, expect, it } from 'vitest';
import { partMissing } from './offline';

describe('partMissing', () => {
	it.each([
		'Failed to fetch dynamically imported module: https://ilya.test/_app/immutable/chunks/a.js',
		'error loading dynamically imported module: https://ilya.test/_app/immutable/chunks/a.js',
		'Importing a module script failed.',
		'Unable to preload CSS for /_app/immutable/assets/GuideContent.css',
		'Failed to fetch',
		'NetworkError when attempting to fetch resource.',
		'Load failed',
	])('a part that did not arrive: %s', (message) => expect(partMissing(new TypeError(message))).toBe(true));

	it.each(['not a HEIF image the decoder can read', 'this PDF has no pages', 'Invalid PDF structure.', 'No password given'])(
		'a file that cannot be read: %s',
		(message) => expect(partMissing(new Error(message))).toBe(false),
	);
});
