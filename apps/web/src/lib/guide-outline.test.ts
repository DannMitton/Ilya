/**
 * The GUIDE's table of contents is drawn from one outline (`guide-outline.ts`). These tests
 * hold the outline and the page together, so neither can drift: the same ids in the same order in both language
 * branches of GuideContent.svelte, each written label equal to its heading's words, every in-page link landing on an
 * id that exists, and every retired anchor landing on one of the outline's sections.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { GUIDE_OUTLINE, GUIDE_TOC } from './guide-outline';
import { foldingIds, outlineLabel, outlineNodes, outlineParents } from './reading-outline';
import { RENAMED_GUIDE_ANCHORS, currentGuideAnchor } from './guide-anchors';

const source = readFileSync(new URL('./components/Reading/GuideContent.svelte', import.meta.url), 'utf8');
const sourcesFile = readFileSync(new URL('./components/Reading/GuideSources.svelte', import.meta.url), 'utf8');
const frStart = source.indexOf("{#if language === 'fr'}");
const frEnd = source.indexOf('{:else}', frStart);
const branches = { fr: source.slice(frStart, frEnd), en: source.slice(frEnd, source.lastIndexOf('{/if}')) } as const;

const plain = (html: string) =>
	html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').trim();

/** The heading with this id on one side, as plain text, or null. */
function headingText(side: string, id: string): string | null {
	const m = new RegExp(`<(h[1-4])[^>]*\\bid="${id}"[^>]*>([\\s\\S]*?)</\\1>`).exec(side);
	return m ? plain(m[2]) : null;
}

const nodes = outlineNodes(GUIDE_OUTLINE);
// guide-sources is drawn by GuideSources.svelte, after both branches; it is checked there.
const inPage = nodes.filter((n) => n.id !== 'guide-sources');

describe('the GUIDE outline and the GUIDE page', () => {
	it('names each id once', () => {
		const ids = nodes.map((n) => n.id);
		expect(new Set(ids).size).toBe(ids.length);
	});

	it.each(['en', 'fr'] as const)('%s: every outline id is a heading in the page, in the outline’s order', (lang) => {
		const at = inPage.map((n) => [n.id, branches[lang].indexOf(`id="${n.id}"`)] as const);
		expect(at.filter(([, i]) => i < 0).map(([id]) => id)).toEqual([]);
		for (let k = 1; k < at.length; k++) expect(at[k][1], `${at[k - 1][0]} before ${at[k][0]}`).toBeGreaterThan(at[k - 1][1]);
		for (const n of inPage) expect(headingText(branches[lang], n.id), n.id).not.toBeNull();
	});

	it('guide-sources is the heading GuideSources.svelte draws, labelled by its own key', () => {
		expect(sourcesFile).toContain('<h2 id="guide-sources">');
		expect(nodes.find((n) => n.id === 'guide-sources')?.key).toBe('guide.sources.heading');
	});

	it.each(['en', 'fr'] as const)('%s: a label written in the outline is its heading’s own words', (lang) => {
		for (const n of inPage.filter((x) => !x.key)) {
			const h = headingText(branches[lang], n.id)!.replace(/\.$/, '');
			const label = (lang === 'en' ? n.en : n.fr)!;
			// The opening's QUICKSTARTS label is typed in capitals (no text-transform, so it pastes as it
			// reads); it is still the label's own words.
			expect(h === label ? h : h === label.toLocaleUpperCase(lang) ? label : h, n.id).toBe(label);
		}
	});

	it('every label is plain text, and every node has a label in both languages', () => {
		for (const n of nodes) {
			for (const lang of ['en', 'fr'] as const) {
				const label = outlineLabel(n, lang);
				expect(label.length, `${n.id} ${lang}`).toBeGreaterThan(0);
				expect(label, n.id).not.toMatch(/[<>*]/);
				if (lang === 'fr') expect(label, `${n.id}: French apostrophes are U+2019`).not.toContain("'");
			}
		}
	});

	it('every heading id in the page is in the outline, or is a known anchor that the table of contents leaves out', () => {
		const unlisted = new Set(['guide-markup-how-ilya-reads', 'guide-markup-stand-ins', 'guide-ref-break', 'guide-licences-method']);
		const listed = new Set(nodes.map((n) => n.id));
		for (const lang of ['en', 'fr'] as const) {
			const ids = [...branches[lang].matchAll(/<h[1-4][^>]*\bid="(guide-[^"]+)"/g)].map((m) => m[1]);
			expect(ids.filter((id) => !listed.has(id) && !unlisted.has(id)), lang).toEqual([]);
			for (const id of unlisted) expect(branches[lang], `${lang} ${id}`).toContain(`id="${id}"`);
		}
	});

	it('both branches carry the same ids in the same order', () => {
		const ids = (side: string) => [...side.matchAll(/\bid="(guide-[^"]+)"/g)].map((m) => m[1]);
		expect(ids(branches.fr)).toEqual(ids(branches.en));
	});

	it.each(['en', 'fr'] as const)('%s: every in-page link lands on an id that exists', (lang) => {
		const ids = new Set([...branches[lang].matchAll(/\bid="(guide-[^"]+)"/g)].map((m) => m[1]));
		const links = [...branches[lang].matchAll(/href="#(guide-[^"]+)"/g)].map((m) => m[1]);
		expect(links.length).toBeGreaterThan(20);
		expect(links.filter((id) => !ids.has(id))).toEqual([]);
	});

	it('derives each parent and the foldable set from the tree', () => {
		const guideParents = outlineParents(GUIDE_OUTLINE);
		const folding = foldingIds(GUIDE_OUTLINE);
		expect(guideParents('guide-do-break')).toEqual(['guide-howdo', 'guide-do-underlay']);
		expect(guideParents('guide-grayson-intro')).toEqual(['guide-contributors', 'guide-grayson']);
		expect(guideParents('guide-how')).toEqual([]);
		expect(folding.has('guide-howdo')).toBe(true);
		expect(folding.has('guide-privacy')).toBe(false);
		// Start here's map is the first entry of Find your way around, and the opening leaves the menu.
		expect(guideParents('guide-start-map')).toEqual(['guide-howdo', 'guide-do-around']);
		expect(GUIDE_TOC.map((n) => n.id)).not.toContain('guide-start');
		expect(GUIDE_OUTLINE.map((n) => n.id)).toEqual([
			'guide-start', 'guide-quickstarts', 'guide-howdo', 'guide-reference', 'guide-how', 'guide-release',
			'guide-privacy', 'guide-contributors', 'guide-licences', 'guide-sources',
		]);
	});
});

describe('saved links to retired GUIDE anchors', () => {
	it('land, in one step, on a section the outline lists', () => {
		const listed = new Set(nodes.map((n) => n.id));
		for (const [from, to] of Object.entries(RENAMED_GUIDE_ANCHORS)) {
			expect(listed.has(to), `${from} → ${to}`).toBe(true);
			expect(RENAMED_GUIDE_ANCHORS[to], `${to} is itself retired`).toBeUndefined();
			expect(currentGuideAnchor(from)).toBe(to);
			expect(source, `${from} is retired, so no heading carries it`).not.toContain(`id="${from}"`);
		}
	});
});
