/**
 * ratified-strings.test.ts: the calibration screen's, the sheet's, and the wizard's voice type line's strings, ratified by Dann 2026-11-13 (`OPEN.md` section N.199: 01:05, 10:30 to
 * 10:50, 11:35, 11:52, 12:01; `sheet.legend.zones` superseded at 15:41), pinned character for character in both languages, as `approval/ratified-lines.test.ts` pins its own. The French has U+2019
 * apostrophes and U+00A0 before « : ». These are literals, not read from `i18n.ts`, so a change to a ratified line fails here and is a decision, not
 * an accident; ratification is approval at that moment, never fossilization (`CONTRACT.md` section 1, 11a), and the desk changes the text and its pin
 * together. The English changed after brief r5 in `OPEN.md` only: `capture.hide` and `capture.hidden` say "the readout"; `sheet.legend.hull` says
 * "surrounds"; `sheet.legend.zones` is the 15:41 text; `sheet.provenance` is corrected. The English here has house typography (U+2019 apostrophes, curly
 * double quotes), where `OPEN.md` writes them straight.
 *
 * `capture.hint.toGo` takes a digit in both languages (Dann 11:52): "7 to go, in any order." « Il en reste 7, dans l’ordre de votre choix. »
 */
import { describe, expect, it } from 'vitest';
import { hasString, stringKeys, t, tv } from '$lib/i18n';

const RATIFIED: Array<[string, string, string]> = [
	['sheet.title', 'Your vowel space', 'Votre espace vocalique'],
	['sheet.subtitle', 'The ten vowels of sung Russian, as your voice shapes them', 'Les dix voyelles du russe chanté, telles que votre voix les façonne'],
	['sheet.readings', 'Your readings', 'Vos lectures'],
	['sheet.col.vowel', 'Vowel', 'Voyelle'],
	['sheet.col.fr1', 'Hz and note', 'Hz et note'],
	['sheet.col.fr2', 'Hz and note', 'Hz et note'],
	['sheet.legend.closest', 'This distribution of vowel regions describes the closest match to your sampled resonances.', 'Cette répartition des régions vocaliques décrit la correspondance la plus proche de vos résonances échantillonnées.'],
	['sheet.legend.sung', 'A vowel you recorded, measured in vocal fry.', 'Une voyelle que vous avez captée, mesurée en friture vocale.'],
	['sheet.legend.placeholder', 'A research-based value for your chosen voice type. Your own profile replaces these once you’ve recorded all seven core vowels.', 'Une valeur fondée sur la recherche pour le type de voix choisi. Votre propre profil les remplace une fois vos sept voyelles de base captées.'],
	['sheet.legend.hull', 'The outline surrounds your recorded vowels. It is dashed until all ten are recorded.', 'Le contour entoure vos voyelles captées. Il reste en pointillé jusqu’à ce que les dix soient captées.'],
	['sheet.axis.front', 'tongue forward', 'langue avancée'],
	['sheet.axis.back', 'tongue back', 'langue reculée'],
	['sheet.axis.open', 'mouth more open', 'bouche plus ouverte'],
	['capture.title', 'Your resonances', 'Vos résonances'],
	['capture.count', '{n} of 10', '{n} sur 10'],
	['capture.explain', 'Each dot is one of your vowels: the higher your tongue, the higher the dot; the further forward, the nearer the front edge.', 'Chaque point est l’une de vos voyelles : plus votre langue est haute, plus le point est haut; plus elle est avancée, plus il s’approche du bord avant.'],
	['capture.cue.ready', 'Ready for {v}.', 'Au tour de {v}.'],
	['capture.cue.isCaptured', '{v} is captured.', 'Capture de {v} effectuée.'],
	['capture.cue.allTen', 'All ten captured. This is your vowel space.', 'Les dix voyelles sont captées. Voici votre espace vocalique.'],
	['capture.start', 'Start {v}', 'Commencer {v}'],
	['capture.retake', 'Re-take {v}', 'Reprendre {v}'],
	['capture.inProgress', '{v} in progress', '{v} en cours'],
	['capture.done', 'Done', 'Terminé'], // UNUSED, kept
	['capture.seeSpace', 'See your vowel space', 'Voir votre espace vocalique'],
	['capture.part.breathe', 'Breathe', 'Respiration'],
	['capture.part.sing', 'Sing', 'Chant'],
	['capture.part.shape', 'Shape', 'Forme'],
	['capture.part.fry', 'Fry', 'Friture'],
	['capture.cue.breathe', 'Breathe.', 'Respirez.'],
	['capture.finish.workOut.last', 'Let Ilya synthesize the last one', 'Laisser Ilya synthétiser la dernière'],
	['capture.finish.workOut.many', 'Let Ilya synthesize the other {m}', 'Laisser Ilya synthétiser les {m} autres'],
	['capture.finish.workOut.caption', 'You have recorded the seven core vowels, so Ilya now works from your own voice. Record {vowels} to complete your profile. If these vowels are still new to you, let Ilya synthesize them until you do.', 'Vous avez capté les sept voyelles de base\u00a0: Ilya travaille maintenant à partir de votre propre voix. Captez {vowels} pour compléter votre profil. Si ces voyelles vous sont encore nouvelles, laissez Ilya les synthétiser d’ici là.'],
	['capture.finish.workOut.captionLast', 'You have recorded the seven core vowels, so Ilya now works from your own voice. Record {vowel} to complete your profile. If this vowel is still new to you, let Ilya synthesize it until you do.', 'Vous avez capté les sept voyelles de base\u00a0: Ilya travaille maintenant à partir de votre propre voix. Captez {vowel} pour compléter votre profil. Si cette voyelle vous est encore nouvelle, laissez Ilya la synthétiser d’ici là.'],
	['capture.list.and', 'and', 'et'],
	['capture.number.2', 'two', 'deux'],
	['capture.number.3', 'three', 'trois'],
	['capture.number.4', 'four', 'quatre'],
	['capture.number.5', 'five', 'cinq'],
	['capture.number.6', 'six', 'six'],
	['capture.number.7', 'seven', 'sept'],
	['capture.number.8', 'eight', 'huit'],
	['capture.number.9', 'nine', 'neuf'],
	['capture.stop', 'Stop', 'Arrêter'],
	['capture.clearAll', 'Clear all', 'Tout effacer'],
	['capture.hide', 'Hide the chart and the readout during a take', 'Masquer le graphique et l’affichage pendant une prise'],
	['capture.hidden', 'The chart and the readout are hidden during the take. They return when this vowel is captured.', 'Le graphique et l’affichage sont masqués pendant la prise. Ils réapparaissent quand cette voyelle est captée.'],
	['capture.hint.first', 'Tap a vowel to focus on it. Tap Start to record it.', 'Touchez une voyelle pour l’afficher. Touchez Commencer pour la capter.'],
	['capture.hint.active', 'Stop ends this take and sets it aside.', 'Arrêter met fin à cette prise et la met de côté.'],
	['capture.hint.retake', 'Re-take {v} anytime. A clear new take replaces the earlier one.', 'Reprenez {v} à tout moment. Une nouvelle prise nette remplace la précédente.'],
	// QUEUE row 167, RATIFIED by Dann 2026-11-19 12:01. (`capture.hint.placed.untyped` moved to the DRAFT block below, lane 106.)
	['capture.hint.finished', 'Tap any vowel to focus on it. Re-take records it again.', 'Touchez une voyelle pour l’afficher. Reprendre la capte de nouveau.'],
	['capture.hint.confirmClear', 'Tap Clear all to clear every reading for this voice.', 'Touchez Tout effacer pour effacer toutes les lectures de cette voix.'],
	['capture.button.sung', 'recorded', 'captée'],
	['capture.button.placed', 'synthetic value', 'valeur de synthèse'],
	['capture.button.selected', 'selected', 'sélectionnée'],
	['capture.bar', 'Progress of this take', 'Progression de cette prise'],
	['capture.chartAlt', 'Chart of the vowel zones. It moves in on the vowel in focus, and a dot shows each reading.', 'Graphique des zones des voyelles. Il se rapproche de la voyelle affichée, et un point montre chaque lecture.'],
	['capture.drawingAlt', 'Side view of the mouth and throat for {name}', 'Vue de profil de la bouche et de la gorge pour {name}'],
	['capture.vowels', 'The ten vowels', 'Les dix voyelles'],
	['sheet.print', 'Print this sheet', 'Imprimer cette feuille'],
	['sheet.chartAlt', 'Chart of your vowel space. Each vowel is a coloured zone, a filled dot where you recorded it, or a hollow dot for a research-based placeholder or a synthetic value.', 'Graphique de votre espace vocalique. Chaque voyelle est une zone colorée, un point plein là où vous l’avez captée, ou un point évidé pour une valeur fondée sur la recherche ou une valeur de synthèse.'],
	['capture.credit.plate', 'Drawing: Dann Mitton, after Bolla (1981), plate {n}.', 'Dessin\u00a0: Dann Mitton, d’après Bolla (1981), planche {n}.'],
	['capture.credit.noPlate', 'Drawing: Dann Mitton. Bolla has no plate for this vowel.', 'Dessin\u00a0: Dann Mitton. Bolla ne donne pas de planche pour cette voyelle.'],
];

/**
 * THE DRAFT BLOCK. No draft sits in `RATIFIED`. Every key the brief names
 * that this file pinned as ratified moved here, with the new keys and the cue lines the brief changes. The English of the first seven is RULED by Dann
 * 2026-12-04 (19:23 to 19:39, the brief quotes each); their French is the desk's DRAFT, NOT RULED, until his French sitting, used here verbatim. The
 * last three keep the text they had: `sheet.provenance.undeclared` and `capture.hint.placed.untyped` are retired where no zone is drawn and still read
 * only for `mezzo` and `mezzo soprano` (ids `bucketFor` routes but `borrowedStaffLabel` does not name); `capture.hint.toGo` is ratified text
 * (2026-11-13 11:52), moved because the brief lists its pin, and no longer shown where the vowel in the selection has no zone.
 */
const DRAFT: Array<[string, string, string]> = [
	['sheet.legend.zones', 'Coloured ovals are guides, not measurements of your voice. They come from research and from Ilya’s estimates. The lavender ovals mark [ɪ], [ɨ], [a], and [ʌ], which Ilya places in relation to the other six. Overlap between ovals is normal.', 'Les ovales colorés sont des repères, et non des mesures de votre voix. Ils proviennent de la recherche et d’estimations d’Ilya. Les ovales lavande marquent [ɪ], [ɨ], [a] et [ʌ], qu’Ilya place par rapport aux six autres. Le chevauchement des ovales est normal.'],
	['sheet.legend.noZones', 'The chart shows the vowels you have recorded. Choose a voice type to bring in the coloured ovals.', 'Le graphique montre les voyelles que vous avez captées. Choisissez un type de voix pour faire apparaître les ovales colorés.'],
	['capture.hint.noZones', 'Your vowels appear as you record them. Coloured ovals appear when you choose a voice type.', 'Vos voyelles apparaissent à mesure que vous les captez. Les ovales colorés apparaissent quand vous choisissez un type de voix.'],
	['sheet.provenance', 'The ovals follow the form of Vennard’s vowel chart (*Singing: The Mechanism and the Technic*, 1967, p. 137); their values do not come from it. The ovals’ height, along the first resonance: Bozeman’s approximate bands (*Kinesthetic Voice Pedagogy*, 2nd ed., 2021, Figs. 8 to 10; for baritones, “Levels of Acoustic Registration”), widened by Ilya by 3 semitones below and 2 above. Their place along the second resonance: Mitton (2020), Table 5.3, one bass’s values, scaled by Ilya to the {borrowed} staff. Their width: Ilya’s own estimate. The lavender ovals: ratios Ilya fitted to the same bass’s values, applied to the staff’s values until you have recorded the seven core vowels, and to your own after that. Once you have recorded the seven, Ilya synthesizes [ɪ], [ɨ], and [ʌ] from your own voice (Barreda and Nearey 2018). For now, the reference is one singer’s measured vowels (Mitton 2020), and this will change to reflect new research as it is published.', 'Les ovales suivent la forme du graphique vocalique de Vennard (*Singing: The Mechanism and the Technic*, 1967, p. 137); leurs valeurs n’en proviennent pas. Leur hauteur, le long de la première résonance\u00a0: les bandes approximatives de Bozeman (*Kinesthetic Voice Pedagogy*, 2e éd., 2021, fig. 8 à 10; pour les barytons, “Levels of Acoustic Registration”), élargies par Ilya de 3 demi-tons vers le bas et de 2 vers le haut. Leur place le long de la deuxième résonance\u00a0: Mitton (2020), tableau 5.3, les valeurs d’une seule basse, ajustées par Ilya à la portée de {borrowed}. Leur largeur\u00a0: une estimation d’Ilya. Les ovales lavande\u00a0: des rapports qu’Ilya a ajustés aux valeurs de cette même basse, appliqués aux valeurs de la portée jusqu’à ce que vous ayez capté les sept voyelles de base, puis aux vôtres. Une fois vos sept voyelles captées, Ilya synthétise [ɪ], [ɨ] et [ʌ] à partir de votre propre voix (Barreda et Nearey 2018). Pour l’instant, la référence est constituée des voyelles mesurées d’un chanteur (Mitton 2020); elle évoluera au fil des nouvelles recherches publiées.'],
	['pacifier.singFirst', 'Sing {v} as you usually do, comfortably on a low or middle note.', 'Chantez {v} comme d’habitude, confortablement, sur une note grave ou médiane.'],
	['capture.firstTime', 'Start gives you a breath, then sing {v} as you usually do, comfortably on a low or middle note, to coordinate the shape of your vocal tract. Then stop singing, but maintain that shape without sound. Now begin again: this time phonate through that vowel shape using easy vocal fry. Ilya asks for two fry samples to find your resonances.', 'Commencer vous laisse le temps d’une respiration; chantez ensuite {v} comme d’habitude, confortablement, sur une note grave ou médiane, pour coordonner la forme de votre conduit vocal. Puis arrêtez de chanter, mais maintenez cette forme sans son. Recommencez alors\u00a0: cette fois, faites passer le son par cette forme vocalique, en friture vocale aisée. Ilya vous demande deux échantillons de friture pour trouver vos résonances.'],
	// Two frys and the circle-back: `rest` and `thirdFry` RULED by Dann in both languages (2026-12-26 07:12 and 07:25 UTC); the other three, and the last sentence of
	// `capture.firstTime` above, are drafts, NOT RULED.
	['capture.cue.rest', 'Stop. Breathe, and maintain the shape of your vocal tract for that vowel.', 'Arrêtez. Respirez, et maintenez la forme de votre conduit vocal pour cette voyelle.'],
	['capture.thirdFry', 'Your two samples of {v} don’t match, and a third will help Ilya choose between them. Please record {v} once more.', 'Vos deux échantillons de {v} ne concordent pas\u00a0: un troisième aidera Ilya à trancher. Veuillez capter {v} une fois de plus.'],
	['capture.stillApart', 'Your three samples of {v} still don’t match, so Ilya averages the two closest and marks {v} as uncertain. Re-take it anytime.', 'Vos trois échantillons de {v} ne concordent toujours pas\u00a0: Ilya fait la moyenne des deux plus proches et marque {v} comme incertaine. Reprenez-la à tout moment.'],
	['capture.button.uncertain', 'uncertain', 'incertaine'],
	['sheet.legend.uncertain', 'A ring marks an uncertain vowel: its samples didn’t match. Re-take it anytime.', 'Un anneau marque une voyelle incertaine\u00a0: ses échantillons ne concordaient pas. Reprenez-la à tout moment.'],
	['calib.welcome.fryAnswer', 'A low, creaky voice register, easy to sustain and gentle on the voice. Ilya reads your resonances from it.', 'Un registre vocal grave et grésillant, facile à soutenir et doux pour la voix. Ilya y lit vos résonances.'],
	['sheet.provenance.undeclared', 'Zones along the first resonance: Bozeman, *Kinesthetic Voice Pedagogy*, 2nd ed. (2021), Figs. 8 to 10; for baritones, Bozeman, “Levels of Acoustic Registration” (kenbozeman.com). The second resonance’s range: Bozeman, *Practical Vocal Acoustics*, 2nd ed. (2025), p. 35. Placeholder values: the centre of each zone for the first resonance, and Mitton (2020), Table 5.3, scaled to the middle of Ilya’s five staves, for the second. Each zone’s width along the second resonance is Ilya’s own estimate.', 'Zones le long de la première résonance : Bozeman, *Kinesthetic Voice Pedagogy*, 2e éd. (2021), fig. 8 à 10; pour les barytons, Bozeman, “Levels of Acoustic Registration” (kenbozeman.com). Étendue de la deuxième résonance : Bozeman, *Practical Vocal Acoustics*, 2e éd. (2025), p. 35. Valeurs par défaut : le centre de chaque zone pour la première résonance, et Mitton (2020), tableau 5.3, ajusté au milieu des cinq portées d’Ilya, pour la deuxième. La largeur de chaque zone le long de la deuxième résonance est une estimation d’Ilya.'],
	['capture.hint.toGo', '{count} core vowels to go, in any order.', 'Il reste {count} voyelles de base, dans l’ordre de votre choix.'],
];

/** Lane 162's new capture. and sheet. keys, pinned in `lane162-strings.test.ts`. */
const LANE162 = ['capture.unclear', 'capture.outsideAdult', 'capture.stuck.core', 'capture.stuck.skip', 'capture.stuck.synthetic', 'capture.stuck.kept', 'capture.stuck.last', 'capture.stuck.tryAgain', 'capture.stuck.anotherDay', 'capture.skipped.one', 'capture.skipped.many', 'capture.leave.body', 'capture.leave.carryOn', 'capture.leave.leave', 'capture.count.core', 'capture.hint.toGoOne', 'capture.button.notYet', 'sheet.legend.synthetic'];

describe('the ratified calibration and sheet strings', () => {
	it('pins every ratified row, in both languages', () => {
		expect(RATIFIED).toHaveLength(62);
		for (const [key, en, fr] of RATIFIED) {
			expect(t(key, 'en'), `${key} en`).toBe(en);
			expect(t(key, 'fr'), `${key} fr`).toBe(fr);
		}
	});

	it('is every key under capture. and sheet., with the DRAFT block, and no other', () => {
		const live = stringKeys().filter((k) => k.startsWith('capture.') || k.startsWith('sheet.')).sort();
		const pinned = [...RATIFIED, ...DRAFT].map((r) => r[0]).concat(LANE162).filter((k) => k.startsWith('capture.') || k.startsWith('sheet.'));
		expect(live).toEqual(pinned.sort());
	});

	it('holds no key in both blocks', () => {
		const ratified = new Set(RATIFIED.map((r) => r[0]));
		for (const [key] of DRAFT) expect(ratified.has(key), key).toBe(false);
	});

	// `calib.voiceTypeFirst.hint`: the wizard's first screen, re-ratified by Dann 2026-11-17 15:46 (EN, his words) and 15:47 (FR, "I ratify your better French"). Not a capture. or sheet. key, so pinned here beside the list.
	it('pins the wizard\u2019s voice type line (EN 2026-11-17 15:46, FR 15:47)', () => {
		expect(t('calib.voiceTypeFirst.hint', 'en')).toBe('To get started right away, choose a voice type, and Ilya shows research-based values for it until you record your seven core vowels. “Not sure” is a valid answer, but then Ilya has no values to work from, so MELODY and INSIGHTS have less to show you.');
		expect(t('calib.voiceTypeFirst.hint', 'fr')).toBe('Pour commencer tout de suite, choisissez un type de voix, et Ilya présente des valeurs fondées sur la recherche pour ce type jusqu’à ce que vous captiez vos sept voyelles de base. «\u00a0Je ne sais pas\u00a0» est une réponse valable, mais Ilya n’a alors aucune valeur sur laquelle s’appuyer, et le CHANT et les APERÇUS ont donc moins à vous montrer.');
	});

	it('pins the pause line (EN 2026-11-13 01:05, Hold to Maintain 2026-12-11; FR 10:30)', () => {
		expect(t('pacifier.pause', 'en')).toBe('Stop. Maintain that shape, silently.');
		expect(t('pacifier.pause', 'fr')).toBe('Arrêtez. Gardez cette forme, en silence.');
		// N.203 sheet line 16 and the words supplement's item 8, RATIFIED 2026-11-16. The keys are `pacifier.`, so they are pinned here, not in the list.
		// `pacifier.singFirst` moved to the DRAFT block.
		expect(t('pacifier.nowSustain', 'en')).toBe('Now sustain. Ilya is measuring.');
		expect(t('pacifier.nowSustain', 'fr')).toBe('Soutenez maintenant. Ilya mesure.');
	});

	it('fills its placeholders with `tv` and leaves an unfilled one showing', () => {
		expect(tv('capture.count', 'fr', { n: 3 })).toBe('3 sur 10');
		expect(tv('capture.start', 'en', { v: '[ɨ]' })).toBe('Start [ɨ]');
		expect(tv('capture.drawingAlt', 'en', { name: 'velar-i' })).toBe('Side view of the mouth and throat for velar-i');
		expect(tv('capture.start', 'en')).toBe('Start {v}');
	});

	it('follows the copy rules in both languages: no em dash, no "goal", "target", or "held", Canadian spelling', () => {
		for (const [key, en, fr] of RATIFIED) {
			for (const [lang, s] of [['en', en], ['fr', fr]] as const) {
				expect(s, `${key} ${lang}`).not.toContain('\u2014');
				expect(s.toLowerCase(), `${key} ${lang}`).not.toMatch(/\bgoals?\b|\btargets?\b|\bheld\b/);
			}
			expect(en, key).not.toMatch(/neighborhood|\bcolor\b|\bcenter\b/);
		}
	});

	it('writes French with U+2019 apostrophes and U+00A0 before every colon, and leaves nothing missing', () => {
		for (const [key, , fr] of RATIFIED) {
			expect(fr, key).not.toContain("'");
			expect(fr, key).not.toMatch(/[^\u00a0]:/);
			expect(hasString(key, 'fr'), key).toBe(true);
		}
	});
});

describe('the DRAFT block: ruled in both languages except where a row says it is a draft', () => {
	it('pins every draft row, in both languages', () => {
		expect(DRAFT).toHaveLength(14);
		for (const [key, en, fr] of DRAFT) {
			expect(t(key, 'en'), `${key} en`).toBe(en);
			expect(t(key, 'fr'), `${key} fr`).toBe(fr);
		}
	});

	it('fills `{count}` in `capture.hint.toGo` with `tv` (moved from the ratified block)', () => {
		expect(tv('capture.hint.toGo', 'en', { count: 7 })).toBe('7 core vowels to go, in any order.');
		expect(tv('capture.hint.toGo', 'fr', { count: 7 })).toBe('Il reste 7 voyelles de base, dans l’ordre de votre choix.');
	});

	it('follows the copy rules: no em dash, no "goal", "target", "held", or "hold", Canadian spelling', () => {
		for (const [key, en, fr] of DRAFT) {
			for (const [lang, s] of [['en', en], ['fr', fr]] as const) {
				expect(s, `${key} ${lang}`).not.toContain('\u2014');
				expect(s.toLowerCase(), `${key} ${lang}`).not.toMatch(/\bgoals?\b|\btargets?\b|\bheld\b|\bholds?\b/);
			}
			expect(en, key).not.toMatch(/neighborhood|\bcolor(ed)?\b|\bcenter\b/);
		}
	});

	// The brief asked for U+00A0 before « ; » too; the tree's own table (`i18n.test.ts`, OQLF) sets no space before a semicolon, and the tree wins (lane 106 report).
	it('writes French with U+2019 apostrophes, U+00A0 before every colon and question mark, and no space before a semicolon, outside an English title in italics', () => {
		for (const [key, , fr] of DRAFT) {
			const french = fr.replace(/\*[^*]*\*/g, '');
			const kept = ['sheet.provenance.undeclared', 'capture.hint.toGo'].includes(key);
			expect(fr, key).not.toContain("'");
			expect(french, key).not.toMatch(kept ? /[^\u00a0]:/ : /[^\u00a0][:?]|\s;/);
			expect(hasString(key, 'fr'), key).toBe(true);
		}
	});
});


/**
 * THE MICROPHONE LINE. The English is RULED by Dann (2026-12-08 21:24 Toronto, in his
 * words); the French, the desk's draft, is RULED by Dann (2026-12-08 21:28 Toronto). Pinned in a block of its own, as the zone note is.
 */
const MIC_BEFORE: [string, string, string] = [
	'calib.mic.before',
	'Tap Start, then allow your browser to use your microphone. Ilya listens while you intone your vowels in fry. It keeps only the measurements of that fry, but discards the audio. Your microphone shuts off once you leave the recording. Your voice never leaves this device.',
	'Touchez Commencer, puis autorisez votre navigateur à utiliser votre microphone. Ilya écoute pendant que vous entonnez vos voyelles en friture vocale. Il ne garde que les mesures de cette friture, mais efface le son. Votre microphone s’éteint dès que vous quittez l’enregistrement. Votre voix ne quitte jamais cet appareil.'
];

describe('the microphone line (lane 117): both languages ruled', () => {
	it('pins both languages, character for character', () => {
		const [key, en, fr] = MIC_BEFORE;
		expect(t(key, 'en'), `${key} en`).toBe(en);
		expect(t(key, 'fr'), `${key} fr`).toBe(fr);
	});
	it('follows the copy rules: no em dash, no "goal", "target", "held", or "hold", Canadian spelling; French with U+2019', () => {
		const [key, en, fr] = MIC_BEFORE;
		for (const s of [en, fr]) {
			expect(s, key).not.toContain('—');
			expect(s.toLowerCase(), key).not.toMatch(/\bgoals?\b|\btargets?\b|\bheld\b|\bholds?\b/);
		}
		expect(fr, key).not.toContain("'");
		expect(fr, key).not.toMatch(/[^ ][:?]|\s;/);
	});
	it('names the button as the screen’s own hint does: "Tap Start" and « Touchez Commencer » (`capture.hint.first`)', () => {
		const [, en, fr] = MIC_BEFORE;
		expect(en).toContain('Tap Start');
		expect(fr).toContain('Touchez Commencer');
	});
});
