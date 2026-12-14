/**
 * QUEUE row 163 step 8 (Dann 2026-10-30 14:55): Learn opens as Guide does. Lane 136 (the GUIDE and LEARN style
 * refresh, ratified by Dann 2026-12-11 20:35 UTC) restyled both openings and kept the shared shape:
 *
 * - the tab's name as a visually hidden `<h1>`, first;
 * - then the opening screen, `section[data-screen]`, which holds a `chapter-band` with the opening's visually hidden
 *   `<h2>` (`learn-title`, `guide-start`) and the ratified deck. In the GUIDE that band is the one deep cobalt block
 *   (`band-jewel`) and its deck is the old deck's first sentence (brief r2, "GUIDE opening"); in LEARN it has no
 *   field (`band-open`) and its deck is unchanged.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render } from 'svelte/server';
import LearnContent from './LearnContent.svelte';
import GuideContent from './GuideContent.svelte';

const html = (C: typeof LearnContent | typeof GuideContent, language: 'en' | 'fr') => render(C, { props: { language } }).body.replace(/<!--.*?-->/gs, '');
const opening = (h: string) =>
	/^\s*(<h1[^>]*>.*?<\/h1>)\s*<section class="screen screen-home" data-screen="([^"]+)">\s*<div class="find-slot"><div class="reading-find[\s\S]*?<\/div><\/div><\/div>\s*(<div class="chapter-band[^"]*"[^>]*>.*?<\/div>\s*<\/div>)/s.exec(h);

describe('Learn opens as Guide does', () => {
	it.each([
		['en', 'LEARN', 'Russian Lyric Diction for Singers', "Grayson's rules for Russian lyric diction, taught so you can access Russian vocal literature on your own."],
		['fr', 'LEÇONS', 'La diction lyrique russe pour chanteuses et chanteurs', 'Les règles de Grayson pour la diction lyrique russe, enseignées pour que vous puissiez aborder par vous-même le répertoire vocal russe.'],
	] as const)('%s: a hidden <h1>, then the opening screen, whose band holds h2#learn-title and the ratified deck', (language, h1, title, deck) => {
		const m = opening(html(LearnContent, language));
		expect(m, 'the opening').not.toBeNull();
		expect(m![1]).toBe(`<h1 class="visually-hidden">${h1}</h1>`);
		expect(m![2]).toBe('learn-title');
		expect(m![3]).toContain('class="chapter-band band-learn band-open"');
		expect(m![3]).toContain(`<h2 id="learn-title" class="visually-hidden">${title}</h2>`);
		expect(m![3]).toContain(`<div class="band-deck">${deck}</div>`);
	});

	it.each([
		['en', '<em>Ilya</em> transcribes sung Russian, places it under the notes of your score, and shows how a song sits in a voice.'],
		['fr', '<em>Ilya</em> transcrit le russe chanté, le place sous les notes de votre partition et montre comment un chant se situe dans une voix.'],
	] as const)('%s: the GUIDE opens on one deep block holding the deck’s first sentence', (language, deck) => {
		const m = opening(html(GuideContent, language));
		expect(m, 'the opening').not.toBeNull();
		expect(m![1]).toBe('<h1 class="visually-hidden">Guide</h1>');
		expect(m![2]).toBe('guide-start');
		expect(m![3]).toContain('class="chapter-band band-guide band-jewel"');
		expect(m![3]).toContain(`<div class="band-deck">${deck}</div>`);
	});

	it('has the same shape as Guide’s opening', () => {
		const shape = (h: string) =>
			opening(h)![3].replace(/ class="chapter-band[^"]*"/, '').replace(/<h2[^>]*>.*?<\/h2>/s, '<h2/>').replace(/<div class="band-deck">.*?<\/div>/s, '<deck/>');
		expect(shape(html(LearnContent, 'en'))).toBe(shape(html(GuideContent, 'en')));
	});

	it('keeps exactly one learn-title, on the h2', () => {
		for (const language of ['en', 'fr'] as const) expect(html(LearnContent, language).match(/id="learn-title"/g)).toHaveLength(1);
	});

	it('is still read by the table of contents and the scroll-spy through that id', () => {
		const drawer = readFileSync(join(__dirname, '../Drawer/Drawer.svelte'), 'utf8');
		expect(drawer).toContain("data-heading-id=\"learn-title\"");
		expect(readFileSync(join(__dirname, '../../../routes/+page.svelte'), 'utf8')).toMatch(/learn-|startsWith\('learn/);
	});
});
