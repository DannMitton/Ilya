/**
 * ratified-lines.test.ts: Insights lines Dann rewrote on 2026-10-11 (`OPEN.md`,
 * 21:21 to 21:52), pinned character for character in both languages, the
 * apostrophes typographic (QUEUE row 78a).
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { hasString, t, tIfPresent, tOrEnglish } from '$lib/i18n';

describe('ratified Insights lines (row 78a)', () => {
	it('the frame line, English (21:21; the clause « from technique building to transposition options » dropped 2026-10-12 20:55, row 90)', () => {
		expect(t('insights.r2.frame', 'en')).toBe(
			'Ilya’s advice is drawn from the intersection of your voice as you calibrate and describe it, and the demands of the music you are investigating. Citations connect Ilya’s findings to specific voice pedagogy literature. Since a computer program cannot experience your actual singing, discuss anything Ilya suggests with your voice teacher.',
		);
	});
	it('the frame line, French (21:27; the clause « du travail technique aux options de transposition » dropped 2026-10-12 20:55, row 90)', () => {
		expect(t('insights.r2.frame', 'fr')).toBe(
			'Les conseils d’Ilya sont tirés de la rencontre entre votre voix, telle que vous la captez et la décrivez, et les exigences de la musique que vous étudiez. Des citations relient les constats d’Ilya à des passages précis de la littérature en pédagogie du chant. Comme un logiciel ne peut pas vous entendre chanter, discutez des suggestions d’Ilya avec votre professeure ou professeur de chant.',
		);
	});
	it('the teacher lines A (21:32) and C (21:34)', () => {
		expect(t('insights.r2.teacherA', 'en')).toBe('Discuss this approach with your voice teacher.');
		expect(t('insights.r2.teacherA', 'fr')).toBe('Discutez de cette approche lors de vos cours de chant.');
		// The plural, under an observation with a second paragraph of other approaches: RATIFIED by Dann 2026-11-04 09:34.
		expect(t('insights.r2.teacherA.many', 'en')).toBe('Discuss these approaches with your voice teacher.');
		expect(t('insights.r2.teacherA.many', 'fr')).toBe('Discutez de ces approches lors de vos cours de chant.');
		expect(t('insights.r2.teacherC', 'en')).toBe('Review these sources with your voice teacher, who can weigh in on which of them actually apply to your voice.');
		expect(t('insights.r2.teacherC', 'fr')).toBe(
			'Passez ces sources en revue avec votre professeure ou professeur de chant, qui pourra donner son avis sur celles qui s’appliquent effectivement à votre voix.',
		);
	});
	it('the sources heading (21:40 and 21:51) and the cycles line (21:52)', () => {
		expect(t('comment.tap', 'en')).toBe('Further reading');
		expect(t('comment.tap', 'fr')).toBe('Lectures complémentaires');
		expect(t('insights.r2.cycles', 'en')).toBe('Your vocal folds contact about {n} times as you sing this piece.');
		expect(t('insights.r2.cycles', 'fr')).toBe('Vos plis vocaux entrent en contact environ {n} fois pendant que vous chantez cette pièce.');
	});
});

/* QUEUE rows 90 and 94. The Guide keeps its prose in markup, not in i18n.ts, so
   these pins read GuideContent.svelte as source, as retired-names.test.ts does for the Guide's Fit check.
   Row 90 (a): two lines in the French conventions list, ratified 2026-10-12
   20:30. Row 94: the teacher-as-intermediary paragraph, ratified 2026-10-13
   23:11 (English) and 23:14 (French). U+2019 apostrophes, U+00A0 before French
   colons (written `&#160;` in the markup). */
describe('ratified Guide lines (rows 90 and 94)', () => {
	const guide = readFileSync(new URL('../components/Reading/GuideContent.svelte', import.meta.url), 'utf8');
	const a = guide.indexOf("{#if language === 'fr'}");
	const b = guide.indexOf('{:else}', a);
	const fr = guide.slice(a, b);
	const en = guide.slice(0, a) + guide.slice(b);
	const OQLF1 = 'https://vitrinelinguistique.oqlf.gouv.qc.ca/23991/';
	const OQLF3 = 'https://vitrinelinguistique.oqlf.gouv.qc.ca/23245/';

	it('row 90 (a), item 1: « le féminin en premier » and its source, in the Noms de personnes item', () => {
		expect(fr).toContain(
			`Le féminin en premier&#160;: l’<a href="${OQLF1}" target="_blank" rel="noopener">OQLF</a> laisse l’ordre libre et recommande de placer le masculin le plus près de l’adjectif qui s’accorde; <em>Ilya</em> place donc le féminin en premier.</li>`,
		);
		// Seated inside the existing item, after its own text.
		const li = fr.slice(fr.indexOf('<strong>Noms de personnes.</strong>'), fr.indexOf('</li>', fr.indexOf('<strong>Noms de personnes.</strong>')));
		expect(li).toContain('une formulation neutre le remplace. Le féminin en premier');
	});
	it('row 90 (a), item 3: Références, linked to the OQLF bibliographic notice, after Plis vocaux', () => {
		const line = `<li><strong>Références</strong>&#160;: selon la <a href="${OQLF3}" target="_blank" rel="noopener">notice bibliographique de l’OQLF</a> (lieu, éditeur, année).</li>`;
		expect(fr).toContain(line);
		expect(fr.indexOf('<strong>Plis vocaux.</strong>')).toBeLessThan(fr.indexOf(line));
		expect(fr.indexOf(line)).toBeLessThan(fr.indexOf('</ul>', fr.indexOf(line)));
	});
	it('row 90 (a) adds no English: the English Guide has no OQLF doublet link', () => {
		expect(en).not.toContain(OQLF1);
		expect(en).not.toContain(OQLF3);
	});
	it('row 94, English: the teacher paragraph sits directly after paragraph A', () => {
		const para =
			'<p><em>Ilya</em>’s advice gathers what a wide range of established singing voice pedagogy literature says about the conditions it finds in a piece and in your voice. Without a teacher in the conversation, that advice can mislead you, or not suit your voice. Bring anything <em>Ilya</em> offers about technique to your voice teacher. <em>Ilya</em> is made to work in partnership with a teacher’s informed ear.</p>';
		expect(en).toContain(para);
		const at = en.indexOf('equipping you with specific challenges to bring to your teacher.</p>');
		expect(at).toBeGreaterThan(0);
		expect(en.slice(at).replace(/\s+/g, ' ')).toContain('</p> ' + para);
	});
	it('row 94, French: the teacher paragraph sits directly after paragraph A', () => {
		const para =
			'<p>Les conseils d’<em>Ilya</em> rassemblent ce qu’un large éventail de la littérature établie en pédagogie du chant dit des conditions qu’il relève dans une pièce et dans votre voix. Sans le regard d’une professeure ou d’un professeur de chant, ces conseils peuvent vous induire en erreur ou ne pas convenir à votre voix. Discutez de tout ce qu’<em>Ilya</em> propose sur la technique avec votre professeure ou professeur de chant. <em>Ilya</em> est conçu pour travailler en partenariat avec l’oreille avertie d’une professeure ou d’un professeur.</p>';
		expect(fr).toContain(para);
		const at = fr.indexOf('des défis précis à aborder avec votre professeure ou professeur.</p>');
		expect(at).toBeGreaterThan(0);
		expect(fr.slice(at).replace(/\s+/g, ' ')).toContain('</p> ' + para);
	});
});

/* N.135 STAGE 3. Input's two views: the strings Dann ratified 2026-10-16 01:18
   (`OPEN.md`, "N.135 STAGE 3", item 14) and the rest of them between 19:54 and
   20:11 the same day (the Lyrics placeholder, the French of three lines, the
   replace question), in both languages, pinned character for character so a
   later edit cannot move them unseen. The French colon carries the file's
   no-break space; the apostrophe in « s’affichent » is U+2019. */
describe('ratified Input view lines (N.135 stage 3)', () => {
	const LINES: Record<string, [string, string]> = {
		'intake.view.poem': ['Poem', 'Poème'],
		'intake.view.lyrics': ['Lyrics', 'Paroles'],
		'intake.view.poemLine': [
			'You’re editing the published poem in this box. To change the words you sing, toggle to LYRICS at its top right.',
			'Vous modifiez le poème publié dans ce cadre. Pour changer les paroles que vous chantez, passez à PAROLES, en haut à droite du cadre.',
		],
		'intake.view.lyricsLine': [
			'The words as sung, as the score sets them. Coloured words differ from the poem: a repeat, a change, or an addition.',
			'Les paroles telles que chantées, comme la partition les place. Les mots en couleur diffèrent du poème : une reprise, un changement ou un ajout.',
		],
		'intake.view.omittedLine': [
			'Greyed words are in the poem but not in LYRICS.',
			'Les mots grisés figurent dans le poème, mais pas dans le champ PAROLES.',
		],
		'intake.view.landedLyrics': [
			'Your score supplied the words in LYRICS. Add the whole published poem here to see where the song departs from it.',
			'Votre partition a fourni les paroles du champ PAROLES. Ajoutez ici le poème publié en entier pour voir où la mise en musique s\u2019en écarte.',
		],
		'intake.view.landedPoem': [
			'Ilya extracted the poem in your file, and put it in POEM.',
			'Ilya a extrait le poème de votre fichier et l’a placé dans POÈME.',
		],
		'input.watermarkLyrics': ['lyrics', 'paroles'],
		'intake.placeholderLyrics': [
			'Your score\'s sung words appear here. You can also paste or type them.',
			'Les paroles chantées de votre partition s\u2019affichent ici. Vous pouvez aussi les coller ou les saisir.',
		],
		'intake.poemReplace.title': ['Replace the poem?', 'Remplacer le poème?'],
		'intake.poemReplace.body': [
			'Ilya found a poem in your file, but you already have one in POEM. If you replace it, Ilya can’t bring the old one back. To save a copy first, please choose Keep the poem, copy it, then add your file again.',
			'Ilya a trouvé un poème dans votre fichier, mais vous en avez déjà un dans POÈME. Si vous le remplacez, Ilya ne pourra pas rétablir l’ancien. Pour en garder d’abord une copie, veuillez choisir Conserver le poème, le copier, puis ajouter de nouveau votre fichier.',
		],
		'intake.poemReplace.replace': ['Replace the poem', 'Remplacer le poème'],
		'intake.poemReplace.keep': ['Keep the poem', 'Conserver le poème'],
		'intake.placeholder': ['Paste, type, or drop the published poem here.', 'Collez, saisissez ou déposez ici le poème publié.'],
	};
	for (const [key, [en, fr]] of Object.entries(LINES)) {
		it(`${key}, both languages`, () => {
			expect(t(key, 'en')).toBe(en);
			expect(t(key, 'fr')).toBe(fr);
		});
	}
	it('tIfPresent and tOrEnglish still fall back for a key that lacks a language, and read the French where it exists', () => {
		expect(tIfPresent('intake.placeholderLyrics', 'fr')).toBe(t('intake.placeholderLyrics', 'fr'));
		expect(tOrEnglish('intake.poemReplace.title', 'fr')).toBe('Remplacer le poème?');
		expect(tIfPresent('no.such.key', 'fr')).toBe('');
		expect(tOrEnglish('no.such.key', 'fr')).toBe('[MISSING: no.such.key]');
	});
});

/* The first page's Score (Dann 2026-12-29 18:14 UTC: "yes to Scores three lines as you propose"). */
describe('ratified lines of INPUT after the first page’s Score', () => {
	const LINES: Record<string, [string, string]> = {
		'intake.score.placeholder': ['Add your score here: a PDF, a photo, or a MusicXML file.', 'Ajoutez ici votre partition\u00a0: un PDF, une photo ou un fichier MusicXML.'],
		'intake.score.caption': ['Drop it in this box, or choose a file.', 'Déposez-la dans ce cadre, ou choisissez un fichier.'],
		'intake.score.captionPhone': ['To add it, choose a file.', 'Pour l’ajouter, choisissez un fichier.'],
	};
	it('both languages, each with its link inside', () => {
		for (const [key, [en, fr]] of Object.entries(LINES)) expect([t(key, 'en'), t(key, 'fr')], key).toEqual([en, fr]);
		for (const lang of ['en', 'fr'] as const) for (const key of ['intake.score.caption', 'intake.score.captionPhone']) expect(t(key, lang)).toContain(t('intake.score.captionLink', lang));
	});
	it('the Poem line names LYRICS as the toggle does, so its link is found', () => {
		for (const lang of ['en', 'fr'] as const) expect(t('intake.view.poemLine', lang)).toContain(t('intake.view.lyrics', lang).toUpperCase());
	});
});

/* VOICE's opening (Dann 2026-12-29 18:08 UTC: "yes the table is fine"). */
it('ratified lines of VOICE’s opening, both languages', () => {
	const LINES: Record<string, [string, string]> = {
		'opening.listen': ['Listen', 'Écoutez'],
		'opening.fry': ['Vocal fry', 'Friture vocale'],
		'opening.fryIs': ['A gentle, creaky sound, easy on the voice.', 'Un son doux et grésillant, sans effort pour la voix.'], // Ruled 2026-12-30 02:22 UTC
		'opening.turn': ['Your turn', 'À vous'],
		'opening.turnHow': ['Make your voice creak, like an old door opening slowly.', 'Faites grincer votre voix, comme une vieille porte qui s’ouvre lentement.'], // Ruled 2026-12-30 01:52 UTC
		'opening.turnKept': ['Ilya measures the fry, then erases the sound on your device.', 'Ilya mesure la friture, puis efface le son sur votre appareil.'],
		'opening.seven': ['Seven vowels', 'Sept voyelles'],
		'opening.sevenHow': ['Record them in one sitting, about 20 seconds each.', 'Captez-les en une seule séance, environ 20 secondes chacune.'], // Ruled with 15; 20 approved with the screen, 2026-12-30 01:45 UTC
	};
	for (const [key, [en, fr]] of Object.entries(LINES)) expect([t(key, 'en'), t(key, 'fr')], key).toEqual([en, fr]);
});

/* QUEUE row 123. Two sentences in the Guide's `guide-witnesses` paragraph, ratified by Dann
   2026-10-19 21:09 (both languages). The pins are written with escapes so a copy that loses a
   character fails them:   is the no-break space before the French colon, and ɡ is the
   IPA script g in [ɡ] (U+0261, the character the engine writes), not the Latin g (U+0067). */
describe('ratified Guide lines (row 123)', () => {
	const guide = readFileSync(new URL('../components/Reading/GuideContent.svelte', import.meta.url), 'utf8');
	const a = guide.indexOf("{#if language === 'fr'}");
	const b = guide.indexOf('{:else}', a);
	const decode = (s: string): string => s.replace(/&#160;/g, ' ');
	const fr = decode(guide.slice(a, b));
	const en = decode(guide.slice(0, a) + guide.slice(b));

	it('English: why a rest keeps «так» sounding [k], between the two sentences it follows and precedes', () => {
		expect(en).toContain(
			'and the sound of a sung word depends on the words beside it. Grayson (p. 248) holds that punctuation and the implied phrase, a place where a speaker could pause, are boundaries that no assimilation crosses, not even voicing. <em>Ilya</em> treats a rest in the vocal line as such a pause: where a score sets a rest between <em>так</em> and <em>засыпаю</em>, <em>так</em> keeps its [k]; sung straight on, it takes [ɡ] before the [z]. To review the authoritative poem',
		);
	});
	it('French: the same, with U+2019 apostrophes and a no-break space before the colon', () => {
		expect(fr).toContain(
			'et le son d’un mot chanté dépend des mots qui l’entourent. Selon Grayson (p. 248), la ponctuation et la phrase implicite, là où l’on pourrait marquer une pause, sont des frontières que ne franchit aucune assimilation, pas même celle du voisement. <em>Ilya</em> traite un silence dans la ligne vocale comme une telle pause : là où une partition place un silence entre <em>так</em> et <em>засыпаю</em>, <em>так</em> garde son [k]; chanté sans interruption, il prend [ɡ] devant le [z]. Pour consulter à tout moment',
		);
	});
	/* ROW 172, ratified by Dann 2026-11-05 08:10 (he changed "shows" / « affiche » to "transcribes" / « transcrit »): the last
	   two sentences of the same paragraph. They check the words and the characters (the no-break space before the French
	   colon, U+00A0, the OQLF rule). If the Guide drifts back to the old pair (« l’onglet Texte ») the singer is told to
	   use a control the app no longer has. They relate to `text.source.*` (the line above TEXT) the sentence names. */
	it('English: the poem is reviewed through INPUT, and TEXT transcribes it', () => {
		expect(en).toContain(
			'To review the authoritative poem itself anytime, choose POEM in INPUT: TEXT then transcribes the whole poem as published, including any words that are not in LYRICS, and says so in a line above the page. Choose LYRICS in INPUT to return.',
		);
	});
	it('French: the same, with a no-break space before the colon', () => {
		expect(fr).toContain(
			'Pour consulter à tout moment le poème qui fait autorité, choisissez POÈME dans ENTRÉE : TEXTE transcrit alors le poème entier tel que publié, y compris les mots qui ne figurent pas dans le champ PAROLES, et le signale par une ligne au-dessus de la page. Choisissez PAROLES dans ENTRÉE pour revenir.',
		);
		expect(fr).not.toContain('l’onglet Texte');
	});
});

/* QUEUE row 159. The Guide's HEIC licence and patent sentences, ratified by Dann 2026-10-28 15:28 (`docs/sessions/ratified-guide-heic-licences_2026-10-28.md`),
   in the Software paragraph of the Licences section, after the onnxruntime-web and OpenCV.js sentence and before the Svelte sentence.
   They check the words, the U+2019 apostrophes, and the placement (between those two sentences). If the Guide drifts, a singer reads
   an attribution or a patent notice Dann did not ratify, which is a licence failure and not a style one. Both languages are in the one file,
   so this pin reads the file whole and finds each sentence by what surrounds it. It relates to the Guide's other ratified lines above (row 123). */
describe('ratified Guide lines (row 159, HEIC licences and patents)', () => {
	const guide = readFileSync(new URL('../components/Reading/GuideContent.svelte', import.meta.url), 'utf8');
	it('English: libheif, libde265, libheif-js, LGPL 3, and the HEVC patent pools, between the OpenCV.js and Svelte sentences', () => {
		expect(guide).toContain(
			'OpenCV.js (Apache License 2.0). A photograph in Apple’s HEIC format is opened by libheif (© 2017–2020 struktur AG; © 2017–2025 Dirk Farin), with the libde265 HEVC decoder (© 2013–2014 struktur AG, Dirk Farin, and the openHEVC contributors), in Kiril Vatev’s libheif-js build; all are released under the GNU Lesser General Public License, version 3. HEVC, the compression inside a HEIC photograph, is covered by patents that their holders license through patent pools, among them Access Advance’s HEVC Advance pool; <em>Ilya</em> uses HEVC only to decode a photograph the singer chooses, and holds no licence from these pools. The interface is built',
		);
	});
	it('French: the same, between the OpenCV.js and Svelte sentences', () => {
		expect(guide).toContain(
			'OpenCV.js (licence Apache 2.0). Une photographie au format HEIC d’Apple est ouverte par libheif (© 2017–2020 struktur AG; © 2017–2025 Dirk Farin), avec le décodeur HEVC libde265 (© 2013–2014 struktur AG, Dirk Farin, et les contributrices et contributeurs d’openHEVC), dans la compilation libheif-js de Kiril Vatev; tous sont publiés sous la licence publique générale limitée GNU, version 3. Le HEVC, la compression contenue dans une photographie HEIC, est couvert par des brevets que leurs titulaires concèdent sous licence par l’intermédiaire de groupements de brevets, dont le groupement HEVC Advance d’Access Advance; <em>Ilya</em> n’utilise le HEVC que pour décoder une photographie choisie par la chanteuse ou le chanteur, et ne détient aucune licence de ces groupements. L’interface est construite',
		);
	});
});

/* INTEGRATION STEP 8b (strings ratified by Dann 2026-11-09 14:19 to 14:24, when scan words shipped to colleagues as a preview). The two scan
   banners that said Ilya does not read printed words are replaced: `upload.banner.reader` (a scan's synthesis, to check) and
   `upload.banner.noLyricsScan` (no words read at all). They check all four texts character by character: U+2019 apostrophes, no
   space before the French semicolon. WHEN THEY FAIL: a singer is told again that Ilya does not read printed words, or reads text
   Dann did not ratify. They relate to `no-lyrics-notice.test.ts` (which pins the same strings from the banner's side) and to the
   partly-read strings, which stay as ratified and are pinned in `scan-notice.test.ts`. */
describe('ratified scan banners (step 8b)', () => {
	it('upload.banner.reader, English and French', () => {
		expect(t('upload.banner.reader', 'en')).toBe(
			'This score is Ilya’s synthesis from an image (scan or photograph). The optical recognition of musical notes and printed text is imperfect, so you should check Ilya’s reading against your original source. You may rectify any errors through the Loupe’s CORRECTIONS pane.',
		);
		expect(t('upload.banner.reader', 'fr')).toBe(
			'Ilya a transcrit cette partition à partir d’une image (numérisation ou photo). La reconnaissance optique des notes de musique et du texte imprimé est imparfaite; vérifiez donc la lecture d’Ilya sur votre source originale. Vous pouvez corriger toute erreur dans le volet CORRECTIONS de la loupe.',
		);
	});
	it('upload.banner.noLyricsScan, English and French', () => {
		expect(t('upload.banner.noLyricsScan', 'en')).toBe(
			'Ilya read the notes, but not the lyrics underneath. Paste the poem into POEM, and Ilya places its words under the notes. To move a syllable, use the Loupe’s SYLLABLES controls.',
		);
		expect(t('upload.banner.noLyricsScan', 'fr')).toBe(
			'Ilya a lu les notes, mais pas les paroles en dessous. Collez le poème dans le champ POÈME, et Ilya en placera les mots sous les notes. Pour déplacer une syllabe, utilisez les commandes SYLLABES de la loupe.',
		);
	});
	it('has no space before a French semicolon, and uses U+2019', () => {
		for (const key of ['upload.banner.reader', 'upload.banner.noLyricsScan'] as const) {
			expect(t(key, 'fr')).not.toMatch(/[\u00a0 ];/);
			expect(t(key, 'fr')).not.toContain("'");
			expect(t(key, 'en')).not.toContain("'");
		}
	});
});

/* INTEGRATION STEP 11c (Dann 2026-11-09 20:12). The Inspector's line for the г of мягк-, лёгк-, легк-: `lexical-gk:г` in `data/blurb-composer.json`,
   Grayson 2012 p. 240 alone. It checks the data file's two sentences character by character (U+2019 apostrophes, U+00A0 before the French
   colon, «л» U+043B) and the citation. WHEN IT FAILS: the Inspector says something Dann did not ratify. It relates to the blurb package's own
   `lexical-gk.test.ts`, which pins what the composer prints. */
describe('ratified blurb line for мягк-, лёгк- (step 11c)', () => {
	const data = JSON.parse(readFileSync(new URL('../../../../../data/blurb-composer.json', import.meta.url), 'utf8'));
	const p = data.processes['lexical-gk:г'];
	it('English and French, exactly', () => {
		expect(p.en.template).toBe('Within a word, ⟨г⟩ before ⟨к⟩ is read [x], or [xʲ] before a soft [kʲ]: Grayson’s мягко/мягкий rule, found in a few very common words such as мягкий and лёгкий.');
		expect(p.fr.template).toBe('À l’intérieur d’un mot, ⟨г⟩ devant ⟨к⟩ se prononce [x], ou [xʲ] devant un [kʲ] palatalisé\u00a0: c’est la règle мягко/мягкий de Grayson, propre à quelques mots très courants comme мягкий et лёгкий.');
	});
	it('cites p. 240 alone, and the Cyrillic is Cyrillic', () => {
		expect(p.en.citation).toBe('p. 240');
		expect(p.fr.citation).toBe('p. 240');
		expect('\u043b').toBe('л');
		for (const w of ['мягко', 'мягкий', 'лёгкий']) for (const c of w) expect(c.charCodeAt(0)).toBeGreaterThanOrEqual(0x400);
		expect(p.en.template).toContain('л\u0451гкий'.replace('\u0451', 'ё'));
	});
});

/* N.194 (QUEUE row 152), the Loupe's break button. The expected strings are copied from the brief
   (`brief-code-n194-loupe-break-button_r5_2026-10-25.md`), not read back out of `i18n.ts`: the pill's labels,
   ruled by Dann 2026-10-21 13:42; the undo sentences, ratified 2026-10-21 20:30; the reason under an off pill,
   ruled 2026-10-26 14:56 and ratified 14:57. */
describe('the plural of the Loupe undo sentence (lane 132, grammar agreement)', () => {
	it('placements cleared, English and French', () => {
		expect(t('loupe.undo.cleared', 'en')).toBe('placements cleared');
		expect(t('loupe.undo.cleared', 'fr')).toBe('placements retirés');
	});
});

describe('ratified break-button lines (N.194)', () => {
	it('the pill, English and French', () => {
		expect(t('loupe.place.breakAfter', 'en')).toBe('Break after this word');
		expect(t('loupe.place.breakAfter', 'fr')).toBe('Frontière après ce mot');
		expect(t('loupe.place.breakRemove', 'en')).toBe('Remove break');
		expect(t('loupe.place.breakRemove', 'fr')).toBe('Retirer la frontière');
	});
	it('the undo sentences, English and French', () => {
		expect(t('loupe.undo.breakPlaced', 'en')).toBe('break placed');
		expect(t('loupe.undo.breakPlaced', 'fr')).toBe('frontière placée');
		expect(t('loupe.undo.breakRemoved', 'en')).toBe('break removed');
		expect(t('loupe.undo.breakRemoved', 'fr')).toBe('frontière retirée');
	});
	it('the reason under an off pill, English and French', () => {
		expect(t('loupe.place.breakImplied', 'en')).toBe('A break is already implied here.');
		expect(t('loupe.place.breakImplied', 'fr')).toBe('Une frontière est déjà implicite ici.');
	});
	it('all five are present in both languages, and the French differs from the English', () => {
		for (const key of ['loupe.place.breakAfter', 'loupe.place.breakRemove', 'loupe.place.breakImplied', 'loupe.undo.breakPlaced', 'loupe.undo.breakRemoved']) {
			expect([hasString(key, 'en'), hasString(key, 'fr')], key).toEqual([true, true]);
			expect(t(key, 'fr'), key).not.toContain('[MISSING');
			expect(t(key, 'fr'), key).not.toBe(t(key, 'en'));
		}
	});
});

/* QUEUE row 113. The HEIC refusal, ratified by Dann 2026-10-27 23:30. It fires only where the HEIC
   decoder fails (a damaged file, a shape it does not know, or its files could not be fetched). The
   French apostrophes are U+2019. */
describe('ratified HEIC refusal (row 113)', () => {
	it('English', () => {
		expect(t('upload.err.imageHeic', 'en')).toBe(
			'Ilya could not open this iPhone photo. On a Mac, open the photo in Preview and choose File, then Export, then JPEG, and try again.',
		);
	});
	it('French, with the typographic apostrophe by code point', () => {
		const fr = t('upload.err.imageHeic', 'fr');
		expect(fr).toBe(
			'Ilya n\u2019a pas pu ouvrir cette photo d\u2019iPhone. Sur un Mac, ouvrez la photo dans Aperçu et choisissez Fichier, puis Exporter, puis JPEG, et réessayez.',
		);
		expect([...fr].filter((c) => c === '\u2019')).toHaveLength(2);
		expect(fr).not.toContain("'");
	});
});

/* ROW 181 step 6: the middle sentence was replaced by Dann's ratification of 2026-11-04 14:33 and 14:34 (strings-row181_r1_2026-11-04.md, items 9 and 10); the first and last sentences stand as ratified below.
   N.135 stage 2b, brief r5 step 2. The banner for a scan whose printed words were read on some
   systems and not others, ratified by Dann 2026-10-28 23:12 (ranges, EN and FR) and 2026-10-29 00:00
   (the single bar; the first sentence's end only). The slots are {bars} and {bar}; the words in them
   are `barsText` (lib/score/bar-ranges.ts), pinned in score/scan-notice.test.ts. The apostrophes
   are U+2019, as in the rest of i18n.ts (DESK DEFAULT; the ratified file wrote U+0027). */
describe('ratified banner for a scan read in part (brief r5 step 2)', () => {
	it('ranges, English', () => {
		expect(t('upload.banner.wordsPartlyRead', 'en')).toBe(
			'Ilya’s reading of printed words is still imperfect; it could not read the words in bars {bars}. Choose a bar to see your score’s print there and fill the missing words. Check every word against your score.',
		);
	});
	it('ranges, French', () => {
		expect(t('upload.banner.wordsPartlyRead', 'fr')).toBe(
			'Ilya lit encore imparfaitement les paroles imprimées et n’a pas pu lire celles des mesures {bars}. Choisissez une mesure pour la voir telle qu’imprimée et compléter les paroles manquantes. Vérifiez chaque mot sur votre partition.',
		);
	});
	it('one bar, English', () => {
		expect(t('upload.banner.wordsPartlyReadOne', 'en')).toBe(
			'Ilya’s reading of printed words is still imperfect; it could not read the words in bar {bar}. Choose the bar to see your score’s print there and fill the missing words. Check every word against your score.',
		);
	});
	it('one bar, French', () => {
		expect(t('upload.banner.wordsPartlyReadOne', 'fr')).toBe(
			'Ilya lit encore imparfaitement les paroles imprimées et n’a pas pu lire celles de la mesure {bar}. Choisissez la mesure pour la voir telle qu’imprimée et compléter les paroles manquantes. Vérifiez chaque mot sur votre partition.',
		);
	});
	it('writes every apostrophe as U+2019 and no em-dash', () => {
		for (const key of ['upload.banner.wordsPartlyRead', 'upload.banner.wordsPartlyReadOne']) {
			for (const lang of ['en', 'fr'] as const) {
				expect(t(key, lang), `${key} ${lang}`).not.toContain("'");
				expect(t(key, lang), `${key} ${lang}`).not.toContain('—');
			}
		}
	});
});

/* ROW 97, moved here by consistency batch 2, step 4 from the retired-name guard (which now reads names.ts
   and keeps its own file for that). The three ratified passages A, B, and C of the Guide and the forecast
   heading are pinned from source, as the rows above pin the other Guide lines. A ratified string changes
   with its pin (CONTRACT.md section 1 item 11a): row 171 changes the forecast heading and this pin together. Lane 132 (2026-12-10) seats
   Dann's fix 4 (RATIFIED 03:22 UTC): the pane's name in capitals, as the app writes it. */
const guideSource = readFileSync(new URL('../components/Reading/GuideContent.svelte', import.meta.url), 'utf8');
const guideFrStart = guideSource.indexOf("{#if language === 'fr'}");
const guideFrEnd = guideSource.indexOf('{:else}', guideFrStart);
const branches = {
	fr: guideSource.slice(guideFrStart, guideFrEnd),
	en: guideSource.slice(0, guideFrStart) + guideSource.slice(guideFrEnd),
};

describe('row 97: the forecast heading', () => {
	it('the Guide heading for the forecast reads as ruled, in both languages, and keeps its id', () => {
		expect(branches.en).toContain('<h4 id="guide-markup-forecast">What INSIGHTS forecasts</h4>');
		expect(branches.fr).toContain('<h4 id="guide-markup-forecast">Ce que prévoient les REMARQUES</h4>');
		expect(guideSource).not.toContain('it does not declare');
		expect(guideSource).not.toContain('ils ne déclarent pas');
	});
});

/* The three ratified passages (docs/sessions/ratified-guide-abc_2026-10-14.md,
   ratified by Dann 2026-10-14 21:40), pinned by their opening and closing words
   as the Guide writes them: U+2019 apostrophes, U+00A0 before French colons. A's opening is the 2026-12-25 one (wording open to change). */
describe('row 97: the three ratified Guide passages are seated', () => {
	const pins: Array<[string, 'en' | 'fr', string]> = [
		['A', 'en', 'INSIGHTS forecasts what a song is likely to ask of your voice'],
		['A', 'en', 'equipping you with specific challenges to bring to your teacher.</p>'],
		['A', 'fr', 'Les REMARQUES prévoient ce qu’une pièce demandera sans doute à votre voix'],
		['A', 'fr', 'comment la pièce se situe par rapport à votre <em>zona di passaggio</em>'],
		['A', 'fr', 'des défis précis à aborder avec votre professeure ou professeur.</p>'],
		['B', 'en', 'MELODY draws its notation conventions from Mitton (2020, Appendices B and C).'],
		['B', 'en', 'The text underlay offers the same IPA values imported from TEXT that correspond with the Cyrillic lyrics.</p>'],
		['B', 'fr', 'Le CHANT tire ses conventions de notation de Mitton (2020, annexes B et C).'],
		['B', 'fr', 'Sous la portée, le texte reprend les mêmes valeurs API, importées du TEXTE, en regard des paroles cyrilliques.</p>'],
		['C', 'en', '<em>Ilya</em>’s main phonological authority, used with Grayson’s generous consent. MELODY and INSIGHTS implement an open and close timbre markup'],
		['C', 'en', 'an <em>f</em><sub>R1</sub>/<em>f</em><sub>o</sub> crossing analysis, and sung-vowel modification advice.</p>'],
		['C', 'fr', 'principale autorité phonologique d’<em>Ilya</em>, utilisée avec le généreux consentement de Grayson. Le CHANT et les REMARQUES mettent en œuvre'],
		['C', 'fr', 'des croisements <em>f</em><sub>R1</sub>/<em>f</em><sub>o</sub> et des conseils de modification vocalique.</p>']
	];
	it.each(pins)('passage %s (%s) carries %#', (_p, lang, text) => {
		expect(branches[lang]).toContain(text);
	});
	it('the French colons in A and B take U+00A0 before them', () => {
		expect(branches.fr).toContain('demandera sans doute à votre voix\u00A0: où le timbre');
		expect(branches.fr).toContain('a un sens\u00A0: vers le bas');
		expect(branches.fr).toContain('pour certaines voix\u00A0: <em>Ilya</em> les calcule');
	});
	it('the struck attribution is gone from C', () => {
		for (const lang of ['en', 'fr'] as const) {
			const para = branches[lang].match(/<p><strong>(?:Scholarship|Recherche savante)\.<\/strong>[^\n]*<\/p>/)?.[0] ?? '';
			expect(para.length, lang).toBeGreaterThan(200);
			expect(para, lang).not.toContain('Sung Russian');
		}
	});
});

/* QUEUE row 166. The strings Dann ratified 2026-11-10, 12:54 to 12:59 (the lede was cut to its first sentence at 12:56). Every French colon is
   preceded by a no-break space (U+00A0), and the apostrophes are typographic where one occurs. */
describe('row 166: the six ratified placeholder strings', () => {
	it('the lede: its first sentence only, EN and FR', () => {
		expect(t('insights.generic.lede', 'en')).toBe('INSIGHTS is using research-based values for a {voiceType} voice, not your own samples. Sample the seven core vowels in vocal fry, in VOICE, to make these findings yours.');
		expect(t('insights.generic.lede', 'fr')).toBe('Les REMARQUES utilisent des valeurs fondées sur la recherche pour le type de voix {voiceType}, et non vos propres échantillons. Échantillonnez les sept voyelles de base en friture vocale, dans VOIX, pour que ces constats deviennent les vôtres.');
	});
	it('the MELODY subtitle for a placeholder voice', () => {
		expect(t('profile.subtitlePlaceholder', 'en')).toBe('Resonance profile: research-based values for a {voiceType} voice. These are not yet your personal resonances.');
		expect(t('profile.subtitlePlaceholder', 'fr')).toBe('Profil de résonances\u00a0: des valeurs fondées sur la recherche pour le type de voix {voiceType}. Ce ne sont pas encore vos résonances personnelles.');
	});
	it('the vowel chart\u2019s caption for a placeholder page, EN and FR (closing polish lane, step 2; Dann 2026-11-11 13:23)', () => {
		expect(t('insights.r2.vowels.against.generic', 'en')).toBe('where each vowel changes timbre in a {voiceType} voice');
		expect(t('insights.r2.vowels.against.generic', 'fr')).toBe('où chaque voyelle change de timbre pour le type de voix {voiceType}');
	});
	it('the no-score page: the ratified ask, and the two method lines (N.203 sheet lines 27 to 29, RATIFIED 2026-11-16; the ask reworded by Dann 2026-11-19 09:17, lane 78)', () => {
		expect(t('insights.silence.noScore', 'en')).toBe('Add a score in INPUT to begin.');
		expect(t('insights.silence.noScore', 'fr')).toBe('Ajoutez une partition dans ENTRÉE pour commencer.');
		expect(t('insights.method.noScore.samples', 'en')).toBe('Method: from your resonance profile, measured in VOICE.');
		expect(t('insights.method.noScore.samples', 'fr')).toBe('Méthode\u00a0: à partir de votre profil de résonances, mesuré dans VOIX.');
		// RATIFIED by Dann 2026-11-19 12:01 (QUEUE row 167): it no longer says "your voice type", since a contralto's placeholders are a mezzo-soprano's.
		expect(t('insights.method.noScore.generic', 'en')).toBe('Method: drawn from research-based values for the voice type you chose (Bozeman 2021; Mitton 2020), until you sample the seven core vowels in vocal fry, in VOICE.');
		expect(t('insights.method.noScore.generic', 'fr')).toBe('Méthode\u00a0: tiré de valeurs fondées sur la recherche pour le type de voix que vous avez choisi (Bozeman 2021; Mitton 2020), jusqu’à ce que vous échantillonniez les sept voyelles de base en friture vocale, dans VOIX.');
		// RETIRED by lane 78: `insights.method.noScore.none` (Dann 2026-11-16 01:28). The companion's table gives the page with no voice and no score both asks and NOTES none.
		expect(t('insights.method.noScore.none', 'en')).toBe('[MISSING: insights.method.noScore.none]');
	});
	it('the method lines: the two placeholder forms, and "including repeats" in the two calibrated forms (French unchanged)', () => {
		// RATIFIED by Dann 2026-11-19 12:01 (QUEUE row 167): "for your voice type" is out of all four.
		expect(t('insights.method.generic.typed', 'en')).toBe('Method: drawn from research-based values for the voice type you chose (Bozeman 2021; Mitton 2020), the voice characteristics you typed, and the score as sung, including repeats.');
		expect(t('insights.method.generic.untyped', 'en')).toBe('Method: drawn from research-based values for the voice type you chose (Bozeman 2021; Mitton 2020) and the score as sung, including repeats.');
		expect(t('insights.method.generic.typed', 'fr')).toBe('Méthode\u00a0: tiré de valeurs fondées sur la recherche pour le type de voix que vous avez choisi (Bozeman 2021; Mitton 2020), des caractéristiques vocales que vous avez indiquées et de la partition telle que chantée, reprises comprises.');
		expect(t('insights.method.generic.untyped', 'fr')).toBe('Méthode\u00a0: tiré de valeurs fondées sur la recherche pour le type de voix que vous avez choisi (Bozeman 2021; Mitton 2020) et de la partition telle que chantée, reprises comprises.');
		expect(t('insights.method.typed', 'en')).toBe('Method: computed from your calibration of {date}, the voice characteristics you typed, and the score as sung, including repeats.');
		expect(t('insights.method.untyped', 'en')).toBe('Method: computed from your calibration of {date} and the score as sung, including repeats.');
		expect(t('insights.method.typed', 'fr')).toContain('reprises comprises.');
	});
	it('INSIGHTS: the consonant note, its pointer and the vowel pointer to LEARN, and the ask for the passaggi', () => {
		// RULED by Dann 2026-12-28 07:21 UTC (the note and both pointers) and 07:22 UTC (the ask).
		expect(t('insights.event.cluster.lead', 'en')).toBe('Four or more consonants sound in a row here: {places}.');
		expect(t('insights.event.cluster.lead', 'fr')).toBe('Quatre consonnes ou plus se suivent ici\u00a0: {places}.');
		expect(t('insights.event.cluster.fact', 'en')).toBe('Grayson advises singing such clusters quickly and lightly, as close to the next vowel as possible, as the legato line continues.');
		expect(t('insights.event.cluster.fact', 'fr')).toBe('Grayson conseille de chanter ces groupes avec rapidité et légèreté, le plus près possible de la voyelle suivante, tout en maintenant la ligne *legato*.');
		expect(t('insights.learn.cluster', 'en')).toBe('For more on soft consonants in clusters, see “{heading}” in LEARN.');
		expect(t('insights.learn.cluster', 'fr')).toBe('Pour en savoir plus sur les consonnes molles dans les groupes, voyez «\u00a0{heading}\u00a0» dans les LEÇONS.');
		expect(t('insights.learn.vowel', 'en')).toBe('For more on {vowels}, see “{heading}” in LEARN.');
		expect(t('insights.learn.vowel', 'fr')).toBe('Pour en savoir plus sur {vowels}, voyez «\u00a0{heading}\u00a0» dans les LEÇONS.');
		expect(t('insights.r2.needPassaggi', 'en')).toBe('To see which notes sit near your passaggi, please add both in VOICE. If you don’t know them yet, your teacher can help you find them.');
		expect(t('insights.r2.needPassaggi', 'fr')).toBe('Pour voir quelles notes se situent près de vos *passaggi*, veuillez les indiquer tous les deux dans VOIX. Si vous ne les connaissez pas encore, votre professeure ou professeur peut vous aider à les trouver.');
	});
	it('the broad note for a placeholder voice', () => {
		// RATIFIED by Dann 2026-11-19 12:01 (QUEUE row 167): the closing sentence no longer says "for your voice type".
		expect(t('analysis.broad.body.generic', 'en')).toBe('Broad analysis: to see {items} on this score, describe your range, comfortable working zone, and passaggi in VOICE. The forecast uses research-based values for the voice type you chose until you sample your seven core vowels in vocal fry, also in VOICE.');
		expect(t('analysis.broad.body.generic', 'fr')).toBe('Analyse générale\u00a0: pour voir {items} sur cette partition, décrivez votre étendue, votre zone de travail confortable et vos *passaggi* dans VOIX. La prévision repose sur des valeurs fondées sur la recherche pour le type de voix que vous avez choisi, jusqu’à ce que vous échantillonniez vos sept voyelles de base en friture vocale, également dans VOIX.');
	});
});

/* QUEUE row 167. The strings Dann ratified 2026-11-19 (`docs/sessions/ratified-voice-type-stand-ins_2026-11-19.md`): the borrowing line and the three staff labels (09:43 English, 09:52
   French), the Guide passage (09:42, redrafted; French 09:52), `calib.pane.notSure` (11:59), and the Method strings, the broad note, the sheet's sources note, and the capture hint (12:01). Every
   French colon is preceded by U+00A0 and every apostrophe is U+2019. `sheet.provenance` and `capture.hint.placed.typed` are pinned in `voice/chart/ratified-strings.test.ts` with the rest of the
   sheet; the Method strings and the broad note are pinned in the row 166 block above, where they now read as 12:01 ruled them. */
describe('row 167: the borrowing strings (Dann 2026-11-19)', () => {
	it('the borrowing line, EN 09:43 and FR 09:52', () => {
		expect(t('placeholder.borrowing', 'en')).toBe('[MISSING: placeholder.borrowing]');
		expect(t('placeholder.borrowing', 'fr')).toBe('[MISSING: placeholder.borrowing]');
	});
	it('the three staff labels, EN 09:43 and FR 09:52', () => {
		expect([t('voiceType.staff.mezzo-soprano', 'en'), t('voiceType.staff.bass', 'en'), t('voiceType.staff.mezzo-tenor', 'en')]).toEqual(['mezzo-soprano', 'bass', 'mezzo and tenor']);
		expect([t('voiceType.staff.mezzo-soprano', 'fr'), t('voiceType.staff.bass', 'fr'), t('voiceType.staff.mezzo-tenor', 'fr')]).toEqual(['mezzo-soprano', 'basse', 'mezzo et ténor']);
	});
	it('the "Not sure" sentence of the VOICE pane, EN and FR (11:59), and the unused "typed, none" string with its ratified French', () => {
		expect(t('calib.pane.notSure', 'en')).toBe('Not knowing is a fine answer. Record the seven core vowels in vocal fry, and Ilya works from your own voice, which also gives you information as you work out your own voice type. Or choose a voice type, and Ilya uses research-based values for it.');
		expect(t('calib.pane.notSure', 'fr')).toBe('Ne pas savoir est une réponse valable. Captez les sept voyelles de base en friture vocale, et Ilya travaille à partir de votre propre voix, ce qui vous donne aussi des informations pendant que vous cernez votre propre type de voix. Ou choisissez un type de voix, et Ilya utilise des valeurs fondées sur la recherche pour celui-ci.');
		expect(t('calib.pane.typedNone', 'en')).toBe('Ilya has no generic values for a {voiceType} voice yet, so it works from your own vowels. Record them to begin.');
		expect(t('calib.pane.typedNone', 'fr')).toBe('Ilya n\u2019a pas encore de valeurs par défaut pour une voix de {voiceType}; il travaille donc à partir de vos propres voyelles. Captez-les pour commencer.');
	});
	it('the English words of the MELODY subtitle and the INSIGHTS lede (ratified 2026-11-10) are unchanged; 2026-11-19 10:08 ruled only their fill', () => {
		expect(t('profile.subtitlePlaceholder', 'en')).toBe('Resonance profile: research-based values for a {voiceType} voice. These are not yet your personal resonances.');
		expect(t('insights.generic.lede', 'en')).toBe('INSIGHTS is using research-based values for a {voiceType} voice, not your own samples. Sample the seven core vowels in vocal fry, in VOICE, to make these findings yours.');
	});
});

describe('row 167: the Guide passage is seated whole, EN (09:42) and FR (09:52)', () => {
	const EN = [
		'Until you record your own vowels, MELODY and INSIGHTS show what is typical for the voice type you chose. To see how the song fits your own voice, record your seven core vowels in VOICE.',
		'Vocal tract length shapes your resonance profile more than your range does. If you are a contralto, a countertenor, or a bass-baritone, we currently have no peer-reviewed sources for your voice type, so Ilya borrows the profile of the voice closest to yours in vocal tract length: mezzo-soprano for a contralto, bass for a bass-baritone, and mezzo and tenor together for a countertenor.',
	];
	const FR = [
		'Tant que vous n’avez pas capté vos propres voyelles, le CHANT et les REMARQUES montrent ce qui est typique du type de voix que vous avez choisi. Pour voir comment la pièce convient à votre propre voix, captez vos sept voyelles de base dans VOIX.',
		'La longueur du conduit vocal façonne votre profil de résonance plus que ne le fait votre étendue. Si vous êtes contralto, contre-ténor ou baryton-basse, nous ne disposons actuellement d’aucune source évaluée par les pairs pour votre type de voix. Ilya emprunte donc le profil de la voix la plus proche de la vôtre par la longueur du conduit vocal\u00a0: mezzo-soprano pour un contralto, basse pour un baryton-basse, mezzo et ténor ensemble pour un contre-ténor.',
	];
	const passage = (lang: 'en' | 'fr') => {
		const m = branches[lang].match(/<p id="guide-markup-stand-ins">([\s\S]*?)<\/p>\s*<p>([\s\S]*?)<\/p>/);
		return m ? [m[1], m[2]].map((p) => p.replace(/<\/?em>/g, '')) : [];
	};
	it('English: both paragraphs, each ruled by Dann 2026-12-25 (03:38, and 04:26 UTC for the voice types Ilya has no values for)', () => {
		expect(passage('en')).toEqual(EN);
	});
	it('French: the same, with U+2019 apostrophes and U+00A0 before the colon', () => {
		expect(passage('fr')).toEqual(FR);
	});
	it('the noteheads of "Reading MELODY", solid and hollow, as Dann ruled them 2026-12-25 (04:33 UTC)', () => {
		const plain = (lang: 'en' | 'fr') => branches[lang].replace(/<\/?em>/g, '');
		expect(plain('en')).toContain('A stemless lavender notehead marks the pitch where the vowel set beneath it turns. A solid notehead means you recorded a vowel sample, while a hollow one shows a placeholder. To fill in the hollow noteheads, record your seven core vowels in VOICE, and Ilya will update MELODY automatically. The other three vowels can be tricky for some singers, so Ilya calculates them from their neighbours. Nevertheless, Ilya happily accepts confident samples of all ten vowels.');
		expect(plain('fr')).toContain('Une tête de note lavande sans hampe marque la hauteur où change le timbre de la voyelle placée sous elle. Une tête pleine signifie que vous avez capté un échantillon de la voyelle, tandis qu’une tête creuse montre une valeur par défaut. Pour remplir les têtes creuses, captez vos sept voyelles de base dans VOIX, et Ilya mettra le CHANT à jour automatiquement. Les trois autres voyelles peuvent être délicates pour certaines voix\u00a0: Ilya les calcule donc à partir de leurs voisines. Si elles vous sont familières, captez-les aussi\u00a0: Ilya utilisera vos dix voyelles.');
	});
	it('carries its anchor in both languages, and the id is the one the link will point at', () => {
		expect(branches.en).toContain('id="guide-markup-stand-ins"');
		expect(branches.fr).toContain('id="guide-markup-stand-ins"');
	});
});


describe('ratified grace note and key signature lines (N.187, N.192; ratified by Dann on 2026-11-12 at 12:54)', () => {
	it('pins all 18 pairs, English as built and the ratified French, character for character, the apostrophes typographic', () => {
		const pairs: Record<string, { en: string; fr: string }> = {
			'loupe.grace': { en: "Grace note", fr: "Petite note" },
			'correct.graceAdd': { en: "Add a grace note before the note that follows", fr: "Ajouter une petite note avant la note qui suit" },
			'correct.graceMake': { en: "Make this a grace note", fr: "Transformer cette note en petite note" },
			'correct.graceFull': { en: "Make this a full note again", fr: "Redonner à cette note sa pleine valeur" },
			'loupe.graceSlash': { en: "Slash", fr: "Barre oblique" },
			'correct.graceSlash': { en: "Add or remove the slash on this grace note", fr: "Ajouter ou retirer la barre oblique de cette petite note" },
			'loupe.undo.graceAdded': { en: "grace note added", fr: "petite note ajoutée" },
			'loupe.undo.grace': { en: "grace note changed", fr: "petite note modifiée" },
			'loupe.undo.graceSlash': { en: "slash changed", fr: "barre oblique modifiée" },
			'loupe.keySignature': { en: "Key signature", fr: "Armure" },
			'correct.keyChange': { en: "Change the key from this bar", fr: "Changer l’armure à partir de cette mesure" },
			'correct.keyToNext': { en: "To the next key change", fr: "Jusqu’au prochain changement d’armure" },
			'correct.keyToEnd': { en: "To the end of the song", fr: "Jusqu’à la fin de la pièce" },
			'correct.keyFollow': { en: "The notes follow the new key", fr: "Les notes suivent la nouvelle armure" },
			'correct.keyFollowHelp': { en: "A note with no accidental of its own takes the new key’s sharp or flat. Turn this off to keep every pitch as it is.", fr: "Une note sans altération propre prend le dièse ou le bémol de la nouvelle armure. Désactivez cette option pour garder chaque hauteur telle quelle." },
			'correct.keyRemove': { en: "Remove this key change", fr: "Supprimer ce changement d’armure" },
			'loupe.undo.keyChanged': { en: "key changed", fr: "armure modifiée" },
			'loupe.undo.keyRemoved': { en: "key change removed", fr: "changement d’armure supprimé" },
		};
		expect(Object.keys(pairs)).toHaveLength(18);
		for (const [key, v] of Object.entries(pairs)) {
			expect(t(key, 'en'), key).toBe(v.en);
			expect(t(key, 'fr'), key).toBe(v.fr);
		}
	});
	it('no French string of the block carries a straight apostrophe', () => {
		for (const key of ['correct.keyChange', 'correct.keyToNext', 'correct.keyToEnd', 'correct.keyRemove', 'loupe.undo.keyRemoved']) expect(t(key, 'fr')).not.toContain("'");
	});
});

describe('ratified strophic verse strings (strophic lane A, 2026-11-12 12:58)', () => {
	it('the label above a later pass, in both languages', () => {
		expect(t('markup.verseLabel', 'en').replace('%s', '2')).toBe('Verse 2');
		expect(t('markup.verseLabel', 'fr').replace('%s', '2')).toBe('Couplet 2');
	});
	it('the tag on the bar number, in both languages: the full word, a middle dot between spaces', () => {
		expect(t('markup.verseTag', 'en').replace('%m', '12').replace('%v', '2')).toBe('12 \u00b7 verse 2');
		expect(t('markup.verseTag', 'fr').replace('%m', '12').replace('%v', '2')).toBe('12 \u00b7 couplet 2');
	});
});

/* N.202 Step 4: the GUIDE's two entries (the version entry as Dann's fix 3 rewrote it, RATIFIED 2026-12-10 03:22 UTC), RATIFIED by Dann 2026-11-15 14:18 in both languages, as drafted
   (`docs/memory/OPEN.md`, N.202, "THE GUIDE'S TWO ENTRIES"). The words are typed here from that entry, not read back
   out of the Guide. The version, the year, and the build are placeholders in the markup and come from `lib/version.ts`;
   no year is typed in the entries. U+2019 apostrophes, U+00A0 before each French colon.
   The citation line's order (year after the name, Chicago author-date, in both languages) RATIFIED by Dann 2026-12-10
   02:59 UTC on Fable's recommendation, in the Zenodo thread. */
describe('N.202: the Guide says which Ilya this is, and how to cite it', () => {
	const NB = '\u00a0';
	const pins: Array<['en' | 'fr', string]> = [
		['en', '<h4 id="guide-version">Which <em>Ilya</em> is this?</h4>'],
		['en', '<p>This is <em>Ilya</em> {ILYA_VERSION}, a public beta. The letter advances with each public release. The footer of every TEXT, MELODY, and INSIGHTS page you print carries the same name, so a page can be traced to the release that made it. Report adds the build to every problem it sends: {ILYA_BUILD}.</p>'],
		['en', '<h4 id="guide-cite">How do I cite <em>Ilya</em>?</h4>'],
		['en', '<p>Name the release that the footer of your page prints: Mitton, Dann. {ILYA_VERSION_YEAR}. <em>Ilya</em> {ILYA_VERSION}. https://ilya.dannmitton.com.</p>'],
		['fr', '<h4 id="guide-version">De quelle version d’<em>Ilya</em> s’agit-il?</h4>'],
		['fr', `<p>Vous utilisez <em>Ilya</em> {ILYA_VERSION}, une bêta publique. La lettre avance à chaque nouvelle version publique. Le pied de chaque page de TEXTE, de CHANT et de REMARQUES que vous imprimez porte le même nom${NB}: une page peut ainsi être rattachée à la version qui l’a produite. Signaler joint la compilation à chaque signalement${NB}: {ILYA_BUILD}.</p>`],
		['fr', '<h4 id="guide-cite">Comment citer <em>Ilya</em>?</h4>'],
		['fr', `<p>Nommez la version qu’imprime le pied de votre page${NB}: MITTON, Dann. {ILYA_VERSION_YEAR}. <em>Ilya</em> {ILYA_VERSION}. https://ilya.dannmitton.com.</p>`],
	];
	for (const [lang, text] of pins) {
		it(`${lang}: ${text.slice(0, 48)}…`, () => {
			expect(branches[lang]).toContain(text);
		});
	}
	// Outline r3 moves the two entries to the back matter, "Version and citation", after the Why chapter.
	it('seats both entries in their own chapter, after the Why chapter and before the privacy statement, in both languages', () => {
		for (const lang of ['en', 'fr'] as const) {
			const b = branches[lang];
			const order = ['id="guide-future"', 'id="guide-markup-forecast"', 'id="guide-release"', 'id="guide-version"', 'id="guide-cite"', 'id="guide-privacy"'].map((k) => b.indexOf(k));
			expect(order.every((i) => i > 0), lang).toBe(true);
			expect([...order].sort((a, c) => a - c), lang).toEqual(order);
		}
	});
	it('reads the version, the year, and the build from the one module, and types none of them', () => {
		expect(guideSource).toContain("import { ILYA_VERSION, ILYA_BUILD, ILYA_VERSION_YEAR } from '$lib/version';");
		for (const lang of ['en', 'fr'] as const) {
			const entries = branches[lang].slice(branches[lang].indexOf('id="guide-version"'), branches[lang].indexOf('id="guide-privacy"'));
			expect(entries, lang).not.toMatch(/(?<![A-Za-z0-9])20\d\d/);
		}
	});
	it('the French half holds no {:else} of its own, because three tests cut it at the first one', () => {
		expect(guideSource.slice(guideFrStart, guideFrEnd)).not.toContain('{:else}');
	});
});

/* The two ratified GUIDE resonance paragraphs (`docs/sessions/draft-french-guide-resonance_r2_2026-11-23.md`).
   Paragraph 1, `guide-markup-how-ilya-reads`: Dann rewrote it and ratified both languages 2026-11-23 22:28.
   Paragraph 2, `guide-licences-method`: English ratified 2026-11-22 21:44, French 2026-11-23 22:16.
   Each is found by its `<p id="…">` on its own side of the language split. The comparison basis: the seated text with its
   tags stripped equals the draft's paragraph with its markdown markers stripped, every apostrophe U+2019, as written below. */
describe('ratified Guide paragraphs (lane 87, resonance)', () => {
	const guide = readFileSync(new URL('../components/Reading/GuideContent.svelte', import.meta.url), 'utf8');
	const a = guide.indexOf("{#if language === 'fr'}");
	const b = guide.indexOf('{:else}', a);
	const fr = guide.slice(a, b);
	const en = guide.slice(0, a) + guide.slice(b);
	const seated = (side: string, id: string): string => {
		const start = side.indexOf(`<p id="${id}">`);
		expect(start, id).toBeGreaterThan(-1);
		expect(side.indexOf(`<p id="${id}">`, start + 1), `${id} appears once on its side`).toBe(-1);
		return side.slice(start, side.indexOf('</p>', start)).replace(/<[^>]+>/g, '');
	};

	it('paragraph 1, English: how Ilya reads your vowel', () => {
		expect(seated(en, 'guide-markup-how-ilya-reads')).toBe(
			'How Ilya reads your vowel. Sing the vowel, stop, and maintain its shape in silence. Then intone it in vocal fry. Ilya measures only the fry, so the closer the shape stays to the one you sang, the closer your profile is to your voice. Ilya reads each take fifteen times over, each one made for a different length of vocal tract, and keeps the reading whose resonances stay steadiest from the beginning of the note to the end.',
		);
	});
	it('paragraph 1, French: the same, in his rewrite', () => {
		expect(seated(fr, 'guide-markup-how-ilya-reads')).toBe(
			'Comment Ilya lit votre voyelle. Chantez la voyelle, arrêtez le son et gardez-en la forme en silence. Produisez-la ensuite en friture vocale. Ilya ne mesure que la friture\u00a0: plus la forme reste celle de la voyelle chantée, plus votre profil est proche de votre voix. Ilya lit chaque prise quinze fois, chaque lecture étant faite pour une longueur de conduit vocal différente, et retient celle dont les résonances restent les plus stables du début à la fin de la note.',
		);
	});
	it('paragraph 2, English: the method is published work, with a U+2019 apostrophe', () => {
		expect(seated(en, 'guide-licences-method')).toBe(
			'The method is published work. Ilya’s reading of your resonances follows the method David Weenink described in 2015 and 2023, built from his papers rather than from any implementation of them.',
		);
	});
	it('paragraph 2, French: la méthode provient de travaux publiés', () => {
		expect(seated(fr, 'guide-licences-method')).toBe(
			'La méthode provient de travaux publiés. Pour lire vos résonances, Ilya suit la méthode décrite par David Weenink en 2015 et en 2023, à partir de ses articles seuls et sans recourir à aucune mise en œuvre existante.',
		);
	});
	it('each paragraph is a <p> with a <strong> lead and no heading, so the drawer contents gain nothing', () => {
		for (const [side, id] of [[fr, 'guide-markup-how-ilya-reads'], [en, 'guide-markup-how-ilya-reads'], [fr, 'guide-licences-method'], [en, 'guide-licences-method']] as const) {
			expect(side).toMatch(new RegExp(`<p id="${id}"><strong>[^<]*(<em>Ilya</em>[^<]*)?</strong> `));
			expect(side).not.toMatch(new RegExp(`<h[1-6] id="${id}"`));
		}
	});
	it('placement: paragraph 1 closes the characteristics passage, paragraph 2 follows the scholarship paragraph', () => {
		const order = (side: string, ...marks: string[]): void => {
			const at = marks.map((m) => side.indexOf(m));
			at.forEach((i, k) => expect(i, marks[k]).toBeGreaterThan(-1));
			expect([...at].sort((x, y) => x - y)).toEqual(at);
		};
		// The notation conventions moved to Reference, ahead of the Why chapter; paragraph 1 still closes the characteristics passage.
		order(fr, 'id="guide-markup-characteristics"', 'Ces valeurs se saisissent au clavier', 'id="guide-markup-how-ilya-reads"', 'id="guide-why-profile"');
		order(en, 'id="guide-markup-characteristics"', 'These values are typed, not sung', 'id="guide-markup-how-ilya-reads"', 'id="guide-why-profile"');
		order(fr, 'id="guide-licences"', '<strong>Recherche savante.</strong>', 'id="guide-licences-method"', '<strong>Données de dictionnaire.</strong>');
		order(en, 'id="guide-licences"', '<strong>Scholarship.</strong>', 'id="guide-licences-method"', '<strong>Dictionary data.</strong>');
	});
});

/* The French Dann ruled for the CONTROLS and IPA rename, 2026-12-03 13:09 to 14:39
   (`docs/memory/OPEN.md`, "A2's FRENCH, RULED IN ONE SITTING", rulings 1 to 5), and the English twin of the
   geminate paragraph. Pinned as the files write them: the words are the record's; `<strong>` for `**`, U+2019 for the
   apostrophe, and `&#160;` before a French colon are the file's. GUIDE rows 3, 5, 7, 8, and 16 of the brief's table are
   pinned so no lane can write « LES COMMANDES déployé ». The English twin carries one desk default, his to overrule:
   the record says "the API section of CONTROLS"; English says IPA (brief r5, section 5). */
describe('lane 112: the ratified CONTROLS and API lines', () => {
	const split = (path: string) => {
		const src = readFileSync(new URL(path, import.meta.url), 'utf8');
		const a = src.indexOf("{#if language === 'fr'}");
		const b = src.indexOf('{:else}', a);
		return { fr: src.slice(a, b), en: src.slice(0, a) + src.slice(b) };
	};
	const learn = split('../components/Reading/LearnContent.svelte');
	const guide = split('../components/Reading/GuideContent.svelte');

	it('LEARN, French: the five sites of ruling 1 and ruling 2', () => {
		for (const line of [
			/* Re-ruled by Dann 2026-12-16 03:58 UTC: the app's label is LES COMMANDES. */
			'Dans LES COMMANDES, sous API, activez la reconstitution globale',
			/* Voice sweep, lane 145 (2026-12-15): Spot reduction is a box in the word's card (inspector.spot.*), not under
			   the word stack in CONTROLS; the location was corrected under Dann's delegation and logged for him. */
			'cochez <strong>Réduction ponctuelle</strong> dans la fiche du mot',
			'Ouvrez LES COMMANDES et repérez le basculeur de géminées, sous API.',
			'Les sélecteurs de notation d’<em>Ilya</em>, dans LES COMMANDES, rendent ces choix visibles et réversibles',
		]) expect(learn.fr, line).toContain(line);
	});

	/* Re-ruled by Dann 2026-12-16 17:56 UTC: the French twin of the lane-161 English, with « marque de durée » as
	   the one French term for the length mark, the ⟨щ⟩ toggle's option included (i18n cosmetic.*.right, notation.geminates.desc). */
	it('LEARN, French: the geminate paragraph, lane 161', () => {
		expect(learn.fr).toContain(
			'<p><strong>Le basculeur de géminées.</strong> Grayson tient les deux notations des consonnes géminées (symboles doublés <code>[tt]</code> ou marque de durée <code>[tː]</code>) pour interchangeables (Grayson 2012, p. 226). <em>Ilya</em> écrit par défaut des symboles doublés, mais vous pouvez passer à tout moment à la marque de durée grâce au basculeur de géminées (sous API dans LES COMMANDES). Le basculeur de géminées s’applique à toutes les consonnes longues du texte, groupes fusionnés compris&#160;: бесшумно <code>[bʲɪ ˈʃʃum nʌ]</code> ou <code>[bʲɪ ˈʃːum nʌ]</code>. Il règle aussi le basculeur du ⟨щ⟩ placé juste en dessous, de Notation chtcha <code>[ʃʲʃʲ]</code> à Marque de durée <code>[ʃʲː]</code>, et inversement. Dans une affriquée longue, une seule moitié s’allonge, comme chez Grayson&#160;: младший <code>[tʃʃ]</code> ou <code>[tʃː]</code>, отца <code>[tts]</code> ou <code>[tːs]</code> (Grayson 2012, pp. 237–238). <em>Ilya</em> garde la consonne longue entière au début de la syllabe suivante, comme Grayson l’imprime (Grayson 2012, p. 227). Si vous glissez une moitié de la géminée vers la syllabe précédente sur la fiche du mot, les deux notations écrivent deux symboles, car une marque de durée n’appartient qu’à une seule syllabe. Ce qui se chante reste exactement le même. Savoir si une double graphie se chante longue relève de l’oreille d’une ou d’un coach de langue maternelle russe.</p>',
		);
		expect(learn.fr).not.toMatch(/[Mm]arqueurs? de durée/);
	});

	it('« marque de durée » is the one French term for the length mark (Dann, 2026-12-16 17:56 UTC)', () => {
		const i18n = readFileSync(new URL('../i18n.ts', import.meta.url), 'utf8');
		expect(i18n).toContain("fr: 'Marques de durée [tː]'");
		expect(i18n).toContain("fr: 'Marque de durée [ʃʲː]'");
		expect(i18n).toContain("fr: 'Afficher les marques de durée'");
		for (const src of [i18n, guide.fr]) expect(src).not.toMatch(/[Mm]arqueurs? de durée/);
	});

	/* Re-ruled by Dann 2026-12-16 ~05:46 UTC: the toggle reaches every long consonant, long affricates double their
	   long half, a long consonant sits whole in the later syllable, and a dragged split writes two symbols. Seated with ⟨щ⟩ for
	   his <щ> and an en dash in pp. 237–238, the file's conventions. */
	it('LEARN, English: the geminate paragraph, lane 161', () => {
		expect(learn.en).toContain(
			'<p><strong>The geminate toggle.</strong> Grayson sees the two notations of geminate consonants (doubled symbols <code>[tt]</code> versus a length marker <code>[tː]</code>) as interchangeable (Grayson 2012, p. 226). <em>Ilya</em> defaults to doubled symbols, but you can change their appearance to a length marker anytime via the geminate toggle (under IPA in CONTROLS). The geminate toggle is a global switch for every long consonant in the text, merged clusters included: бесшумно <code>[bʲɪ ˈʃʃum nʌ]</code> or <code>[bʲɪ ˈʃːum nʌ]</code>. It also sets the ⟨щ⟩ toggle below it, from Shcha notation <code>[ʃʲʃʲ]</code> to Length marker <code>[ʃʲː]</code> and back. A long affricate doubles its long half, as Grayson marks it: младший <code>[tʃʃ]</code> or <code>[tʃː]</code>, отца <code>[tts]</code> or <code>[tːs]</code> (Grayson 2012, pp. 237–238). <em>Ilya</em> keeps a long consonant whole at the start of the later syllable, as Grayson prints it (Grayson 2012, p. 227). If you drag one half of the geminate into the earlier syllable on the word’s card, both notations write two symbols, because a length marker belongs to one syllable only. What is sung stays exactly the same. Whether a doubled spelling is sung long is for a native coach’s ear.</p>',
		);
	});

	/* The Walkthrough, whose figure captions carried ruling 5 and rows 3 to 8, is retired; Dann's
	   outline r3 gives its slot to the QuickStarts. The language toggle now lives in « Changer de langue » (RATIFIED
	   2026-12-09 17:37), and the agreements are kept where LES COMMANDES still appears. */
	it('GUIDE, French: the language toggle is described by its successor entry', () => {
		expect(guide.fr).not.toContain('Le basculeur de langue, en haut à droite');
		expect(guide.fr).toContain('Choisissez le bouton de langue en haut à droite de l’écran. Il bascule vers l’autre langue');
	});

	it('GUIDE, French: LES COMMANDES keeps its plural agreements (row 16, and the ratified How do I… entries)', () => {
		expect(guide.fr).toContain('l’architecture des COMMANDES avec leur liseré de sauge et leurs sections proportionnées');
		// Ruled by Dann 2026-12-22, EN and FR: a desktop singer can hide CONTROLS, so « et restent ouvertes » retired.
		expect(guide.fr).toContain('LES COMMANDES se trouvent à gauche de la page. Cliquez sur l’icône de volet, à côté d’<em>Ilya</em>');
		// The narrow window's sentence, ruled by Dann 2026-12-25; it replaced « pour les faire monter ».
		expect(guide.fr).toContain('appuyez sur LES COMMANDES au bas de l’écran pour ajouter ou modifier quelque chose');
		expect(guide.fr).not.toMatch(/LES COMMANDES (déployé|organisé|replié)(?![a-zé])/u);
	});
});
