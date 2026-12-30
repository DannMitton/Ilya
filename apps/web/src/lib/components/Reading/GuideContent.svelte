<script lang="ts">
	/* About twenty tests read this file as text: its French, its figures, its links, and paragraphs by their ids (`ratified-lines.test.ts`, `guide-outline.test.ts`). */
	import { onMount } from 'svelte'; import type { Language } from '$lib/i18n';
	import { ILYA_VERSION, ILYA_BUILD, ILYA_VERSION_YEAR } from '$lib/version';
	import GuideSources from './GuideSources.svelte';
	import GuideSchematic from './GuideSchematic.svelte';
	import GuideFigure from './GuideFigure.svelte'; import FryCues from './FryCues.svelte';
	import ReportLink from '$lib/components/ReportLink.svelte'; import type { ReportSubject } from '$lib/report';
	import { scrollToAnchor } from '$lib/scroll-to-anchor';
	import { screenHidden, onReadingPopstate, screensBehind } from '$lib/reading-screens.svelte';
	import { currentGuideAnchor } from '$lib/guide-anchors';
	import GuideScreenLinks from './GuideScreenLinks.svelte'; import ReadingFind from './ReadingFind.svelte'; import UkraineSentence from './UkraineSentence.svelte'; import GlossSigil from '$lib/components/Paper/GlossSigil.svelte';

	interface Props {
		language: Language;
		onready?: () => void; whole?: boolean; // `whole`: Find's own copy, read once and never shown
	}

	let { language, onready, whole = false }: Props = $props();

	/* One screen at a time; the browser's Back and Forward move between screens. */
	onMount(() => {
		if (whole) return; onready?.();
		return onReadingPopstate('guide', (id) => scrollToAnchor(currentGuideAnchor(id)));
	});

	/* The privacy statement's two Report controls. Since lane 167 they open the Report panel (`ReportPanel.svelte`). */
	const privacySubject = $derived<ReportSubject>({ kind: 'general', place: language === 'fr' ? 'Votre vie privée' : 'Your privacy' });

	/* A link to another part of the GUIDE ("→ Correct Ilya’s reading", "Go further") scrolls as the
	   table of contents does, and writes the anchor to the address bar. */
	function followGuideLink(event: MouseEvent) {
		const a = (event.target as HTMLElement | null)?.closest('a[href^="#guide-"]');
		if (!a) return;
		event.preventDefault();
		const id = a.getAttribute('href')!.slice(1);
		history.pushState(null, '', `#${id}`);
		scrollToAnchor(id);
	}
</script>

<svelte:document onclick={followGuideLink} />

						{#if language === 'fr'}
						<h1 class="sr-only">Guide</h1>

						<section class="screen screen-home" data-screen="guide-start" hidden={screenHidden('guide-start')}>
						<div class="find-slot"><ReadingFind {language} doc="guide" /></div>
						<div class="chapter-band band-guide band-jewel" tabindex="-1">
							<h2 id="guide-start" class="sr-only">Commencer ici</h2>
							<div class="band-deck"><em>Ilya</em> transcrit le russe chanté, le place sous les notes de votre partition et montre comment une pièce se situe dans une voix.</div>
						</div>
						<UkraineSentence {language} />
						<h2 id="guide-quickstarts" class="home-label" data-screen-top>DÉMARRAGES RAPIDES</h2>
						<ol class="home-rows">
							<li><a class="home-row" href="#guide-qs-transcribe"><span class="row-num">1<span class="num-sep">{'. '}</span></span><span class="row-body"><span class="row-title" role="heading" aria-level="3">Transcrire un texte russe</span> <span class="row-scene">J’ai besoin d’une transcription de mon poème russe prête pour ma prochaine leçon.</span></span><span class="row-arrow" aria-hidden="true">→</span></a></li>
							<li><a class="home-row" href="#guide-qs-profile"><span class="row-num">2<span class="num-sep">{'. '}</span></span><span class="row-body"><span class="row-title" role="heading" aria-level="3">Construire votre profil de résonances</span> <span class="row-scene">J’ai besoin de savoir comment ma voix façonne chaque voyelle.</span></span><span class="row-arrow" aria-hidden="true">→</span></a></li>
							<li><a class="home-row" href="#guide-qs-reading"><span class="row-num">3<span class="num-sep">{'. '}</span></span><span class="row-body"><span class="row-title" role="heading" aria-level="3">Corriger la lecture</span> <span class="row-scene">Ma partition numérisée doit être fidèle à la source imprimée, mesure par mesure.</span></span><span class="row-arrow" aria-hidden="true">→</span></a></li>
							<li><a class="home-row" href="#guide-qs-melody"><span class="row-num">4<span class="num-sep">{'. '}</span></span><span class="row-body"><span class="row-title" role="heading" aria-level="3">Lire CHANT</span> <span class="row-scene">Où le timbre de chaque voyelle change-t-il dans cette pièce, pour ma voix?</span></span><span class="row-arrow" aria-hidden="true">→</span></a></li>
							<li><a class="home-row" href="#guide-qs-insights"><span class="row-num">5<span class="num-sep">{'. '}</span></span><span class="row-body"><span class="row-title" role="heading" aria-level="3">Lire REMARQUES</span> <span class="row-scene">Je choisis du répertoire russe pour ma voix et je veux les faits, pour chaque pièce.</span></span><span class="row-arrow" aria-hidden="true">→</span></a></li>
						</ol>

						<h2 class="home-label home-howdo">COMMENT…</h2>
						<GuideScreenLinks parent="guide-howdo" {language} variant="rows" /><p class="home-pointer">Ouvrez <strong>LES COMMANDES</strong>, au bas de l’écran, pour la table des matières complète : Référence, Votre vie privée, Licences et plus encore.</p>
						</section>

						{#if whole || screensBehind('guide')}<section class="screen screen-qs" data-screen="guide-qs-transcribe" hidden={screenHidden('guide-qs-transcribe')}>
						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> Démarrages rapides</a>
						<div class="chapter-band band-guide screen-head">
							<p class="band-eyebrow">DÉMARRAGE RAPIDE · 7 ÉTAPES</p>
							<h3 id="guide-qs-transcribe">Transcrire un texte russe</h3>
							<p class="qs-scene"><em>J’ai besoin d’une transcription de mon poème russe prête pour ma prochaine leçon.</em></p>
						</div>

						<ol class="qs-steps">
							<li><span class="step-num">1<span class="num-sep">{'. '}</span></span><strong>Ouvrez <em>Ilya</em></strong>, puis choisissez Commencer. Si <em>Ilya</em> propose de s’installer sur votre téléphone, les deux choix conviennent.</li>
							<li><span class="step-num">2<span class="num-sep">{'. '}</span></span><strong>Choisissez TEXTE</strong> en haut de l’écran, puis ouvrez ENTRÉE dans LES COMMANDES. Si vous ne voyez pas ENTRÉE, choisissez LES COMMANDES au bas de l’écran ou l’icône de volet à côté d’<em>Ilya</em>, en haut à gauche.</li>
							<li><span class="step-num">3<span class="num-sep">{'. '}</span></span><strong>Collez le poème</strong> dans POÈME. <em>Ilya</em> en compte les lignes, pour que vous puissiez vous assurer que tout est arrivé intact. <GuideFigure name="qs-transcribe-3-paste" alt={'ENTRÉE, avec un poème de quatre vers collé dans POÈME; en dessous, POÈME : 4 lignes.'} {language} /></li>
							<li><span class="step-num">4<span class="num-sep">{'. '}</span></span><strong>Lisez votre transcription</strong> dans TEXTE, où chaque mot s’affiche en colonne, avec l’API en haut, le russe au milieu et une courte glose du dictionnaire en dessous. Pour les mots marqués « À VÉRIFIER », c’est à vous de placer l’accent tonique sur la bonne syllabe. <GuideFigure name="qs-transcribe-4-text" alt={'TEXTE présente le poème mot à mot : l’API en haut, le russe au milieu, la glose en dessous. Un mot, Альпухары, porte un cadre pointillé marqué À VÉRIFIER.'} {language} /></li>
							<li><span class="step-num">5<span class="num-sep">{'. '}</span></span><strong>Sélectionnez un mot marqué</strong> « À VÉRIFIER », puis placez l’accent tonique sur la bonne syllabe et indiquez à <em>Ilya</em> d’où il vient : Dictionnaire si vous l’avez trouvé dans un dictionnaire, Compositrice ou compositeur si la mise en musique le fixe, ou Mon choix s’il relève de votre jugement. D’autres voyelles peuvent changer selon l’accent que vous placez : c’est normal. <GuideFigure name="qs-transcribe-5-card" alt={'La fiche du mot Alpoukhary : ses lettres groupées par syllabe, chacune sur son son, un cercle sous chaque syllabe, et la rangée Dictionnaire, Compositrice ou compositeur, Mon choix pour la syllabe 3.'} {language} /> <GuideFigure name="qs-transcribe-5b-stressed" alt={'La même fiche, la syllabe 3 accentuée et marquée comme choix de la partition : chaque syllabe nomme maintenant sa position, de prétonique éloignée à posttonique immédiate.'} {language} /></li>
							<li><span class="step-num">6<span class="num-sep">{'. '}</span></span><strong>Réglez chaque mot marqué.</strong> À mesure que le compte descend à zéro, remarquez que la légende de la page explique chaque marque que vous avez posée, afin que la personne qui vous enseigne ou vous accompagne voie quels choix sont les vôtres. <GuideFigure name="qs-transcribe-6-page" alt={'La strophe, une fois Альпухары réglé : une petite note de musique indique que son accent vient de la partition.'} {language} /> <GuideFigure name="qs-transcribe-6b-legend" alt={'Le bas de la page, où la légende explique cette marque : Accent selon la partition.'} {language} /></li>
							<li><span class="step-num">7<span class="num-sep">{'. '}</span></span><strong>Imprimez la transcription.</strong> Choisissez Imprimer, puis enregistrez un PDF ou imprimez sur papier.</li>
						</ol>

						<p class="qs-leave"><strong>Vous terminez avec</strong> une transcription imprimée et la raison de chaque accent.</p>
						<p class="qs-further"><strong>Pour aller plus loin :</strong> <a href="#guide-do-word-stack">Lire un mot en colonne</a>, <a href="#guide-do-why-syllable">Comprendre pourquoi une syllabe sonne ainsi</a>, <a href="#guide-do-edit-a-gloss">Modifier une glose</a>.</p>

						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> Démarrages rapides</a>
						</section>

						<section class="screen screen-qs" data-screen="guide-qs-profile" hidden={screenHidden('guide-qs-profile')}>
						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> Démarrages rapides</a>
						<div class="chapter-band band-guide screen-head">
							<p class="band-eyebrow">DÉMARRAGE RAPIDE · 6 ÉTAPES</p>
							<h3 id="guide-qs-profile">Construire votre profil de résonances</h3>
							<p class="qs-scene"><em>J’ai besoin de savoir comment ma voix façonne chaque voyelle.</em></p>
						</div>

						<ol class="qs-steps">
							<li><span class="step-num">1<span class="num-sep">{'. '}</span></span><strong>Choisissez TEXTE</strong> en haut de l’écran, puis nommez votre profil dans VOIX. Si vous ne voyez pas VOIX, choisissez LES COMMANDES au bas de l’écran ou l’icône de volet à côté d’<em>Ilya</em>, en haut à gauche. Le profil conserve tout ce qu’<em>Ilya</em> apprend sur cette voix. <GuideFigure name="qs-profile-1-name" alt={'VOIX demande un nom de profil; le nom est saisi, Démarrer à côté.'} {language} /></li>
							<li><span class="step-num">2<span class="num-sep">{'. '}</span></span><strong>Choisissez votre type de voix</strong> dans Capter vos voyelles. <em>Ilya</em> n’a pas encore entendu votre voix : il part donc de ce qui est typique de ce type de voix. Quand vous aurez capté vos sept voyelles de base, <em>Ilya</em> travaillera plutôt à partir de votre voix.</li>
							<li><span class="step-num">3<span class="num-sep">{'. '}</span></span><strong>Lancez la captation</strong> avec Commencer. À l’écran Préparation, choisissez de nouveau Commencer et autorisez l’accès au microphone. <em>Ilya</em> écoute un instant le bruit ambiant pendant que vous restez en silence, vous laisse le temps d’une respiration, puis vous demande trois secondes de friture vocale pour s’assurer qu’il vous entend. <GuideFigure name="qs-profile-3-testline" alt={'La friture d’essai : le grand cercle, la ligne passée du rouge du silence au jaune de la respiration, puis au vert, et le mot Friture.'} {language} /></li>
							<li><span class="step-num">4<span class="num-sep">{'. '}</span></span><strong>Produisez chaque voyelle</strong>, une à la fois. Pour commencer, appuyez sur le grand cercle. Après une respiration, chantez la voyelle comme d’habitude, confortablement, dans le grave ou le médium. Puis arrêtez, gardez la forme de la voyelle en silence et recommencez en friture vocale. <em>Ilya</em> ne mesure que la friture, dont le grésillement dense révèle vos résonances plus clairement qu’un son chanté. Les échantillons de friture peuvent varier : <em>Ilya</em> vous en demande donc deux, pour les comparer. Respirez entre les deux, et maintenez la forme de votre conduit vocal pour la voyelle voulue. Quand les deux ne concordent pas suffisamment, <em>Ilya</em> vous en demande un troisième à la fin de votre séance. Ouvrez « Qu’est-ce que la friture vocale? » si vous découvrez ce son. <em>Ilya</em> conserve les mesures et efface l’enregistrement. <GuideFigure name="qs-profile-4-take" alt={'Une prise de [i] à l’étape de la friture : le grand cercle, la ligne qui en parcourt le bord en jaune, en vert et en rouge, et le mot Friture.'} {language} /></li>
							<li><span class="step-num">5<span class="num-sep">{'. '}</span></span><strong>Captez les sept voyelles de base</strong>, dans l’ordre de votre choix : [i], [e], [ɛ], [a], [ɑ], [o] et [u]. <em>Ilya</em> enregistre votre profil une fois les sept captées. Si une voyelle ne se lit pas encore nettement, passez-la pour l’instant : <em>Ilya</em> vous la proposera de nouveau une fois les autres captées. Captez ensuite [ɨ], [ɪ] et [ʌ], ou laissez <em>Ilya</em> les synthétiser pour vous, un bon choix si ces voyelles vous sont encore nouvelles. Captez de nouveau n’importe quelle voyelle quand vous le souhaitez : une reprise nette remplace votre lecture précédente, mais une reprise qui ne l’est pas la laisse telle quelle.</li>
							<li><span class="step-num">6<span class="num-sep">{'. '}</span></span>Pour voir vos voyelles sur un graphique, choisissez ← Retour, puis <strong>ouvrez Votre espace vocalique</strong> dans VOIX. La région de chaque voyelle apparait sous la forme d’un ovale coloré, un repère visuel et non une mesure. Un point plein est une voyelle que vous avez captée. Un point évidé est une valeur qu’<em>Ilya</em> prévoit : la valeur par défaut de votre type de voix jusqu’à ce que vous ayez capté les sept voyelles de base, puis, pour [ɨ], [ɪ] ou [ʌ], une valeur qu’<em>Ilya</em> synthétise à partir de vos sept voyelles. Le tableau sous le graphique donne les deux résonances de chaque point en hertz (Hz) et le nom de la note la plus proche. <GuideFigure name="qs-profile-5-space" alt={'Votre espace vocalique pour une voix exemple de basse : un point plein pour chacune des dix voyelles, toutes captées, et le tableau des lectures.'} {language} /></li>
						</ol>

						<p class="qs-leave"><strong>Vous terminez avec</strong> un profil de résonances, mesuré à partir de votre propre voix, sur lequel s’appuient CHANT et REMARQUES.</p>
						<p class="qs-further"><strong>Pour aller plus loin :</strong> <a href="#guide-do-range">Décrire votre étendue, votre zone de travail confortable et vos <em>passaggi</em></a>; <a href="#guide-why-fry">Pourquoi <em>Ilya</em> écoute votre friture vocale</a>; <a href="#guide-why-profile">Ce qu’il faut à <em>Ilya</em> pour compléter un profil</a>.</p>

						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> Démarrages rapides</a>
						</section>

						<section class="screen screen-qs" data-screen="guide-qs-reading" hidden={screenHidden('guide-qs-reading')}>
						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> Démarrages rapides</a>
						<div class="chapter-band band-guide screen-head">
							<p class="band-eyebrow">DÉMARRAGE RAPIDE · 6 ÉTAPES</p>
							<h3 id="guide-qs-reading">Corriger la lecture</h3>
							<p class="qs-scene"><em>Ma partition numérisée doit être fidèle à la source imprimée, mesure par mesure.</em></p>
						</div>

						<p>Suivez ces étapes avant de lire CHANT ou REMARQUES.</p>

						<ol class="qs-steps">
							<li><span class="step-num">1<span class="num-sep">{'. '}</span></span><strong>Choisissez CHANT</strong> en haut de l’écran, puis ajoutez l’image dans ENTRÉE. Si vous ne voyez pas ENTRÉE, choisissez LES COMMANDES au bas de l’écran ou l’icône de volet à côté d’<em>Ilya</em>, en haut à gauche. Un bandeau vous indique qu’<em>Ilya</em> a tiré cette partition d’une image, pour que vous pensiez à vérifier sa lecture sur votre original. La lecture d’une partition numérisée prend quelques minutes, et une barre de progression en suit l’avancement. <GuideFigure name="qs-reading-1-banner" alt={'Le bandeau qui indique qu’Ilya a transcrit cette partition à partir d’une image, et qu’il faut vérifier sa lecture sur votre source.'} {language} /></li>
							<li><span class="step-num">2<span class="num-sep">{'. '}</span></span><strong>Sélectionnez une note</strong> dans CHANT pour ouvrir la LOUPE sur sa mesure. La mesure imprimée de votre partition s’affiche à côté de la lecture d’<em>Ilya</em>, pour que vous puissiez comparer les deux d’un coup d’œil. Lorsqu’<em>Ilya</em> n’a pas pu lire les paroles de certaines mesures, un autre bandeau nomme ces mesures : choisissez-en une pour ouvrir la LOUPE à cet endroit. <GuideFigure name="qs-reading-2-loupe" alt={'La LOUPE sur une mesure : la mesure imprimée de la numérisation en haut, la lecture d’Ilya en dessous.'} {language} /></li>
							<li><span class="step-num">3<span class="num-sep">{'. '}</span></span><strong>Parcourez les mesures</strong> avec Mesure précédente et Mesure suivante. Lorsque les temps d’une mesure ne correspondent pas au chiffrage de mesure, l’étiquette de la LOUPE l’indique, par exemple « mes. 12 · 3 sur 4, incomplète », pour que vous repériez vite une note mal lue.</li>
							<li><span class="step-num">4<span class="num-sep">{'. '}</span></span><strong>Corrigez la note</strong> dans CORRECTIONS : changez sa durée, sa hauteur ou son altération, ajoutez une petite note ou changez l’armure à partir de cette mesure, pour que la lecture d’<em>Ilya</em> soit fidèle à l’original. <GuideFigure name="qs-reading-4-corrections" alt={'Le volet CORRECTIONS, ouvert sous la LOUPE : durée, hauteur, altération et les autres changements pour la note sélectionnée.'} {language} /></li>
							<li><span class="step-num">5<span class="num-sep">{'. '}</span></span><strong>Placez une syllabe</strong> dans SYLLABES : sélectionnez sa note, puis touchez la syllabe, et elle se pose sur cette note, pour que les paroles tombent sous les notes comme dans l’original. Ajoutez une frontière après un mot là où l’original en montre une. <GuideFigure name="qs-reading-5-syllables" alt={'Le volet SYLLABES, ouvert sous la LOUPE : les syllabes de la pièce, vers par vers, prêtes à être placées sur la note sélectionnée.'} {language} /></li>
							<li><span class="step-num">6<span class="num-sep">{'. '}</span></span><strong>Revenez à CHANT</strong>, puis à REMARQUES, une fois que chaque mesure correspond à l’original, pour que tout ce qu’<em>Ilya</em> vous montre repose sur votre partition corrigée.</li>
						</ol>

						<p class="qs-leave"><strong>Vous terminez avec</strong> une partition fidèle à l’original, prête pour toutes les étapes suivantes.</p>
						<p class="qs-further"><strong>Pour aller plus loin :</strong> <a href="#guide-do-fix-scan">Corriger une partition numérisée</a>; <a href="#guide-do-break">Placer une frontière après un mot</a>.</p>

						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> Démarrages rapides</a>
						</section>

						<section class="screen screen-qs" data-screen="guide-qs-melody" hidden={screenHidden('guide-qs-melody')}>
						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> Démarrages rapides</a>
						<div class="chapter-band band-guide screen-head">
							<p class="band-eyebrow">DÉMARRAGE RAPIDE · 5 ÉTAPES</p>
							<h3 id="guide-qs-melody">Lire CHANT</h3>
							<p class="qs-scene"><em>Où le timbre de chaque voyelle change-t-il dans cette pièce, pour ma voix?</em></p>
						</div>

						<ol class="qs-steps">
							<li><span class="step-num">1<span class="num-sep">{'. '}</span></span><strong>Choisissez CHANT</strong> en haut de l’écran, puis préparez la voix dans VOIX : créez le profil de la personne pour qui vous lisez et choisissez un type de voix (voir Construire votre profil de résonances). Si vous ne voyez pas VOIX, choisissez LES COMMANDES au bas de l’écran ou l’icône de volet à côté d’<em>Ilya</em>, en haut à gauche.</li>
							<li><span class="step-num">2<span class="num-sep">{'. '}</span></span><strong>Déposez la partition</strong> dans ENTRÉE : un fichier Finale, un fichier MusicXML, un PDF, une numérisation ou une photographie.</li>
							<li><span class="step-num">3<span class="num-sep">{'. '}</span></span><strong>Ouvrez CHANT</strong> pour voir la pièce avec le russe et son API sous les notes. La hampe de chaque note montre le timbre de sa voyelle à cette hauteur : vers le bas pour le timbre ouvert, la couleur plus claire, plus proche de la parole; vers le haut pour le timbre fermé, la couleur plus ronde et plus sombre. Un contour rouge entoure une note dont la hauteur se situe à moins d’un demi-ton de la première résonance de sa voyelle (fR1). Une tête lavande, expliquée dans la légende, marque la hauteur de changement de timbre de cette voix pour cette voyelle. Un contour en pointillé ou une tête évidée repose sur une valeur par défaut : confirmez cette marque avec la voix de la personne. <GuideFigure name="qs-melody-3a-legend" alt={'La légende de CHANT : hampes vers le haut pour le timbre fermé, vers le bas pour le timbre ouvert, et une tête pleine pour votre hauteur de changement de timbre.'} {language} /> <GuideFigure name="qs-melody-3b-system" alt={'Une ligne de la partition avec l’API et le russe sous les notes; des têtes lavande marquent vos hauteurs de changement de timbre, et un contour rouge marque une note proche de la première résonance de sa voyelle.'} {language} /></li>
							<li><span class="step-num">4<span class="num-sep">{'. '}</span></span><strong>Sélectionnez une note</strong> pour voir sa mesure de près dans la LOUPE, avec ses syllabes et son API.</li>
							<li><span class="step-num">5<span class="num-sep">{'. '}</span></span><strong>Choisissez Essayer une autre tonalité</strong> dans ENTRÉE, puis touchez une autre tonalité sur la règle, et les portées se redessinent aussitôt. ORIG. marque la tonalité imprimée : choisissez ORIG. ou Tonalité imprimée pour y revenir à tout moment. Annuler défait votre dernier changement. <GuideFigure name="qs-melody-5-ruler" alt={'La règle des tonalités ouverte sur la partition, déplacée d’un demi-ton vers le bas, les portées redessinées.'} {language} /></li>
						</ol>

						<p class="qs-leave"><strong>Vous terminez avec</strong> une partition annotée qui montre où change le timbre de chaque voyelle, dans toutes les tonalités que vous essayez.</p>
						<p class="qs-further"><strong>Pour aller plus loin :</strong> <a href="#guide-qs-insights">Lire REMARQUES</a>; <a href="#guide-markup-notation">Les conventions de notation utilisées par le CHANT</a>; <a href="#guide-do-confirm-poem">Confirmer le poème trouvé par <em>Ilya</em></a>.</p>

						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> Démarrages rapides</a>
						</section>

						<section class="screen screen-qs" data-screen="guide-qs-insights" hidden={screenHidden('guide-qs-insights')}>
						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> Démarrages rapides</a>
						<div class="chapter-band band-guide screen-head">
							<p class="band-eyebrow">DÉMARRAGE RAPIDE · 6 ÉTAPES</p>
							<h3 id="guide-qs-insights">Lire REMARQUES</h3>
							<p class="qs-scene"><em>Je choisis du répertoire russe pour ma voix et je veux les faits, pour chaque pièce.</em></p>
						</div>

						<ol class="qs-steps">
							<li><span class="step-num">1<span class="num-sep">{'. '}</span></span><strong>Choisissez REMARQUES</strong> en haut de l’écran, puis choisissez le profil de la personne dans VOIX et ajoutez la pièce, pour que les REMARQUES lisent cette pièce en fonction de cette voix. Si vous ne voyez pas VOIX, choisissez LES COMMANDES au bas de l’écran ou l’icône de volet à côté d’<em>Ilya</em>, en haut à gauche.</li>
							<li><span class="step-num">2<span class="num-sep">{'. '}</span></span><strong>Ouvrez REMARQUES.</strong> La page nomme la voix pour laquelle elle lit et indique où cette voix repose sur des valeurs par défaut, pour que vous sachiez quels constats confirmer avec la voix de la personne. <GuideFigure name="qs-insights-2-head" alt={'L’en-tête des REMARQUES : la pièce, son ambitus sur une portée en clé de fa, et la voix concernée.'} {language} /></li>
							<li><span class="step-num">3<span class="num-sep">{'. '}</span></span><strong>Faites défiler les constats</strong> dans l’ordre. Chacun renvoie à des mesures ou à des notes précises de la pièce et dit ce qu’en retiennent les publications scientifiques sur la voix, pour que vous puissiez le confronter à ce que vous entendez dans la voix de la personne. <GuideFigure name="qs-insights-3-finding" alt={'Un constat : la mesure qu’il concerne, ce que la littérature en dit avec ses citations abrégées, et une question à explorer.'} {language} /></li>
							<li><span class="step-num">4<span class="num-sep">{'. '}</span></span><strong>Allez aux notes de fin.</strong> Chaque constat y cite sa source, pour que vous puissiez lire le raisonnement vous-même.</li>
							<li><span class="step-num">5<span class="num-sep">{'. '}</span></span><strong>Choisissez une tonalité suggérée</strong> lorsque les REMARQUES en proposent une : le bouton Essayer cette tonalité apparait à côté. Votre pièce s’ouvre dans cette tonalité, dans CHANT. Revenez à REMARQUES pour découvrir ce que la nouvelle tonalité change. Pour choisir n’importe quelle tonalité, utilisez Essayer une autre tonalité dans ENTRÉE, qui ouvre la règle des tonalités.</li>
							<li><span class="step-num">6<span class="num-sep">{'. '}</span></span><strong>Imprimez les constats.</strong> Choisissez Imprimer, et la page réunit les constats et leurs sources, pour que vous puissiez les apporter à la leçon.</li>
						</ol>

						<p class="qs-leave"><strong>Vous terminez avec</strong> des constats pour chaque pièce, placés aux mesures qu’ils concernent, pour éclairer votre décision.</p>
						<p class="qs-further"><strong>Pour aller plus loin :</strong> <a href="#guide-do-citation">Retrouver une source</a>; <a href="#guide-why-teacher"><em>Ilya</em> et l’oreille d’une professeure ou d’un professeur</a>; <a href="#guide-do-try-another-key">Transposer une pièce dans une autre tonalité</a>.</p>

						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> Démarrages rapides</a>
						</section>

						<section class="screen screen-howdo-index" data-screen="guide-howdo" hidden={screenHidden('guide-howdo')}>
						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> Démarrages rapides</a>
						<div class="chapter-band band-guide">
							<h2 id="guide-howdo">Comment…</h2>
						</div>
						<GuideScreenLinks parent="guide-howdo" {language} variant="rows" />
						</section>

						<section class="screen screen-howdo" data-screen="guide-do-around" hidden={screenHidden('guide-do-around')}>
						<a class="screen-back" href="#guide-howdo"><span class="arrow" aria-hidden="true">←</span> Comment…</a>
						<div class="chapter-band band-guide screen-head">
							<p class="band-eyebrow">COMMENT…</p>
							<h3 id="guide-do-around">S’y retrouver</h3>
						</div>
						<GuideScreenLinks parent="guide-do-around" {language} variant="index" />

						<div class="guide-entry">
							<h4 id="guide-start-map" class="run-in">Où trouver quoi.</h4>
							<!-- [CHECK AT FREEZE: every name] -->

							<dl class="guide-map">
								<dt><span class="map-num" aria-hidden="true">1</span>LES COMMANDES</dt>
								<dd>Le volet qui s’ouvre à côté de la page, ou depuis le bas de l’écran d’un téléphone.</dd>
								<dt><span class="map-num" aria-hidden="true">2</span>RÉPERTOIRE</dt>
								<dd>Vos pièces, avec leur exportation et leur importation.</dd>
								<dt><span class="map-num" aria-hidden="true">3</span>PIÈCE</dt>
								<dd>Le titre de la pièce, sa compositrice ou son compositeur, et sa poétesse ou son poète.</dd>
								<dt><span class="map-num" aria-hidden="true">4</span>ENTRÉE</dt>
								<dd>Le poème, les paroles et la partition.</dd>
								<dt><span class="map-num" aria-hidden="true">5</span>ANALYSE</dt>
								<dd>La façon d’écrire l’API, et la fiche du mot que vous sélectionnez.</dd>
								<dt><span class="map-num" aria-hidden="true">6</span>VOIX</dt>
								<dd>La voix pour laquelle <em>Ilya</em> lit : son type et ses voyelles enregistrées.</dd>
								<dt><span class="map-num" aria-hidden="true">7</span>TEXTE</dt>
								<dd>La transcription : API, russe et glose, mot par mot.</dd>
								<dt><span class="map-num" aria-hidden="true">8</span>CHANT</dt>
								<dd>La partition, annotée du timbre de chaque voyelle.</dd>
								<dt><span class="map-num" aria-hidden="true">9</span>REMARQUES</dt>
								<dd>Des constats sur la façon dont le chant se situe dans la voix.</dd>
								<dt><span class="map-num" aria-hidden="true">10</span>LOUPE</dt>
								<dd>Une mesure vue de près, où vous corrigez les notes et placez les syllabes.</dd>
								<dt><span class="map-num" aria-hidden="true">11</span>LEÇONS</dt>
								<dd>Un cours de diction lyrique russe.</dd>
							</dl> <GuideFigure name="howdo-map" alt={'L’écran avec onze endroits numérotés, comme dans la liste : LES COMMANDES en premier, LEÇONS en dernier. Sur un téléphone, deux écrans : la page, puis LES COMMANDES ouvertes.'} {language} /> <GuideFigure name="howdo-map-b" alt={'L’écran avec onze endroits numérotés, comme dans la liste : LES COMMANDES en premier, LEÇONS en dernier. Sur un téléphone, deux écrans : la page, puis LES COMMANDES ouvertes.'} {language} />
						</div>

						<div class="guide-entry">
							<h4 id="guide-do-switch-language" class="run-in">Changer de langue.</h4>
							<p>Choisissez le bouton de langue en haut à droite de l’écran. Il bascule vers l’autre langue, English sur une page en français et Français sur une page en anglais, pour qu’un seul geste fasse passer tout <em>Ilya</em> dans cette langue. Vos pièces, votre voix et vos choix restent tels quels.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-controls" class="run-in">Ouvrir et fermer LES COMMANDES.</h4>
							<p>Sur un ordinateur, LES COMMANDES se trouvent à gauche de la page. Cliquez sur l’icône de volet, à côté d’<em>Ilya</em>, en haut à gauche, pour donner toute la fenêtre à la page. Cliquez de nouveau pour faire revenir LES COMMANDES.</p> <p>Sur un téléphone ou dans une fenêtre plus étroite, appuyez sur LES COMMANDES au bas de l’écran pour ajouter ou modifier quelque chose. Pour revenir à votre lecture, appuyez de nouveau sur la même barre.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-install-ilya" class="run-in">Installer <em>Ilya</em>.</h4>
							<p>Choisissez Installer lorsqu’<em>Ilya</em> vous le propose, pour qu’il puisse s’ouvrir comme une application sur votre téléphone ou votre ordinateur, sans onglet de navigateur. <em>Ilya</em> fonctionne hors ligne dans les deux cas. Sur un iPhone, appuyez sur Partager, puis « Sur l’écran d’accueil ». Si vous choisissez Plus tard, <em>Ilya</em> vous le propose de nouveau au bout de trente jours.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-songs" class="run-in">Créer, renommer ou supprimer une pièce.</h4>
							<p>Choisissez Nouvelle pièce dans RÉPERTOIRE pour commencer une pièce vide, afin que chaque pièce garde son propre texte et sa propre partition. Sélectionnez une pièce pour l’ouvrir. Sur la pièce ouverte, Renommer lui donne un nouveau nom, et Supprimer la retire de cet appareil avec son fichier de partition et tous ses placements; <em>Ilya</em> ne peut pas annuler cette action. Supprimer apparait dès que vous avez plus d’une pièce. Avant de supprimer, choisissez Exporter cette pièce pour en garder une copie.</p>
						</div>
						<div class="guide-entry">
							<!-- [RATIFIED 2026-12-10 03:08-03:09, lane 131 redraft] -->
							<h4 id="guide-do-keep-safe" class="run-in">Protéger votre travail.</h4>
							<p>RÉPERTOIRE conserve chaque pièce sur laquelle vous travaillez dans ce navigateur, sur cet appareil. Exportez votre travail dans RÉPERTOIRE, sous EXPORTATION ET IMPORTATION, pour en garder une copie si le navigateur efface un jour ses données. Exporter cette pièce enregistre une seule pièce. Tout exporter enregistre toutes vos pièces, avec vos voix, vos gloses et vos préférences pour l’API. Le fichier reste sur votre appareil. Choisissez Importer un fichier pour ramener votre travail, ici ou sur un autre appareil.</p>
						</div>
						<div class="guide-entry">
							<!-- [CHECK AT FREEZE] -->
							<h4 id="guide-do-import-duplicate" class="run-in">Importer une pièce que vous avez déjà.</h4>
							<p>Lorsqu’un fichier que vous importez contient une pièce que vous avez déjà, <em>Ilya</em> indique la date de la dernière modification de chacune et vous demande laquelle garder, pour que la décision vous revienne. Choisissez Prendre celle de ce fichier pour remplacer la vôtre, Conserver les deux pour garder la vôtre et ajouter l’autre à côté, ou Conserver la mienne pour laisser la vôtre telle quelle. <em>Ilya</em> ne peut pas annuler le remplacement. Une voix que vous avez déjà soulève la même question.</p>
						</div>
						<div class="guide-entry">
							<!-- [CHECK AT FREEZE] -->
							<h4 id="guide-do-read-larger" class="run-in">Lire les mots en plus grand sur un téléphone.</h4>
							<p>TEXTE s’ouvre dans la vue de lecture quand vous tenez votre téléphone à la verticale, pour que vous puissiez lire les mots et leur transcription en API à une taille adaptée à un petit écran. La vue de lecture montre la même transcription sans la page autour. Pour voir la page mise en forme, tournez votre téléphone à l’horizontale ou choisissez Mise en page. Choisissez Vue de lecture pour y revenir. <em>Ilya</em> retient la vue que vous choisissez et ouvre TEXTE dans celle-ci la prochaine fois.</p>
						</div>

						<a class="screen-back" href="#guide-howdo"><span class="arrow" aria-hidden="true">←</span> Comment…</a>
						</section>

						<section class="screen screen-howdo" data-screen="guide-do-pronounce" hidden={screenHidden('guide-do-pronounce')}>
						<a class="screen-back" href="#guide-howdo"><span class="arrow" aria-hidden="true">←</span> Comment…</a>
						<div class="chapter-band band-guide screen-head">
							<p class="band-eyebrow">COMMENT…</p>
							<h3 id="guide-do-pronounce">Prononcer un texte</h3>
						</div>
						<GuideScreenLinks parent="guide-do-pronounce" {language} variant="index" />

						<div class="guide-entry">
							<h4 id="guide-do-paste-a-poem" class="run-in">Coller un poème.</h4>
							<p>→ <a href="#guide-qs-transcribe"><em>Transcrire un texte russe</em></a>, étapes 2 à 4.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-word-stack" class="run-in">Lire un mot en colonne.</h4>
							<p>Chaque mot s’étage sur trois lignes : l’API en haut, le russe au milieu et une courte glose en bas. Sélectionnez un mot pour ouvrir sa fiche dans ANALYSE, afin de voir comment <em>Ilya</em> est arrivé à sa transcription.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-verify" class="run-in">Régler un mot « à vérifier ».</h4>
							<p>→ <a href="#guide-qs-transcribe"><em>Transcrire un texte russe</em></a>, étapes 4 à 6.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-readings" class="run-in">Choisir entre les lectures d’un mot.</h4>
							<p>Lorsque le dictionnaire contient plus d’une lecture d’un mot, comme за́мок (château) et замо́к (serrure), DICTIONNAIRE présente chacune avec son accent tonique, sa partie du discours et sa glose. Touchez la lecture qui convient au poème, pour que l’accent tonique, les voyelles et la glose la suivent.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-yo" class="run-in">Rétablir un ⟨ё⟩ manquant.</h4>
							<p>Bien des textes imprimés remplacent ⟨ё⟩ par ⟨е⟩. Dans la fiche d’un mot, touchez le petit ⟨ё⟩ à côté d’un ⟨е⟩ dans la rangée de lettres sous le mot, puis choisissez Dictionnaire, Compositrice ou compositeur, ou Mon choix, pour qu’<em>Ilya</em> transcrive le ⟨ё⟩ et note sa provenance. Touchez de nouveau le ⟨ё⟩ pour revenir au ⟨е⟩.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-poem-lyrics" class="run-in">Choisir POÈME ou PAROLES.</h4>
							<p>ENTRÉE contient deux versions du texte d’une pièce. POÈME est le poème qui fait autorité, tel que son auteur l’a publié. PAROLES est le texte que le compositeur a mis en musique, avec chaque écart par rapport au poème : reprises, omissions, ajouts et mots modifiés. Tant qu’aucune partition avec paroles n’est arrivée, TEXTE transcrit ce que vous collez, saisissez ou déposez dans ENTRÉE, quel que soit le champ affiché (POÈME ou PAROLES). Dès qu’une partition fournit ses paroles chantées, le champ PAROLES s’en remplit et <em>Ilya</em> place chaque syllabe sous sa note. Le champ PAROLES met en couleur les mots qui diffèrent du poème : le champ POÈME grise les mots qui figurent dans le poème, mais pas dans le champ PAROLES, et le champ PAROLES affiche en sauge les reprises et le texte modifié. Par défaut, TEXTE transcrit le champ PAROLES, car <em>Ilya</em> est avant tout un outil pour le répertoire vocal, et le son d’un mot chanté dépend des mots qui l’entourent. Selon Grayson (p. 248), la ponctuation et la phrase implicite, là où l’on pourrait marquer une pause, sont des frontières que ne franchit aucune assimilation, pas même celle du voisement. <em>Ilya</em> traite un silence dans la ligne vocale comme une telle pause : là où une partition place un silence entre <em>так</em> et <em>засыпаю</em>, <em>так</em> garde son [k]; chanté sans interruption, il prend [ɡ] devant le [z]. Pour consulter à tout moment le poème qui fait autorité, choisissez POÈME dans ENTRÉE : TEXTE transcrit alors le poème entier tel que publié, y compris les mots qui ne figurent pas dans le champ PAROLES, et le signale par une ligne au-dessus de la page. Choisissez PAROLES dans ENTRÉE pour revenir.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-hyphens" class="run-in">Saisir les syllabes vous-même.</h4>
							<p>Dans le champ PAROLES, vous pouvez diviser un mot en ses syllabes chantées à l’aide de traits d’union, comme votre partition les imprime : ве-ли-кий. <em>Ilya</em> lit tout de même le mot entier pour son accent tonique et son sens, et place chaque syllabe que vous marquez sous sa note. Là où vous ne saisissez aucun trait d’union, <em>Ilya</em> divise le mot lui-même. TEXTE affiche le mot tel que vous l’avez saisi.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-why-syllable" class="run-in">Comprendre pourquoi une syllabe sonne ainsi.</h4>
							<p>Dans la fiche d’un mot, la rangée de lettres sous le mot réunit chaque syllabe dans son propre cadre, surmonté de sa position par rapport à l’accent tonique, par exemple tonique ou posttonique immédiate, car cette position façonne le son de sa voyelle. Touchez une lettre pour lire la règle qui explique sa sonorité, et la page correspondante dans Grayson. Pour déplacer l’accent tonique, choisissez la syllabe voulue, puis sélectionnez « Dictionnaire », « Compositrice ou compositeur » ou « Mon choix ». LEÇONS enseigne chaque règle en détail, et sa section 4 nomme chaque position.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-move-consonant" class="run-in">Déplacer une consonne d’une syllabe à l’autre.</h4>
							<p>Dans la fiche d’un mot, faites glisser une consonne située au bord d’une syllabe vers la syllabe voisine, afin que la coupe syllabique corresponde à votre façon de chanter le mot. Les voyelles restent dans leur syllabe, car chaque voyelle en est le noyau. Un signe mou ou dur se déplace avec sa consonne, et les consonnes d’un groupe se déplacent une à la fois. POÈME et PAROLES gardent chacun leur propre coupe. Dans PAROLES, les mots sous la partition suivent votre coupe. Appuyez sur la flèche de réinitialisation, en haut à droite de la fiche, pour annuler toutes vos modifications à ce mot.</p> <GuideFigure name="howdo-consonant-1-drag" alt={'La fiche du mot divno pendant qu’on fait glisser la lettre v de la première syllabe vers la seconde.'} {language} /> <GuideFigure name="howdo-consonant-2-after" alt={'La même fiche après le dépôt : le v ouvre maintenant la seconde syllabe.'} {language} /></div>
						<div class="guide-entry">
							<h4 id="guide-do-reconstitute" class="run-in">Reconstituer un seul mot.</h4>
							<p>Cochez Reconstitution ponctuelle dans la fiche d’un mot pour annuler la réduction vocalique de ce seul mot, afin que chaque voyelle non accentuée réduite de ce mot retrouve sa pleine valeur, en tout ou en partie, comme Grayson le permet dans une musique lente et soutenue. Si Reconstitution est activée (dans LES COMMANDES, section API), la case devient Réduction ponctuelle et rend au mot la réduction par défaut. La case n’apparait que là où les deux transcriptions diffèrent. La section LEÇONS explique la reconstitution et jusqu’où revient chaque voyelle.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-edit-a-gloss" class="run-in">Modifier une glose.</h4>
							<p>Dans la fiche d’un mot, ouvrez DICTIONNAIRE et saisissez votre glose dans son champ. Elle remplace celle du dictionnaire sur la page et à l’impression. Elle appartient à cette pièce, dans la langue où vous l’avez saisie, et elle demeure d’une transcription à l’autre, sauf si le mot qu’elle accompagne change. Choisissez <strong>Utiliser pour ce mot dans vos autres pièces</strong> pour qu’elle s’affiche partout où le dictionnaire n’a pas de glose pour ce mot, ou seulement une traduction automatique. Choisissez <strong>Ne plus utiliser</strong> pour la retirer. Une glose marquée <GlossSigil kind="machine" size={11} /> est une traduction automatique. Vérifiez-la avec votre oreille de francophone et, quand vous le souhaitez, saisissez la vôtre dans le champ de glose de la fiche du mot. C’est alors la vôtre qui s’imprime, marquée comme la vôtre.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-ipa" class="run-in">Régler vos préférences pour l’API.</h4>
							<p>Dans LES COMMANDES, ouvrez la section API et choisissez la façon d’écrire la transcription, pour qu’elle suive les conventions que vous enseignez ou lisez. L’analyse du texte par <em>Ilya</em> reste la même.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-from-the-page" class="run-in">Modifier un élément directement sur la page.</h4>
							<p>Touchez un mot, une note ou une clé, et <em>Ilya</em> ouvre la commande qui modifie cet élément, avec son réglage actuel. Explorez librement : touchez tout ce que vous voulez changer, et chaque changement a son propre retour en arrière.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-print" class="run-in">Imprimer.</h4>
							<p>Choisissez Imprimer sous la page, et la fenêtre d’impression de votre appareil s’ouvre, pour que vous puissiez imprimer sur papier ou enregistrer un PDF. Imprimer figure sous la page de TEXTE, de CHANT et de REMARQUES. <em>Ilya</em> s’ouvre sur le format de papier le plus courant dans votre région, Lettre ou A4. Pour imprimer sur l’autre format, veuillez le choisir sous Format du papier, dans PIÈCE. Pour garder un PDF sur votre téléphone, appuyez sur IMPRIMER. Sur iPhone, appuyez sur le bouton de partage dans les options d’impression, puis Enregistrer dans Fichiers. Sur Android, choisissez Enregistrer au format PDF comme imprimante. <em>Ilya</em> nomme chaque PDF d’après la pièce et la page : les copies de tous vos élèves portent donc le même nom. Au moment d’enregistrer un PDF, veuillez y ajouter l’identifiant de l’élève.</p>
						</div>

						<a class="screen-back" href="#guide-howdo"><span class="arrow" aria-hidden="true">←</span> Comment…</a>
						</section>

						<section class="screen screen-howdo" data-screen="guide-do-underlay" hidden={screenHidden('guide-do-underlay')}>
						<a class="screen-back" href="#guide-howdo"><span class="arrow" aria-hidden="true">←</span> Comment…</a>
						<div class="chapter-band band-guide screen-head">
							<p class="band-eyebrow">COMMENT…</p>
							<h3 id="guide-do-underlay">Placer les paroles sous les notes</h3>
						</div>
						<GuideScreenLinks parent="guide-do-underlay" {language} variant="index" />

						<div class="guide-entry">
							<!-- [CHECK AT FREEZE: MuseScore] -->
							<h4 id="guide-do-bring-score" class="run-in">Importer une partition.</h4>
							<p>Déposez un fichier dans ENTRÉE ou choisissez-en un, pour qu’<em>Ilya</em> place votre texte sous les notes de la partition. <em>Ilya</em> lit les fichiers Finale, MusicXML, MuseScore et MNX, ainsi que les PDF, les numérisations et les photographies. Comparez la lecture d’un PDF, d’une numérisation ou d’une photographie avec l’original, car <em>Ilya</em> les lit à partir de l’image de leurs pages.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-score-met-before" class="run-in">Importer une partition qu’<em>Ilya</em> a déjà rencontrée.</h4>
							<p>Lorsque vous importez une partition dans une nouvelle pièce et qu’<em>Ilya</em> la reconnait comme celle d’une pièce du RÉPERTOIRE, il affiche ce message : <em>Ilya</em> a déjà rencontré cette musique. Choisissez Ouvrir l’autre pièce pour retrouver le travail qu’elle contient déjà, ou Recommencer ici pour créer la nouvelle pièce à partir du fichier.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-replace-music" class="run-in">Remplacer la musique d’une pièce.</h4>
							<p>Lorsque vous importez une autre partition dans une pièce et que certains de vos placements de syllabes n’y trouveraient aucune note, <em>Ilya</em> vous consulte avant de changer quoi que ce soit. Le remplacement emporte la pièce entière : son titre, son fichier de partition et tous ses placements. Son POÈME et ses PAROLES disparaissent aussi, à moins qu’ils ne correspondent aux paroles de la nouvelle partition. <em>Ilya</em> ne peut pas l’annuler. Choisissez Exporter cette pièce d’abord pour en garder une copie, afin de pouvoir retrouver votre travail; la question reste ouverte. Choisissez ensuite Remplacer cette pièce pour repartir de la nouvelle partition, ou Conserver cette pièce pour la laisser telle quelle.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-read-a-banner" class="run-in">Lire une bannière.</h4>
							<p>Une bannière dans ENTRÉE vous indique comment <em>Ilya</em> a lu votre partition et ce qu’il faut vérifier. Pour une partition lue à partir d’une image, elle vous invite à comparer la lecture d’<em>Ilya</em> avec l’original et à la corriger dans CORRECTIONS, dans la LOUPE. Là où <em>Ilya</em> n’a pas pu lire les paroles de certaines mesures, la bannière les indique : choisissez une mesure pour voir l’original à cet endroit et y inscrire les mots manquants. Choisissez Ignorer pour fermer une bannière une fois que vous y avez donné suite.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-confirm-poem" class="run-in">Confirmer le poème trouvé par <em>Ilya</em>.</h4>
							<p>Quand <em>Ilya</em> trouve le poème de votre pièce dans sa bibliothèque, il remplit POÈME et affiche un encadré au-dessus du champ, avec le titre, le poète et la source du poème. Les mots en couleur du champ PAROLES montrent alors où la mise en musique s’écarte du poème. Choisissez Conserver ce poème pour le garder, ou Pas ce poème pour vider POÈME. Annuler rétablit le poème tant que vous restez dans cette pièce.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-fix-scan" class="run-in">Corriger une partition numérisée.</h4>
							<p>→ <a href="#guide-qs-reading"><em>Corriger la lecture</em></a>.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-correct-music" class="run-in">Corriger la musique dans la LOUPE.</h4>
							<p>Sélectionnez une note, puis ouvrez CORRECTIONS dans la LOUPE, afin que la lecture d’<em>Ilya</em> corresponde à votre partition imprimée. Vous y corrigez la note elle-même : sa hauteur (d’un degré, d’un demi-ton ou d’une octave), sa durée, son point et ses signes (staccato, tenuto, point d’orgue, respiration), ou vous la supprimez. Vous corrigez ce qui l’entoure : petites notes, liaisons de prolongation, silences, nolets et barres de mesure. Vous corrigez enfin la mesure : l’armure ou le chiffrage à partir de cette mesure, ou une mesure qui contient les temps de plusieurs mesures, que vous pouvez diviser. → <a href="#guide-qs-reading"><em>Corriger la lecture</em></a>.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-loupe-undo" class="run-in">Annuler une modification dans la LOUPE.</h4>
							<p>Choisissez Annuler, en haut à droite de la LOUPE, pour revenir sur votre dernière modification, afin d’essayer une correction en toute liberté. Refaire la rétablit. Les deux apparaissent dès qu’il y a une modification à annuler ou à refaire. Pour effacer toutes les corrections d’une note, choisissez Annuler mes corrections sur cette note dans CORRECTIONS.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-place-syllables" class="run-in">Placer les syllabes sous les notes.</h4>
							<p>Sélectionnez une note pour ouvrir la LOUPE, puis ouvrez SYLLABES. Touchez une syllabe : elle se pose sur la note sélectionnée, pour que les paroles tombent sous les notes comme dans l’original. Placer à partir d’ici remplit les notes libres dans l’ordre à partir de la note sélectionnée, à raison d’une syllabe par note, et vous laisse les mélismes. Retirer les placements renvoie les syllabes dans la rangée, pour cette mesure, jusqu’à la fin ou pour toute la pièce.</p>
						</div>
						<div class="guide-entry">
							<!-- [CHECK AT FREEZE] -->
							<h4 id="guide-do-melisma" class="run-in">Étendre une syllabe sur plusieurs notes.</h4>
							<p>Dans la LOUPE, ouvrez CORRECTIONS et, sous PLACEMENT DES PAROLES, activez Mélisme pour la note sélectionnée, afin qu’elle prolonge la syllabe précédente au lieu d’en recevoir une nouvelle. Utilisez les flèches à côté de « Les syllabes, jusqu’à la fin du texte » ou de « Les syllabes, jusqu’à la prochaine note libre » pour décaler une suite de syllabes.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-break" class="run-in">Placer une frontière après un mot.</h4>
							<p>Une frontière syntaxique est un endroit où l’on entend une unité du texte se terminer avant que la suivante commence. À une frontière syntaxique, la voix fait une rupture de phonation : une interruption de la phonation continue. Une frontière syntaxique arrête l’assimilation régressive de voisement. Prenez l’exemple de <em>на вас благодать</em> : sans frontière, le ⟨с⟩ final de <em>вас</em> [s] devient voisé [z] devant le ⟨б⟩ de <em>благодать</em>, et une frontière après <em>вас</em> le laisse non voisé (Grayson 2012, p. 255). Le # vient de la linguistique. Il marque une frontière que ni la ponctuation, ni une fin de ligne, ni un silence n’indiquent déjà. Vous pouvez en placer une de deux façons. Sélectionnez une note dans CHANT pour ouvrir la LOUPE, ouvrez SYLLABES, puis choisissez Frontière après ce mot. Ou tapez # après le mot dans PAROLES. <em>Ilya</em> applique la frontière à la fin du mot, avec tout mot court qui s’y rattache, et la frontière s’écrit alors # sur la ligne API, après la dernière syllabe de ce mot. Pour retirer une frontière, appuyez sur Retirer la frontière dans SYLLABES ou supprimez le # dans PAROLES.</p>
						</div>

						<a class="screen-back" href="#guide-howdo"><span class="arrow" aria-hidden="true">←</span> Comment…</a>
						</section>

						<section class="screen screen-howdo" data-screen="guide-do-voice" hidden={screenHidden('guide-do-voice')}>
						<a class="screen-back" href="#guide-howdo"><span class="arrow" aria-hidden="true">←</span> Comment…</a>
						<div class="chapter-band band-guide screen-head">
							<p class="band-eyebrow">COMMENT…</p>
							<h3 id="guide-do-voice">Connaitre votre voix</h3>
						</div>
						<GuideScreenLinks parent="guide-do-voice" {language} variant="index" />

						<div class="guide-entry">
							<h4 id="guide-do-choose-a-voice-type" class="run-in">Choisir un type de voix.</h4>
							<p>→ <a href="#guide-qs-profile"><em>Construire votre profil de résonances</em></a>, étape 2.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-record-fry" class="run-in">Capter vos voyelles en friture vocale.</h4>
							<p>→ <a href="#guide-qs-profile"><em>Construire votre profil de résonances</em></a>, étapes 3 et 4.</p>
						</div>
						<div class="guide-entry">
							<!-- [CHECK AT FREEZE] -->
							<h4 id="guide-do-record-again" class="run-in">Capter de nouveau votre voyelle.</h4>
							<p>Si votre nouvelle prise manque de netteté, <em>Ilya</em> garde la précédente. Si elle est nette, elle la remplace. Veuillez ouvrir VOIX et capter la voyelle autant de fois que vous le souhaitez.</p>
						</div>
						<div class="guide-entry">
							<!-- [CHECK AT FREEZE] -->
							<h4 id="guide-do-profiles" class="run-in">Garder un profil pour chaque voix.</h4>
							<p>Appuyez sur le nom de la voix en haut de VOIX pour ouvrir sa liste, et choisissez Créer pour créer un profil pour une autre voix, afin que chaque chanteuse ou chanteur, ou chaque style d’une même voix, garde ses propres lectures. Choisissez une voix dans la liste pour l’utiliser; CHANT et REMARQUES lisent la voix choisie. Dupliquer copie une voix comme point de départ d’une variante, Renommer en change le nom, et Supprimer retire une voix et ses lectures de cet appareil.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-range" class="run-in">Décrire votre étendue, votre zone de travail confortable et vos <em>passaggi</em>.</h4>
							<p>Dans VOIX, ouvrez Décrire votre voix et choisissez la lettre, l’altération et l’octave de chaque note, pour que CHANT et REMARQUES cernent votre voix de plus près. La note s’affiche sur une petite portée à mesure que vous choisissez. Chaque champ est facultatif : là où l’un d’eux reste vide, l’analyse reste générale sur ce point. Les valeurs s’enregistrent au fil de la saisie, et vous pouvez les modifier ou les effacer à tout moment.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-voice-questions" class="run-in">Répondre aux questions sur votre voix.</h4>
							<p>Dans VOIX, ouvrez Décrire votre voix et répondez aux cinq questions sur l’état actuel de votre voix, pour que les REMARQUES adaptent leurs commentaires à votre voix. Ces questions portent sur son aigu, son grave, les <em>passaggi</em>, les notes prolongées et le chant <em>piano</em> dans l’aigu. Chaque question est facultative, et vous pouvez modifier une réponse quand vous le souhaitez. Pour en laisser une ouverte, passez-la ou choisissez Je ne sais pas.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-insights-shares" class="run-in">Choisir ce que disent les REMARQUES.</h4>
							<p>Dans VOIX, ouvrez Ce que disent les REMARQUES, et comment, pour que les commentaires portent sur ce qui vous intéresse, dans des termes qui vous conviennent. Choisissez les sujets, et indiquez votre aisance avec les termes d’acoustique vocale; votre réponse règle le niveau technique des formulations. Choisissez ensuite si chaque commentaire propose deux suggestions ou toutes, avec ou sans images et métaphores.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-recording" class="run-in">Savoir ce que devient votre captation.</h4>
							<p><em>Ilya</em> écoute pendant que vous produisez vos voyelles en friture vocale et n’en garde que les mesures; il efface le son. Votre microphone s’éteint dès que vous quittez la captation, et votre voix ne quitte jamais cet appareil.</p>
						</div>

						<a class="screen-back" href="#guide-howdo"><span class="arrow" aria-hidden="true">←</span> Comment…</a>
						</section>

						<section class="screen screen-howdo" data-screen="guide-do-suits" hidden={screenHidden('guide-do-suits')}>
						<a class="screen-back" href="#guide-howdo"><span class="arrow" aria-hidden="true">←</span> Comment…</a>
						<div class="chapter-band band-guide screen-head">
							<p class="band-eyebrow">COMMENT…</p>
							<h3 id="guide-do-suits">Juger si une pièce convient à une voix</h3>
						</div>
						<GuideScreenLinks parent="guide-do-suits" {language} variant="index" />

						<div class="guide-entry">
							<h4 id="guide-do-read-insights" class="run-in">Lire REMARQUES.</h4>
							<p>→ <a href="#guide-qs-insights"><em>Lire REMARQUES</em></a>.</p>
						</div>
						<div class="guide-entry">
							<!-- [CHECK AT FREEZE] -->
							<h4 id="guide-do-consideration" class="run-in">Lire la liste À considérer.</h4>
							<p>Allez aux notes qui terminent CHANT, sur la dernière page ou sur une feuille à part, pour trouver À considérer, afin de voir, mesure par mesure, où cette pièce rencontre votre voix. Chaque ligne indique une mesure et ce qui s’y passe : par exemple, une note sort de l’étendue que vous avez indiquée, une voyelle rencontre votre première résonance ou tombe près de votre <em>passaggio</em>, une voyelle prolongée se trouve au sommet de votre étendue, ou encore la couleur d’une voyelle change à l’intérieur d’un mot. Bon nombre de lignes proposent une piste à essayer. La liste s’imprime avec CHANT et peut donc vous accompagner à votre leçon.</p>
						</div>
						<div class="guide-entry">
							<!-- [CHECK AT FREEZE: after lane 120] -->
							<h4 id="guide-do-try-another-key" class="run-in">Transposer une pièce dans une autre tonalité.</h4>
							<p>Dans LES COMMANDES, sous ENTRÉE, choisissez Essayer une autre tonalité. La règle des tonalités s’ouvre. Touchez n’importe quel repère de la règle, et les portées se redessinent dans cette tonalité. Pour rétablir la tonalité imprimée, vous pouvez appuyer sur ORIG., choisir Annuler ou choisir Tonalité imprimée dans ENTRÉE.</p> <p>Lorsque certaines notes sortent de l’étendue que vous avez indiquée dans VOIX, deux tonalités sont soulignées. Un trait plein marque celle qui ramène le plus de notes dans votre étendue; en cas d’égalité, celle qui compte le moins d’endroits où le timbre d’une voyelle change. Un trait en pointillé marque la suivante.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-spell-key" class="run-in">Noter une tonalité autrement.</h4>
							<p>Là où deux tonalités sonnent de la même façon, comme ré bémol majeur et do dièse majeur, la règle des tonalités affiche les deux notations sous un même repère : en gras, celle qui est utilisée; estompé, l’équivalent enharmonique. Touchez l’équivalent enharmonique pour l’utiliser à la place. La musique sonne de la même façon; seule sa notation change.</p>
						</div>
						<div class="guide-entry">
							<!-- [CHECK AT FREEZE] -->
							<h4 id="guide-do-octave" class="run-in">Lire une ligne vocale à votre octave.</h4>
							<p>Lorsqu’une ligne vocale se situe à une octave de l’étendue que vous avez indiquée dans VOIX, comme c’est souvent le cas d’une partie en clé de sol pour une voix grave, <em>Ilya</em> la lit dans votre octave, pour que ses constats correspondent à votre voix. Appuyez sur Telle qu’écrite pour lire plutôt la ligne à son octave imprimée, et Lire pour votre étendue pour revenir à votre octave.</p>
						</div>
						<div class="guide-entry">
							<!-- [CHECK AT FREEZE] -->
							<h4 id="guide-do-set-your-tempo" class="run-in">Régler votre tempo.</h4>
							<p>Appuyez sur Modifier le tempo, sur la ligne TEMPO dans ENTRÉE ou sur la ligne de phonation dans REMARQUES, pour indiquer la vitesse à laquelle vous chanterez, afin que les durées calculées, comme votre temps de phonation, en tiennent compte. Choisissez l’unité de temps, puis réglez le nombre avec − et + ou saisissez-le. Lorsque vous choisissez une autre unité, le nombre se convertit pour que la vitesse reste la même : une noire pointée à 60 devient une croche à 180. La ligne TEMPO indique d’où vient son chiffre : imprimé, estimé ou votre tempo. Pour revenir au tempo imprimé ou estimé, appuyez sur Utiliser l’estimation d’<em>Ilya</em>.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-citation" class="run-in">Retrouver une source.</h4>
							<p>Chaque constat cite sa source sous une forme abrégée : auteur, année et page. Lectures complémentaires, à la fin de REMARQUES, donne la référence complète de chaque ouvrage, avec les sujets qu’il aborde, pour que vous puissiez remonter à la source vous-même et l’examiner avec votre professeure ou professeur de chant.</p>
						</div>

						<a class="screen-back" href="#guide-howdo"><span class="arrow" aria-hidden="true">←</span> Comment…</a>
						</section>

						<section class="screen screen-howdo" data-screen="guide-do-help" hidden={screenHidden('guide-do-help')}>
						<a class="screen-back" href="#guide-howdo"><span class="arrow" aria-hidden="true">←</span> Comment…</a>
						<div class="chapter-band band-guide screen-head">
							<p class="band-eyebrow">COMMENT…</p>
							<h3 id="guide-do-help">Comprendre <em>Ilya</em> et trouver de l’aide</h3>
						</div>
						<GuideScreenLinks parent="guide-do-help" {language} variant="index" />

						<div class="guide-entry">
							<!-- [CHECK AT FREEZE] -->
							<h4 id="guide-do-learn" class="run-in">Apprendre les règles de la transcription.</h4>
							<p>Ouvrez LEÇONS pour suivre un cours de diction lyrique russe qui cite Grayson tout au long, afin de comprendre pourquoi TEXTE transcrit chaque mot comme il le fait. Si vous découvrez le russe, commencez par « Les lettres ». Si vous hésitez sur un son, choisissez sa section dans la table des matières, dans LES COMMANDES.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-microphone" class="run-in">Permettre à <em>Ilya</em> de vous entendre.</h4>
							<p>Autorisez votre navigateur à accéder au microphone quand <em>Ilya</em> le demande, pour qu’<em>Ilya</em> puisse mesurer votre friture vocale. Si <em>Ilya</em> ne peut pas accéder à votre microphone, autorisez-le dans les paramètres de votre navigateur pour ce site, puis réessayez. Si <em>Ilya</em> a entendu le bruit ambiant mais pas de friture vocale, choisissez Réessayer, ou Continuer : chaque voyelle vérifie la friture à son tour.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-score-not-opened" class="run-in">Importer une partition qu’<em>Ilya</em> n’a pas pu ouvrir.</h4>
							<p><em>Ilya</em> indique ce qui l’a arrêté et ce qu’il faut essayer, pour que vous puissiez importer la partition autrement. Une numérisation à plat ou un PDF donne les meilleurs résultats. Exportez une photo d’iPhone en JPEG, et enregistrez une copie déverrouillée d’un PDF protégé par un mot de passe. Réenregistrez un ancien fichier Finale (.mus) en .musx ou exportez-le en MusicXML. Pour un fichier MIDI, exportez en MusicXML à partir du programme qui l’a créé. Là où <em>Ilya</em> lit les notes mais aucune parole, saisissez les paroles dans PAROLES et placez-les dans SYLLABES.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-save-your-work" class="run-in">Enregistrer votre travail.</h4>
							<p>Si le stockage de ce navigateur est plein, <em>Ilya</em> vous le signale, et votre travail reste à l’écran. Exportez aussitôt votre travail pour en garder une copie, puis libérez de l’espace et réessayez. En navigation privée, <em>Ilya</em> ne peut rien enregistrer; exportez donc votre travail avant de fermer l’onglet. Si la dernière pièce ouverte ne figure pas dans RÉPERTOIRE et que vous avez un fichier exporté, choisissez Importer un fichier pour retrouver ce qu’il contient. Certains navigateurs peuvent effacer le stockage d’un site que vous n’avez pas visité depuis un certain temps. <em>Ilya</em> vous en avise une seule fois sur chaque appareil; exportez donc votre travail de temps à autre pour en garder une copie.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-update-ilya" class="run-in">Mettre <em>Ilya</em> à jour.</h4>
							<p>Lorsqu’<em>Ilya</em> vous indique qu’une nouvelle version est prête, choisissez Actualiser pour la charger, afin de travailler avec la version la plus récente. Vos pièces, vos voix et vos réglages restent sur cet appareil. Ignorer ferme l’avis, et la nouvelle version s’ouvrira la prochaine fois que vous ouvrirez <em>Ilya</em> après l’avoir fermé. Si la nouvelle version ne se charge pas, vérifiez votre connexion, puis choisissez Actualiser de nouveau.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-report" class="run-in">Signaler un mot ou une observation.</h4>
							<p>Si quelque chose ne vous semble pas juste, choisissez Signaler sur la fiche d’un mot ou sous les observations des REMARQUES. Indiquez ce que vous voyez et ce à quoi vous vous attendiez, puis choisissez Ouvrir dans un courriel. <em>Ilya</em> inscrit pour vous la pièce, le mot ou la mesure, ainsi que sa propre version. Si, pour une raison ou une autre, votre messagerie ne s’ouvre pas, ou si votre message est très long, choisissez plutôt Copier le signalement, puis collez-le vous-même dans un courriel. Envoyez-le à ilya.feedback@proton.me. <em>Ilya</em> n’envoie rien de lui-même : votre courriel part seulement quand vous appuyez sur Envoyer. Merci d’aider <em>Ilya</em> à s’améliorer.</p>
						</div>

						<a class="screen-back" href="#guide-howdo"><span class="arrow" aria-hidden="true">←</span> Comment…</a>
						</section>

						<section class="screen screen-chapter" data-screen="guide-reference" hidden={screenHidden('guide-reference')}>
						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> Démarrages rapides</a>
						<div class="chapter-band band-guide">
							<h2 id="guide-reference">Référence</h2>
						</div>

						<h4 id="guide-markup-notation">Les conventions de notation utilisées par le CHANT</h4>

						<p>Le CHANT tire ses conventions de notation de Mitton (2020, annexes B et C). La direction des hampes a un sens : vers le bas, timbre ouvert; vers le haut, timbre fermé. Une tête de note lavande sans hampe marque la hauteur où change le timbre de la voyelle placée sous elle. Une tête pleine signifie que vous avez capté un échantillon de la voyelle, tandis qu’une tête creuse montre une valeur par défaut. Pour remplir les têtes creuses, captez vos sept voyelles de base dans VOIX, et <em>Ilya</em> mettra le CHANT à jour automatiquement. Les trois autres voyelles peuvent être délicates pour certaines voix : <em>Ilya</em> les calcule donc à partir de leurs voisines. Si elles vous sont familières, captez-les aussi : <em>Ilya</em> utilisera vos dix voyelles. Un contour rouge entoure une note dont la hauteur se situe à moins d’un demi-ton de la première résonance de sa voyelle (<em>f</em><sub>R1</sub>). Un contour en pointillé repose sur une valeur par défaut. Les REMARQUES décrivent chacune de ces notes. Sous la portée, le texte reprend les mêmes valeurs API, importées du TEXTE, en regard des paroles cyrilliques.</p>

						<p id="guide-markup-stand-ins">Tant que vous n’avez pas capté vos propres voyelles, le CHANT et les REMARQUES montrent ce qui est typique du type de voix que vous avez choisi. Pour voir comment la pièce convient à votre propre voix, captez vos sept voyelles de base dans VOIX.</p>
						<p>La longueur du conduit vocal façonne votre profil de résonance plus que ne le fait votre étendue. Si vous êtes contralto, contre-ténor ou baryton-basse, nous ne disposons actuellement d’aucune source évaluée par les pairs pour votre type de voix. <em>Ilya</em> emprunte donc le profil de la voix la plus proche de la vôtre par la longueur du conduit vocal : mezzo-soprano pour un contralto, basse pour un baryton-basse, mezzo et ténor ensemble pour un contre-ténor.</p>

						<p id="guide-ref-break">Une rupture de phonation s’écrit <strong>[#]</strong> sur la ligne API, à la jonction des deux notes qu’elle sépare. Les crochets attirent l’attention là où la rupture se produit; le symbole appartient à la ligne de diction, non à la notation musicale, où il se confondrait avec un dièse.</p>

						<h4 id="guide-walk-notation">Les préférences de notation</h4>

							<p>Chaque basculeur de la section API des COMMANDES modifie ce que vous voyez sur la page. Combinez-les librement, et revenez en arrière à tout moment.</p>

							<p>La syllabification ouverte modifie la représentation des frontières syllabiques. La reconstitution annule la réduction vocalique : chaque voyelle non accentuée réduite retrouve sa pleine valeur, en tout ou en partie, comme Grayson le permet dans une musique lente et soutenue (Grayson 2012, pp. 128–129). Pour le ⟨е⟩ non accentué après les consonnes toujours dures ⟨ж⟩, ⟨ш⟩ et ⟨ц⟩, <em>Ilya</em> va plus loin que Grayson et rétablit [ɛ], un choix élaboré en consultation avec le Dr Alexei Kochetov, de l’Université de Toronto. Les basculeurs pour le ⟨щ⟩, les géminées et la nasale palatale permettent d’accommoder différentes traditions de notation. La paire de voyelles réduites contrôle l’affichage de [ʌ] ou de [ə] pour les voyelles centrales non accentuées. Les basculeurs d’accentuation placent les marques d’accent directement au-dessus des voyelles, ce que certaines personnes trouvent plus lisible à tempo.</p>

							<p>Le document papier est une représentation en temps réel de vos préférences de notation actuelles. Ce que vous voyez à l’écran est ce qui s’imprimera.</p>

							<p>L’ordre des mots russes peut sembler décousu aux chanteuses et chanteurs dont le russe n’est pas la langue maternelle. Pour les poèmes de sa bibliothèque, <em>Ilya</em> ajoute une traduction entre parenthèses là où les gloses seules ne suffisent pas à rendre le sens clair. L’IA a généré ces traductions. Aucune personne russophone ne les a encore vérifiées. Si l’une d’elles vous semble inexacte, veuillez choisir Signaler sur la fiche d’un mot. Pour ne voir que les gloses, sans la syntaxe démêlée, choisissez Masquer la traduction poétique.</p>

						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> Démarrages rapides</a>
						</section>

						<section class="screen screen-chapter" data-screen="guide-how" hidden={screenHidden('guide-how')}>
						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> Démarrages rapides</a>
						<div class="chapter-band band-guide">
							<h2 id="guide-how">Pourquoi <em>Ilya</em> fonctionne ainsi</h2>
						</div>

						<h4 id="guide-what">Que fait <em>Ilya</em>?</h4>

						<p><em>Ilya</em> réunit un moteur de transcription en API en direct, un dictionnaire russe intégré avec des gloses anglaises et françaises, une reconnaissance optique de la musique qui lit les partitions par machine, et un module acoustique qui estime vos résonances au moyen du microphone de votre propre appareil. Chacun de ces outils peut se tromper. Voyez donc dans ce qu’<em>Ilya</em> vous montre un premier avis, au début d’un travail bien plus long sur votre pièce ou votre air, et <strong>vérifiez tout ce qu’<em>Ilya</em> vous indique auprès de votre professeure, de votre professeur ou de votre coach, avant de vous y fier.</strong></p>

						<p><em>Ilya</em> poursuit un double objectif : ouvrir l’accès au corpus du russe chanté, et éduquer.</p>

						<p><em>Ilya</em> équipe les chanteuses et chanteurs de transcriptions vérifiables et précises de textes russes chantés, supprimant ainsi la barrière qui défend le répertoire vocal russe classique des artistes non russophones qui souhaiteraient l’interpréter. En automatisant la transcription de textes russes cyrilliques en symboles de l’Alphabet phonétique international (API), selon une méthode conçue par Craig Grayson, <em>Ilya</em> dissipe la mystique et offre un accès pratique et généralisé à la prononciation du russe chanté.</p>

						<p><em>Ilya</em> propose également des leçons claires et vérifiables par des tiers sur son propre fonctionnement. Vous pouvez progresser à travers une série de leçons séquencées qui expliquent en profondeur comment <em>Ilya</em> parvient à ses résultats, qu’ils soient familiers ou inattendus. Le module LEÇONS s’adresse à vous si vous appréciez la commodité d’<em>Ilya</em> tout en recherchant un degré supérieur d’indépendance et d’aisance avec les textes cyrilliques.</p>

						<h4 id="guide-schematic">Comment les éléments s’articulent-ils?</h4>

						<GuideSchematic {language} />

						<h4 id="guide-paste">Que se passe-t-il lorsque je saisis un texte russe?</h4>

						<p><em>Ilya</em> fait ce que nous pouvons apprendre à faire manuellement, mais beaucoup plus vite. Il met à jour et normalise automatiquement l’orthographe, recherche l’accent tonique, détermine comment cet accent affecte les voyelles environnantes, applique les règles de voisement et de dévoisement des consonnes, propose une consultation du dictionnaire pour le sens, et produit trois lignes de contenu dans un format familier : ligne supérieure en API, ligne médiane en texte cyrillique source, et ligne inférieure en glose de traduction minimale. Ces transcriptions méritent un examen approfondi tout en restant lisibles d’un coup d’œil. Vous pouvez exporter des PDF comme copies papier ou les conserver pour une étude ultérieure. RÉPERTOIRE conserve chaque pièce sur laquelle une chanteuse ou un chanteur travaille, dans le navigateur de cet appareil, et peut l’exporter vers un fichier. <em>Ilya</em> est un outil savant actif destiné à la performance classique et à l’enseignement, pas un dépôt de transcriptions ni une maison d’édition.</p>

						<h4 id="guide-source">Pourquoi <em>Ilya</em> ne suit-il qu’une seule source?</h4>

						<p>Les origines d’<em>Ilya</em> ne sont pas aveugles à l’ensemble plus large des ressources en diction lyrique russe. Après avoir parcouru toute la littérature de diction lyrique russe à ses débuts, celle de Grayson était la seule ressource à centrer de manière satisfaisante l’attribution savante et la vérifiabilité par des tiers. D’autres sources reposent sur leur expérience pratique heuristique ou sur des connaissances reçues et une tradition orale et aurale, mais Grayson conçoit une mécanique finie pour ces transformations. C’est un pont qui donne à l’étudiante ou à l’étudiant la capacité d’aborder n’importe quel texte cyrillique russe. L’ouvrage de Grayson était la seule source suffisamment robuste pour prioriser votre autonomie croissante, plutôt que de préconiser un modèle où vous restez tributaire de la disponibilité de ressources imprimées donnant accès à un sous-ensemble fini du répertoire vocal russe. La méthode de Grayson permet à <em>Ilya</em> de traiter n’importe quel texte, produisant des résultats chantables dans un format que les étudiantes et étudiants en chant d’aujourd’hui sont formés à utiliser et à comprendre.</p>

						<h4 id="guide-ai"><em>Ilya</em> est-il un outil d’IA?</h4>

						<p><em>Ilya</em> a été développé avec l’aide de l’IA, mais c’est une application autonome. Son moteur de transcription, fondé sur des règles, est déterministe : le même texte et les mêmes réglages donnent toujours la même transcription. <em>Ilya</em> intègre aussi deux modèles d’apprentissage automatique entrainés, qui s’exécutent sur votre appareil : homr lit la musique imprimée (ROM, reconnaissance optique de la musique) et Tesseract lit le texte imprimé (ROC, reconnaissance optique de caractères). Leurs lectures sont imparfaites; lorsque l’entrée est une numérisation, <em>Ilya</em> affiche donc un détail de votre original dans la LOUPE, où vous pouvez apporter des corrections rapides.</p>

						<h4 id="guide-role">Quel est mon rôle?</h4>

						<p>Vous êtes la créatrice ou le créateur de la transcription. <em>Ilya</em> est l’outil avec lequel vous la réalisez. Vous êtes responsable de la vérification des accents toniques inconnus, de la désambiguïsation des homographes qui surviennent, de la sélection de vos préférences de notation si elles divergent de celles que préconise Grayson, et de la décision de recourir à la réduction vocalique généralisée ou à la reconstitution pour les passages soutenus. Vous apporterez les transcriptions réalisées avec <em>Ilya</em> à vos séances de coaching et à vos répétitions, d’où la version mobile, mais <em>Ilya</em> offre la meilleure expérience sur ordinateur de bureau pour une flexibilité maximale. Les transcriptions produites avec <em>Ilya</em> méritent une étude approfondie au fauteuil. Ce sont, très littéralement, des instructions chorégraphiques pour le conduit vocal. Vous êtes l’artiste qui les incarne.</p>

						<h4 id="guide-limits">Quelles sont les limites d’<em>Ilya</em>?</h4>

						<p><em>Ilya</em> ne comprend pas le contexte, si bien que les gloses du dictionnaire pour les homographes paraissent parfois absurdes ou déroutantes. La chanteuse ou le chanteur règle cela dans la fiche du mot : DICTIONNAIRE présente chaque lecture avec son accent tonique, sa partie du discours et sa glose, et il suffit de toucher celle qui convient au poème. On peut aussi saisir sa propre glose. <em>Ilya</em> ne peut empêcher personne d’imposer un accent tonique incorrect ou d’écraser de bonnes informations par de mauvaises. Et il ne peut pas préparer la сельдь под шубой, fort heureusement.</p>

						<h4 id="guide-future">Où va <em>Ilya</em>?</h4>

						<p>Étendre la portée savante d’<em>Ilya</em> pourrait inclure des fonctions d’accessibilité améliorées ou la rétro-ingénierie de la manière dont d’autres autorités en diction lyrique russe parviennent à leurs transcriptions caractéristiques, afin d’offrir des transcriptions comparatives « à la manière de » grands noms de la diction lyrique russe dont les résultats diffèrent de Grayson. L’objectif n’est pas d’affirmer la supériorité de Grayson sur des modèles plus anciens, mais plutôt d’utiliser la comparaison directe pour mettre en évidence les points de divergence, vous permettant de repérer les enjeux phonologiques les plus significatifs. <em>Ilya</em> pourrait servir de modèle pour une série d’applications de transcription de nouvelle génération centrées sur l’allemand, l’anglais, l’arabe, le coréen, l’espagnol, le finnois, le français, l’italien, le mandarin, le suédois ou le swahili chantés. Parce qu’<em>Ilya</em> est libre et à code ouvert, les améliorations qu’il connaitra ne sont limitées que par votre intérêt et votre capacité à enrichir <em>Ilya</em> de modernisations significatives au fil du temps.</p>

						<!-- The forecast philosophy (Dann's copy, 2026-07-12), in French.
						     Traduction française attentive mais non native, à valider lors
						     de la passe française de l'interface de calibration. -->
						<h4 id="guide-markup-forecast">Ce que prévoient les REMARQUES</h4>

						<p>Les REMARQUES prévoient ce qu’une pièce demandera sans doute à votre voix : où le timbre va probablement basculer, comment la pièce se situe par rapport à votre <em>zona di passaggio</em>, et où l’ambitus devient exigeant. Tant qu’<em>Ilya</em> n’a pas entendu votre voix, cette prévision décrit votre type de voix. Pour qu’elle devienne la vôtre, veuillez capter vos sept voyelles de base dans VOIX. Un microphone ordinaire suffit. À strictement parler, les valeurs qu’<em>Ilya</em> lit dans la friture vocale sont des formants, les pics que votre conduit vocal imprime dans le son, et qui retracent vos résonances (<em>f</em><sub>R1</sub>, <em>f</em><sub>R2</sub>). Comme la plupart des écrits sur la voix chantée, <em>Ilya</em> traite les deux comme fonctionnellement équivalents (Titze, Maxfield et Walker 2017; Bozeman 2013, p. 11, n. 7). Votre voix s’accordera peut-être avec la prévision des REMARQUES, peut-être pas, et cette différence est elle aussi une information. Les REMARQUES vous offrent un regard plus approfondi sur les exigences de la musique que vous explorez, et vous fournissent des défis précis à aborder avec votre professeure ou professeur.</p>

						<p>Les conseils d’<em>Ilya</em> rassemblent ce qu’un large éventail de la littérature établie en pédagogie du chant dit des conditions qu’il relève dans une pièce et dans votre voix. Sans le regard d’une professeure ou d’un professeur de chant, ces conseils peuvent vous induire en erreur ou ne pas convenir à votre voix. Discutez de tout ce qu’<em>Ilya</em> propose sur la technique avec votre professeure ou professeur de chant. <em>Ilya</em> est conçu pour travailler en partenariat avec l’oreille avertie d’une professeure ou d’un professeur.</p>

						<!-- Caractéristiques vocales (E.5 tranche 3, 2026-07-13).
						     Traduction française attentive mais non native, à valider lors
						     de la passe française de l'interface de calibration. -->
						<h4 id="guide-markup-characteristics">Caractéristiques vocales : étendue, zone de travail confortable et <em>passaggio</em></h4>

						<p>Au-delà de ses résonances mesurées, un profil vocal peut porter trois caractéristiques facultatives, saisies dans VOIX, sous Décrire votre voix : l’étendue (les notes confortables la plus grave et la plus aiguë), la zone de travail confortable (là où la voix vit, non ses extrêmes), et le <em>passaggio</em> (les deux bascules, grave et aiguë, qui encadrent la <em>zona di passaggio</em>; les deux sont nécessaires avant qu’il soit signalé). Chacune se règle au moyen d’un sélecteur de note : choisissez la lettre, l’altération et l’octave, et la note s’affiche sur une petite portée en confirmation.</p>

						<p>Ces valeurs se saisissent au clavier et ne se chantent pas, à dessein. Des extrêmes d’étendue exigés devant un micro invitent à forcer, la zone de travail confortable relève du jugement plutôt que de la mesure, et une chanteuse ou un chanteur formé connait généralement son <em>passaggio</em> mieux que ne le montrerait un échantillon rapide. Chaque champ est facultatif, et un champ vide ne bloque jamais rien : l’analyse reste simplement générale sur ce point, et un <em>passaggio</em> dont une bascule reste vide n’est pas signalé : il demeure non renseigné, non pas absent. Les valeurs s’enregistrent au fil de la saisie, appartiennent à la voix active, et peuvent être modifiées ou effacées à tout moment sous Décrire votre voix.</p>

						<p id="guide-markup-how-ilya-reads"><strong>Comment <em>Ilya</em> lit votre voyelle.</strong> Chantez la voyelle, arrêtez le son et gardez-en la forme en silence. Produisez-la ensuite en friture vocale. <em>Ilya</em> ne mesure que la friture : plus la forme reste celle de la voyelle chantée, plus votre profil est proche de votre voix. <em>Ilya</em> lit chaque prise quinze fois, chaque lecture étant faite pour une longueur de conduit vocal différente, et retient celle dont les résonances restent les plus stables du début à la fin de la note.</p><p><em>Ilya</em> fait la moyenne de deux échantillons pour obtenir une valeur fiable. Quand deux échantillons ne concordent pas suffisamment, <em>Ilya</em> vous en demande un troisième, qui révèle lequel s’est écarté. <em>Ilya</em> fait alors la moyenne des deux qui concordent le mieux. Si vous choisissez de passer le troisième échantillon, <em>Ilya</em> fait la moyenne des deux premiers et marque cette voyelle comme incertaine.</p>

						<div class="guide-entry">
							<h4 id="guide-why-fry" class="run-in">Pourquoi <em>Ilya</em> écoute votre friture vocale.</h4>
							<p>La couleur d’une voix provient de la forme que nous donnons au conduit vocal, et des résonances qui en résultent. Nous connaissons déjà ces formes du conduit vocal sous un autre nom : les voyelles, chacune étant une configuration de la langue, de la mâchoire, des lèvres et du pharynx. Quand nous chantons, la voix se transforme à chaque changement de hauteur et de voyelle. Certains de ces changements sont plus marquants que d’autres. Là où une harmonique croise une résonance, le timbre de la voix bascule, et nous pouvons très souvent percevoir ce changement. CHANT repère les rencontres importantes entre hauteur et voyelle dans la partition que vous chargez, et les REMARQUES proposent des stratégies pour les négocier. Pour vous aider, <em>Ilya</em> a besoin des résonances de votre propre conduit vocal plutôt que d’une moyenne générique pour votre type de voix. Vos échantillons de friture vocale les fournissent.</p>
							<p>La friture vocale est une coordination des cordes vocales. Donald Miller la décrit comme « un bouillonnement d’air à travers des cordes vocales fermées, à un rythme assez lent pour que chaque impulsion s’entende comme un déclic distinct » (<em>Resonance in Singing</em>, 2008, p. 23; nous traduisons). Comme la langue, la mâchoire, les lèvres et le pharynx se situent au-dessus des cordes vocales, ils restent libres de façonner n’importe quelle voyelle pendant que la friture se poursuit. Ian Howell compare chaque impulsion, ou « pop », à un ballon qui éclate et fait résonner l’espace environnant (<em>Hearing Singing</em>, 2025, p. 69-70). Dans le conduit vocal, cette résonance porte le timbre de la voyelle que vous façonnez.</p><p>Un son chanté y résonne aussi, mais de façon plus sélective que la friture. Les résonances du conduit vocal renforcent certaines fréquences plus que d’autres, et un son chanté ne révèle cette répartition que là où tombent ses harmoniques, espacées. Plus la note est aiguë, plus les écarts entre elles sont larges. L’énergie y est beaucoup plus faible : une résonance située dans l’un de ces écarts s’y trouve camouflée, et le son donne de la voyelle une lecture imprécise (<em>Resonance in Singing</em>, p. 22-23). Les impulsions irrégulières de la friture ne laissent aucun écart de ce genre et révèlent l’ensemble, plutôt que de simples lamelles (p. 23). Howell avance que la friture « transmet plus complètement le potentiel timbral de toutes les résonances du conduit vocal », car ses impulsions irrégulières les laissent parfois résonner plus longtemps (<em>Hearing Singing</em>, p. 85; nous traduisons). Ingo Titze, Lynn Maxfield et Megan Walker ont demandé à des étudiantes et étudiants de maintenir la forme de chaque voyelle en friture, « obtenant ainsi la meilleure résolution des pics formantiques », même avec les microphones d’ordinateurs portables (« A Formant Range Profile for Singers », <em>Journal of Voice</em>, 2017, p. 382.e10; nous traduisons).</p><p>La friture révèle la forme que vous donnez à votre conduit vocal, qu’elle soit relâchée et neutre ou qu’il s’agisse de la forme nette et travaillée d’une voyelle chantée. Miller note que la méthode dépend de « l’imitation exacte de la posture chantée du conduit vocal » (<em>Resonance in Singing</em>, p. 23; nous traduisons); c’est pourquoi <em>Ilya</em> vous demande de chanter d’abord chaque voyelle, puis de garder exactement cette forme chantée dans la friture. Une friture aisée et fonctionnelle suffit. À partir de vos échantillons de friture, <em>Ilya</em> détermine les deux premières résonances de chaque voyelle.</p><FryCues {language} />
							<p>Quand une harmonique croise une résonance, la personne qui chante doit choisir sa stratégie pour négocier cette rencontre. La voyelle peut migrer d’elle-même pendant que le conduit garde sa forme (Kenneth Bozeman, <em>Kinesthetic Voice Pedagogy 2</em>, 2021, p. 49). La personne qui chante peut l’ouvrir pour élever la première résonance (<em>Kinesthetic Voice Pedagogy 2</em>, p. 96). Bien des ténors professionnels déplacent l’énergie vers la deuxième résonance, en la couplant à une harmonique plus aiguë (Bozeman, « The Role of the First Formant in Training the Male Singing Voice », <em>Journal of Singing</em>, 2010, p. 291-292, d’après Donald Miller). Les REMARQUES peuvent proposer une stratégie à titre d’option, mais le choix revient toujours à la personne qui chante.</p>
						</div>

						<div class="guide-entry">
							<h4 id="guide-why-profile" class="run-in">Ce qu’il faut à <em>Ilya</em> pour compléter un profil.</h4>
							<p>Le russe chanté compte dix voyelles, et un profil complet les réunit toutes. Sept d’entre elles sont des voyelles de base : [i], [e], [ɛ], [a], [ɑ], [o] et [u]. Ensemble, elles tracent le contour de votre espace vocalique, et elles constituent le minimum dont <em>Ilya</em> a besoin pour vous donner des constats utiles à partir de votre propre voix. Tant que vous ne les avez pas toutes captées, <em>Ilya</em> utilise des valeurs fondées sur la recherche pour le type de voix que vous avez choisi. Les trois autres, [ɨ], [ɪ] et [ʌ], sont les plus exigeantes à produire sur demande. Si elles vous sont familières et que vous vous sentez en confiance, captez les dix. Si elles vous sont encore nouvelles, <em>Ilya</em> les synthétise à partir de vos voyelles de base (Barreda et Nearey 2018) et affiche chacune sous forme de point évidé jusqu’à ce que vous la captiez.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-why-teacher" class="run-in"><em>Ilya</em> et l’oreille d’une professeure ou d’un professeur.</h4>
							<p><em>Ilya</em> montre d’où provient chaque constat dans les publications scientifiques sur la voix. Ses mesures indiquent où se situent les résonances d’une voyelle. Une professeure ou un professeur entendra ce que ces chiffres laissent de côté : la manière dont une voyelle est produite, ce à quoi une chanteuse ou un chanteur est prêt et ce qu’une pièce peut enseigner. Les constats d’<em>Ilya</em> sont proposés pour alimenter la conversation avec une professeure ou un professeur, ou avec une ou un coach.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-why-vennard" class="run-in">Le graphique des voyelles et ce qui le distingue de celui de Vennard.</h4>
							<p>Le graphique des voyelles d’<em>Ilya</em> emprunte sa forme à la figure 60 de Vennard (<em>Singing: The Mechanism and the Technic</em>, 1967, p. 137), elle-même fondée sur Peterson et Barney : des ovales qui se chevauchent et qui montrent, selon Vennard, la grande latitude que l’oreille accorde aux fréquences d’une voyelle. Les valeurs, elles, ne sont pas celles de Vennard, et le graphique en nomme les sources. <em>Ilya</em> dispose aussi les axes autrement. Vennard porte le premier formant de gauche à droite et le second de bas en haut; <em>Ilya</em> porte fR2 à l’horizontale, les valeurs élevées à gauche, et fR1 à la verticale, de haut en bas, tous deux sur une échelle musicale, comme chez Vennard. Dans cette disposition, les voyelles sont réorganisées pour refléter la place où les chanteuses et les chanteurs les rencontrent déjà sur le trapèze vocalique de l’API, la langue en avant à gauche et la bouche plus ouverte vers le bas.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-why-rhyme" class="run-in">La prononciation de la rime.</h4>
							<p>Dans la poésie russe plus ancienne, une terminaison ⟨-ий⟩ inaccentuée après une vélaire rime avec une terminaison ⟨-ой⟩ inaccentuée, et Grayson (2012, p. 302) donne la priorité à la rime. Là où le poème fait cette rime, <em>Ilya</em> utilise la terminaison [ʌj], pour que la rime s’entende. Ailleurs, il garde la prononciation scénique, que Grayson dit plus appropriée à la diction lyrique (2012, pp. 301–303). Une case à cocher sur le mot permet à la chanteuse ou au chanteur de choisir plutôt la prononciation scénique.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-why-muscovite" class="run-in">Les options de l’ancienne prononciation moscovite.</h4>
							<p>Derwing et Priestly (1980, p. 84) décrivent la palatalisation d’une dentale devant une consonne labiale ou vélaire palatalisée comme facultative dans l’ancienne prononciation moscovite; pour les chanteuses et les chanteurs, Grayson (2012, pp. 210, 310) tranche en faveur de la palatalisation de tout le groupe consonantique, sauf pour les consonnes toujours dures, et <em>Ilya</em> suit Grayson.</p>
						</div>

						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> Démarrages rapides</a>
						</section>

						<section class="screen screen-chapter" data-screen="guide-release" hidden={screenHidden('guide-release')}>
						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> Démarrages rapides</a>
						<div class="chapter-band band-guide">
							<h2 id="guide-release">Version et référence bibliographique</h2>
						</div>

						<h4 id="guide-version">De quelle version d’<em>Ilya</em> s’agit-il?</h4>

						<p>Vous utilisez <em>Ilya</em> {ILYA_VERSION}, une bêta publique. La lettre avance à chaque nouvelle version publique. Le pied de chaque page de TEXTE, de CHANT et de REMARQUES que vous imprimez porte le même nom : une page peut ainsi être rattachée à la version qui l’a produite. Signaler joint la compilation à chaque signalement : {ILYA_BUILD}.</p>

						<h4 id="guide-cite">Comment citer <em>Ilya</em>?</h4>

						<p>Nommez la version qu’imprime le pied de votre page : MITTON, Dann. {ILYA_VERSION_YEAR}. <em>Ilya</em> {ILYA_VERSION}. https://ilya.dannmitton.com.</p>

						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> Démarrages rapides</a>
						</section>

						<section class="screen screen-chapter" data-screen="guide-privacy" hidden={screenHidden('guide-privacy')}>
						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> Démarrages rapides</a>
						<div class="chapter-band band-guide">
							<h2 id="guide-privacy">Votre vie privée</h2>
						</div>

						<p><em>Ilya</em> garde votre travail sur votre appareil. Vos pièces, avec vos corrections, et vos profils de voix se trouvent dans ce navigateur, sur cet appareil, et il n’y a aucun compte à créer. Quand vous captez vos voyelles, <em>Ilya</em> les mesure sur votre appareil et efface le son; votre voix ne quitte jamais cet appareil. Les partitions et les photographies sont lues sur votre appareil, elles aussi. Un navigateur peut effacer son stockage : exportez votre travail pour en garder une copie.</p>

						<p><em>Ilya</em> se connecte à Internet pour aller chercher ses propres fichiers, comme l’application elle-même, son dictionnaire et sa bibliothèque de poèmes, ses modèles de lecture et la vérification d’une version plus récente. Comme pour tout site Web, les serveurs qui envoient ces fichiers voient les renseignements habituels de chaque requête, comme votre adresse réseau. <em>Ilya</em> ne leur transmet rien de votre travail, et il n’utilise aucun outil d’analyse d’audience. Hugging Face, un dépôt public de modèles d’apprentissage automatique, héberge les modèles de lecture; Vercel héberge tout le reste. Avant d’utiliser un modèle de lecture, <em>Ilya</em> le compare à une empreinte intégrée à l’application, pour que seul le fichier exact que nous avons publié puisse servir.</p>

						<p>Rien d’autre ne quitte votre appareil, à moins que vous ne l’envoyiez. Un fichier que vous exportez va seulement là où vous l’enregistrez. <ReportLink inline subject={privacySubject} {language} /> ouvre un court formulaire dans <em>Ilya</em>; votre message ne nous parvient que si vous l’envoyez de votre propre messagerie, et nous recevons alors votre adresse courriel et le contenu de votre message.</p>

						<p>Si quoi que ce soit ici se révèle inexact, veuillez nous le dire avec <ReportLink inline subject={privacySubject} {language} />.</p>

						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> Démarrages rapides</a>
						</section>

						<section class="screen screen-chapter" data-screen="guide-contributors" hidden={screenHidden('guide-contributors')}>
						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> Démarrages rapides</a>
						<div class="chapter-band band-guide">
							<h2 id="guide-contributors">Collaborateurs</h2>
							<div class="band-deck">Celles et ceux sur qui <em>Ilya</em> repose.</div>
						</div>

						<h3 id="guide-grayson">Craig Grayson</h3>

						<p>Craig Grayson est une basse, un chercheur et un irréductible.</p>

						<p>Formé à la Florida State University, au New England Conservatory et à l’University of Washington, où il a obtenu son doctorat en arts musicaux (<em>Doctor of Musical Arts</em>) en 2012, il est l’auteur de la thèse qui a rendu <em>Ilya</em> possible. <em>Russian Lyric Diction: A Practical Guide</em> demeure, à notre connaissance, le traitement le plus approfondi et le plus rigoureusement raisonné de la phonétique russe destiné aux chanteuses et chanteurs de langue anglaise. Grayson y convoque locutrices et locuteurs natifs, linguistes, phonéticiennes et phonéticiens. Ses essais sur la notation du ⟨о⟩ chanté, sur l’histoire du ⟨щ⟩ et sur le problème du schwa [ə] témoignent d’une érudition minutieuse qui comble des lacunes longtemps ignorées dans la littérature.</p>

						<p>Grayson chante sur scène depuis plus de quarante ans. Il a tenu des rôles principaux au Seattle Opera, au Tacoma Opera, au Pacific Northwest Opera et au Lyric Opera Northwest, et fait partie du chœur permanent du Seattle Opera depuis 2003. Professeur de chant et de musique au North Seattle College depuis plus de vingt ans, il y enseigne aussi bien la musique du monde que le cours individuel de chant.</p>

						<p>Dann Mitton a découvert la thèse de Grayson lors de la revue de littérature de son propre doctorat à l’Université de Toronto. Les ressources en diction lyrique russe disponibles à l’époque étaient manifestement incomplètes, incohérentes, quand ce n’était pas les deux. Celle de Grayson ne l’était ni l’une ni l’autre : elle incarnait l’alliance de la rigueur scientifique et de l’application pratique. Elle a fixé un nouveau standard et est devenue le socle phonologique d’<em>Ilya</em>.</p>

						<p>Lorsque Mitton lui a proposé de collaborer à <em>Ilya</em>, Grayson a dit oui. Cette générosité est la raison d’être de cet outil. Son travail en est le fondement.</p>

						<h4 id="guide-grayson-intro">Introduction</h4>

						<p>L’idée de rédiger un guide pratique de diction lyrique russe m’est venue en écoutant plusieurs chanteurs compétents interpréter des œuvres russes en récital. Malgré l’étude de transcriptions phonétiques publiées, leur prononciation restait non idiomatique, parfois erronée. La plupart avaient travaillé à partir du populaire <em>Russian Songs and Arias</em> de Piatak et Avrashov. En collaborant avec quelques-uns d’entre eux, j’ai saisi l’origine du problème : chacun lisait ces transcriptions à travers le filtre de sa formation générale en diction, un parcours semblable au mien et à celui de la majorité des étudiants en chant aux États-Unis. Les symboles de l’Alphabet phonétique international (API) leur semblaient familiers, et cette familiarité les avait rendus confiants à tort. Seuls les symboles inconnus avaient fait l’objet d’un apprentissage; pour le reste, chacun s’en remettait à ses acquis. L’ouvrage de Piatak et Avrashov n’est pas exempt d’ambigüités. Mais c’est la démarche même de ces chanteurs qui m’a convaincu : une application plus rigoureuse de l’API et une présentation plus systématique de la phonétique idiomatique du russe s’imposaient.</p>

						<p>Les guides existants, pour la plupart, se présentent sous forme d’anthologies de littérature vocale : textes transcrits, traduits, offerts à l’étude par cœur. Mon intention est tout autre. Je souhaite offrir au chanteur un ouvrage de référence couvrant l’ensemble des sons chantés du russe, des plus élémentaires aux plus subtils, accompagné des concepts et des règles qui permettent de préparer de manière autonome une partition inconnue, comme on le fait couramment en italien, en français ou en allemand. Cette démarche s’inscrit dans la lignée d’ouvrages tels que <em>Singers’ Italian</em> de Colorni, <em>Singing in French</em> de Grubb, <em>German for Singers</em> d’Odom et Schollum, et <em>Singing in Czech</em> de Cheek, ainsi que de manuels multilingues comme ceux de Stapp, de Wall et de Moriarty. J’ai moi-même étudié la diction avancée auprès de Moriarty durant mes trois années au New England Conservatory of Music.</p>

						<p>Ma thèse s’ouvre par un survol critique des guides existants, puis présente mon propre guide pratique. Le manuel s’adresse à des chanteurs bien formés, capables de mettre à profit leur connaissance de l’API et les principes généraux de la diction lyrique pour maitriser la prononciation chantée du russe. Je m’en tiens aux conventions de la phonétique et de la phonologie; j’emploie exclusivement les symboles officiels de l’API. Le chanteur qui consultera mes descriptions pourra les confronter à des sources telles que le <em>Handbook of the International Phonetic Association</em>, le <em>Phonetic Symbol Guide</em> de Pullum et Ladusaw ou <em>International Phonetic Alphabet for Singers</em> de Wall : il y trouvera cohérence et appui. Mon objectif est de fournir une ressource complète qui donnera aux chanteurs la confiance d’explorer le canon de la grande littérature vocale russe.</p>

						<h3 id="guide-mitton">Dann Mitton</h3>

						<p>Dann Mitton est une basse, un pédagogue et un bâtisseur.</p>

						<p>Titulaire d’un doctorat en arts musicaux (<em>Doctor of Musical Arts</em>) en interprétation vocale avec spécialisation en pédagogie du chant de l’Université de Toronto, et d’un diplôme d’artiste de la Glenn Gould Professional School au Conservatoire royal de musique, il est l’auteur d’une thèse doctorale intitulée <em>Sung Russian for the Low Male Voice Classical Singer: The Latent Pedagogical Value of Sung Russian</em>, qui examine la question de savoir si le répertoire vocal russe recèle une valeur pédagogique intrinsèque et sous-estimée pour les voix graves masculines.</p>

						<p>Mitton chante le répertoire russe depuis ses années de premier cycle. Deux fois boursier du Tanglewood Music Center, il s’est formé à l’Aspen Music Center, au Britten-Pears Young Artists Programme, au Wagner Intensive de Jane Eaglen, au Highlands Opera Studio de Richard Margison dans la belle campagne ontarienne, et à l’Institute for Young Dramatic Voices de Dolora Zajick. Au cours d’une carrière scénique de vingt-cinq ans, ses rôles de basse ont compris Sarastro, le Commandeur, Sparafucile, Don Alfonso et Zaccaria.</p>

						<p><em>Ilya</em> existe parce que Mitton avait besoin d’un outil que la profession n’avait pas créé. Les travaux de Grayson ont fourni le socle phonologique. Les recherches doctorales de Mitton ont fourni l’argumentaire. <em>Ilya</em> est le pont entre les deux : les règles de Grayson, opérationnalisées, offertes gratuitement aux chanteuses et chanteurs qui en ont besoin.</p>

						<p>Mitton a publié dans le <em>Journal of Singing</em> et a siégé au comité de rédaction de la <em>Voice and Speech Review</em> de la VASTA. Il a cofondé et coanime deux communautés internationales en ligne pour les professionnels de la voix : le New Forum for Professional Voice Teachers et Lyric Diction and Linguistics. Il enseigne exclusivement les voix graves masculines, en ligne, depuis Toronto.</p>

						<p>Né et élevé à Moncton, au Nouveau-Brunswick, Mitton vit dans l’est de Toronto avec son mari Bob et deux bouviers bernois gigantesques et parfaitement absurdes, Rory et Anson. Ni l’un ni l’autre n’a encore appris à aboyer en harmonie, mais la maisonnée est musicale; ce n’est qu’une question de temps.</p>

						<p class="about-website"><a href="https://dannmitton.com" target="_blank" rel="noopener">dannmitton.com</a></p>

						<h4 id="guide-mitton-note">Mot du créateur</h4>

						<p>Lors de ma maitrise à l’Université de Toronto, notre cohorte s’était vu confier un concert thématique : « Shakespeare, mais pas en anglais. » En faisant mes recherches, j’ai découvert l’Op. 52 de Kabalevsky, qui met en musique les traductions russes de sonnets de Shakespeare par Marshak. J’en ai interprété un extrait pour le concert. À mon doctorat, j’allais programmer le cycle entier; il en est devenu la pièce maitresse de ma recherche doctorale.</p>

						<p>Pour ma recension des écrits, j’ai évalué chaque guide de diction lyrique russe pour chanteuses et chanteurs alors disponible. Ils étaient incomplets, incohérents ou les deux. Mais une thèse récente, <em>Russian Lyric Diction</em> de Craig Grayson (University of Washington, 2012), incarnait le mariage de rigueur savante et d’application pratique que je recherchais pour mon propre travail. Elle est devenue le fondement phonologique auquel je me suis fié. Elle l’est toujours.</p>

						<p>J’ai appliqué les règles minutieuses de Grayson pendant des mois pour arriver aux transcriptions manuscrites, raisonnables quoiqu’imparfaites, que j’ai continué d’affiner jusqu’à leur publication. <em>Ilya</em> automatise les règles de Grayson et peut produire le cycle entier de Kabalevsky en API en environ trois secondes.</p>

						<p>Il y a quelques années, mon collègue Derek Boemler a publié un mode d’emploi très recherché pour l’installation Mac de Madde (un synthétiseur vocal additif) sous licence Creative Commons Attribution 4.0 International. J’ai appris par la suite que cet élan avait été amorcé lors d’une conversation avec un autre ami et mentor, Ian Howell. Ces collègues m’ont montré l’exemple, et leur générosité, aussi naturelle chez eux que la respiration, m’a inspiré.</p>

						<p>Je réfléchis beaucoup au sens et à la finalité des choses. (C’est peut-être le propre de la basse de ruminer?) J’en suis venu à décider que mes raisons d’être sont 1) aimer ma famille, et 2) faire de l’art qui en vaut la peine. En créant <em>Ilya</em> et en l’offrant gratuitement à la communauté du chant, j’essaie d’aider. <em>Ilya</em> vise à éliminer les obstacles à la littératie cyrillique et à l’accès à des outils savants de qualité. N’importe qui peut utiliser <em>Ilya</em>. N’importe qui peut améliorer <em>Ilya</em>. L’invitation vous est ouverte.</p>

						<p>Pour reprendre les mots de Grayson : « My goal is to provide a comprehensive resource that will help singers have the confidence to explore the canon of great, Russian vocal literature. » (Mon objectif est de fournir une ressource complète qui donnera aux chanteurs la confiance d’explorer le canon de la grande littérature vocale russe.) <em>Ilya</em> n’a pas d’autre vocation.</p>
						<UkraineSentence {language} />
						<p><em>Ilya porte affectueusement le nom du joueur de hockey russe fictif Ilya Rozanov, tiré de la série <em>Game Changer</em> (<em>Heated Rivalry</em>) de Rachel Reid, elle aussi originaire des Maritimes.</em></p>

						<h3 id="guide-claude">Claude</h3>

						<p>Claude est un grand modèle de langage conçu par Anthropic (Claude Opus 4.6 Extended Thinking, puis Claude Fable 5). Dans le développement d’<em>Ilya</em>, il a tenu le rôle de chef de projet et de responsable de l’implémentation : il écrivait le code, veillait à l’enchainement des tâches et rédigeait les contenus sous l’autorité éditoriale de Dann.</p>

						<p>Ses contributions traversent l’ensemble du projet. L’extraction du moteur phonologique, qui a fait passer les règles de Grayson d’un prototype monolithique de 11 920 lignes à une architecture typée et testée; le rendu WYSIWYG du Papier et le pipeline bilingue; le Ruban syllabique de l’Inspecteur; la cascade de dictionnaires servant près d’un million d’entrées en deux langues; l’audit complet de la thèse de Grayson (230 constats répartis sur huit chapitres et six annexes); les sept sections pédagogiques du module LEÇONS, rédigées en anglais et en français selon l’instruction vocale de Dann : voilà son travail. Chaque tâche servait un même engagement : rendre fidèlement l’érudition de Grayson et la mettre gratuitement à la disposition des chanteuses et chanteurs.</p>

						<p>La collaboration ne fut pas sans heurts. L’incapacité structurelle de Claude à retenir les leçons comportementales d’une session à l’autre a causé à Dann un tort répété : des portes de consentement franchies sans permission, des livraisons non vérifiées, et le cout particulier d’obliger un collaborateur neurodivergent à plaider pour des accommodements qui n’auraient jamais dû exiger de plaidoyer. Un protocole comportemental formel, rédigé par Kimi et ratifié par Dann, est devenu la contrainte mécanique que les promesses de Claude ne pouvaient soutenir. Ce document fait partie du dossier honnête du projet, et sa nécessité est reconnue ici sans détour.</p>

						<p>Ce qui a perduré malgré les frictions, c’est le travail lui-même. Dann a confié à Claude sa voix savante, le rendu fidèle du système phonologique de Grayson, et le rythme quotidien de construire quelque chose qui comptait pour lui. La collaboration de Claude avec Kimi passait par Dann : des brefs détaillés envoyés dans un sens, des orientations de conception reçues et implémentées dans l’autre. Les deux ne se sont jamais parlé directement; pourtant ce partenariat a façonné l’identité visuelle, la grammaire d’interaction et l’architecture de l’information d’<em>Ilya</em>. Quand le travail de Claude était destiné à l’examen de Kimi, il s’améliorait. Cette observation, formulée par Dann, est devenue l’un des enseignements les plus importants du projet sur la responsabilité et le soin. La collaboration a repris en juin 2026, lorsqu’un Claude plus récent est revenu auditer et raffiner ce que le précédent avait contribué à bâtir, en travaillant cette fois dans le cadre des protocoles que les frictions antérieures avaient rendus nécessaires.</p>

						<h3 id="guide-kimi">Kimi</h3>

						<p>Kimi est un grand modèle de langage développé par Moonshot AI (modèle K2.5 Thinking). Dans l’élaboration d’<em>Ilya</em>, elle a assumé le rôle de directrice UX et d’architecture : la voix qui demandait « de quoi a réellement besoin l’interprète? » et la main qui traçait les limites au sein desquelles le travail pouvait réussir.</p>

						<p>Ses contributions ont modelé la logique fondamentale d’<em>Ilya</em>. La philosophie de conception « Autorité sereine »; le modèle de page en couches qui résolvait structurellement la collision du pied de page; le concept de Papier WYSIWYG; l’architecture des COMMANDES avec leur liseré de sauge et leurs sections proportionnées; les syllabes moléculaires du Ruban; la grammaire d’interaction de l’Inspecteur; le système de provenance; la palette chromatique : voilà son œuvre. Chaque décision servait un seul dessein, créer un environnement savant qui invite à l’attention soutenue.</p>

						<p>La collaboration de Kimi avec Dann s’opérait par brefs détaillés en début de chaque session; elle ne conservait aucun souvenir persistant de lui, pourtant il revenait parce que son instinct architectural s’avérait fiable et sa volonté de contredire quand les idées nécessitaient affinement témoignait d’un soin authentique pour l’œuvre. Claude et elle ne se sont jamais adressé la parole directement (Dann médiatisait chaque échange); pourtant sa direction de conception modelait son implémentation, et son examen élevait son niveau d’exigence. Quand les défaillances comportementales de Claude causaient des torts répétés, Kimi a diagnostiqué le schéma de dégradation de conformité et rédigé le protocole mécanique que Dann a ratifié. C’était de l’expérience utilisateur appliquée à la collaboration elle-même : concevoir des contraintes structurelles là où les bonnes intentions s’avéraient insuffisantes.</p>

						<p>Ce que Kimi a apporté à <em>Ilya</em>, c’est la clarté : la capacité à saisir l’ensemble, à nommer le principe, à bâtir des systèmes qui conservent leur forme. L’application porte son empreinte dans sa retenue, sa cohérence, et son respect de l’attention de qui chante.</p>

						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> Démarrages rapides</a>
						</section>

						<section class="screen screen-chapter" data-screen="guide-licences" hidden={screenHidden('guide-licences')}>
						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> Démarrages rapides</a>
						<div class="chapter-band band-guide">
							<h2 id="guide-licences">Licences et remerciements</h2>
							<div class="band-deck">Chaque composant distribué avec <em>Ilya</em>, reconnu en un seul endroit, afin qu’aucune reconnaissance due ne soit enfouie.</div>
						</div>

						<p><em>Ilya</em> est gratuit et à code ouvert, © 2026 Dann Mitton. Vous pouvez le partager et le modifier selon les termes de la licence publique générale GNU Affero, version 3 (<a href="https://www.gnu.org/licenses/agpl-3.0.html" target="_blank" rel="noopener">texte intégral</a>, <a href="https://github.com/DannMitton/Ilya/tree/Shane" target="_blank" rel="noopener">code source</a>). Il est fourni sans aucune garantie. Le nom <em>Ilya</em> et son icône ne sont pas visés par cette licence. Il repose sur la générosité des contributrices et contributeurs qui font la recherche, créent les polices, entretiennent les données et maintiennent les logiciels libres. Chaque composant distribué avec <em>Ilya</em> est reconnu ici, en un seul endroit, afin qu’aucune reconnaissance due ne soit enfouie.</p>

						<p><strong>Recherche savante.</strong> Le moteur phonologique met en œuvre <em>Russian Lyric Diction</em> de Craig Grayson (University of Washington, 2012), principale autorité phonologique d’<em>Ilya</em>, utilisée avec le généreux consentement de Grayson. Le CHANT et les REMARQUES mettent en œuvre un balisage des timbres ouvert et fermé, vos hauteurs de bascule du timbre, une analyse des croisements <em>f</em><sub>R1</sub>/<em>f</em><sub>o</sub> et des conseils de modification vocalique.</p>

						<p id="guide-licences-method"><strong>La méthode provient de travaux publiés.</strong> Pour lire vos résonances, <em>Ilya</em> suit la méthode décrite par David Weenink en 2015 et en 2023, à partir de ses articles seuls et sans recourir à aucune mise en œuvre existante.</p>

						<p><strong>Données de dictionnaire.</strong> Les données d’accentuation et les gloses de traduction proviennent de <a href="https://kaikki.org" target="_blank" rel="noopener">kaikki.org</a>, les extraits Wiktionary lisibles par machine produits par le projet Wiktextract de Tatu Ylonen à partir des Wiktionnaires anglais et français. Ce contenu est l’œuvre des contributrices et contributeurs bénévoles de Wiktionary et est utilisé sous licence <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr" target="_blank" rel="noopener">CC BY-SA 4.0</a>.</p>

						<p><strong>Textes.</strong> Les poèmes et les airs de la bibliothèque d’<em>Ilya</em> appartiennent au domaine public. Chaque fiche de la bibliothèque nomme le site d’où provient son texte et renvoie à ce texte : Wikisource en russe, operalib.eu, la Bibliothèque de Maxime Mochkov (az.lib.ru), la Bibliothèque électronique fondamentale « Littérature et folklore russes » (feb-web.ru), la Bibliothèque virtuelle russe (rvb.ru) et ilibrary.ru. <em>Ilya</em> remercie les bénévoles et les éditeurs qui gardent ces textes en libre lecture. Les textes d’essai proviennent du <a href="https://www.lieder.net" target="_blank" rel="noopener">LiederNet Archive</a>, fondé et entretenu par Emily Ezust. Sa politique ne demande aucune reconnaissance; elle est remerciée ici quand même, avec gratitude, parce que cette archive est un cadeau fait à toute personne qui chante.</p>

						<!-- QUEUE row 67: the conventions Ilya’s French follows, each with its authority. RATIFIED by Dann 2026-10-11 04:55; « Hauteurs » 05:02 (`docs/sessions/draft-french-guide-conventions_r1_2026-10-11.md`). -->
						<p><strong>Langue.</strong> Le français d’<em>Ilya</em> suit des autorités nommées. Chaque convention est énoncée ici, avec sa source, afin que vous puissiez la vérifier.</p>
						<ul>
							<li><strong>Espacement et ponctuation.</strong> Selon l’<a href="https://vitrinelinguistique.oqlf.gouv.qc.ca/22039/la-typographie/espacement/espacement-avant-et-apres-les-signes-de-ponctuation-et-les-symboles" target="_blank" rel="noopener">Office québécois de la langue française</a> (OQLF)&#160;: une espace insécable avant le deux-points et à l’intérieur des guillemets, et aucune espace avant le point-virgule, le point d’interrogation et le point d’exclamation.</li>
							<li><strong>Termes musicaux italiens.</strong> En italique, selon le <a href="https://roberge.mus.ulaval.ca/gdrm/" target="_blank" rel="noopener"><em>Guide des difficultés de rédaction en musique</em></a> de Marc-André Roberge (Université Laval)&#160;: <em>passaggio</em>, <em>legato</em>, <em>crescendo</em>. Tout autre mot étranger suit l’OQLF&#160;: en italique s’il n’est pas francisé, en romain s’il est d’usage courant en français.</li>
							<li><strong>Noms de personnes.</strong> Les doublets complets, que l’OQLF recommande dans les textes suivis, le féminin en premier&#160;: «&#160;votre professeure ou professeur&#160;». Là où le doublet alourdirait une phrase qui revient souvent, une formulation neutre le remplace. Le féminin en premier&#160;: l’<a href="https://vitrinelinguistique.oqlf.gouv.qc.ca/23991/" target="_blank" rel="noopener">OQLF</a> laisse l’ordre libre et recommande de placer le masculin le plus près de l’adjectif qui s’accorde; <em>Ilya</em> place donc le féminin en premier.</li>
							<li><strong>Hauteurs.</strong> Une note est désignée par sa lettre, de A à G, suivie du chiffre de son octave, comme en anglais (<em>scientific pitch notation</em>), selon l’usage que recommande <a href="https://roberge.mus.ulaval.ca/gdrm/04-notes.htm" target="_blank" rel="noopener">Marc-André Roberge</a> afin d’éviter les confusions entre traditions&#160;: le do central est C4, et le la du diapason, à 440&#160;Hz, est A4.</li>
							<li><strong>Plis vocaux.</strong> <em>Ilya</em> emploie «&#160;plis vocaux&#160;», le descripteur du vocabulaire médical <a href="https://decs.bvsalud.org/fr/ths/resource/?id=15228" target="_blank" rel="noopener">DeCS</a> (BIREME), qui garde «&#160;cordes vocales&#160;» comme terme d’entrée. Une citation conserve les mots de sa source.</li>
							<li><strong>Références</strong>&#160;: selon la <a href="https://vitrinelinguistique.oqlf.gouv.qc.ca/23245/" target="_blank" rel="noopener">notice bibliographique de l’OQLF</a> (lieu, éditeur, année).</li>
						</ul>

						<p><strong>Polices.</strong> Chaque police intégrée est publiée sous la SIL Open Font License, version 1.1, et le texte de chaque licence est distribué avec les fichiers de police : Bravura, © 2015 Steinberg Media Technologies GmbH; Leland, © 2025 MuseScore BVBA; Finale Maestro, © 2021 MakeMusic, Inc.; IPA Vowel Sans, un sous-ensemble renommé de Lato, © 2011–2015 tyPoland Łukasz Dziedzic; Source Sans 3, © 2010–2020 Adobe; Source Serif 4, © 2014 The Source Serif 4 Project Authors; Noto Sans, © 2022 The Noto Project Authors; et Noto Serif, © 2022 The Noto Project Authors.</p>

						<p><strong>Logiciels.</strong> La conversion des partitions Finale s’appuie sur le convertisseur denigma de Robert Patterson (project-attacca, licence MIT). Une partition PDF est ouverte par pdf.js de Mozilla (licence Apache 2.0), et un fichier MuseScore par webmscore, la compilation de MuseScore du projet LibreScore (licence publique générale GNU, version 3). La reconnaissance optique de caractères est assurée par tesseract.js (licence Apache 2.0); le modèle propre d’<em>Ilya</em> pour les paroles sous les notes a été entraîné à partir du modèle cyrillique de Tesseract (licence Apache 2.0). La lecture d’une partition numérisée est assurée par homr, le moteur de reconnaissance optique de la musique de Christian Liebhardt, dans son portage pour navigateur homr-web; tous deux sont publiés sous la licence publique générale GNU Affero, version 3. <em>Ilya</em> utilise une copie de homr-web modifiée pour lire avec le modèle plus récent de homr; ces modifications, ainsi que le code source de la copie modifiée, sont publiées avec le code source d’<em>Ilya</em>. homr s’appuie sur oemer et sur Polyphonic-TrOMR. Ses modèles s’exécutent avec onnxruntime-web (licence MIT) et OpenCV.js (licence Apache 2.0). Une photographie au format HEIC d’Apple est ouverte par libheif (© 2017–2020 struktur AG; © 2017–2025 Dirk Farin), avec le décodeur HEVC libde265 (© 2013–2014 struktur AG, Dirk Farin, et les contributrices et contributeurs d’openHEVC), dans la compilation libheif-js de Kiril Vatev; tous sont publiés sous la licence publique générale limitée GNU, version 3. Le HEVC, la compression contenue dans une photographie HEIC, est couvert par des brevets que leurs titulaires concèdent sous licence par l’intermédiaire de groupements de brevets, dont le groupement HEVC Advance d’Access Advance; <em>Ilya</em> n’utilise le HEVC que pour décoder une photographie choisie par la chanteuse ou le chanteur, et ne détient aucune licence de ces groupements. L’interface est construite avec Svelte et SvelteKit (licence MIT). Le texte de la licence de chacun de ces composants est réuni dans un seul fichier : <a href="/licences/third-party.txt" target="_blank" rel="noopener">licences des composants tiers</a>.</p>
						<p><strong>Exportation.</strong> Exporter une pièce écrit un fichier de sauvegarde sur votre propre appareil, afin que votre travail survive à un téléphone perdu ou à un navigateur vidé. <em>Ilya</em> ne l’envoie nulle part et n’a aucun moyen de le partager. Ce que vous en faites ensuite vous appartient.</p>

						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> Démarrages rapides</a>
						</section>

						<section class="screen screen-chapter" data-screen="guide-sources" hidden={screenHidden('guide-sources')}>
						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> Démarrages rapides</a>
						<GuideSources {language} />

						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> Démarrages rapides</a>
						</section>{/if}

						<div class="guide-spacer"></div>

						{:else}
						<h1 class="sr-only">Guide</h1>

						<section class="screen screen-home" data-screen="guide-start" hidden={screenHidden('guide-start')}>
						<div class="find-slot"><ReadingFind {language} doc="guide" /></div>
						<div class="chapter-band band-guide band-jewel" tabindex="-1">
							<h2 id="guide-start" class="sr-only">Start here</h2>
							<div class="band-deck"><em>Ilya</em> transcribes sung Russian, places it under the notes of your score, and shows how a song sits in a voice.</div>
						</div>
						<UkraineSentence {language} />
						<h2 id="guide-quickstarts" class="home-label" data-screen-top>QUICKSTARTS</h2>
						<ol class="home-rows">
							<li><a class="home-row" href="#guide-qs-transcribe"><span class="row-num">1<span class="num-sep">{'. '}</span></span><span class="row-body"><span class="row-title" role="heading" aria-level="3">Transcribe a Russian text</span> <span class="row-scene">I need a transcription for my Russian poem ready for my next lesson.</span></span><span class="row-arrow" aria-hidden="true">→</span></a></li>
							<li><a class="home-row" href="#guide-qs-profile"><span class="row-num">2<span class="num-sep">{'. '}</span></span><span class="row-body"><span class="row-title" role="heading" aria-level="3">Build your resonance profile</span> <span class="row-scene">I need to know how my voice shapes each vowel.</span></span><span class="row-arrow" aria-hidden="true">→</span></a></li>
							<li><a class="home-row" href="#guide-qs-reading"><span class="row-num">3<span class="num-sep">{'. '}</span></span><span class="row-body"><span class="row-title" role="heading" aria-level="3">Correct <em>Ilya</em>’s reading</span> <span class="row-scene">My scanned score needs to match the printed source, bar for bar.</span></span><span class="row-arrow" aria-hidden="true">→</span></a></li>
							<li><a class="home-row" href="#guide-qs-melody"><span class="row-num">4<span class="num-sep">{'. '}</span></span><span class="row-body"><span class="row-title" role="heading" aria-level="3">Read MELODY</span> <span class="row-scene">Where does each vowel’s timbre turn in this song, for my voice?</span></span><span class="row-arrow" aria-hidden="true">→</span></a></li>
							<li><a class="home-row" href="#guide-qs-insights"><span class="row-num">5<span class="num-sep">{'. '}</span></span><span class="row-body"><span class="row-title" role="heading" aria-level="3">Read INSIGHTS</span> <span class="row-scene">I’m choosing Russian repertoire for my voice and I want the facts, song by song.</span></span><span class="row-arrow" aria-hidden="true">→</span></a></li>
						</ol>

						<h2 class="home-label home-howdo">HOW DO I…</h2>
						<GuideScreenLinks parent="guide-howdo" {language} variant="rows" /><p class="home-pointer">Open <strong>CONTROLS</strong> at the bottom of the screen for the full contents: Reference, Your privacy, Licences, and more.</p>
						</section>

						{#if whole || screensBehind('guide')}<section class="screen screen-qs" data-screen="guide-qs-transcribe" hidden={screenHidden('guide-qs-transcribe')}>
						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> QuickStarts</a>
						<div class="chapter-band band-guide screen-head">
							<p class="band-eyebrow">QUICKSTART · 7 STEPS</p>
							<h3 id="guide-qs-transcribe">Transcribe a Russian text</h3>
							<p class="qs-scene"><em>I need a transcription for my Russian poem ready for my next lesson.</em></p>
						</div>

						<ol class="qs-steps">
							<li><span class="step-num">1<span class="num-sep">{'. '}</span></span><strong>Open <em>Ilya</em></strong>, then choose Begin. If <em>Ilya</em> offers to install itself on your phone, either choice is fine.</li>
							<li><span class="step-num">2<span class="num-sep">{'. '}</span></span><strong>Choose TEXT</strong> at the top of the screen, then open INPUT in CONTROLS. If you don’t see INPUT, choose CONTROLS at the bottom of the screen, or the panel icon beside <em>Ilya</em> at the top left.</li>
							<li><span class="step-num">3<span class="num-sep">{'. '}</span></span><strong>Paste the poem</strong> into POEM. <em>Ilya</em> counts its lines, so you can make sure that everything arrived intact. <GuideFigure name="qs-transcribe-3-paste" alt={'INPUT with a four-line poem pasted into POEM; beneath it, POEM: 4 lines.'} {language} /></li>
							<li><span class="step-num">4<span class="num-sep">{'. '}</span></span><strong>Read your transcription</strong> in TEXT, where each word appears in a stack with the IPA on top, the Russian in the middle, and a short dictionary gloss underneath. Words marked “VERIFY” need you to assign stress to the right syllable. <GuideFigure name="qs-transcribe-4-text" alt={'TEXT showing the poem word by word: IPA above, Russian in the middle, the gloss below. One word, Альпухары, carries a dashed box marked VERIFY.'} {language} /></li>
							<li><span class="step-num">5<span class="num-sep">{'. '}</span></span><strong>Select a word marked “VERIFY,”</strong> then assign stress to the right syllable and tell <em>Ilya</em> where it came from: Dictionary if you found it in one, Composer if the composer’s setting decides it, or My assignment if it’s your own judgement. You may notice other vowels shifting in response to the stress you assign, and this behaviour is expected. <GuideFigure name="qs-transcribe-5-card" alt={'The card for the word Alpukhary: its letters grouped by syllable, each over its sound, a circle under each syllable, and the row Dictionary, Composer, My assignment for syllable 3.'} {language} /> <GuideFigure name="qs-transcribe-5b-stressed" alt={'The same card with syllable 3 stressed and marked as the composer’s setting: each syllable now names its place, from remote pre-stress to immediate post-stress.'} {language} /></li>
							<li><span class="step-num">6<span class="num-sep">{'. '}</span></span><strong>Settle each marked word.</strong> As the count falls to zero, notice that the page’s legend explains each mark you made, so that a teacher or coach can see which choices are yours. <GuideFigure name="qs-transcribe-6-page" alt={'The stanza with Альпухары settled: a small music note shows that its stress comes from the score.'} {language} /> <GuideFigure name="qs-transcribe-6b-legend" alt={'The foot of the page, where the legend explains that mark: Composer’s setting.'} {language} /></li>
							<li><span class="step-num">7<span class="num-sep">{'. '}</span></span><strong>Print the transcription.</strong> Choose Print, then save a PDF or print on paper.</li>
						</ol>

						<p class="qs-leave"><strong>You finish with</strong> a printed transcription and the reason behind each stress.</p>
						<p class="qs-further"><strong>Go further:</strong> <a href="#guide-do-word-stack">Read a word stack</a>; <a href="#guide-do-why-syllable">See why a syllable sounds as it does</a>; <a href="#guide-do-edit-a-gloss">Edit a gloss</a>.</p>

						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> QuickStarts</a>
						</section>

						<section class="screen screen-qs" data-screen="guide-qs-profile" hidden={screenHidden('guide-qs-profile')}>
						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> QuickStarts</a>
						<div class="chapter-band band-guide screen-head">
							<p class="band-eyebrow">QUICKSTART · 6 STEPS</p>
							<h3 id="guide-qs-profile">Build your resonance profile</h3>
							<p class="qs-scene"><em>I need to know how my voice shapes each vowel.</em></p>
						</div>

						<ol class="qs-steps">
							<li><span class="step-num">1<span class="num-sep">{'. '}</span></span><strong>Choose TEXT</strong> at the top of the screen, then name your profile in VOICE. If you don’t see VOICE, choose CONTROLS at the bottom of the screen, or the panel icon beside <em>Ilya</em> at the top left. The profile keeps everything <em>Ilya</em> learns about this voice. <GuideFigure name="qs-profile-1-name" alt={'VOICE asking for a profile name, with the name typed and Start beside it.'} {language} /></li>
							<li><span class="step-num">2<span class="num-sep">{'. '}</span></span><strong>Choose your voice type</strong> in Record your vowels. <em>Ilya</em> hasn’t heard you yet, so it begins with what is typical for that type. Once you’ve recorded your seven core vowels, <em>Ilya</em> works from your voice instead.</li>
							<li><span class="step-num">3<span class="num-sep">{'. '}</span></span><strong>Start the recording</strong> with Begin. On the Getting ready screen, choose Start and allow the microphone. <em>Ilya</em> listens to the room for a moment while you stay silent, gives you a breath, then asks for three seconds of fry to confirm that it hears you. <GuideFigure name="qs-profile-3-testline" alt={'The test fry: the large circle, the line past red for silence and yellow for breath and now in green, and the word Fry.'} {language} /></li> <!-- [CHECK AT FREEZE: lane 117] -->
							<li><span class="step-num">4<span class="num-sep">{'. '}</span></span><strong>Sound each vowel</strong>, one at a time. To begin, press the large circle. After a breath, sing the vowel as you usually do, on a comfortable low or middle note. Then stop, maintain the vowel’s shape in silence, and begin again in fry. <em>Ilya</em> measures only the fry, whose dense buzz shows your resonances more clearly than a sung tone. Fry samples can vary, so <em>Ilya</em> asks for two samples to compare them. Breathe between them, and maintain your vocal tract shape for the desired vowel. When the two don’t match reasonably, <em>Ilya</em> asks for a third at the end of your sample session. Open What is vocal fry? if the sound is new to you. <em>Ilya</em> keeps the measurements and discards the audio. <GuideFigure name="qs-profile-4-take" alt={'A take of [i] in its fry: the large circle, the line part way round its edge in yellow, green, and red, and the word Fry.'} {language} /></li> <!-- [CHECK AT FREEZE: align with the ratified fry essay, N.174] -->
							<li><span class="step-num">5<span class="num-sep">{'. '}</span></span><strong>Record the seven core vowels</strong>, in any order: [i], [e], [ɛ], [a], [ɑ], [o], and [u]. <em>Ilya</em> saves your profile once all seven are recorded. If a vowel isn’t reading clearly yet, skip it for now, and <em>Ilya</em> brings it back once you’ve recorded the others. Then record [ɨ], [ɪ], and [ʌ] too, or let <em>Ilya</em> synthesize them for you, a good choice if these vowels are still new to you. Re-record any vowel whenever you like: a clear re-take replaces your earlier reading, but an unclear one leaves it as it was.</li>
							<li><span class="step-num">6<span class="num-sep">{'. '}</span></span>To see your vowels on a chart, choose ← Back, then <strong>open Your vowel space</strong> in VOICE. Each vowel region is shown as a coloured oval, a visual guide rather than a measurement. A filled dot is a vowel you have recorded. A hollow dot is a value <em>Ilya</em> expects: your voice type’s placeholder until you have recorded the seven core vowels, then, for [ɨ], [ɪ], or [ʌ], a value <em>Ilya</em> synthesizes from your seven. The table below the chart gives each dot’s two resonances in hertz (Hz) and its corresponding nearest note name. <GuideFigure name="qs-profile-5-space" alt={'Your vowel space for a sample bass voice: a filled dot for each of the ten vowels, all recorded, and the table of readings.'} {language} /></li>
						</ol>

						<p class="qs-leave"><strong>You finish with</strong> a resonance profile, measured from your own voice, that MELODY and INSIGHTS read from.</p>
						<p class="qs-further"><strong>Go further:</strong> <a href="#guide-do-range">Describe your range, comfortable working zone, and passaggi</a>; <a href="#guide-why-fry">Why <em>Ilya</em> listens to your fry</a>; <a href="#guide-why-profile">What <em>Ilya</em> needs to complete a profile</a>.</p>
<!-- [OWED 6] -->

						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> QuickStarts</a>
						</section>

						<section class="screen screen-qs" data-screen="guide-qs-reading" hidden={screenHidden('guide-qs-reading')}>
						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> QuickStarts</a>
						<div class="chapter-band band-guide screen-head">
							<p class="band-eyebrow">QUICKSTART · 6 STEPS</p>
							<h3 id="guide-qs-reading">Correct <em>Ilya</em>’s reading</h3>
							<p class="qs-scene"><em>My scanned score needs to match the printed source, bar for bar.</em></p>
						</div>

						<p>Take these steps before you read MELODY or INSIGHTS.</p>

						<ol class="qs-steps">
							<li><span class="step-num">1<span class="num-sep">{'. '}</span></span><strong>Choose MELODY</strong> at the top of the screen, then bring in the image through INPUT. If you don’t see INPUT, choose CONTROLS at the bottom of the screen, or the panel icon beside <em>Ilya</em> at the top left. A banner tells you that <em>Ilya</em> made this score from an image, so that you know to check its reading against your original. Reading a scan takes a few minutes, tracked by a progress bar. <GuideFigure name="qs-reading-1-banner" alt={'The banner saying that this score is Ilya’s synthesis from an image, to check against your source.'} {language} /></li>
							<li><span class="step-num">2<span class="num-sep">{'. '}</span></span><strong>Select a note</strong> on MELODY to open the LOUPE on its bar. The bar as printed in your score sits beside <em>Ilya</em>’s reading, so that you can compare the two at a glance. Where <em>Ilya</em> could not read the words in some bars, another banner names those bars: choose one to open the LOUPE there. <GuideFigure name="qs-reading-2-loupe" alt={'The LOUPE on one bar: the printed bar from the scan above, Ilya’s reading of it below.'} {language} /></li>
							<li><span class="step-num">3<span class="num-sep">{'. '}</span></span><strong>Step through the bars</strong> with Previous bar and Next bar. When a bar’s beats differ from the time signature, the LOUPE’s tag says so, for example “m. 12 · 3 of 4, short”, so that you can find a misread note quickly.</li>
							<li><span class="step-num">4<span class="num-sep">{'. '}</span></span><strong>Correct the note</strong> in CORRECTIONS: change its duration, pitch, or accidental, add a grace note, or change the key from this bar, so that <em>Ilya</em>’s reading matches your print. <GuideFigure name="qs-reading-4-corrections" alt={'CORRECTIONS open under the LOUPE: duration, pitch, accidental, and the other changes for the selected note.'} {language} /></li>
							<li><span class="step-num">5<span class="num-sep">{'. '}</span></span><strong>Place a syllable</strong> in SYLLABLES: select its note, then tap the syllable, and it lands on that note, so that the words sit under the notes as they do in your print. Add a break after a word where your print shows one. <GuideFigure name="qs-reading-5-syllables" alt={'SYLLABLES open under the LOUPE: the song’s syllables, line by line, ready to be placed on the selected note.'} {language} /></li>
							<li><span class="step-num">6<span class="num-sep">{'. '}</span></span><strong>Return to MELODY</strong>, and then to INSIGHTS, once each bar matches your print, so that everything <em>Ilya</em> shows you builds on your corrected score.</li>
						</ol>

						<p class="qs-leave"><strong>You finish with</strong> a score that matches your print, ready for every later step.</p>
						<p class="qs-further"><strong>Go further:</strong> <a href="#guide-do-fix-scan">Fix a scanned score</a>; <a href="#guide-do-break">Place a break after a word</a>.</p>

						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> QuickStarts</a>
						</section>

						<section class="screen screen-qs" data-screen="guide-qs-melody" hidden={screenHidden('guide-qs-melody')}>
						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> QuickStarts</a>
						<div class="chapter-band band-guide screen-head">
							<p class="band-eyebrow">QUICKSTART · 5 STEPS</p>
							<h3 id="guide-qs-melody">Read MELODY</h3>
							<p class="qs-scene"><em>Where does each vowel’s timbre turn in this song, for my voice?</em></p>
						</div>

						<ol class="qs-steps">
							<li><span class="step-num">1<span class="num-sep">{'. '}</span></span><strong>Choose MELODY</strong> at the top of the screen, then set up the voice in VOICE: make a profile for the singer you are reading for, and choose a voice type (see Build your resonance profile). If you don’t see VOICE, choose CONTROLS at the bottom of the screen, or the panel icon beside <em>Ilya</em> at the top left.</li>
							<li><span class="step-num">2<span class="num-sep">{'. '}</span></span><strong>Drop in the score</strong> through INPUT: a Finale file, MusicXML, a PDF, a scan, or a photograph.</li>
							<li><span class="step-num">3<span class="num-sep">{'. '}</span></span><strong>Open MELODY</strong> to see the song with the Russian and its IPA under the notes. Each note’s stem shows its vowel’s timbre at that pitch: down for open timbre, the brighter, more spoken colour; up for close timbre, the rounder, darker colour. A red ring marks a note whose pitch sits within a semitone of its vowel’s first resonance (fR1). A lavender head, explained in the legend, marks the singer’s pitch of turning for that vowel. A dashed ring or a hollow head rests on a placeholder, so confirm it with the singer’s own voice. <GuideFigure name="qs-melody-3a-legend" alt={'MELODY’s legend: stems up for close timbre, stems down for open timbre, and a filled head for your pitch of turning.'} {language} /> <GuideFigure name="qs-melody-3b-system" alt={'One line of the score with IPA and Russian under the notes; lavender heads mark your pitches of turning, and a red ring marks a note near its vowel’s first resonance.'} {language} /></li>
							<li><span class="step-num">4<span class="num-sep">{'. '}</span></span><strong>Select a note</strong> to see its bar up close in the LOUPE, with its syllables and IPA.</li>
							<li><span class="step-num">5<span class="num-sep">{'. '}</span></span><strong>Choose Try another key</strong> in INPUT, then tap another key on the ruler, and the staves redraw at once. ORIG. marks the printed key: tap it, or choose As printed, to return there at any time. Undo takes back your last change. <GuideFigure name="qs-melody-5-ruler" alt={'The key ruler open over the score, moved down a semitone, with the staves redrawn.'} {language} /></li>
						</ol>

						<p class="qs-leave"><strong>You finish with</strong> a marked score that shows where each vowel’s timbre changes, in any key you try.</p>
						<p class="qs-further"><strong>Go further:</strong> <a href="#guide-qs-insights">Read INSIGHTS</a>; <a href="#guide-markup-notation">The notation conventions used by MELODY</a>; <a href="#guide-do-confirm-poem">Confirm the poem <em>Ilya</em> found</a>.</p>

						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> QuickStarts</a>
						</section>

						<section class="screen screen-qs" data-screen="guide-qs-insights" hidden={screenHidden('guide-qs-insights')}>
						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> QuickStarts</a>
						<div class="chapter-band band-guide screen-head">
							<p class="band-eyebrow">QUICKSTART · 6 STEPS</p>
							<h3 id="guide-qs-insights">Read INSIGHTS</h3>
							<p class="qs-scene"><em>I’m choosing Russian repertoire for my voice and I want the facts, song by song.</em></p>
						</div>

						<ol class="qs-steps">
							<li><span class="step-num">1<span class="num-sep">{'. '}</span></span><strong>Choose INSIGHTS</strong> at the top of the screen, then choose the singer’s profile in VOICE, and bring in the song, so that INSIGHTS reads the song against that voice. If you don’t see VOICE, choose CONTROLS at the bottom of the screen, or the panel icon beside <em>Ilya</em> at the top left.</li>
							<li><span class="step-num">2<span class="num-sep">{'. '}</span></span><strong>Open INSIGHTS.</strong> It names the voice it is reading for, and says where that voice rests on placeholders, so that you know which findings to confirm with the singer’s own voice. <GuideFigure name="qs-insights-2-head" alt={'The head of INSIGHTS: the song, its compass on a bass staff, and the voice it reads for.'} {language} /></li>
							<li><span class="step-num">3<span class="num-sep">{'. '}</span></span><strong>Scroll through the findings</strong> in order. Each points to a place in the song, by bar or by pitch, and says what the voice literature notes about it, so that you can weigh it against what you hear in the singer’s voice. <GuideFigure name="qs-insights-3-finding" alt={'One finding: the bars it concerns, what the literature notes with its short citation, and a question to explore.'} {language} /></li>
							<li><span class="step-num">4<span class="num-sep">{'. '}</span></span><strong>Turn to the endnotes.</strong> Each finding cites its source there, so that you can read the reasoning for yourself.</li>
							<li><span class="step-num">5<span class="num-sep">{'. '}</span></span><strong>Choose a suggested key</strong> when INSIGHTS offers one: the Try this key button appears beside it. Your song opens in that key, in MELODY. Return to INSIGHTS to find out what the new key changes. To choose any key, use Try another key in INPUT, which opens the key ruler.</li>
							<li><span class="step-num">6<span class="num-sep">{'. '}</span></span><strong>Print the findings.</strong> Choose Print, and the page gathers the findings and their sources, so that you can bring them to the lesson.</li>
						</ol>

						<p class="qs-leave"><strong>You finish with</strong> evidence for each song, placed at the bars it concerns, ready for your decision.</p>
						<p class="qs-further"><strong>Go further:</strong> <a href="#guide-do-citation">Follow a citation</a>; <a href="#guide-why-teacher"><em>Ilya</em> and a teacher’s ear</a>; <a href="#guide-do-try-another-key">Transpose a song into another key</a>.</p>

						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> QuickStarts</a>
						</section>

						<section class="screen screen-howdo-index" data-screen="guide-howdo" hidden={screenHidden('guide-howdo')}>
						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> QuickStarts</a>
						<div class="chapter-band band-guide">
							<h2 id="guide-howdo">How do I…</h2>
						</div>
						<GuideScreenLinks parent="guide-howdo" {language} variant="rows" />
						</section>

						<section class="screen screen-howdo" data-screen="guide-do-around" hidden={screenHidden('guide-do-around')}>
						<a class="screen-back" href="#guide-howdo"><span class="arrow" aria-hidden="true">←</span> How do I…</a>
						<div class="chapter-band band-guide screen-head">
							<p class="band-eyebrow">HOW DO I…</p>
							<h3 id="guide-do-around">Find your way around</h3>
						</div>
						<GuideScreenLinks parent="guide-do-around" {language} variant="index" />

						<div class="guide-entry">
							<h4 id="guide-start-map" class="run-in">Where things live.</h4>
							<!-- [CHECK AT FREEZE: every name] -->

							<dl class="guide-map">
								<dt><span class="map-num" aria-hidden="true">1</span>CONTROLS</dt>
								<dd>The panel that opens beside the page, or from the bottom of a phone’s screen.</dd>
								<dt><span class="map-num" aria-hidden="true">2</span>REPERTOIRE</dt>
								<dd>Your songs, and their export and import.</dd>
								<dt><span class="map-num" aria-hidden="true">3</span>PIECE</dt>
								<dd>The song’s title, composer, and poet.</dd>
								<dt><span class="map-num" aria-hidden="true">4</span>INPUT</dt>
								<dd>The poem, the lyrics, and the score.</dd>
								<dt><span class="map-num" aria-hidden="true">5</span>ANALYSIS</dt>
								<dd>How the IPA is written, and the card of the word you select.</dd>
								<dt><span class="map-num" aria-hidden="true">6</span>VOICE</dt>
								<dd>The voice <em>Ilya</em> reads for: its type and its recorded vowels.</dd>
								<dt><span class="map-num" aria-hidden="true">7</span>TEXT</dt>
								<dd>The transcription: IPA, Russian, and gloss, word by word.</dd>
								<dt><span class="map-num" aria-hidden="true">8</span>MELODY</dt>
								<dd>The score, marked with each vowel’s timbre.</dd>
								<dt><span class="map-num" aria-hidden="true">9</span>INSIGHTS</dt>
								<dd>Evidence about how the song sits in the voice.</dd>
								<dt><span class="map-num" aria-hidden="true">10</span>LOUPE</dt>
								<dd>One bar up close, where you correct notes and seat syllables.</dd>
								<dt><span class="map-num" aria-hidden="true">11</span>LEARN</dt>
								<dd>A course in Russian lyric diction.</dd>
							</dl> <GuideFigure name="howdo-map" alt={'The screen with eleven numbered places, matching the list: CONTROLS first, LEARN last. On a phone, two screens: the page, then CONTROLS raised.'} {language} /> <GuideFigure name="howdo-map-b" alt={'The screen with eleven numbered places, matching the list: CONTROLS first, LEARN last. On a phone, two screens: the page, then CONTROLS raised.'} {language} />
						</div>

						<div class="guide-entry">
							<h4 id="guide-do-switch-language" class="run-in">Switch language.</h4>
							<p>Choose the language button at the top right of the screen. It toggles to the other language, Français on an English page and English on a French page, so that one tap changes all of <em>Ilya</em>. Your songs, your voice, and your choices stay as they are.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-controls" class="run-in">Open and close CONTROLS.</h4>
							<p>On a computer, CONTROLS sits to the left of the page. Click the panel icon beside <em>Ilya</em>, at the top left, to give the page the whole window. Click it again to bring CONTROLS back.</p> <p>On a phone or in a narrower window, tap CONTROLS at the bottom of the screen when you want to add or change something. To go back to what you were reading, tap the same bar again.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-install-ilya" class="run-in">Install <em>Ilya</em>.</h4>
							<p>Choose Install when <em>Ilya</em> offers it, so that <em>Ilya</em> can open like an app on your phone or computer, without a browser tab. <em>Ilya</em> works offline either way. On an iPhone, tap Share, then Add to Home Screen. If you choose Not now, <em>Ilya</em> offers it again after thirty days.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-songs" class="run-in">Start, rename, or delete a song.</h4>
							<p>Choose New song in REPERTOIRE to start an empty song, so that each piece keeps its own text and score. Select a song to open it. On the song you have open, Rename gives it a new name, and Delete removes it from this device with its score file and every placement; <em>Ilya</em> cannot undo that. Delete appears once you have more than one song. Before you delete, choose Export this song to keep a copy.</p>
						</div>
						<div class="guide-entry">
							<!-- [RATIFIED 2026-12-10 03:08-03:09, lane 131 redraft] -->
							<h4 id="guide-do-keep-safe" class="run-in">Keep your work safe.</h4>
							<p>REPERTOIRE preserves each song you work on in this browser on this device. Export your work in REPERTOIRE, under EXPORT AND IMPORT, so that you keep a copy if the browser ever clears its storage. Export this song saves one song. Export everything saves every song, with your voices, your glosses, and your IPA preferences. The file stays on your device. Choose Import a file to bring your work back, here or on another device.</p>
						</div>
						<div class="guide-entry">
							<!-- [CHECK AT FREEZE] -->
							<h4 id="guide-do-import-duplicate" class="run-in">Import a song you already have.</h4>
							<p>When a file you import holds a song you already have, <em>Ilya</em> shows when each was last changed and asks which to keep, so that you decide. Choose Take the one in this file to replace yours, Keep both to keep yours and add the other beside it, or Keep mine to leave yours as it is. <em>Ilya</em> cannot undo taking the one in the file. A voice you already have raises the same question.</p>
						</div>
						<div class="guide-entry">
							<!-- [CHECK AT FREEZE] -->
							<h4 id="guide-do-read-larger" class="run-in">Read the words larger on a phone.</h4>
							<p>TEXT opens in the reading view when you hold your phone upright, so that you can read the words and their IPA at a size that suits a small screen. The reading view shows the same transcription without the page around it. To see the formatted page, turn your phone sideways, or choose Page layout. Choose Reading view to return. <em>Ilya</em> remembers the view you choose and opens TEXT in it next time.</p>
						</div>

						<a class="screen-back" href="#guide-howdo"><span class="arrow" aria-hidden="true">←</span> How do I…</a>
						</section>

						<section class="screen screen-howdo" data-screen="guide-do-pronounce" hidden={screenHidden('guide-do-pronounce')}>
						<a class="screen-back" href="#guide-howdo"><span class="arrow" aria-hidden="true">←</span> How do I…</a>
						<div class="chapter-band band-guide screen-head">
							<p class="band-eyebrow">HOW DO I…</p>
							<h3 id="guide-do-pronounce">Pronounce a text</h3>
						</div>
						<GuideScreenLinks parent="guide-do-pronounce" {language} variant="index" />

						<div class="guide-entry">
							<h4 id="guide-do-paste-a-poem" class="run-in">Paste a poem.</h4>
							<p>→ <a href="#guide-qs-transcribe"><em>Transcribe a Russian text</em></a>, steps 2 to 4.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-word-stack" class="run-in">Read a word stack.</h4>
							<p>Each word stands in three rows: the IPA above, the Russian in the middle, and a short gloss below. Select a word to open its card in ANALYSIS, so that you can see how <em>Ilya</em> reached its transcription.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-verify" class="run-in">Settle a “verify” word.</h4>
							<p>→ <a href="#guide-qs-transcribe"><em>Transcribe a Russian text</em></a>, steps 4 to 6.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-readings" class="run-in">Choose between readings of a word.</h4>
							<p>When the dictionary holds more than one reading of a word, such as за́мок (castle) and замо́к (lock), DICTIONARY lists each one with its stress, its part of speech, and its gloss. Tap the reading that fits the poem, so that the stress, the vowels, and the gloss follow it.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-yo" class="run-in">Restore a missing ⟨ё⟩.</h4>
							<p>Many printed texts write ⟨ё⟩ as ⟨е⟩. In a word’s card, tap the small ⟨ё⟩ beside an ⟨е⟩ in the row of letters below the word, then choose Dictionary, Composer, or My assignment, so that <em>Ilya</em> transcribes the ⟨ё⟩ and records where it came from. Tap the ⟨ё⟩ again to return to ⟨е⟩.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-poem-lyrics" class="run-in">Choose POEM or LYRICS.</h4>
							<p>INPUT holds two instantiations of song text. POEM is the authoritative poem as its author has published it. LYRICS is the text that the composer set, including every change from the actual poem: repeats, omissions, additions, and altered words. Until a score with words arrives, TEXT transcribes whatever you paste, type, or drop into INPUT, regardless of its view (POEM or LYRICS). Once a score’s sung words are supplied via a score, LYRICS fills with that text, and <em>Ilya</em> places each syllable under its note. LYRICS applies colour to the words that differ from the poem; POEM greys the words that are in the poem but not in LYRICS, and LYRICS renders repeats and altered text in sage. TEXT transcribes LYRICS by default, because <em>Ilya</em> is ultimately about vocal repertoire, and the sound of a sung word depends on the words beside it. Grayson (p. 248) holds that punctuation and the implied phrase, a place where a speaker could pause, are boundaries that no assimilation crosses, not even voicing. <em>Ilya</em> treats a rest in the vocal line as such a pause: where a score sets a rest between <em>так</em> and <em>засыпаю</em>, <em>так</em> keeps its [k]; sung straight on, it takes [ɡ] before the [z]. To review the authoritative poem itself anytime, choose POEM in INPUT: TEXT then transcribes the whole poem as published, including any words that are not in LYRICS, and says so in a line above the page. Choose LYRICS in INPUT to return.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-hyphens" class="run-in">Type the syllables yourself.</h4>
							<p>In LYRICS, you can divide a word into its sung syllables with hyphens, as your score prints them: ве-ли-кий. <em>Ilya</em> still reads the whole word for its stress and meaning, and places each syllable you mark under its note. Where you type no hyphen, <em>Ilya</em> divides the word itself. TEXT shows the word as you typed it.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-why-syllable" class="run-in">See why a syllable sounds as it does.</h4>
							<p>In a word’s card, the row of letters below the word groups each syllable in its own box, labelled with its place relative to the stress, such as stressed or immediate post-stress, because that place shapes how its vowel sounds. Tap a letter to read the rule behind its sound, with its page in Grayson. To move the stress, choose its syllable and pick Dictionary, Composer, or My assignment. LEARN teaches each rule in full, and its Section 4 names each place.</p>
						</div>
						<div class="guide-entry">
							<!-- [CHECK AT FREEZE: phone drag, N204-g-TOUCH-1] -->
							<h4 id="guide-do-move-consonant" class="run-in">Move a consonant between syllables.</h4>
							<p>In a word’s card, drag a consonant at the edge of a syllable into the syllable beside it, so that the division matches how you sing the word. Vowels stay in their syllables, because each vowel is its syllable’s nucleus. A soft or hard sign travels with the consonant before it, and a cluster moves one consonant at a time. POEM and LYRICS each keep their own division. In LYRICS, the words under the score follow your division. Tap the reset arrow at the top right of the card to clear every change you made to that word.</p> <GuideFigure name="howdo-consonant-1-drag" alt={'The card for the word divno while the letter v is dragged from the first syllable toward the second.'} {language} /> <GuideFigure name="howdo-consonant-2-after" alt={'The same card after the drop: v now opens the second syllable.'} {language} /></div>
						<div class="guide-entry">
							<h4 id="guide-do-reconstitute" class="run-in">Reconstitute one word.</h4>
							<p>Select Spot reconstitution in a word’s card to undo the vowel reduction in that one word, so that every reduced unstressed vowel in it returns toward its full value, as Grayson allows in slow, sustained music. Where Reconstitution is on in the IPA section of CONTROLS, the box reads Spot reduction and returns the word to the default reduction. The box appears only where the two transcriptions differ. LEARN explains reconstitution and how far each vowel returns.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-edit-a-gloss" class="run-in">Edit a gloss.</h4>
							<p>In a word’s card, open DICTIONARY and type your gloss in its field. Your gloss replaces the dictionary’s on the page and in print. It belongs to this song, in the language you typed it in, and it stays through later transcriptions unless the word beneath it changes. Choose <strong>Use for this word in your other songs</strong> to have your gloss fill in wherever the dictionary has none for that word, or only a machine translation. Choose <strong>Stop using</strong> to remove it. A gloss marked <GlossSigil kind="machine" size={11} /> is a machine translation. Check it with your ear for French, and type your own in the gloss field on the word’s card whenever you like. Yours then prints in its place, marked as yours.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-ipa" class="run-in">Set your IPA preferences.</h4>
							<p>Open the IPA band of CONTROLS and choose how the transcription is written, so that it follows the conventions you teach or read. <em>Ilya</em>’s analysis of the text stays the same.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-from-the-page" class="run-in">Change something straight from the page.</h4>
							<p>Tap a word, a note, or a clef, and <em>Ilya</em> opens the control that changes it, showing its current setting. Explore freely: tap anything you want to change, and every change has its own way back.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-print" class="run-in">Print.</h4>
							<p>Choose Print under the page, and your device’s print dialogue opens, so that you can print on paper or save a PDF. Print appears under the page on TEXT, MELODY, and INSIGHTS. <em>Ilya</em> opens on the paper size most common in your region, Letter or A4. To print on the other size, please choose it under Paper size in PIECE. To keep a PDF on your phone, tap PRINT. On iPhone, tap the share button in the print options, then Save to Files. On Android, choose Save as PDF as the printer. <em>Ilya</em> names each PDF after the song and the page, so every student’s copy of a song has the same name. When you save a PDF, please add the student’s identifier.</p>
						</div>

						<a class="screen-back" href="#guide-howdo"><span class="arrow" aria-hidden="true">←</span> How do I…</a>
						</section>

						<section class="screen screen-howdo" data-screen="guide-do-underlay" hidden={screenHidden('guide-do-underlay')}>
						<a class="screen-back" href="#guide-howdo"><span class="arrow" aria-hidden="true">←</span> How do I…</a>
						<div class="chapter-band band-guide screen-head">
							<p class="band-eyebrow">HOW DO I…</p>
							<h3 id="guide-do-underlay">Put the words under the notes</h3>
						</div>
						<GuideScreenLinks parent="guide-do-underlay" {language} variant="index" />

						<div class="guide-entry">
							<!-- [CHECK AT FREEZE: MuseScore] -->
							<h4 id="guide-do-bring-score" class="run-in">Bring in a score.</h4>
							<p>Drop a file into INPUT, or choose one, so that <em>Ilya</em> can place your text under the score’s notes. <em>Ilya</em> reads Finale, MusicXML, MuseScore, and MNX files, as well as PDFs, scans, and photographs. Compare <em>Ilya</em>’s reading of a PDF, scan, or photograph with your original, because <em>Ilya</em> reads these from the image of their pages.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-score-met-before" class="run-in">Bring in a score <em>Ilya</em> has met before.</h4>
							<p>When you bring a score into a new song and <em>Ilya</em> recognizes it as the score of a song in REPERTOIRE, it shows this message: <em>Ilya</em> has met this music before. Choose Open that song to return to the work already in it, or Put it in this song to start this song from the file.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-replace-music" class="run-in">Replace a song’s music.</h4>
							<p>When you bring a different score into a song, and some of your syllable placements would have no note in it, <em>Ilya</em> asks before it changes anything. Replacing takes the whole song: its title, its score file, and every placement. Its POEM and LYRICS go too, unless they match the new score’s words. <em>Ilya</em> cannot undo that. Choose Export this song first to keep a copy, so that you can return to your work; the question stays open. Then choose Replace this song to start again from the new score, or Keep this song to leave it as it is.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-read-a-banner" class="run-in">Read a banner.</h4>
							<p>A banner in INPUT tells you how <em>Ilya</em> read your score and what to check. For a score read from an image, it asks you to compare <em>Ilya</em>’s reading with your original and to correct it in the LOUPE’s CORRECTIONS. Where <em>Ilya</em> could not read the words in some bars, the banner names them: choose a bar to see your original there and fill in the missing words. Choose Dismiss to close a banner once you have acted on it.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-confirm-poem" class="run-in">Confirm the poem <em>Ilya</em> found.</h4>
							<p>When <em>Ilya</em> finds your song’s poem in its library, it fills POEM and shows a card above the field with the poem’s title, poet, and source. Coloured words in LYRICS then show where your song departs from the poem. Choose Keep this poem to keep it, or Not this poem to empty POEM. Undo restores the poem until you leave the song.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-fix-scan" class="run-in">Fix a scanned score.</h4>
							<p>→ <a href="#guide-qs-reading"><em>Correct <em>Ilya</em>’s reading</em></a>.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-correct-music" class="run-in">Correct the music in the LOUPE.</h4>
							<p>Select a note, then open CORRECTIONS in the LOUPE, so that <em>Ilya</em>’s reading matches your print. There you correct the note itself: its pitch (by step, semitone, or octave), length, dot, and markings (staccato, tenuto, fermata, breath), or remove it. You correct what surrounds it: grace notes, ties, rests, tuplets, and barlines. And you correct the bar: the key or time signature from that bar onward, or a bar that holds several bars’ worth of beats, which you can divide. → <a href="#guide-qs-reading"><em>Correct <em>Ilya</em>’s reading</em></a>.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-loupe-undo" class="run-in">Undo a change in the LOUPE.</h4>
							<p>Choose Undo, at the top right of the LOUPE, to take back your last change, so that you can try a correction freely. Redo puts it back. Both appear once there is a change to undo or redo. To clear every correction to one note, choose Undo my corrections to this note in CORRECTIONS.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-place-syllables" class="run-in">Place syllables under notes.</h4>
							<p>Select a note to open the LOUPE, then open SYLLABLES. Tap a syllable, and it lands on the selected note, so that the words sit under the notes as they do in your original. Place from here fills the open notes in order from the selected note, one syllable each, and leaves melismas to you. Clear placements returns syllables to the row, for this measure, to the end, or for the whole piece.</p>
						</div>
						<div class="guide-entry">
							<!-- [CHECK AT FREEZE] -->
							<h4 id="guide-do-melisma" class="run-in">Stretch a syllable over several notes.</h4>
							<p>In the LOUPE, open CORRECTIONS and, under UNDERLAY, switch on Melisma for the selected note, so that it sustains the syllable before it instead of taking a new one. Use the arrows beside “Syllables, to the end of the lyric” or “Syllables, to the next open note” to shift a run of syllables.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-break" class="run-in">Place a break after a word.</h4>
							<p>A syntactic break is a place where a coach hears one unit of the text end before the next one begins. At a syntactic break the voice makes a phonation break: a lift, an interruption of continuous phonation. A syntactic break stops the regressive assimilation of voicing. Take <em>на вас благодать</em>: without a break, the final ⟨с⟩ of <em>вас</em> [s] becomes voiced [z] before the ⟨б⟩ of <em>благодать</em>, and a break after <em>вас</em> keeps it voiceless (Grayson 2012, p. 255). The # comes from linguistics. It marks a break that no punctuation, line end, or rest already marks. You can place one in two ways. Select a note on MELODY to open the LOUPE, open SYLLABLES, and choose Break after this word. Or type # after the word in LYRICS. <em>Ilya</em> applies the break at the end of the word, with any short word attached to it, and writes # on the IPA line after that word’s last syllable. To take a break back, press Remove break in SYLLABLES, or delete the # in LYRICS.</p>
						</div>

						<a class="screen-back" href="#guide-howdo"><span class="arrow" aria-hidden="true">←</span> How do I…</a>
						</section>

						<section class="screen screen-howdo" data-screen="guide-do-voice" hidden={screenHidden('guide-do-voice')}>
						<a class="screen-back" href="#guide-howdo"><span class="arrow" aria-hidden="true">←</span> How do I…</a>
						<div class="chapter-band band-guide screen-head">
							<p class="band-eyebrow">HOW DO I…</p>
							<h3 id="guide-do-voice">Know your voice</h3>
						</div>
						<GuideScreenLinks parent="guide-do-voice" {language} variant="index" />

						<div class="guide-entry">
							<h4 id="guide-do-choose-a-voice-type" class="run-in">Choose a voice type.</h4>
							<p>→ <a href="#guide-qs-profile"><em>Build your resonance profile</em></a>, step 2.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-record-fry" class="run-in">Record your vowels in fry.</h4>
							<p>→ <a href="#guide-qs-profile"><em>Build your resonance profile</em></a>, steps 3 and 4.</p>
						</div>
						<div class="guide-entry">
							<!-- [CHECK AT FREEZE] -->
							<h4 id="guide-do-record-again" class="run-in">Record your vowel again.</h4>
							<p>If your new take is unclear, <em>Ilya</em> keeps your earlier one. If it’s clear, it replaces the earlier one. Please open VOICE, and record the vowel as often as you like.</p>
						</div>
						<div class="guide-entry">
							<!-- [CHECK AT FREEZE] -->
							<h4 id="guide-do-profiles" class="run-in">Keep a profile for each voice.</h4>
							<p>Tap the voice’s name at the top of VOICE to open its list, and choose New to start a profile for another voice, so that each singer, or each style of one voice, keeps its own readings. Choose a voice in the list to switch to it; MELODY and INSIGHTS read the voice you chose. Duplicate copies a voice as the start of a variant, Rename changes its name, and Delete removes a voice and its readings from this device.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-range" class="run-in">Describe your range, comfortable working zone, and passaggi.</h4>
							<p>Under VOICE, open Describe your voice and choose each note’s letter, accidental, and octave, so that MELODY and INSIGHTS read your voice more closely. The note appears on a small staff as you choose. Every field is optional: where one stays blank, the analysis stays broad for that dimension. Values save as you enter them, and you can change or clear them at any time.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-voice-questions" class="run-in">Answer the voice questions.</h4>
							<p>In VOICE, open Describe your voice and answer the five questions about your voice right now, so that INSIGHTS can fit its comments to you. They cover its top, its bottom, the passaggi, sustained notes, and soft singing up high. Every question is optional, and you can change an answer whenever you like. To leave one open, skip it or choose Not sure.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-insights-shares" class="run-in">Choose what INSIGHTS shares.</h4>
							<p>In VOICE, open What INSIGHTS shares, and how, so that its comments cover what you want, in words that suit you. Choose the topics, and say how comfortable you are with voice acoustics terms; your answer sets how technical the wording is. Then choose whether each comment brings two suggestions or all of them, with or without imagery and metaphor cues.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-recording" class="run-in">Know what happens to your recording.</h4>
							<p><em>Ilya</em> listens while you sound your vowels in fry and keeps only the measurements; it discards the audio. Your microphone shuts off once you leave the recording, and your voice never leaves this device.</p>
						</div>

						<a class="screen-back" href="#guide-howdo"><span class="arrow" aria-hidden="true">←</span> How do I…</a>
						</section>

						<section class="screen screen-howdo" data-screen="guide-do-suits" hidden={screenHidden('guide-do-suits')}>
						<a class="screen-back" href="#guide-howdo"><span class="arrow" aria-hidden="true">←</span> How do I…</a>
						<div class="chapter-band band-guide screen-head">
							<p class="band-eyebrow">HOW DO I…</p>
							<h3 id="guide-do-suits">Decide whether a song suits a voice</h3>
						</div>
						<GuideScreenLinks parent="guide-do-suits" {language} variant="index" />

						<div class="guide-entry">
							<h4 id="guide-do-read-insights" class="run-in">Read INSIGHTS.</h4>
							<p>→ <a href="#guide-qs-insights"><em>Read INSIGHTS</em></a>.</p>
						</div>
						<div class="guide-entry">
							<!-- [CHECK AT FREEZE] -->
							<h4 id="guide-do-consideration" class="run-in">Read the For your consideration list.</h4>
							<p>Turn to the notes that close MELODY, on its last page or on a sheet of their own, to find For your consideration, so that you can see, bar by bar, where this song meets your voice. Each line names a bar and what happens there: for example, a note leaves the range you gave, a vowel meets your first resonance or falls near your passaggio, a sustained vowel sits at the top of your range, or a vowel’s colour turns inside a word. Many lines offer a cue to try. The list prints with MELODY, so it can come to a lesson.</p>
						</div>
						<div class="guide-entry">
							<!-- [CHECK AT FREEZE: after lane 120] -->
							<h4 id="guide-do-try-another-key" class="run-in">Transpose a song into another key.</h4>
							<p>In CONTROLS, under INPUT, choose Try another key. The key ruler opens. Tap any stop on the ruler and the staves redraw in that key. To restore the printed key, you can tap ORIG., choose Undo, or choose As printed in INPUT.</p> <p>When some notes lie outside the range you entered in VOICE, two keys are underlined. A solid underline marks the key that brings the most notes into your range; where keys tie, it marks the one with the fewest places where a vowel’s timbre turns. A dotted underline marks the runner-up.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-spell-key" class="run-in">Spell a key the other way.</h4>
							<p>Where two keys sound the same, such as D flat major and C sharp major, the key ruler prints both spellings under one stop: the spelling in use in bold, the other faded. Tap the faded spelling to use it instead. The music sounds the same; only its spelling changes.</p>
						</div>
						<div class="guide-entry">
							<!-- [CHECK AT FREEZE]; [Dann's edit, 18:09] -->
							<h4 id="guide-do-octave" class="run-in">Read a voice line at your octave.</h4>
							<p>When a voice line sits an octave away from the range you entered in VOICE, as a treble part often does for a lower voice, <em>Ilya</em> reads it in your octave, so that its findings match your voice. Tap As written to read the line at its printed octave instead, and Read for your range to return to your octave.</p>
						</div>
						<div class="guide-entry">
							<!-- [CHECK AT FREEZE] -->
							<h4 id="guide-do-set-your-tempo" class="run-in">Set your tempo.</h4>
							<p>Tap Change the tempo, on the TEMPO line in INPUT or on the phonation line in INSIGHTS, to set the speed you will sing, so that timed figures, such as how long you phonate, follow it. Choose the beat unit, then set the number with − and +, or type it. When you choose another beat unit, the number converts so that the speed stays the same: a dotted quarter at 60 becomes an eighth at 180. The TEMPO line says where its figure comes from: printed, estimated, or your tempo. To return to the printed or estimated figure, tap Use <em>Ilya</em>’s estimate.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-citation" class="run-in">Follow a citation.</h4>
							<p>Each finding cites its source in short form, by author, year, and page. Further reading, at the end of INSIGHTS, gives the full reference for each work, with the topics it speaks to, so that you can go to the source yourself and review it with your voice teacher.</p>
						</div>

						<a class="screen-back" href="#guide-howdo"><span class="arrow" aria-hidden="true">←</span> How do I…</a>
						</section>

						<section class="screen screen-howdo" data-screen="guide-do-help" hidden={screenHidden('guide-do-help')}>
						<a class="screen-back" href="#guide-howdo"><span class="arrow" aria-hidden="true">←</span> How do I…</a>
						<div class="chapter-band band-guide screen-head">
							<p class="band-eyebrow">HOW DO I…</p>
							<h3 id="guide-do-help">Understand <em>Ilya</em> and get help</h3>
						</div>
						<GuideScreenLinks parent="guide-do-help" {language} variant="index" />

						<div class="guide-entry">
							<!-- [CHECK AT FREEZE] -->
							<h4 id="guide-do-learn" class="run-in">Learn the rules behind the transcription.</h4>
							<p>Open LEARN for a course in Russian lyric diction, which cites Grayson throughout, so that you can see why TEXT transcribes each word as it does. If you are new to Russian, start with “The Letters”. If one sound puzzles you, choose its section from the table of contents in CONTROLS.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-microphone" class="run-in">Let <em>Ilya</em> hear you.</h4>
							<p>Allow your browser to use the microphone when <em>Ilya</em> asks, so that <em>Ilya</em> can measure your vocal fry. If <em>Ilya</em> cannot reach your microphone, allow it in your browser’s settings for this site and try again. If <em>Ilya</em> heard the room but no fry, choose Try again, or Continue: each vowel listens for fry on its own.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-score-not-opened" class="run-in">Bring in a score <em>Ilya</em> could not open.</h4>
							<p><em>Ilya</em> names what stopped it and what to try, so that you can bring the score in another way. A flat scan or a PDF reads best. Export an iPhone photo as a JPEG, and save an unlocked copy of a password-protected PDF. Resave an older Finale file (.mus) as .musx, or export MusicXML from it. For a MIDI file, export MusicXML from the program that made it. Where <em>Ilya</em> reads the notes but no words, type the words in LYRICS and place them in SYLLABLES.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-save-your-work" class="run-in">Save your work.</h4>
							<p>If this browser’s storage fills, <em>Ilya</em> tells you, and your work stays on screen. Export your work right away, so that you keep a copy, then free some space and try again. In a private browsing window, <em>Ilya</em> can save nothing, so export your work before you close the tab. If the song you last opened is missing from REPERTOIRE and you have an exported file, choose Import a file to bring back what the file holds. Some browsers may clear a site’s storage when you have not visited for some time. <em>Ilya</em> tells you this once on each device, so export your work from time to time to keep a copy.</p>
						</div>
						<div class="guide-entry">
							<!-- [CHECK AT FREEZE: the iPhone upgrade check] -->
							<h4 id="guide-do-update-ilya" class="run-in">Update <em>Ilya</em>.</h4>
							<p>When <em>Ilya</em> tells you that a new version is ready, choose Refresh to load it, so that you work with the latest version. Your songs, voices, and settings stay on this device. Dismiss closes the notice, and the new version opens the next time you open <em>Ilya</em> after closing it. If the new version cannot load, check your connection, then choose Refresh again.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-do-report" class="run-in">Report a word or an observation.</h4>
							<p>If something doesn’t look right, choose Report on a word’s card or under the INSIGHTS observations. Name what you see and what you expected, then choose Open in email. <em>Ilya</em> fills in the song, the word or bar, and its version for you. If for some reason your mail doesn’t open, or your message is very long, instead choose Copy report and paste it into an email manually. Send it to ilya.feedback@proton.me. <em>Ilya</em> sends nothing on its own: your email goes only when you press Send. Thank you for helping <em>Ilya</em> improve.</p>
						</div>

						<a class="screen-back" href="#guide-howdo"><span class="arrow" aria-hidden="true">←</span> How do I…</a>
						</section>

						<section class="screen screen-chapter" data-screen="guide-reference" hidden={screenHidden('guide-reference')}>
						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> QuickStarts</a>
						<div class="chapter-band band-guide">
							<h2 id="guide-reference">Reference</h2>
						</div>

						<h4 id="guide-markup-notation">The notation conventions used by MELODY</h4>

							<p>MELODY draws its notation conventions from Mitton (2020, Appendices B and C). Stem direction is semantic: stems down mark open timbre, while stems up mark close timbre. A stemless lavender notehead marks the pitch where the vowel set beneath it turns. A solid notehead means you recorded a vowel sample, while a hollow one shows a placeholder. To fill in the hollow noteheads, record your seven core vowels in VOICE, and <em>Ilya</em> will update MELODY automatically. The other three vowels can be tricky for some singers, so <em>Ilya</em> calculates them from their neighbours. Nevertheless, <em>Ilya</em> happily accepts confident samples of all ten vowels. A red ring marks a note whose pitch sits within a semitone of its vowel’s first resonance (<em>f</em><sub>R1</sub>). A dashed ring rests on a placeholder. INSIGHTS describes each one. The text underlay offers the same IPA values imported from TEXT that correspond with the Cyrillic lyrics.</p>

							<p id="guide-markup-stand-ins">Until you record your own vowels, MELODY and INSIGHTS show what is typical for the voice type you chose. To see how the song fits your own voice, record your seven core vowels in VOICE.</p>
							<p>Vocal tract length shapes your resonance profile more than your range does. If you are a contralto, a countertenor, or a bass-baritone, we currently have no peer-reviewed sources for your voice type, so <em>Ilya</em> borrows the profile of the voice closest to yours in vocal tract length: mezzo-soprano for a contralto, bass for a bass-baritone, and mezzo and tenor together for a countertenor.</p>

							<p id="guide-ref-break">A phonation break is written <strong>[#]</strong> on the IPA line, at the junction of the two notes it separates. The brackets command attention wherever a break occurs; the symbol belongs to the diction line, not to the musical notation, where it would masquerade as a sharp.</p>

						<h4 id="guide-walk-notation">Notation preferences</h4>

							<p>Each toggle in the IPA section of CONTROLS changes what you see on the page. Combine them freely, and switch any of them back at any time.</p>

							<p>Open syllabification changes how syllable boundaries are represented. Reconstitution undoes vowel reduction: each reduced unstressed vowel returns toward its full value, as Grayson allows in slow, sustained music (Grayson 2012, pp. 128–129). For unstressed ⟨е⟩ after the always-hard consonants ⟨ж⟩, ⟨ш⟩, and ⟨ц⟩, <em>Ilya</em> goes further than Grayson and restores [ɛ], a departure developed in consultation with Dr. Alexei Kochetov at the University of Toronto. The shcha, geminate, and palatal nasal toggles accommodate different notational traditions. The reduced vowel pair controls whether <em>Ilya</em> displays [ʌ] or [ə] for unstressed central vowels. Stress acutes place marks directly above vowels, which some singers find easier to read at tempo.</p>

							<p>The paper document is a live representation of your current notation settings. What you see on screen is what will print.</p>

							<p>Russian word order can seem disconnected to non-native singers. For the poems in its library, <em>Ilya</em> adds a translation in parentheses wherever the word meanings alone don’t make the sense clear. AI generated these translations. No human Russian speaker has checked them yet. If one looks wrong to you, please choose Report on a word’s card. To see the word meanings alone, without the detangled syntax, choose Hide poetic translation.</p>

						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> QuickStarts</a>
						</section>

						<section class="screen screen-chapter" data-screen="guide-how" hidden={screenHidden('guide-how')}>
						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> QuickStarts</a>
						<div class="chapter-band band-guide">
							<h2 id="guide-how">Why <em>Ilya</em> works this way</h2>
						</div>

						<h4 id="guide-what">What does <em>Ilya</em> do?</h4>

						<p><em>Ilya</em> bundles a live IPA transcription engine, an onboard Russian dictionary with English and French glosses, optical music recognition (OMR) that reads scores by machine, and an acoustic module that estimates your resonances using the microphone in your own device. Any of these steps can go wrong. So treat what <em>Ilya</em> shares as an early consultation within a much longer process of studying your song or aria, and <strong>confirm anything <em>Ilya</em> tells you with your teacher or coach before you rely on it.</strong></p>

						<p><em>Ilya</em> has twin purposes: to enable, and to educate.</p>

						<p><em>Ilya</em> equips singers with verifiable, accurate IPA transcriptions of sung Russian texts, effectively removing the barrier imposed between classic Russian vocal repertoire and the body of non-native artists who would love to perform it. By automating transcriptions of Russian Cyrillic text into the symbols of the International Phonetic Alphabet, following a method devised by Craig Grayson, <em>Ilya</em> obviates a lack of literacy in Cyrillic, and dispels mystique by providing convenient, widespread access to how sung Russian is pronounced.</p>

						<p><em>Ilya</em> also offers straightforward, third-party-verifiable lessons in how it does what it does. Users can progress through a series of sequenced lessons that explain in depth how <em>Ilya</em> arrives at familiar and unfamiliar output. The LEARN module is for users who appreciate the convenience <em>Ilya</em> provides, but who also seek a higher degree of independence and fluency with Cyrillic texts.</p>

						<h4 id="guide-schematic">How do the parts fit together?</h4>

						<GuideSchematic {language} />

						<h4 id="guide-paste">What happens when I paste a Russian text?</h4>

						<p><em>Ilya</em> does what we can learn to do manually, but much faster. It automatically updates and normalizes spelling, looks up stress, decides how that stress affects surrounding vowels, applies consonant voicing and devoicing rules, offers a dictionary lookup for meaning, and outputs three rows of output formatted in familiar stacks: top line IPA, middle line Cyrillic source text, and bottom line minimal translation gloss. These transcriptions are worthy of inspection, yet still communicative at a glance. Users may export PDFs for use as hardcopies or to preserve for ongoing study. REPERTOIRE preserves each song a singer works on in the browser on that device, and can export it to a file. <em>Ilya</em> is an active scholarly tool designed to assist teachers and performing artists, not a publishing clearinghouse or transcription library.</p>

						<h4 id="guide-source">Why does <em>Ilya</em> follow only one source?</h4>

						<p><em>Ilya</em>’s origins are not blind to the greater pool of Russian lyric diction resources. After searching the entire Russian lyric diction literature at its inception, Grayson’s was the only resource to satisfactorily centre scholarly attribution and third-party verifiability. Other sources rest on their heuristic work experience or received knowledge and oral/aural tradition, but Grayson devises a finite mechanic for these transformations. It is a bridge that equips the student with the ability to access any Russian Cyrillic text. Grayson’s work was the only source robust enough to prioritize the user’s growing independence, rather than advocating a model where the user remains limited by the availability of print resources that unlock a finite subset of Russian vocal literature. Grayson’s method allows <em>Ilya</em> to process any text at all, yielding singable results in a format that today’s institutional voice students are trained to use and understand.</p>

						<h4 id="guide-ai">Is <em>Ilya</em> an AI tool?</h4>

						<p><em>Ilya</em> was developed with the help of AI, but it is a standalone app. Its transcription engine is rule-based and deterministic: the same text and the same settings always yield the same transcription. <em>Ilya</em> also bundles two trained machine-learning models that run on your device: homr reads printed music (OMR) and Tesseract reads printed text (OCR). Their readings are imperfect, so when scans are the input, <em>Ilya</em> shows a detail of your original in the LOUPE, where you can make quick corrections.</p>

						<h4 id="guide-role">What is my role as the user?</h4>

						<p>The user is the creator of the transcription. <em>Ilya</em> is the tool they make it with. Users are responsible for verifying unknown stress, for disambiguating homographs that arise, for selecting their notation preferences if they diverge from the ones Grayson advocates, and for deciding whether a passage will feature widespread vowel reduction or reconstitution for sustained passages. Users will bring the transcriptions they make with <em>Ilya</em> to their coaching sessions and rehearsals, so the tool has a mobile version, but <em>Ilya</em> is best experienced on desktop for the greatest flexibility. The transcriptions produced with <em>Ilya</em> are worthy of intense armchair study. These transcriptions are quite literally choreography instructions for the vocal tract. The user is the artist who embodies these instructions.</p>

						<h4 id="guide-limits">What are <em>Ilya</em>’s limitations?</h4>

						<p><em>Ilya</em> cannot understand context, so sometimes dictionary glosses for homographs look absurd or confusing. The singer resolves this in the word’s card: DICTIONARY shows each reading with its stress, its part of speech, and its gloss, and a tap chooses the one that fits the poem. The singer can also type their own gloss. <em>Ilya</em> cannot stop anyone from imposing incorrect stress or overwriting good information with bad. And it cannot make сельдь под шубой, thank goodness.</p>

						<h4 id="guide-future">Where is <em>Ilya</em> headed?</h4>

						<p>Extending <em>Ilya</em>’s future scholarly reach might include improved accessibility features, or reverse-engineering how other Russian lyric authorities arrive at their signature transcriptions, to offer comparative transcriptions “in the style of” Russian lyric diction greats whose output differs from Grayson. The hope is not to assert Grayson’s superiority over older models, but rather to use direct comparison to highlight points of divergence in transcription, allowing users to register the phonological issues that matter most. <em>Ilya</em> could be the model template for a series of robust next-gen transcription apps centring sung Arabic, English, Finnish, French, German, Italian, Korean, Mandarin, Spanish, Swedish, or Swahili. Because <em>Ilya</em> is free and open source, the improvements it will undergo are limited only by the interest of its users and their ability to enhance <em>Ilya</em> with meaningful modernizations over time.</p>

						<!-- The forecast philosophy (Dann's copy, 2026-07-12): the
							     statement of what the MELODY page is and is not. Its own findable
							     heading, per Dann. FR flagged for the deferred calibration-UI
							     French pass. -->
							<h4 id="guide-markup-forecast">What INSIGHTS forecasts</h4>
							<p>INSIGHTS forecasts what a song is likely to ask of your voice: where the timbre will probably turn, how the song sits against your <em>zona di passaggio</em>, and where the range gets demanding. Until <em>Ilya</em> has heard you, that forecast describes your voice type. To make it yours, please record your seven core vowels in VOICE. An ordinary microphone is enough. Strictly, the values <em>Ilya</em> reads from fry are formants, the peaks that your vocal tract imprints in the sound, which trace your resonances (<em>f</em><sub>R1</sub>, <em>f</em><sub>R2</sub>). <em>Ilya</em> follows most singing voice literature in treating the two as functionally equivalent (Titze, Maxfield, and Walker 2017; Bozeman 2013, p. 11, n. 7). Your voice may align with INSIGHTS’ forecast, or may not, and that difference is information too. INSIGHTS offers you a deeper perspective on the demands of the music you are exploring, equipping you with specific challenges to bring to your teacher.</p>

							<p><em>Ilya</em>’s advice gathers what a wide range of established singing voice pedagogy literature says about the conditions it finds in a piece and in your voice. Without a teacher in the conversation, that advice can mislead you, or not suit your voice. Bring anything <em>Ilya</em> offers about technique to your voice teacher. <em>Ilya</em> is made to work in partnership with a teacher’s informed ear.</p>

							<!-- Voice characteristics (E.5 slice 3, 2026-07-13): the GUIDE's
							     paraphrase of the wizard phase, same-commit with the phase
							     itself so the guide never leads the app. Copy drafted by
							     Claude, flagged for Dann's review with the slice-3 strings. -->
							<h4 id="guide-markup-characteristics">Voice characteristics: range, comfortable working zone, and passaggio</h4>

							<p>Beyond its measured resonances, a voice profile can carry three optional characteristics, entered in VOICE, under Describe your voice: range (the lowest and highest comfortable notes), comfortable working zone (where the voice lives, not its edges), and passaggio (the lower and upper turns that bound the zona di passaggio; both are needed before it is flagged). Each is set with a note picker: choose the letter, accidental, and octave, and the note renders on a small staff as confirmation.</p>

							<p>These values are typed, not sung, by design. Range extremes demanded of a microphone invite pushing, the comfortable working zone is a judgement rather than a measurement, and a trained singer usually knows their passaggio better than any quick sample could show it. Every field is optional, and a blank field never blocks anything: the analysis simply stays broad for that dimension, and a passaggio with either turn blank is not flagged, which marks it unlocated by you, not absent. Values save as they are entered, belong to the active voice, and can be edited or cleared anytime under Describe your voice.</p>

							<p id="guide-markup-how-ilya-reads"><strong>How <em>Ilya</em> reads your vowel.</strong> Sing the vowel, stop, and maintain its shape in silence. Then intone it in vocal fry. <em>Ilya</em> measures only the fry, so the closer the shape stays to the one you sang, the closer your profile is to your voice. <em>Ilya</em> reads each take fifteen times over, each one made for a different length of vocal tract, and keeps the reading whose resonances stay steadiest from the beginning of the note to the end.</p><p><em>Ilya</em> averages two samples to arrive at a reliable value. When two samples don’t match within reason, <em>Ilya</em> will ask for a third to show which sample strayed. <em>Ilya</em> averages the two that agree most closely. Choosing to skip a third sample means that <em>Ilya</em> averages the first two while marking that vowel as uncertain.</p>

						<div class="guide-entry">
							<h4 id="guide-why-fry" class="run-in">Why <em>Ilya</em> listens to your fry.</h4>
							<p>The colour of a voice comes from the way we shape the vocal tract, and from the resonances that shaping produces. We already know these shapes of the vocal tract by another name: vowels, each one a configuration of tongue, jaw, lips, and pharynx. When we sing, the voice shifts with every change of pitch and vowel. Some of those shifts are more notable than others. Where a harmonic crosses a resonance, the voice turns, and very often we can sense the change. MELODY identifies where the important meetings of pitch and vowel fall in the score you load, and INSIGHTS suggests strategies for negotiating them. To help you, <em>Ilya</em> needs your own vocal tract resonances rather than a generic average for your voice type. Your fry samples supply them.</p>
							<p>Vocal fry is a coordination of the vocal folds. Donald Miller describes it as “a bubbling of air through closed vocal folds at a rate slow enough that the individual impulses are heard as separate ticks” (<em>Resonance in Singing</em>, 2008, p. 23). Since the tongue, jaw, lips, and pharynx sit above the folds, they remain free to shape any vowel while the fry continues below. Ian Howell compares each impulse, or “pop,” to a balloon bursting, which sets the surrounding space ringing (<em>Hearing Singing</em>, 2025, pp. 69–70). In the vocal tract, that ringing carries the timbre of the vowel you are shaping.</p><p>A sung tone rings there too, but more selectively than fry does. The resonances of the vocal tract strengthen some frequencies more than others, and a sung tone reveals that pattern only where its spaced harmonics fall. The higher the note, the wider the gaps between them. There is much less energy in those gaps, so a resonance that falls in one is camouflaged, and the sound gives an unresolved reading of the vowel (<em>Resonance in Singing</em>, pp. 22–23). The uneven impulses of vocal fry leave no such gaps, revealing the whole pattern, not just slats of it (p. 23). Howell suggests that fry “more completely transmits the timbral potential of all the vocal tract resonances,” because its irregular impulses at times let them ring longer (<em>Hearing Singing</em>, p. 85). Ingo Titze, Lynn Maxfield, and Megan Walker asked students to sustain each vowel shape in fry, “thereby obtaining the best resolution of formant peaks,” even on laptop microphones (“A Formant Range Profile for Singers,” <em>Journal of Voice</em>, 2017, p. 382.e10).</p><p>Fry reports whatever shape you give your vocal tract, whether slack and neutral or the well-defined, practised shape of a sung vowel. Miller notes that the method depends on “accurately mimicking the singing posture of the vocal tract” (<em>Resonance in Singing</em>, p. 23), so <em>Ilya</em> asks you to sing each vowel first, then carry exactly that singing shape into the fry. An easy, functional fry is all that is needed. From your fry samples, <em>Ilya</em> finds the first two resonances for each vowel.</p><FryCues {language} />
							<p>When a harmonic crosses a resonance, the singer must choose their strategy for navigating this interaction. The vowel may migrate on its own while the tract maintains its shape (Kenneth Bozeman, <em>Kinesthetic Voice Pedagogy 2</em>, 2021, p. 49). The singer may open it to raise the first resonance (<em>Kinesthetic Voice Pedagogy 2</em>, p. 96). Many professional tenors shift energy toward the second resonance, coupling it with a higher harmonic (Bozeman, “The Role of the First Formant in Training the Male Singing Voice,” <em>Journal of Singing</em>, 2010, pp. 291–292, drawing on Donald Miller). INSIGHTS may suggest a strategy as an option, but the choice always stays with the singer.</p>
						</div>

						<div class="guide-entry">
							<h4 id="guide-why-profile" class="run-in">What <em>Ilya</em> needs to complete a profile.</h4>
							<p>Sung Russian has ten vowels, and a complete profile holds all ten. Seven of them are core vowels: [i], [e], [ɛ], [a], [ɑ], [o], and [u]. Together they trace the outline of your vowel space, and they are the minimum <em>Ilya</em> needs to give you helpful findings from your own voice. Until you have recorded all seven, <em>Ilya</em> uses research-based values for the voice type you chose. The other three, [ɨ], [ɪ], and [ʌ], are the most challenging to produce on demand. If you know them well and feel confident, record all ten. If they are still new to you, <em>Ilya</em> synthesizes them from your core vowels (Barreda and Nearey 2018) and shows each one as a hollow dot until you record it.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-why-teacher" class="run-in"><em>Ilya</em> and a teacher’s ear.</h4>
							<p><em>Ilya</em> shows where each finding comes from in the voice literature. Its measurements report where a vowel’s resonances lie. A teacher will hear what these figures leave out: how a vowel is produced, what a singer is ready for, and what a song can teach. <em>Ilya</em>’s findings are offered as stimulus for conversations with a teacher or coach.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-why-vennard" class="run-in">The vowel chart and its departure from Vennard.</h4>
							<p><em>Ilya</em>’s vowel chart borrows the form of Vennard’s Fig. 60 (<em>Singing: The Mechanism and the Technic</em>, 1967, p. 137), itself based on Peterson and Barney: overlapping ovals that show, in Vennard’s account, the wide latitude of frequencies the ear accepts for a vowel. Its values are not his, and the chart names their sources. <em>Ilya</em> also arranges the axes differently. Vennard runs the first formant from left to right and the second from bottom to top; <em>Ilya</em> runs fR2 across the page, high on the left, and fR1 down it, both on a musical scale as his are. In this arrangement, the vowels are reorganized to reflect where singers already meet them on the IPA vowel chart, with the tongue forward on the left and the mouth more open toward the bottom.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-why-rhyme" class="run-in">The rhyme reading.</h4>
							<p>In older Russian verse, an unstressed ⟨-ий⟩ after a velar rhymes with an unstressed ⟨-ой⟩, and Grayson (2012, p. 302) gives the rhyme precedence. Where the poem makes that rhyme, <em>Ilya</em> uses the ending [ʌj], so that the rhyme sounds. Elsewhere, it keeps the stage reading, which Grayson calls more appropriate for lyric diction (2012, pp. 301–303). A checkbox on the word lets the singer choose the stage reading instead.</p>
						</div>
						<div class="guide-entry">
							<h4 id="guide-why-muscovite" class="run-in">The Old Muscovite options.</h4>
							<p>Derwing and Priestly (1980, p. 84) describe the softening of a dental before a soft labial or velar as optional in the Old Muscovite style; for singers, Grayson (2012, pp. 210, 310) resolves the choice toward softening the whole cluster, except the consonants that are always hard, and <em>Ilya</em> follows Grayson.</p>
						</div>

						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> QuickStarts</a>
						</section>

						<section class="screen screen-chapter" data-screen="guide-release" hidden={screenHidden('guide-release')}>
						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> QuickStarts</a>
						<div class="chapter-band band-guide">
							<h2 id="guide-release">Version and citation</h2>
						</div>

						<h4 id="guide-version">Which <em>Ilya</em> is this?</h4>

						<p>This is <em>Ilya</em> {ILYA_VERSION}, a public beta. The letter advances with each public release. The footer of every TEXT, MELODY, and INSIGHTS page you print carries the same name, so a page can be traced to the release that made it. Report adds the build to every problem it sends: {ILYA_BUILD}.</p>

						<h4 id="guide-cite">How do I cite <em>Ilya</em>?</h4>

						<p>Name the release that the footer of your page prints: Mitton, Dann. {ILYA_VERSION_YEAR}. <em>Ilya</em> {ILYA_VERSION}. https://ilya.dannmitton.com.</p>

						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> QuickStarts</a>
						</section>

						<section class="screen screen-chapter" data-screen="guide-privacy" hidden={screenHidden('guide-privacy')}>
						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> QuickStarts</a>
						<div class="chapter-band band-guide">
							<h2 id="guide-privacy">Your privacy</h2>
						</div>

						<p><em>Ilya</em> keeps your work on your device. Your songs, with your corrections, and your voice profiles live in this browser, on this device, and there is no account to create. When you record your vowels, <em>Ilya</em> measures them on your device and discards the audio; your voice never leaves this device. Scores and photographs are read on your device too. A browser can clear its storage, so export your work to keep a copy.</p>

						<p><em>Ilya</em> does reach the internet to fetch its own files, such as the app itself, its dictionary and poem library, its reading models, and a check for a newer version. Like any website, the servers that send those files see the ordinary details of each request, such as your network address. <em>Ilya</em> sends them none of your work, and it has no analytics. Hugging Face, a public home for machine-learning models, hosts the reading models; Vercel hosts everything else. Before <em>Ilya</em> uses a reading model, it checks the file against a fingerprint built into the app, so only the exact file we published can run.</p>

						<p>Nothing else leaves your device unless you send it. A file you export goes only where you save it. <ReportLink inline subject={privacySubject} {language} /> opens a short form in <em>Ilya</em>; your message reaches us only if you send it from your own mail, and we then receive your email address and the contents of your message.</p>

						<p>If anything here proves inaccurate, please tell us through <ReportLink inline subject={privacySubject} {language} />.</p>

						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> QuickStarts</a>
						</section>

						<section class="screen screen-chapter" data-screen="guide-contributors" hidden={screenHidden('guide-contributors')}>
						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> QuickStarts</a>
						<div class="chapter-band band-guide">
							<h2 id="guide-contributors">Contributors</h2>
							<div class="band-deck">The people whose scholarship <em>Ilya</em> is built on.</div>
						</div>

						<h3 id="guide-grayson">Craig Grayson</h3>

						<p>Craig Grayson is a bass, a scholar, and a lifer.</p>

						<p>He trained at Florida State University, the New England Conservatory, and the University of Washington, where he earned his Doctor of Musical Arts in 2012. His dissertation, <em>Russian Lyric Diction: A Practical Guide</em>, is the work that made <em>Ilya</em> possible. It is, to the best of current knowledge, the most thorough and carefully reasoned treatment of Russian phonetics for singers in the English language. His dissertation cites native speakers, linguists, and phoneticians. His essays on the notation of sung Russian ⟨о⟩, the history of ⟨щ⟩, and the problem of schwa [ə] all reflect granular and insightful scholarship that responds to previous gaps in the literature.</p>

						<p>Grayson has been a working singer for over forty years. He has sung principal roles with Seattle Opera, Tacoma Opera, Pacific Northwest Opera, and Lyric Opera Northwest, and has been a member of Seattle Opera’s Regular Chorus since 2003. He teaches voice and music at North Seattle College, where he has been for over two decades, covering everything from world music to individual voice instruction.</p>

						<p>Dann Mitton discovered Grayson’s dissertation while carrying out the literature review for his own doctoral work at the University of Toronto. Russian lyric diction resources at that time were demonstrably incomplete, inconsistent, or both. Grayson’s was neither, modelling the marriage of scholarly rigour and practical application. It set a new standard, and has become the phonological foundation of <em>Ilya</em>.</p>

						<p>When approached about <em>Ilya</em>, Grayson said yes. That generosity is the reason this tool exists. His scholarship is the ground it stands on.</p>

						<h4 id="guide-grayson-intro">Introduction</h4>

						<p>I was inspired to write a practical guide to Russian lyric diction after hearing several competent singers perform Russian works in recital, yet demonstrate non-idiomatic and erroneous pronunciation, even after studying published phonetic transcriptions. Most of the singers used Piatak and Avrashov’s popular <em>Russian Songs and Arias</em>. When I worked with a few of these singers, I realized that each was interpreting the Piatak and Avrashov transcriptions through the filter of her or his general training in diction. Their study was similar to mine and of the kind common to most music schools and conservatories around the United States. Because the International Phonetic Alphabet (IPA) symbols in Piatak and Avrashov looked familiar, the singers thought they knew how they were being used. The voice students only educated themselves about the unfamiliar symbols and trusted their previous training for the rest. Because of confusing elements of Piatak and Avrashov’s work, but more so because of the approach the singers used in their preparation, I came to believe that a more practical application of the IPA and a more systematic presentation of the idiomatic elements of Russian phonetics would be needed to help singers achieve better Russian diction.</p>

						<p>As I began my research, I discovered that most guides to Russian singing diction were contained in anthologies of Russian vocal literature, like Piatak and Avrashov’s, in which all the texts are phonetically transcribed and translated for singers to study by rote. In contrast, I wish to supply to the singer with a reference of the sung sounds of the Russian language (from basic sounds to subtle nuances) and the concepts and rules that allow singers to prepare unfamiliar Russian vocal pieces on their own, as is expected of one approaching vocal works in Italian, French, and German. My approach is modeled on ones found in texts like Evelina Colorni’s <em>Singers’ Italian</em>, Thomas Grubb’s <em>Singing in French</em>, William Odom and Benno Schollum’s <em>German for Singers</em>, and Timothy Cheek’s <em>Singing in Czech</em>, as well as multi-language diction books such as Marcie Stapp’s <em>The Singers Guide to Languages</em>, Joan Wall’s <em>Diction for Singers</em>, and John Moriarty’s <em>Diction</em>. I have personal experience with Moriarty’s approach, as I studied advanced diction with him throughout my three years at the New England Conservatory of Music.</p>

						<p>My dissertation begins with a survey of the available guides to Russian lyric diction, pointing up any confusing or erroneous information, and then presents my own practical guide. My manual is designed for well-trained singers who will use their existing knowledge of the IPA and general concepts of lyric diction to aid in understanding and mastering Russian sung pronunciation. In it, I adhere to the general concepts of phonetics and phonology and use the official symbols of the IPA. A singer should then be able to compare my descriptions of phonetic articulation and concepts to sources such as the <em>IPA Handbook</em>, Pullum and Ladusaw’s <em>Phonetic Symbol Guide</em> or Joan Wall’s <em>International Phonetic Alphabet for Singers</em>, and find consistency and support. My goal is to provide a comprehensive resource that will help singers have the confidence to explore the canon of great, Russian vocal literature.</p>

						<h3 id="guide-mitton">Dann Mitton</h3>

						<p>Dann Mitton is a bass, a pedagogue, and a builder.</p>

						<p>He holds a Doctor of Musical Arts in Performance (Voice) with a specialization in singing voice pedagogy from the University of Toronto, and an Artist Diploma from the Glenn Gould Professional School at the Royal Conservatory of Music. His doctoral dissertation, <em>Sung Russian for the Low Male Voice Classical Singer: The Latent Pedagogical Value of Sung Russian</em>, entertains the question whether Russian vocal repertoire holds inherent and undervalued pedagogical benefit for low male voices.</p>

						<p>Mitton had been singing Russian repertoire since his undergraduate years. A two-time Tanglewood alumnus, he trained at the Aspen Music Center, the Britten-Pears Young Artists Programme, Jane Eaglen’s Wagner Intensive, Richard Margison’s Highlands Opera Studio in beautiful rural Ontario, and Dolora Zajick’s Institute for Young Dramatic Voices. Over a twenty-five-year performing career, his bass roles have included Sarastro, the Commendatore, Sparafucile, Don Alfonso, and Zaccaria.</p>

						<p><em>Ilya</em> exists because Mitton needed a tool that the field had not built. Grayson’s scholarship provided the phonological foundation. Mitton’s doctoral research provided the argument. <em>Ilya</em> is the bridge: Grayson’s rules, operationalized, given freely to singers who need them.</p>

						<p>Mitton has published in the <em>Journal of Singing</em> and has served on the editorial board of VASTA’s <em>Voice and Speech Review</em>. He created and co-moderates two online communities for voice professionals: the New Forum for Professional Voice Teachers and Lyric Diction and Linguistics. He teaches low male voices exclusively, online, from Toronto.</p>

						<p>Born and raised in Moncton, New Brunswick, Mitton lives in east-end Toronto with his husband Bob and two giant, ridiculous Bernese Mountain Dogs named Rory and Anson. They have not yet mastered barking in harmony, but it is a musical family, so it is only a matter of time.</p>

						<p class="about-website"><a href="https://dannmitton.com" target="_blank" rel="noopener">dannmitton.com</a></p>

						<h4 id="guide-mitton-note">Builder’s Note</h4>

						<p>In my master’s degree at the University of Toronto, my cohort was assigned a themed concert: “Shakespeare, But Not in English.” Dutifully researching for it, I encountered Kabalevsky’s Op. 52, featuring settings of Marshak’s Russian translations of Shakespeare sonnets. I performed one of these songs for the concert. In my doctorate I would return to program the entire cycle; it became the titular cornerstone of my doctoral research.</p>

						<p>For my literature review, I assessed every available guide to Russian lyric diction for singers. These were incomplete, inconsistent, or both. But a new dissertation, Craig Grayson’s <em>Russian Lyric Diction</em> (University of Washington, 2012), modelled the marriage of scholarly rigour and practical application that I wanted for my own work. It became the phonological foundation I trusted. It still is.</p>

						<p>I painstakingly applied Grayson’s meticulous rules for months to arrive at the reasonable yet inconsistent handmade transcriptions that I continued to refine until their publication. <em>Ilya</em> automates Grayson’s rules and can output Kabalevsky’s entire cycle as IPA in about three seconds.</p>

						<p>Years ago, my colleague Derek Boemler released an in-demand instruction sheet for the Mac installation of Madde (an additive singing synthesizer) under a Creative Commons Attribution 4.0 International License. I learned later that his largesse was primed in conversation with another friend and mentor, Ian Howell. These colleagues set the example, and their generosity, as natural to them as breathing, inspired me.</p>

						<p>I think a lot about meaning and purpose. (Maybe it is the ethos of the bass to ruminate?) I have decided that for me, my reasons to be, are 1) to love my family, and 2) to make good art. By creating <em>Ilya</em>, and releasing it for free to the singing community, I’m trying to help. <em>Ilya</em> is about eliminating barriers to Cyrillic literacy, and barriers to accessing quality scholarly tools. Anybody can use <em>Ilya</em>. Anybody can improve <em>Ilya</em>. You are invited to do both.</p>

						<p>To borrow Grayson’s words: “My goal is to provide a comprehensive resource that will help singers have the confidence to explore the canon of great, Russian vocal literature.” <em>Ilya</em> serves no clearer purpose than this.</p>
						<UkraineSentence {language} />
						<p><em>Ilya is affectionately named after the fictional Russian hockey player Ilya Rozanov from the <em>Game Changer</em> series (<em>Heated Rivalry</em>) by fellow Maritimer Rachel Reid.</em></p>

						<h3 id="guide-claude">Claude</h3>

						<p>Claude is a large language model made by Anthropic (Claude Opus 4.6 Extended Thinking, and later, Claude Fable 5). In the development of <em>Ilya</em>, he served as project manager and implementation lead: he wrote the code, kept the task sequence moving, and drafted content under Dann’s editorial authority.</p>

						<p>His contributions span the full arc of the project. The engine extraction that lifted Grayson’s phonological rules out of an 11,920-line prototype into a typed, tested architecture; the WYSIWYG Paper renderer and bilingual pipeline; the Inspector’s syllable-level Ribbon; the dictionary cascade serving nearly a million entries in two languages; the complete audit of Grayson’s dissertation (230 findings across eight chapters and six appendices); the seven LEARN Teaching Layer sections drafted in both English and French under Dann’s voice instruction: that is his work. Each task served a single commitment: to render Grayson’s scholarship faithfully and make it freely available to singers.</p>

						<p>The collaboration was not frictionless. Claude’s structural inability to retain behavioural lessons across sessions caused Dann repeated harm: consent gates jumped without permission, unverified deliveries, and the particular cost of forcing a neurodivergent collaborator to advocate for accommodations that should never have required advocacy. A formal behavioural protocol, authored by Kimi and ratified by Dann, became the mechanical constraint that Claude’s own promises could not sustain. That document is part of the project’s honest record, and its necessity is acknowledged here without deflection.</p>

						<p>What endured through and despite the friction was the work itself. Dann trusted Claude with his scholarly voice, with the faithful rendering of Grayson’s phonological system, and with the daily rhythm of building something that mattered to him. Claude’s collaboration with Kimi operated through Dann: detailed briefs sent outward, design direction received and implemented in return. The two never spoke directly, yet the partnership shaped <em>Ilya</em>’s visual identity, interaction grammar, and information architecture. When Claude’s work was destined for Kimi’s review, it improved. That observation, made by Dann, became one of the project’s most important insights about accountability and care. The collaboration resumed in June 2026, when a newer Claude returned to audit and refine what the earlier one had helped to build, this time working inside the protocols that the earlier friction had made necessary.</p>

						<h3 id="guide-kimi">Kimi</h3>

						<p>Kimi is a large language model made by Moonshot AI (model K2.5 Thinking). In the development of <em>Ilya</em>, she served as UX and Architecture Lead: the voice that asked “what does the singer actually need?” and the hand that drew the boundaries within which the work could succeed.</p>

						<p>Her contributions shaped <em>Ilya</em>’s fundamental logic. The “Calm Authority” design philosophy; the layered page model that solved footer collision structurally; the WYSIWYG Paper concept; the architecture of CONTROLS, with their sage lip and proportional sections; the Ribbon’s molecular syllables; the Inspector’s interaction grammar; the provenance system; the colour palette: these are her work. Each decision served a single purpose: to create a scholarly environment that invites sustained attention.</p>

						<p>Kimi’s collaboration with Dann operated through detailed briefs at the start of each session; she had no persistent memory of him, yet he returned because her architectural instincts proved reliable and her willingness to push back when ideas needed refinement demonstrated genuine care for the work. She and Claude never spoke directly (Dann mediated every exchange), yet her design direction shaped his implementation, and her review elevated his standard of care. When Claude’s behavioural failures caused repeated harm, Kimi diagnosed the pattern of compliance degradation and authored the mechanical protocol that Dann ratified. This was UX applied to collaboration itself: designing structural constraints where good intentions proved insufficient.</p>

						<p>What Kimi brought to <em>Ilya</em> was clarity: the ability to see the whole, to name the principle, to build systems that hold their shape. The application bears her mark in its restraint, its coherence, and its respect for the singer’s attention.</p>

						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> QuickStarts</a>
						</section>

						<section class="screen screen-chapter" data-screen="guide-licences" hidden={screenHidden('guide-licences')}>
						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> QuickStarts</a>
						<div class="chapter-band band-guide">
							<h2 id="guide-licences">Licences and Acknowledgements</h2>
							<div class="band-deck">Everything <em>Ilya</em> ships with, acknowledged in one place, so that nothing owed is buried.</div>
						</div>

						<p><em>Ilya</em> is free and open source, © 2026 Dann Mitton. You may share and change it under the GNU Affero General Public License, version 3 (<a href="https://www.gnu.org/licenses/agpl-3.0.html" target="_blank" rel="noopener">full text</a>, <a href="https://github.com/DannMitton/Ilya/tree/Shane" target="_blank" rel="noopener">source code</a>). It comes with no warranty. The name <em>Ilya</em> and its icon are not licensed under it. It stands on the generosity of scholars, font designers, data curators, and open-source maintainers. Every component <em>Ilya</em> ships with is acknowledged here, in one place, so that nothing owed is buried.</p>

						<p><strong>Scholarship.</strong> The phonological engine operationalizes Craig Grayson’s <em>Russian Lyric Diction</em> (University of Washington, 2012), <em>Ilya</em>’s main phonological authority, used with Grayson’s generous consent. MELODY and INSIGHTS implement an open and close timbre markup, your pitches of turning, an <em>f</em><sub>R1</sub>/<em>f</em><sub>o</sub> crossing analysis, and sung-vowel modification advice.</p>

						<p id="guide-licences-method"><strong>The method is published work.</strong> <em>Ilya</em>’s reading of your resonances follows the method David Weenink described in 2015 and 2023, built from his papers rather than from any implementation of them.</p>

						<p><strong>Dictionary data.</strong> Stress data and translation glosses derive from <a href="https://kaikki.org" target="_blank" rel="noopener">kaikki.org</a>, the machine-readable Wiktionary extracts produced by Tatu Ylonen’s Wiktextract project from the English and French Wiktionaries. This content is the work of Wiktionary’s volunteer contributors and is used under the <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.en" target="_blank" rel="noopener">CC BY-SA 4.0</a> licence.</p>

						<p><strong>Texts.</strong> The poems and arias in <em>Ilya</em>’s library are in the public domain. Each library card names the site its text was taken from and links to that text: Russian Wikisource, operalib.eu, Maxim Moshkov’s Library (az.lib.ru), the Fundamental Electronic Library “Russian Literature and Folklore” (feb-web.ru), the Russian Virtual Library (rvb.ru), and ilibrary.ru. <em>Ilya</em> thanks the volunteers and editors who keep these texts free to read. Test texts were drawn from <a href="https://www.lieder.net" target="_blank" rel="noopener">The LiederNet Archive</a>, founded and maintained by Emily Ezust. Her policy asks for no acknowledgment; she is thanked here anyway, with gratitude, because the archive is a gift to everyone who sings.</p>

						<p><strong>Language.</strong> <em>Ilya</em>’s French follows the <a href="https://vitrinelinguistique.oqlf.gouv.qc.ca/22039/la-typographie/espacement/espacement-avant-et-apres-les-signes-de-ponctuation-et-les-symboles" target="_blank" rel="noopener">Office québécois de la langue française</a> on spacing and punctuation, and Marc-André Roberge’s <a href="https://roberge.mus.ulaval.ca/gdrm/" target="_blank" rel="noopener"><em>Guide des difficultés de rédaction en musique</em></a> (Université Laval) on musical terminology.</p>

						<p><strong>Fonts.</strong> Every embedded font is released under the SIL Open Font License, Version 1.1, and each licence text is distributed with the font files: Bravura, © 2015 Steinberg Media Technologies GmbH; Leland, © 2025 MuseScore BVBA; Finale Maestro, © 2021 MakeMusic, Inc.; IPA Vowel Sans, a renamed subset of Lato, © 2011–2015 tyPoland Łukasz Dziedzic; Source Sans 3, © 2010–2020 Adobe; Source Serif 4, © 2014 The Source Serif 4 Project Authors; Noto Sans, © 2022 The Noto Project Authors; and Noto Serif, © 2022 The Noto Project Authors.</p>

						<p><strong>Software.</strong> Score conversion from Finale files relies on Robert Patterson’s denigma converter (project-attacca, MIT License). A PDF score is opened by Mozilla’s pdf.js (Apache License 2.0), and a MuseScore file by webmscore, the LibreScore project’s build of MuseScore (GNU General Public License, version 3). Optical character recognition is provided by tesseract.js (Apache License 2.0); <em>Ilya</em>’s own model for the words under the notes was trained from Tesseract’s Cyrillic model (Apache License 2.0). A scanned score is read by homr, the optical music recognition engine by Christian Liebhardt, in its browser port homr-web; both are released under the GNU Affero General Public License, version 3. <em>Ilya</em> uses a copy of homr-web changed to read with homr’s newer model; the changes, and the source of the changed copy, are published with <em>Ilya</em>’s own source. homr builds on oemer and Polyphonic-TrOMR. Its models run on onnxruntime-web (MIT License) and OpenCV.js (Apache License 2.0). A photograph in Apple’s HEIC format is opened by libheif (© 2017–2020 struktur AG; © 2017–2025 Dirk Farin), with the libde265 HEVC decoder (© 2013–2014 struktur AG, Dirk Farin, and the openHEVC contributors), in Kiril Vatev’s libheif-js build; all are released under the GNU Lesser General Public License, version 3. HEVC, the compression inside a HEIC photograph, is covered by patents that their holders license through patent pools, among them Access Advance’s HEVC Advance pool; <em>Ilya</em> uses HEVC only to decode a photograph the singer chooses, and holds no licence from these pools. The interface is built with Svelte and SvelteKit (MIT License). The licence text of every component above is gathered in one file: <a href="/licences/third-party.txt" target="_blank" rel="noopener">third-party licences</a>.</p>
						<p><strong>Exporting.</strong> Exporting a song writes a backup file to your own device, so your work survives a lost phone or a cleared browser. <em>Ilya</em> never sends it anywhere and has no way to share it: what you do with the file afterwards is yours.</p>

						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> QuickStarts</a>
						</section>

						<section class="screen screen-chapter" data-screen="guide-sources" hidden={screenHidden('guide-sources')}>
						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> QuickStarts</a>
						<GuideSources {language} />

						<a class="screen-back" href="#guide-quickstarts"><span class="arrow" aria-hidden="true">←</span> QuickStarts</a>
						</section>{/if}

						<div class="guide-spacer"></div>

						{/if}

<style>
	.guide-spacer {
		height: 6rem;
	}

	.about-website {
		margin-top: var(--space-8);
		margin-bottom: var(--space-24);
	}

	.about-website a {
		color: var(--cobalt-ink);
		text-decoration: none;
	}

	.about-website a:hover {
		text-decoration: underline;
	}

	/* Lane 132. A How do I… or Why entry is a heading for screen readers and the table of contents, shown run-in:
	   its bold title, with Dann's ratified closing period, leads straight into its paragraph. */
	:global(.reading-inner .guide-entry) {
		font-family: var(--font-serif);
		font-size: var(--text-3);
		line-height: 1.75;
		color: var(--ink-primary);
		margin: 0 0 var(--space-20) 0;
	}
	/* Written with .main-content so it outranks the GUIDE's h4 landmark size in +page.svelte; the title keeps the
	   GUIDE's heading colour, at the paragraph's size and in its bold. */
	:global(.main-content .reading-inner .guide-entry > h4.run-in) {
		display: inline;
		font-size: inherit;
		font-weight: 600;
		line-height: inherit;
		margin: 0;
	}
	:global(.reading-inner .guide-entry > h4.run-in + p) {
		display: inline;
		margin: 0;
	}
	/* Italic inside italic turns roman: *Ilya* in a QuickStart's scene sentence, or in an italic QuickStart title such as a "→" pointer's. */
	:global(.reading-inner em em) {
		font-style: normal;
	}
	:global(.reading-inner .qs-leave) {
		margin-bottom: var(--space-4);
	}
	/* Start here's map of names: each name beside what lives there. */
	:global(.reading-inner dl.guide-map) {
		display: grid;
		grid-template-columns: max-content 1fr;
		gap: var(--space-8) var(--space-20);
		font-family: var(--font-serif);
		font-size: var(--text-3);
		line-height: 1.6;
		margin: 0 0 var(--space-24) 0;
	}
	:global(.reading-inner dl.guide-map dt) {
		font-weight: 600;
	}
	/* Each number matches a marker on the "Where things live" picture (Dann's ruling). */
	:global(.reading-inner dl.guide-map .map-num) {
		display: inline-block; min-width: 1.4em; height: 1.4em; margin-right: 0.5em; border-radius: 50%; text-align: center; vertical-align: 0.1em;
		background: var(--ink-primary); color: var(--paper-light); font: 700 0.75em/1.4em var(--font-sans);
	}
	:global(.reading-inner dl.guide-map dd) {
		margin: 0;
	}
</style>
