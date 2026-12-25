/**
 * N.202 Step 4 (D7): the two entries stand in both halves of the GUIDE and in the Drawer's hand-written contents
 * list, and each contents label is its entry's ratified heading, word for word, in both languages (OPEN.md, N.202,
 * "THE GUIDE'S TWO ENTRIES": the labels are the headings). `apps/web` runs vitest with no DOM, so the components are
 * read as source.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { t } from '$lib/i18n';
import { GUIDE_OUTLINE, GUIDE_TOC, guideParents } from '$lib/guide-outline';

const read = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8');
const guide = read('./Reading/GuideContent.svelte');
const drawer = read('./Drawer/Drawer.svelte');
const frStart = guide.indexOf("{#if language === 'fr'}");
const frEnd = guide.indexOf('{:else}', frStart);
const halves = { fr: guide.slice(frStart, frEnd), en: guide.slice(0, frStart) + guide.slice(frEnd) };

const ENTRIES = [
	{ id: 'guide-version', key: 'toc.guide.version', en: 'Which Ilya is this?', fr: 'De quelle version d’Ilya s’agit-il?' },
	{ id: 'guide-cite', key: 'toc.guide.cite', en: 'How do I cite Ilya?', fr: 'Comment citer Ilya?' },
] as const;

describe('the two version entries', () => {
	for (const e of ENTRIES) {
		// Lane 132: the Drawer draws the GUIDE's contents from lib/guide-outline.ts, and outline r3 seats both entries in
		// the back matter's "Version and citation" chapter.
		it(`${e.id}: one h4 in each half of the GUIDE, in the outline the Drawer draws, under guide-release`, () => {
			for (const lang of ['en', 'fr'] as const) {
				expect(halves[lang].split(`<h4 id="${e.id}">`).length - 1, lang).toBe(1);
			}
			// Lane 136: the Drawer draws GUIDE_TOC, the outline less the opening (which QuickStarts reaches).
			expect(drawer).toContain('{#each GUIDE_TOC as node (node.id)}');
			expect(GUIDE_TOC.map((n) => n.id)).toContain('guide-release');
			expect(guideParents(e.id)).toEqual(['guide-release']);
			const release = GUIDE_OUTLINE.find((n) => n.id === 'guide-release');
			expect(release?.children?.find((c) => c.id === e.id)?.key).toBe(e.key);
		});
		it(`${e.id}: the contents label is the heading, word for word, in both languages`, () => {
			expect(t(e.key, 'en')).toBe(e.en);
			expect(t(e.key, 'fr')).toBe(e.fr);
			// Lane 201: the heading sets the name in italics, as the contents list does when it draws the label.
			const heading = (label: string) => `<h4 id="${e.id}">${label.replace('Ilya', '<em>Ilya</em>')}</h4>`;
			expect(halves.en).toContain(heading(e.en));
			expect(halves.fr).toContain(heading(e.fr));
		});
	}
});
