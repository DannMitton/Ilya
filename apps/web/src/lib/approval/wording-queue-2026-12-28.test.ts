/**
 * THE WORDING QUEUE OF 2026-12-28: every line of `i18n.ts` that Dann ruled that morning (06:49 to 07:02 UTC), pinned character for character.
 * The record is `rulings/open-rulings.md` in the project's files, from "How to sing [ʌ]" on. `null` for English means that the English did not change.
 * The second list follows a ruling, but Dann had not read those exact words when they were seated.
 */
import { describe, expect, it } from 'vitest';
import { t } from '../i18n';

type Line = readonly [key: string, en: string | null, fr: string];

const RULED: readonly Line[] = [
	['cosmetic.stressAcutes.left', null, 'Russe sans marques d’accent'],
	['display.stressDiacritics.left', null, 'Russe sans marques d’accent'],
	['loupe.zoomOut', null, 'Zoom arrière'],
	['loupe.zoomIn', null, 'Zoom avant'],
	['intake.placeholder', null, 'Collez, saisissez ou déposez ici le poème publié.'],
	['intake.caption', null, 'Vous pouvez aussi déposer ici une partition ou une photo, ou choisir un fichier.'],
	['paper.blank.ask', null, 'Pour commencer, ajoutez dans ENTRÉE les paroles de votre partition (PAROLES) ou le poème d’origine (POÈME).'],
	['upload.banner.reader', null, 'Ilya a transcrit cette partition à partir d’une image (numérisation ou photo). La reconnaissance optique des notes de musique et du texte imprimé est imparfaite; vérifiez donc la lecture d’Ilya sur votre source originale. Vous pouvez corriger toute erreur dans le volet CORRECTIONS de la loupe.'],
	['calib.welcome.lede', 'Ilya will measure your voice to build a resonance profile, which is a map of your voice\'s resonances that will be applied to your repertoire to determine how well it suits your voice. Follow the prompts. This wizard assumes you read IPA. You need a working microphone and a quiet place. Ilya builds your profile from seven core vowels, which together trace the outline of your vowel space. Record all seven in one sitting, and Ilya saves your profile. Then record the other three to complete your profile. If they are still new to you, Ilya can synthesize them until you do.', 'Ilya mesurera votre voix afin de constituer un profil de résonances, c\u2019est-à-dire une carte des résonances de votre voix, qui sera ensuite appliquée à votre répertoire pour en évaluer la correspondance. Suivez les indications. Cet assistant présume que vous lisez l\u2019API. Il vous faut un microphone qui fonctionne et un endroit calme. Ilya établit votre profil à partir de sept voyelles de base, qui tracent ensemble le contour de votre espace vocalique. Captez les sept en une seule séance, et Ilya enregistre votre profil. Captez ensuite les trois autres pour compléter votre profil. Si elles vous sont encore nouvelles, Ilya peut les synthétiser d’ici là.'],
	['calib.welcome.fryAnswer', null, 'Un registre vocal grave et grésillant, facile à prolonger et doux pour la voix. Ilya y lit vos résonances.'],
	['calib.readiness.intro', null, 'D\u2019abord, Ilya écoute un moment le bruit ambiant. Puis il vous demande trois secondes de friture vocale, pour vérifier que le microphone vous entend. Trois clics discrets annoncent le début de l\u2019enregistrement, en laissant le temps de prendre une respiration calme au troisième clic.'],
	['calib.mic.before', null, 'Appuyez sur «\u00a0Commencer\u00a0», puis autorisez votre navigateur à accéder à votre microphone. Ilya écoute pendant que vous produisez vos voyelles en friture vocale. Il ne garde que les mesures de cette friture et efface le son. Votre microphone s\u2019éteint dès que vous quittez l\u2019enregistrement. Votre voix ne quitte jamais cet appareil.'],
	['calib.readiness.noFry', null, 'Ilya a entendu le bruit ambiant, mais pas de friture vocale. Réessayez ou continuez\u00a0: chaque voyelle vérifie la friture à son tour.'],
	['calib.readiness.marginal', 'Your fry is at the edge of what Ilya can measure. Try a little lower or higher.', 'Votre friture est à la limite de ce qu’Ilya peut mesurer. Essayez un peu plus grave ou un peu plus aigu.'],
	['pacifier.singFirst', null, 'Chantez {v} comme d’habitude, confortablement, dans le grave ou le médium.'],
	['pacifier.nowSustain', null, 'Prolongez le son. Ilya mesure.'],
	['pacifier.captured', null, 'Vous avez capté {v}.'],
	['pacifier.error.tooShort', null, 'Cet échantillon était un peu court. Pouvez-vous prolonger la friture un instant de plus?'],
	['pacifier.error.default', null, 'Ilya n’a pas pu lire cette prise. Veuillez la refaire.'],
	['calib.pane.door.again', 'Record your vowel again', 'Capter de nouveau votre voyelle'],
	['calib.pane.door.insights', null, 'Ce que disent les REMARQUES, et comment'],
	['calib.characteristics.lede', null, 'Ces valeurs facultatives précisent le CHANT et les REMARQUES. Tout champ peut rester vide. Là où une valeur manque, l\u2019analyse demeure générale sur ce point.'],
	['octave.readLowerVoiceType', null, 'Ces notes sont placées une octave sous leur hauteur imprimée, là où votre type de voix les chante. Ilya les place ainsi pour que ce qu\u2019il vous indique corresponde à votre voix. Pour voir les notes telles qu\u2019imprimées, choisissez «\u00a0Telle qu\u2019écrite\u00a0».'],
	['octave.readLowerVoiceTypePrint', null, 'Ces notes sont placées une octave sous leur hauteur imprimée, là où votre type de voix les chante. Ilya les place ainsi pour que ce qu\u2019il vous indique corresponde à votre voix.'],
	['upload.banner.noLyrics', null, 'Cette partition n’a pas de paroles. Collez le poème dans le champ POÈME, et Ilya en placera les mots sous les notes, à raison d’une syllabe par note. Sélectionnez une note pour déplacer une syllabe.'],
	['upload.banner.noLyricsScan', null, 'Ilya a lu les notes, mais pas les paroles en dessous. Collez le poème dans le champ POÈME, et Ilya en placera les mots sous les notes. Pour déplacer une syllabe, utilisez les commandes SYLLABES de la loupe.'],
	['upload.banner.wordsPartlyRead', null, 'Ilya lit encore imparfaitement les paroles imprimées et n’a pas pu lire celles des mesures {bars}. Choisissez une mesure pour la voir telle qu’imprimée et compléter les paroles manquantes. Vérifiez chaque mot sur votre partition.'],
	['upload.banner.wordsPartlyReadOne', null, 'Ilya lit encore imparfaitement les paroles imprimées et n’a pas pu lire celles de la mesure {bar}. Choisissez la mesure pour la voir telle qu’imprimée et compléter les paroles manquantes. Vérifiez chaque mot sur votre partition.'],
	['replace.words.body', null, 'Ilya n’a pas trouvé de paroles dans votre nouvelle partition et ne peut donc pas savoir si votre poème et vos paroles y correspondent. S’il s’agit d’une autre édition de la pièce sur laquelle vous travailliez, veuillez les conserver. S’il s’agit d’une autre pièce, veuillez les effacer.'],
	['recognize.body', null, 'Vous avez déjà travaillé cette partition dans %s. Voulez-vous ouvrir cette pièce ou recommencer ici?'],
	['recognize.open', null, 'Ouvrir l’autre pièce'],
	['recognize.here', null, 'Recommencer ici'],
	['insights.identity', null, 'REMARQUES pour {voice} · {voiceType} · voyelles captées le {date}'],
	['insights.verdict.heading', null, 'Cette tonalité vous convient-elle?'],
	['insights.finding.tighten', null, 'Le {vowel}, prolongé au sommet de votre étendue, est exposé : la voyelle peut se resserrer.'],
	['insights.finding.turnover', null, 'Le {vowel}, prolongé au sommet de votre étendue, est exposé : le son peut s’étaler ou se serrer.'],
	['insights.finding.passaggio', null, 'Cela tombe près de votre *passaggio*; préparez le changement de timbre.'],
	['insights.finding.timbreOpenToClose', null, 'Votre {vowel} passe du timbre ouvert au timbre fermé à l’intérieur du mot\u00a0: la couleur change pendant que vous le chantez.'],
	['insights.finding.timbreCloseToOpen', null, 'Votre {vowel} passe du timbre fermé au timbre ouvert à l’intérieur du mot\u00a0: la couleur change pendant que vous le chantez.'],
	['insights.finding.sustain', null, 'Ce {vowel} prolongé se pose sur sa hauteur de changement de timbre; la couleur peut sembler instable.'],
	['insights.silence.noVoice', null, 'Commencez par VOIX.'],
	['insights.silence.noBoth', null, 'Commencez par VOIX, puis ajoutez une partition dans ENTRÉE.'],
	['insights.r2.frame', null, 'Les conseils d’Ilya sont tirés de la rencontre entre votre voix, telle que vous la captez et la décrivez, et les exigences de la musique que vous étudiez. Des citations relient les constats d’Ilya à des passages précis de la littérature en pédagogie du chant. Comme un logiciel ne peut pas vous entendre chanter, discutez des suggestions d’Ilya avec votre professeure ou professeur de chant.'],
	['insights.r2.unlikely.shareHeld', 'In this key, {n} percent of the singing lies at or above your primo passaggio, {primo}, and bar {bar} holds {a} {pitch} {vowel} for about {s} seconds, above your secondo passaggio, {secondo}.', 'Dans cette tonalité, {n} % du chant se situe à la hauteur de votre *primo passaggio*, {primo}, ou au-dessus, et la mesure {bar} prolonge un {vowel} sur {pitch} pendant environ {s} secondes, au-dessus de votre *secondo passaggio*, {secondo}.'],
	['insights.r2.unlikely.share', 'In this key, {n} percent of the singing lies at or above your primo passaggio, {primo}.', 'Dans cette tonalité, {n} % du chant se situe à la hauteur de votre *primo passaggio*, {primo}, ou au-dessus.'],
	['insights.r2.nearPassaggioOne', null, 'À la mesure {bars}, des notes se situent près de votre *passaggio*.'],
	['markup.wordless.body', null, 'Ilya a lu les notes, mais pas les paroles en dessous. Collez le poème dans le champ POÈME, et Ilya en placera les mots sous les notes.'],
	['insights.event.handoff.fact', null, '{where} la voyelle prolongée se situe là où la partie la plus puissante du son passe de la deuxième résonance de la voyelle à la première.'],
	['insights.event.mezzo.place', null, '{where} un {vowel} prolongé se situe là où votre registre change et où la hauteur atteint la première résonance de la voyelle.'],
	['comment.working.where.turnPast', null, 'au-dessus de la hauteur où votre [{vowel}] change de timbre (autour de {turn})'],
	['comment.working.consequence.closedU', null, 'Ici, le [{vowel}] tend à s’ouvrir un peu de lui-même {cite:RMR-057}; mais, gardé fermé, il tend vers un timbre *youhou* {cite:PVA2-C-025}.'],
	['comment.working.try.mixed.action', null, 'chanter d\u2019abord le passage entièrement sur [œ], puis chaque note sur un [œ] très bref qui passe aussitôt à la voyelle écrite, avant de revenir au texte'],
	['comment.working.try.preface.action', null, 'chanter «\u00a0you\u00a0» sur cinq notes descendantes rapides, puis le [{vowel}] seul, sans le [j], en gardant la même forme des lèvres et du visage'],
	['voiceIntake.top.stem', null, 'Où en est votre aigu en ce moment, autour de votre <em>secondo passaggio</em> et au-dessus?'],
	['voiceIntake.top.3', null, 'Cela fonctionne en travail personnel quand je le prépare.'],
	['voiceIntake.bottom.stem', null, 'Où en sont vos notes graves en ce moment?'],
	['voiceIntake.sustained.stem', null, 'Comment se passent vos notes prolongées en ce moment?'],
	['voiceType.hint', null, 'Choisissez la catégorie dans laquelle vous vous classez. Vous pouvez la préciser.'],
	['watch.line.tighten', null, 'Mesure {bar}\u00a0: le {vowel}, prolongé au sommet de votre étendue, est exposé\u00a0: la voyelle peut se resserrer.'],
	['watch.line.turnover', null, 'Mesure {bar}\u00a0: le {vowel}, prolongé au sommet de votre étendue, est exposé\u00a0: le son peut s’étaler ou se serrer.'],
	['watch.line.passaggioWord', null, 'Mesure {bar}\u00a0: «\u00a0{word}\u00a0» tombe près de votre *passaggio*; préparez le changement de timbre.'],
	['watch.line.passaggio', null, 'Mesure {bar}\u00a0: votre {vowel} tombe près de votre *passaggio*; préparez le changement de timbre.'],
	['watch.line.timbreOpenToClose', null, 'Mesure {bar}\u00a0: votre {vowel} passe du timbre ouvert au timbre fermé à l’intérieur du mot, de sorte que la couleur change pendant que vous le chantez.'],
	['watch.line.timbreCloseToOpen', null, 'Mesure {bar}\u00a0: votre {vowel} passe du timbre fermé au timbre ouvert à l’intérieur du mot, de sorte que la couleur change pendant que vous le chantez.'],
	['watch.line.timbreOpenToCloseWord', null, 'Mesure {bar}\u00a0: votre {vowel} sur «\u00a0{word}\u00a0» passe du timbre ouvert au timbre fermé à l’intérieur du mot, de sorte que la couleur change pendant que vous le chantez.'],
	['watch.line.timbreCloseToOpenWord', null, 'Mesure {bar}\u00a0: votre {vowel} sur «\u00a0{word}\u00a0» passe du timbre fermé au timbre ouvert à l’intérieur du mot, de sorte que la couleur change pendant que vous le chantez.'],
	['watch.line.sustain', null, 'Mesure {bar}\u00a0: ce {vowel} prolongé se pose sur sa hauteur de changement de timbre; la couleur peut sembler instable.'],
	['watch.advice.maleTurnover', null, 'laisser le [{vowel}] changer de timbre et se rassembler ici, plutôt que de l\u2019ouvrir davantage pour obtenir plus de son; dans cet aigu, la brillance tend à venir d’un son qui se pose, et non d’un son qu’on élargit'],
	['insights.key.noneBetter', null, 'Pas de meilleure tonalité\u00a0: aucune autre, à un triton ou moins, n’atténue ces difficultés.'],
	['insights.key.part.sustained', null, 'une note prolongée au-dessus de {secondo}, à la mesure {bar}'],
	['insights.key.part.sustainedNone', null, 'aucune note prolongée au-dessus de {secondo}'],
	['sheet.legend.placeholder', null, 'Une valeur fondée sur la recherche pour le type de voix choisi. Votre propre profil la remplace une fois vos sept voyelles de base captées.'],
	['capture.cue.isCaptured', null, 'Vous avez capté {v}.'],
	['capture.unclear', null, 'Ilya n’a pas obtenu de mesure nette cette fois-ci. Essayez de nouveau.'],
	['install.phoneReason', null, 'Vos pièces et votre profil vocal resteront plus sûrement sur ce téléphone.'],
	['welcome.credit', 'Made by <a target="_blank" rel="noopener" href="https://dannmitton.com">Dann Mitton</a>, voice teacher and researcher, on the method in Craig Grayson\u2019s <a target="_blank" rel="noopener" href="https://hdl.handle.net/1773/20548"><em>Russian Lyric Diction</em></a> (Washington, 2012) and on Dann’s own doctoral research, <a target="_blank" rel="noopener" class="nowrap" href="https://hdl.handle.net/1807/100864"><em>Sung Russian for the Low Male Voice Classical Singer</em></a> (Toronto, 2020).', 'Créé par <a target="_blank" rel="noopener" href="https://dannmitton.com">Dann Mitton</a>, professeur de chant et chercheur, d’après la méthode de Craig Grayson, <a target="_blank" rel="noopener" href="https://hdl.handle.net/1773/20548"><em>Russian Lyric Diction</em></a> (Washington, 2012), et les recherches doctorales de Dann, <a target="_blank" rel="noopener" class="nowrap" href="https://hdl.handle.net/1807/100864"><em>Sung Russian for the Low Male Voice Classical Singer</em></a> (Toronto, 2020).'],
	['welcome.licenceShort', null, 'Gratuit et à code ouvert, sous <a target="_blank" rel="noopener" href="https://www.gnu.org/licenses/agpl-3.0.html">licence publique générale GNU Affero, version\u00a03</a>.'],
];

const FOLLOWS: readonly Line[] = [
	['analysis.broad.body', null, 'Analyse générale\u00a0: pour voir {items} sur cette partition, décrivez votre étendue, votre zone de travail confortable et vos *passaggi* dans VOIX. La prévision reflète déjà vos propres résonances.'],
	['analysis.broad.body.generic', null, 'Analyse générale\u00a0: pour voir {items} sur cette partition, décrivez votre étendue, votre zone de travail confortable et vos *passaggi* dans VOIX. La prévision repose sur des valeurs fondées sur la recherche pour le type de voix que vous avez choisi, jusqu’à ce que vous échantillonniez vos sept voyelles de base en friture vocale, également dans VOIX.'],
	['insights.identityUncalibrated', null, 'REMARQUES pour {voice} · {voiceType} · aucune voyelle captée'],
	['insights.method.typed', null, 'Méthode\u00a0: calculé à partir de vos voyelles captées le {date}, des caractéristiques vocales que vous avez indiquées et de la partition telle que chantée, reprises comprises.'],
	['insights.method.untyped', null, 'Méthode\u00a0: calculé à partir de vos voyelles captées le {date} et de la partition telle que chantée, reprises comprises.'],
	['insights.r2.vowels.noTurn', null, '{s}, aucune première résonance mesurée dans VOIX'],
	['comment.working.where.turnJustPast', null, 'juste au-dessus de la hauteur où votre [{vowel}] change de timbre (autour de {turn})'],
	['insights.key.noWorkable', null, 'Aucune tonalité, à un triton ou moins, ne fait entrer cette pièce dans votre étendue. L’aborder comme un projet technique ou choisir un autre répertoire vous revient.'],
	['capture.firstTime', null, '« Commencer » vous laisse le temps d’une respiration; chantez ensuite {v} comme d’habitude, confortablement, dans le grave ou le médium, pour coordonner la forme de votre conduit vocal. Puis arrêtez de chanter, mais maintenez cette forme sans son. Recommencez alors : cette fois, faites passer le son par cette forme vocalique, en friture vocale aisée. Ilya compare deux échantillons de friture pour trouver vos résonances.'],
];

describe('the wording queue of 2026-12-28', () => {
	it.each([...RULED, ...FOLLOWS])('%s', (key, en, fr) => {
		if (en !== null) expect(t(key, 'en')).toBe(en);
		expect(t(key, 'fr')).toBe(fr);
	});
});
