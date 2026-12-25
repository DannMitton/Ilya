/** Must-fix 6: the notes are seated in the page's string, so a redraw is one change and the same score draws the same page. */
import { describe, expect, it } from 'vitest';
import { seatNotes } from './note-keys';

const svg = '<svg><rect data-hit="m1-0" x="1"/><rect data-hit="m1-1~v2" x="2"/><rect data-hit="gone" x="3"/></svg>';
const names = new Map([['m1-0', 'm. 1, G sharp 4'], ['m1-1~v2', 'm. 1 · verse 2, "Rest" & <x>']]);

describe('seatNotes', () => {
	it('names each known note as a button, the first page’s first note the one Tab stop', () => {
		const out = seatNotes(svg, names, true, 'en');
		expect(out).toContain('<rect data-hit="m1-0" role="button" aria-label="m. 1, G sharp 4" tabindex="0" x="1"/>');
		expect(out).toContain('<rect data-hit="m1-1~v2" role="button" aria-label="m. 1 · verse 2, &quot;Rest&quot; &amp; &lt;x>" tabindex="-1" x="2"/>');
		expect(out).toContain('<rect data-hit="gone" x="3"/>');
	});
	it('says a syllable’s IPA in words, in the page’s language, and leaves its symbols drawn (lane 215)', () => {
		const line = '<svg><text data-ipa-of="m1-0" x="1">ˈpomʲ</text></svg>';
		expect(seatNotes(line, names, true, 'en')).toBe('<svg><text role="img" aria-label="p, stressed Russian-o, soft m" data-ipa-of="m1-0" x="1">ˈpomʲ</text></svg>');
		expect(seatNotes(line, names, true, 'fr')).toContain('aria-label="p, o russe accentué, m mou"');
	});
	it('gives a later page no Tab stop, and draws the same page twice the same', () => {
		expect(seatNotes(svg, names, false, 'en')).not.toContain('tabindex="0"');
		expect(seatNotes(svg, names, true, 'en')).toBe(seatNotes(svg, names, true, 'en'));
	});
});

describe('hideGlyphs (lane 172, screen-reader pass)', () => {
	it('hides a text that draws only music-font glyphs, and leaves lyrics and bar numbers readable', async () => {
		const { hideGlyphs } = await import('./note-keys');
		const page = '<svg><text x="1">\uE050</text><text x="2">&#xE0A4; </text><text x="3">Ком</text><text x="4">4</text><text x="5"></text></svg>';
		const out = hideGlyphs(page);
		expect(out).toContain('<text aria-hidden="true" x="1">\uE050</text>');
		expect(out).toContain('<text aria-hidden="true" x="2">&#xE0A4; </text>');
		expect(out).toContain('<text lang="ru" x="3">Ком</text>'); // lane 192: a syllable is Russian
		expect(out).toContain('<text x="4">4</text>');
		expect(out).toContain('<text x="5"></text>');
		expect(hideGlyphs(out)).toBe(out);
	});
});
