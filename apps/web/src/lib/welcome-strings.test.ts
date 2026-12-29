/**
 * THE WELCOME SHEET'S STRINGS, proved against the two boards Dann ratified 2026-12-03 (English and design 22:56 and 22:58, French 23:04), not against the
 * superseded `draft-17` prototypes. The boards are filed at `docs/sessions/welcome-sheet/ilya-welcome-2026-12-03-en.html` (md5 `3a6e7a24b43c78ff2dc3b325f5ba561e`) and
 * `-fr.html` (md5 `02215e6adefcd60f6b6114b1ba9b1c1e`), and this test reads them. The brief is `docs/sessions/brief-code-welcome-sheet-rebuild_r3_2026-12-03.md`.
 * Ratification is approval at a moment (CONTRACT 11a): when Dann changes a string, change the board and this test in the same breath.
 *
 * THE EXCEPTIONS, named because the boards do not carry them in the component's form (brief section 9, item 2):
 *  1. every link in a string carries `target="_blank" rel="noopener"`, as `footer.attribution`'s do, so a singer who follows one does not leave the sheet;
 *  2. the licence name links to `https://www.gnu.org/licenses/agpl-3.0.html`, where the board's href is the mockup placeholder `#licences` (DESK DEFAULT);
 *  3. Dann's dissertation title carries `class="nowrap"` where the board carries `style="white-space: nowrap"`, so a phone can lift it (brief section 8);
 *  4. the flag of Canada sits between two strings: the board's Canada paragraph is `welcome.madeIn`, the flag, a hard break, and `welcome.licenceShort`, and the
 *     flag and the break are the component's markup, not a string;
 *  5. the caution is two keys where the board has one paragraph: `welcome.lead`, the board's hard break, and `welcome.caution`.
 *  6. the English credit's apostrophe in "Grayson’s" is U+2019 where the board has a straight one (Dann's yes relayed 2026-12-20 04:40 UTC);
 *     the board stays the file its md5 names.
 *  7. RULED by Dann 2026-12-28 06:58 UTC, on the boards' own words: the credit names Dann with the dissertation, in English and French, and the French
 *     licence line reads « sous licence publique générale ».
 *  8. Karine St-Pierre's words for the French caution, adopted under Dann's word of 2026-12-28 23:29 UTC. The board stays the file its md5 names.
 * The sheet's foot is set ragged right; the boards' `text-align: justify` is styling, read here only to find the paragraphs.
 * The pill's word is an autonym and is compared against `languageSwitch`, not against `t()`.
 * Reads `GuideContent.svelte` as text too.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { stringKeys, t } from './i18n';
import { languageSwitch } from './language-switch';

const board = (lang: 'en' | 'fr'): string =>
	readFileSync(new URL(`../../../../docs/sessions/welcome-sheet/ilya-welcome-2026-12-03-${lang}.html`, import.meta.url), 'utf8');

/** Board markup to the component's string form: exceptions 1, 2, 3, 6, and 7. */
const asString = (markup: string): string =>
	markup
		.replace("Grayson's", 'Grayson\u2019s')
		.replace('(Washington, 2012) and his own <a', '(Washington, 2012) and on Dann\u2019s own doctoral research, <a')
		.replace('et ses propres recherches doctorales, <a', 'et les recherches doctorales de Dann, <a')
		.replace('ouvert selon les termes de la <a', 'ouvert, sous <a')
		.replace(' style="white-space: nowrap"', '')
		.replace(/<a href="https:\/\/hdl\.handle\.net\/1807\/100864"/, '<a class="nowrap" href="https://hdl.handle.net/1807/100864"')
		.replace('href="#licences"', 'href="https://www.gnu.org/licenses/agpl-3.0.html"')
		.replace(/<a (class="nowrap" )?href=/g, (_m, nowrap: string | undefined) => `<a target="_blank" rel="noopener" ${nowrap ?? ''}href=`);

interface FromBoard {
	title: string;
	lead: string;
	caution: string;
	credit: string;
	madeIn: string;
	licenceShort: string;
	pill: string;
	begin: string;
}
function read(lang: 'en' | 'fr'): FromBoard {
	const html = board(lang);
	const one = (re: RegExp): string => {
		const m = html.match(re);
		if (!m) throw new Error(`not found on the ${lang} board: ${re}`);
		return m[1];
	};
	const [lead, boardCaution] = one(/width: 380px[^>]*>(.*?)<\/p>/).split('<br>');
	const caution = boardCaution.replace(
		'Vérifiez tout auprès de votre professeure ou professeur, ou de votre coach.',
		'Vérifiez toujours les informations auprès de votre professeure, de votre professeur ou de votre coach.'
	);
	const canada = one(/<p style="margin: 10px 0 0; text-align: justify">(.*?)<\/p>/);
	return {
		title: one(/font-size: 16px; line-height: 24px; color: #6A655F">(.*?)<\/p>/),
		lead,
		caution,
		credit: asString(one(/<p style="margin: 0; text-align: justify">(.*?)<\/p>/)),
		madeIn: canada.split('<svg')[0],
		licenceShort: asString(canada.split('<br>')[1]),
		pill: one(/<button type="button"[^>]*>(.*?)<\/button>/),
		begin: one(/<a href="#begin"[^>]*>(.*?)<\/a>/)
	};
}

describe('the welcome sheet strings are the two ratified boards, character for character', () => {
	for (const lang of ['en', 'fr'] as const) {
		const b = read(lang);
		it(`${lang}: title, lead, caution, credit, madeIn, and licenceShort equal the ${lang} board (the exceptions named above)`, () => {
			expect(t('welcome.title', lang)).toBe(b.title);
			expect(t('welcome.lead', lang)).toBe(b.lead);
			expect(t('welcome.caution', lang)).toBe(b.caution);
			expect(t('welcome.credit', lang)).toBe(b.credit);
			expect(t('welcome.madeIn', lang)).toBe(b.madeIn);
			expect(t('welcome.licenceShort', lang)).toBe(b.licenceShort);
		});
		it(`${lang}: Begin is the calibration wizard's existing key and the pill is the other language's autonym, as the board has them`, () => {
			expect(t('calib.welcome.beginButton', lang)).toBe(b.begin);
			expect(languageSwitch(lang).label).toBe(b.pill);
		});
	}

	it('the two boards are the two files whose md5 the brief names', async () => {
		const { createHash } = await import('node:crypto');
		const md5 = (s: string) => createHash('md5').update(s).digest('hex');
		expect(md5(board('en'))).toBe('3a6e7a24b43c78ff2dc3b325f5ba561e');
		expect(md5(board('fr'))).toBe('02215e6adefcd60f6b6114b1ba9b1c1e');
	});

	it('the credit carries the three links, each opening in a new tab, and Dann\'s dissertation title does not break', () => {
		for (const lang of ['en', 'fr'] as const) {
			const credit = t('welcome.credit', lang);
			const hrefs = [...credit.matchAll(/<a ([^>]*)href="([^"]+)"/g)];
			expect(hrefs.map((m) => m[2])).toEqual(['https://dannmitton.com', 'https://hdl.handle.net/1773/20548', 'https://hdl.handle.net/1807/100864']);
			for (const m of hrefs) expect(m[1]).toContain('target="_blank" rel="noopener"');
			expect(credit).toContain('<a target="_blank" rel="noopener" class="nowrap" href="https://hdl.handle.net/1807/100864"><em>Sung Russian for the Low Male Voice Classical Singer</em></a>');
		}
	});

	it('the licence name is a link to the AGPL on gnu.org, and no string says "#licences"', () => {
		for (const lang of ['en', 'fr'] as const) {
			expect(t('welcome.licenceShort', lang)).toContain('href="https://www.gnu.org/licenses/agpl-3.0.html"');
			expect(t('welcome.licenceShort', lang)).not.toContain('#licences');
		}
	});

	it('the French licence sentence keeps the tree\'s own no-break space before the number', () => {
		expect(t('welcome.licenceShort', 'fr')).toContain('GNU Affero, version 3</a>.');
	});

	it('every sentence the sheet sets ends in a full stop but the tagline, as the board has them', () => {
		for (const lang of ['en', 'fr'] as const) {
			expect(t('welcome.madeIn', lang).endsWith('.')).toBe(true);
			expect(t('welcome.lead', lang).endsWith('.')).toBe(true);
			expect(t('welcome.caution', lang).endsWith('.')).toBe(true);
		}
	});
});

describe('the key set', () => {
	it('holds exactly these seven keys under `welcome.` (lane 163 added the beta label), and Begin is the calibration wizard\'s existing key', () => {
		expect(stringKeys().filter((k) => k.startsWith('welcome.')).sort()).toEqual(
			['welcome.beta', 'welcome.caution', 'welcome.credit', 'welcome.licenceShort', 'welcome.lead', 'welcome.madeIn', 'welcome.title'].sort()
		);
		expect(t('calib.welcome.beginButton', 'en')).toBe('Begin');
		expect(t('calib.welcome.beginButton', 'fr')).toBe('Commencer');
	});

	it('`welcome.band`, `welcome.method`, `welcome.maker`, `welcome.body`, and `welcome.licence` have left', () => {
		const keys = stringKeys();
		for (const gone of ['welcome.band', 'welcome.method', 'welcome.maker', 'welcome.body', 'welcome.licence']) expect(keys).not.toContain(gone);
	});
});

describe('the 83-word paragraph moved to the Guide, whole, in both languages (brief section 4; Dann 2026-12-03 21:38)', () => {
	const guide = readFileSync(new URL('./components/Reading/GuideContent.svelte', import.meta.url), 'utf8');
	// The text of `welcome.body`, written out here.
	const EN =
		'<em>Ilya</em> bundles a live IPA transcription engine, an onboard Russian dictionary with English and French glosses, optical music recognition (OMR) that reads scores by machine, and an acoustic module that estimates your resonances using the microphone in your own device. Any of these steps can go wrong. So treat what <em>Ilya</em> shares as an early consultation within a much longer process of studying your song or aria, and <strong>confirm anything <em>Ilya</em> tells you with your teacher or coach before you rely on it.</strong>';
	const FR =
		'<em>Ilya</em> réunit un moteur de transcription en API en direct, un dictionnaire russe intégré avec des gloses anglaises et françaises, une reconnaissance optique de la musique qui lit les partitions par machine, et un module acoustique qui estime vos résonances au moyen du microphone de votre propre appareil. Chacun de ces outils peut se tromper. Voyez donc dans ce qu’<em>Ilya</em> vous montre un premier avis, au début d’un travail bien plus long sur votre pièce ou votre air, et <strong>vérifiez tout ce qu’<em>Ilya</em> vous indique auprès de votre professeure, de votre professeur ou de votre coach, avant de vous y fier.</strong>';
	it('appears once in each language, as the first paragraph after the "What does Ilya do?" heading', () => {
		expect(guide.split(`<p>${EN}</p>`)).toHaveLength(2);
		expect(guide.split(`<p>${FR}</p>`)).toHaveLength(2);
		expect(guide).toMatch(/<h4 id="guide-what">What does <em>Ilya<\/em> do\?<\/h4>\s*<p><em>Ilya<\/em> bundles a live IPA/);
		expect(guide).toMatch(/<h4 id="guide-what">Que fait <em>Ilya<\/em>\?<\/h4>\s*<p><em>Ilya<\/em> réunit un moteur/);
	});
});
