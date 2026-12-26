/** The verse label is drawn by a package that holds no stylesheet, so its two colours are written there by hand. They are app.css's own. */
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { VERSE_LABEL } from '@ilya/score-parser';

it("the verse label's lavender and its ink are app.css's tokens", () => {
	const css = readFileSync(new URL('../../app.css', import.meta.url), 'utf8');
	const token = (name: string) => css.match(new RegExp(`--${name}:\\s*(#[0-9A-Fa-f]{6})`))?.[1].toLowerCase();
	expect(VERSE_LABEL.fill.toLowerCase()).toBe(token('lavender-head'));
	expect(VERSE_LABEL.ink.toLowerCase()).toBe(token('ink-primary'));
});
