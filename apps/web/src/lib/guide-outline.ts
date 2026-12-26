/**
 * THE GUIDE'S OUTLINE (lane 132, 2026-12-10): the one place the GUIDE's table of contents is written. Drawer.svelte
 * draws the list from this tree, and the parents, the chevrons, and the open-on-arrival set all derive from it, so a
 * section added to GuideContent.svelte is added here once, in its place. `guide-outline.test.ts` holds the two
 * together: in each language branch of GuideContent.svelte the outline's ids appear in this order, and a label
 * written here equals its heading's words (a run-in title without its closing period).
 *
 * A node either names the i18n key of a label that predates this file (labels deliberately shorter than their
 * headings, kept verbatim) or carries its own `en` and `fr` labels, which are always the heading's own words, in
 * plain text. Labels carry no markup. The headings and their words are Dann's, ratified in the GUIDE drafts
 * (`/mnt/project-files/guide/draft-guide-french_r1_2026-12-09.md`); the chapter titles marked in the lane's report
 * await his ruling.
 */
import { t, type Language } from './i18n';

export interface GuideNode {
	id: string;
	/** An existing i18n label key; or, instead, `en` and `fr`. */
	key?: string;
	en?: string;
	fr?: string;
	children?: GuideNode[];
	/** false: a section the table of contents leaves out (lane 136: the opening, which QuickStarts reaches). */
	toc?: false;
}

export const GUIDE_OUTLINE: readonly GuideNode[] = [
	// Lane 136: the opening. Its heading is visually hidden and the table of contents leaves it out, because
	// QuickStarts lands on the same screen (Dann, 2026-12-11: the QuickStarts are the front door).
	{ id: 'guide-start', en: 'Start here', fr: 'Commencer ici', toc: false },
	{ id: 'guide-quickstarts', en: 'QuickStarts', fr: 'Démarrages rapides', children: [
		{ id: 'guide-qs-transcribe', en: 'Transcribe a Russian text', fr: 'Transcrire un texte russe' },
		{ id: 'guide-qs-profile', en: 'Build your resonance profile', fr: 'Construire votre profil de résonances' },
		{ id: 'guide-qs-reading', en: 'Correct Ilya’s reading', fr: 'Corriger la lecture' },
		{ id: 'guide-qs-melody', en: 'Read MELODY', fr: 'Lire CHANT' },
		{ id: 'guide-qs-insights', en: 'Read INSIGHTS', fr: 'Lire APERÇUS' },
	] },
	{ id: 'guide-howdo', en: 'How do I…', fr: 'Comment…', children: [
		{ id: 'guide-do-around', en: 'Find your way around', fr: 'S’y retrouver', children: [
			// Lane 136: Start here's map moved here, first, keeping its id (guide-anchors.ts lands two old anchors on it).
			{ id: 'guide-start-map', en: 'Where things live', fr: 'Où trouver quoi' },
			{ id: 'guide-do-switch-language', en: 'Switch language', fr: 'Changer de langue' },
			{ id: 'guide-do-controls', en: 'Open and close CONTROLS', fr: 'Ouvrir et fermer LES COMMANDES' },
			{ id: 'guide-do-install-ilya', en: 'Install Ilya', fr: 'Installer Ilya' },
			{ id: 'guide-do-songs', en: 'Start, rename, or delete a song', fr: 'Créer, renommer ou supprimer un chant' },
			{ id: 'guide-do-keep-safe', en: 'Keep your work safe', fr: 'Protéger votre travail' },
			{ id: 'guide-do-import-duplicate', en: 'Import a song you already have', fr: 'Importer un chant que vous avez déjà' },
			{ id: 'guide-do-read-larger', en: 'Read the words larger on a phone', fr: 'Lire les mots en plus grand sur un téléphone' },
		] },
		{ id: 'guide-do-pronounce', en: 'Pronounce a text', fr: 'Prononcer un texte', children: [
			{ id: 'guide-do-paste-a-poem', en: 'Paste a poem', fr: 'Coller un poème' },
			{ id: 'guide-do-word-stack', en: 'Read a word stack', fr: 'Lire un mot en colonne' },
			{ id: 'guide-do-verify', en: 'Settle a “verify” word', fr: 'Traiter un mot « à vérifier »' },
			{ id: 'guide-do-readings', en: 'Choose between readings of a word', fr: 'Choisir entre les lectures d’un mot' },
			{ id: 'guide-do-yo', en: 'Restore a missing ⟨ё⟩', fr: 'Rétablir un ⟨ё⟩ manquant' },
			{ id: 'guide-do-poem-lyrics', en: 'Choose POEM or LYRICS', fr: 'Choisir POÈME ou PAROLES' },
			{ id: 'guide-do-hyphens', en: 'Type the syllables yourself', fr: 'Saisir les syllabes vous-même' },
			{ id: 'guide-do-why-syllable', en: 'See why a syllable sounds as it does', fr: 'Comprendre pourquoi une syllabe sonne ainsi' },
			{ id: 'guide-do-move-consonant', en: 'Move a consonant between syllables', fr: 'Déplacer une consonne d’une syllabe à l’autre' },
			{ id: 'guide-do-reconstitute', en: 'Reconstitute one word', fr: 'Reconstituer un seul mot' },
			{ id: 'guide-do-edit-a-gloss', en: 'Edit a gloss', fr: 'Modifier une glose' },
			{ id: 'guide-do-ipa', en: 'Set your IPA preferences', fr: 'Régler vos préférences pour l’API' },
			{ id: 'guide-do-from-the-page', en: 'Change something straight from the page', fr: 'Modifier un élément directement sur la page' },
			{ id: 'guide-do-print', en: 'Print', fr: 'Imprimer' },
		] },
		{ id: 'guide-do-underlay', en: 'Put the words under the notes', fr: 'Placer les paroles sous les notes', children: [
			{ id: 'guide-do-bring-score', en: 'Bring in a score', fr: 'Importer une partition' },
			{ id: 'guide-do-score-met-before', en: 'Bring in a score Ilya has met before', fr: 'Importer une partition qu’Ilya a déjà rencontrée' },
			{ id: 'guide-do-replace-music', en: 'Replace a song’s music', fr: 'Remplacer la musique d’un chant' },
			{ id: 'guide-do-read-a-banner', en: 'Read a banner', fr: 'Lire une bannière' },
			{ id: 'guide-do-confirm-poem', en: 'Confirm the poem Ilya found', fr: 'Confirmer le poème trouvé par Ilya' },
			{ id: 'guide-do-fix-scan', en: 'Fix a scanned score', fr: 'Corriger une partition numérisée' },
			{ id: 'guide-do-correct-music', en: 'Correct the music in the LOUPE', fr: 'Corriger la musique dans la LOUPE' },
			{ id: 'guide-do-loupe-undo', en: 'Undo a change in the LOUPE', fr: 'Annuler une modification dans la LOUPE' },
			{ id: 'guide-do-place-syllables', en: 'Place syllables under notes', fr: 'Placer les syllabes sous les notes' },
			{ id: 'guide-do-melisma', en: 'Stretch a syllable over several notes', fr: 'Étendre une syllabe sur plusieurs notes' },
			{ id: 'guide-do-break', en: 'Place a break after a word', fr: 'Placer une frontière après un mot' },
		] },
		{ id: 'guide-do-voice', en: 'Know your voice', fr: 'Connaitre votre voix', children: [
			{ id: 'guide-do-choose-a-voice-type', en: 'Choose a voice type', fr: 'Choisir un type de voix' },
			{ id: 'guide-do-record-fry', en: 'Record your vowels in fry', fr: 'Capter vos voyelles en friture vocale' },
			{ id: 'guide-do-record-again', en: 'Record a vowel again', fr: 'Capter de nouveau une voyelle' },
			{ id: 'guide-do-provisional', en: 'Settle a provisional vowel', fr: 'Confirmer une voyelle provisoire' },
			{ id: 'guide-do-profiles', en: 'Keep a profile for each voice', fr: 'Garder un profil pour chaque voix' },
			{ id: 'guide-do-range', en: 'Describe your range, comfortable working zone, and passaggi', fr: 'Décrire votre étendue, votre zone de travail confortable et vos passaggi' },
			{ id: 'guide-do-voice-questions', en: 'Answer the voice questions', fr: 'Répondre aux questions sur votre voix' },
			{ id: 'guide-do-insights-shares', en: 'Choose what INSIGHTS shares', fr: 'Choisir ce que partage APERÇUS' },
			{ id: 'guide-do-recording', en: 'Know what happens to your recording', fr: 'Savoir ce que devient votre captation' },
		] },
		{ id: 'guide-do-suits', en: 'Decide whether a song suits a voice', fr: 'Juger si un chant convient à une voix', children: [
			{ id: 'guide-do-hear', en: 'Hear the melody', fr: 'Écouter la mélodie' },
			{ id: 'guide-do-read-insights', en: 'Read INSIGHTS', fr: 'Lire APERÇUS' },
			{ id: 'guide-do-consideration', en: 'Read the For your consideration list', fr: 'Lire la liste À considérer' },
			{ id: 'guide-do-try-another-key', en: 'Transpose a song into another key', fr: 'Transposer un chant dans une autre tonalité' },
			{ id: 'guide-do-spell-key', en: 'Spell a key the other way', fr: 'Noter une tonalité autrement' },
			{ id: 'guide-do-octave', en: 'Read a voice line at your octave', fr: 'Lire une ligne vocale à votre octave' },
			{ id: 'guide-do-set-your-tempo', en: 'Set your tempo', fr: 'Régler votre tempo' },
			{ id: 'guide-do-citation', en: 'Follow a citation', fr: 'Retrouver une source' },
		] },
		{ id: 'guide-do-help', en: 'Understand Ilya and get help', fr: 'Comprendre Ilya et trouver de l’aide', children: [
			{ id: 'guide-do-learn', en: 'Learn the rules behind the transcription', fr: 'Apprendre les règles de la transcription' },
			{ id: 'guide-do-microphone', en: 'Let Ilya hear you', fr: 'Permettre à Ilya de vous entendre' },
			{ id: 'guide-do-score-not-opened', en: 'Bring in a score Ilya could not open', fr: 'Importer une partition qu’Ilya n’a pas pu ouvrir' },
			{ id: 'guide-do-save-your-work', en: 'Save your work', fr: 'Enregistrer votre travail' },
			{ id: 'guide-do-update-ilya', en: 'Update Ilya', fr: 'Mettre Ilya à jour' },
			{ id: 'guide-do-report', en: 'Report a word or an observation', fr: 'Signaler un mot ou une observation' },
		] },
	] },
	{ id: 'guide-reference', en: 'Reference', fr: 'Référence', children: [
		{ id: 'guide-markup-notation', key: 'toc.guide.markup-notation' },
		{ id: 'guide-walk-notation', key: 'toc.guide.walk-notation' },
	] },
	{ id: 'guide-how', en: 'Why Ilya works this way', fr: 'Pourquoi Ilya fonctionne ainsi', children: [
		{ id: 'guide-what', key: 'toc.guide.what' },
		{ id: 'guide-schematic', key: 'toc.guide.schematic' },
		{ id: 'guide-paste', key: 'toc.guide.paste' },
		{ id: 'guide-source', key: 'toc.guide.source' },
		{ id: 'guide-ai', key: 'toc.guide.ai' },
		{ id: 'guide-role', key: 'toc.guide.role' },
		{ id: 'guide-limits', key: 'toc.guide.limits' },
		{ id: 'guide-future', key: 'toc.guide.future' },
		{ id: 'guide-markup-forecast', key: 'toc.guide.markup-forecast' },
		{ id: 'guide-markup-characteristics', key: 'toc.guide.markup-characteristics' },
		{ id: 'guide-why-fry', en: 'Why Ilya listens to your fry', fr: 'Pourquoi Ilya écoute votre friture vocale' },
		{ id: 'guide-why-profile', en: 'What Ilya needs to complete a profile', fr: 'Ce qu’il faut à Ilya pour compléter un profil' },
		{ id: 'guide-why-teacher', en: 'Ilya and a teacher’s ear', fr: 'Ilya et l’oreille d’une professeure ou d’un professeur' },
		{ id: 'guide-why-vennard', en: 'The vowel chart and its departure from Vennard', fr: 'Le graphique des voyelles et ce qui le distingue de celui de Vennard' },
		{ id: 'guide-why-rhyme', en: 'The rhyme reading', fr: 'La prononciation de la rime' },
		{ id: 'guide-why-muscovite', en: 'The Old Muscovite options', fr: 'Les options de l’ancienne prononciation moscovite' },
	] },
	{ id: 'guide-release', en: 'Version and citation', fr: 'Version et référence bibliographique', children: [
		{ id: 'guide-version', key: 'toc.guide.version' },
		{ id: 'guide-cite', key: 'toc.guide.cite' },
	] },
	{ id: 'guide-privacy', en: 'Your privacy', fr: 'Votre vie privée' },
	{ id: 'guide-contributors', key: 'toc.guide.contributors', children: [
		{ id: 'guide-grayson', en: 'Craig Grayson', fr: 'Craig Grayson', children: [
			{ id: 'guide-grayson-intro', key: 'toc.guide.grayson-intro' },
		] },
		{ id: 'guide-mitton', en: 'Dann Mitton', fr: 'Dann Mitton', children: [
			{ id: 'guide-mitton-note', key: 'toc.guide.mitton-note' },
		] },
		{ id: 'guide-claude', en: 'Claude', fr: 'Claude' },
		{ id: 'guide-kimi', en: 'Kimi', fr: 'Kimi' },
	] },
	{ id: 'guide-licences', key: 'toc.guide.licences' },
	{ id: 'guide-sources', key: 'guide.sources.heading' },
];

/** The top-level sections the table of contents lists. */
export const GUIDE_TOC: readonly GuideNode[] = GUIDE_OUTLINE.filter((n) => n.toc !== false);

/** The label the table of contents shows for a node. */
export function guideLabel(node: GuideNode, language: Language): string {
	if (node.key) return t(node.key, language);
	return (language === 'fr' ? node.fr : node.en) ?? '';
}

/** Every node, depth first, in page order. */
export function guideNodes(nodes: readonly GuideNode[] = GUIDE_OUTLINE): GuideNode[] {
	return nodes.flatMap((n) => [n, ...guideNodes(n.children ?? [])]);
}

const PARENTS: ReadonlyMap<string, string[]> = (() => {
	const map = new Map<string, string[]>();
	const walk = (nodes: readonly GuideNode[], above: string[]) => {
		for (const n of nodes) {
			map.set(n.id, above);
			if (n.children) walk(n.children, [...above, n.id]);
		}
	};
	walk(GUIDE_OUTLINE, []);
	return map;
})();

/** The ids of the sections that hold an id, outermost first; [] for a top-level section or an id not in the GUIDE. */
export function guideParents(id: string): string[] {
	return PARENTS.get(id) ?? [];
}

/** The ids whose sections fold open and shut in the table of contents. */
export const GUIDE_COLLAPSIBLE: ReadonlySet<string> = new Set(guideNodes().filter((n) => n.children?.length).map((n) => n.id));
