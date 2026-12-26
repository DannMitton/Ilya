/**
 * GUIDE's Licences paragraphs (closing polish lane). Step 6: the Fonts sentence names the four families Ilya now serves from its own
 * site (RATIFIED by Dann 2026-11-11 23:38). Each sentence is read from the rendered GUIDE, so what a singer reads is what is pinned.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { render } from 'svelte/server';
import GuideContent from './GuideContent.svelte';

const text = (language: 'en' | 'fr') =>
	render(GuideContent, { props: { language } }).body.replace(/<!--.*?-->/gs, '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');

describe('GUIDE, Licences: the Fonts sentence', () => {
	it('English names the four families after IPA Vowel Sans, the renamed subset of Lato (C6; RATIFIED by Dann 2026-12-14 02:11 UTC, EN and FR)', () => {
		expect(text('en')).toContain('; IPA Vowel Sans, a renamed subset of Lato, © 2011–2015 tyPoland Łukasz Dziedzic; Source Sans 3, © 2010–2020 Adobe; Source Serif 4, © 2014 The Source Serif 4 Project Authors; Noto Sans, © 2022 The Noto Project Authors; and Noto Serif, © 2022 The Noto Project Authors.');
	});
	it('French names the four families after IPA Vowel Sans, with « et » before the last', () => {
		expect(text('fr')).toContain('; IPA Vowel Sans, un sous-ensemble renommé de Lato, © 2011–2015 tyPoland Łukasz Dziedzic; Source Sans 3, © 2010–2020 Adobe; Source Serif 4, © 2014 The Source Serif 4 Project Authors; Noto Sans, © 2022 The Noto Project Authors; et Noto Serif, © 2022 The Noto Project Authors.');
	});
	it('keeps the rest of each sentence, the French no-break space before its colon included', () => {
		expect(text('en')).toContain('each licence text is distributed with the font files: Bravura, © 2015 Steinberg Media Technologies GmbH; Leland, © 2025 MuseScore BVBA; Finale Maestro, © 2021 MakeMusic, Inc.');
		expect(text('fr')).toContain('distribué avec les fichiers de police : Bravura, © 2015 Steinberg Media Technologies GmbH; Leland, © 2025 MuseScore BVBA; Finale Maestro, © 2021 MakeMusic, Inc.');
	});
});

/* Step 9b (RATIFIED by Dann 2026-11-11 23:02 EN, 23:03 FR): the Licences paragraph names the poem sources, before the LiederNet sentence. English takes ’ and “ ” as the
   section does; French takes a literal U+00A0 before the colon and inside the guillemets (Amendment 15). */
describe('GUIDE, Licences: the Texts paragraph names the poem sources', () => {
	const EN = 'The poems and arias in Ilya’s library are in the public domain. Each library card names the site its text was taken from and links to that text: Russian Wikisource, operalib.eu, Maxim Moshkov’s Library (az.lib.ru), the Fundamental Electronic Library “Russian Literature and Folklore” (feb-web.ru), the Russian Virtual Library (rvb.ru), and ilibrary.ru. Ilya thanks the volunteers and editors who keep these texts free to read.';
	const FR = 'Les poèmes et les airs de la bibliothèque d’Ilya appartiennent au domaine public. Chaque fiche de la bibliothèque nomme le site d’où provient son texte et renvoie à ce texte : Wikisource en russe, operalib.eu, la Bibliothèque de Maxime Mochkov (az.lib.ru), la Bibliothèque électronique fondamentale « Littérature et folklore russes » (feb-web.ru), la Bibliothèque virtuelle russe (rvb.ru) et ilibrary.ru. Ilya remercie les bénévoles et les éditeurs qui gardent ces textes en libre lecture.';
	it('English, at the start of the paragraph, before the LiederNet sentence', () => {
		expect(text('en')).toContain(`Texts. ${EN} Test texts were drawn from The LiederNet Archive`);
	});
	it('French, at the start of the paragraph, before the LiederNet sentence', () => {
		expect(text('fr')).toContain(`Textes. ${FR} Les textes d’essai proviennent du LiederNet Archive`);
	});
	it('puts Ilya in italics, and keeps the apostrophe of « d’Ilya » outside them', async () => {
		const raw = (await import('node:fs')).readFileSync(new URL('./GuideContent.svelte', import.meta.url), 'utf8');
		expect(raw).toContain('la bibliothèque d’<em>Ilya</em> appartiennent');
		expect(raw).toContain('in <em>Ilya</em>’s library');
		const frParagraph = raw.slice(raw.indexOf('<strong>Textes.</strong>'), raw.indexOf('Les textes d’essai proviennent du'));
		expect(frParagraph).not.toContain('&nbsp;'); // a literal U+00A0, not an entity
		expect(frParagraph).toContain('texte\u00a0: Wikisource');
	});
});

/* The licence notice (RATIFIED by Dann 2026-12-07 22:06 EN, 22:08 FR; brief-code-licence-notice-in-the-guide_r2, lane 116). The AGPL's Appropriate Legal
   Notices: the copyright, permission to share, the no-warranty statement, and how to view the licence and the source. Pinned whole, character for character,
   and followed directly by the paragraph's kept sentence. "version 3" takes a literal U+00A0 in both languages, never an entity. */
describe('GUIDE, Licences: the licence notice', () => {
	const NB = ' ';
	const GNU = 'https://www.gnu.org/licenses/agpl-3.0.html';
	const SRC = 'https://github.com/DannMitton/Ilya/tree/Shane';
	const EN = `<em>Ilya</em> is free and open source, © 2026 Dann Mitton. You may share and change it under the GNU Affero General Public License, version${NB}3 (<a href="${GNU}" target="_blank" rel="noopener">full text</a>, <a href="${SRC}" target="_blank" rel="noopener">source code</a>). It comes with no warranty. The name <em>Ilya</em> and its icon are not licensed under it.`;
	const FR = `<em>Ilya</em> est gratuit et à code ouvert, © 2026 Dann Mitton. Vous pouvez le partager et le modifier selon les termes de la licence publique générale GNU Affero, version${NB}3 (<a href="${GNU}" target="_blank" rel="noopener">texte intégral</a>, <a href="${SRC}" target="_blank" rel="noopener">code source</a>). Il est fourni sans aucune garantie. Le nom <em>Ilya</em> et son icône ne sont pas visés par cette licence.`;
	const plain = (s: string) => s.replace(/<[^>]+>/g, '');
	const raw = () => readFileSync(new URL('./GuideContent.svelte', import.meta.url), 'utf8');
	const count = (hay: string, needle: string) => hay.split(needle).length - 1;

	it('English reads the whole notice, then "It stands on the generosity"', () => {
		expect(text('en')).toContain(`${plain(EN)} It stands on the generosity`);
	});
	it('French reads the whole notice, then « Il repose sur la générosité »', () => {
		expect(text('fr')).toContain(`${plain(FR)} Il repose sur la générosité`);
	});
	it('the source carries each notice exactly once, markup and all, at the head of its paragraph', () => {
		const src = raw();
		expect(count(src, `<p>${EN} It stands on the generosity`)).toBe(1);
		expect(count(src, `<p>${FR} Il repose sur la générosité`)).toBe(1);
	});
	it('the old clause has left both languages', () => {
		const src = raw();
		for (const s of [src, text('en'), text('fr')]) {
			expect(s).not.toContain('and released under the GNU Affero');
			expect(s).not.toContain('et publié selon les termes');
		}
	});
	it('"version 3" takes a literal no-break space, and the paragraph uses no &nbsp;', () => {
		const src = raw();
		for (const head of ['<p><em>Ilya</em> is free and open source', '<p><em>Ilya</em> est gratuit et à code ouvert']) {
			const start = src.indexOf(head);
			const paragraph = src.slice(start, src.indexOf('</p>', start));
			expect(paragraph).toContain(`version${NB}3 (<a href=`);
			expect(paragraph).not.toContain('&nbsp;');
			expect(paragraph).not.toContain('\\u00a0');
		}
	});
	it('both links carry the exact addresses, in both languages', () => {
		for (const lang of ['en', 'fr'] as const) {
			const body = render(GuideContent, { props: { language: lang } }).body;
			expect(body).toContain(`<a href="${GNU}" target="_blank" rel="noopener">${lang === 'en' ? 'full text' : 'texte intégral'}</a>`);
			expect(body).toContain(`<a href="${SRC}" target="_blank" rel="noopener">${lang === 'en' ? 'source code' : 'code source'}</a>`);
		}
	});
});

/* C6, the release licence sweep (2026-12-14): pdf.js, webmscore, and Ilya's underlay model join the Software paragraph, and the paragraph ends on the
   served licence file. RATIFIED by Dann 2026-12-14 02:21 UTC, EN and FR, with « composants » (masculine) in the last French sentence. French takes a literal U+00A0 before the colon. */
describe('GUIDE, Licences: the Software paragraph names every reader and the licence file', () => {
	it('English', () => {
		const en = text('en');
		expect(en).toContain('A PDF score is opened by Mozilla’s pdf.js (Apache License 2.0), and a MuseScore file by webmscore, the LibreScore project’s build of MuseScore (GNU General Public License, version 3).');
		expect(en).toContain('Ilya’s own model for the words under the notes was trained from Tesseract’s Cyrillic model (Apache License 2.0).');
		expect(en).toContain('The licence text of every component above is gathered in one file: third-party licences.');
	});
	it('French', () => {
		const fr = text('fr');
		expect(fr).toContain('Une partition PDF est ouverte par pdf.js de Mozilla (licence Apache 2.0), et un fichier MuseScore par webmscore, la compilation de MuseScore du projet LibreScore (licence publique générale GNU, version 3).');
		expect(fr).toContain('le modèle propre d’Ilya pour les paroles sous les notes a été entraîné à partir du modèle cyrillique de Tesseract (licence Apache 2.0).');
		expect(fr).toContain('Le texte de la licence de chacun de ces composants est réuni dans un seul fichier\u00a0: licences des composants tiers.');
	});
	it('links the served file, which the build copies from static/licences/', () => {
		const raw = readFileSync(new URL('./GuideContent.svelte', import.meta.url), 'utf8');
		expect(raw.split('href="/licences/third-party.txt"').length - 1).toBe(2);
	});
});

/* RATIFIED by Dann 2026-12-26 08:14 UTC, EN and FR. The licence asks for no credit; Ilya gives it here and nowhere else. */
describe('GUIDE, Licences: the piano that plays the melody', () => {
	it('is credited between the fonts and the software', () => {
		expect(text('en')).toMatch(/The Noto Project Authors\.\s*Piano\. Steinway B grand piano, from the Versilian Community Sample Library \(CC0 1\.0\)\.\s*Software\./);
		expect(text('fr')).toMatch(/The Noto Project Authors\.\s*Piano\. Piano à queue Steinway B, tiré de la Versilian Community Sample Library \(CC0 1\.0\)\.\s*Logiciels\./);
	});
});
