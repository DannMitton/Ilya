<!--
	THE TRIAL (`short-path.ts`): what INPUT asks first after the first page's Score. The singer's question is "Where does my score go?".
	The words are RULED by Dann 2026-12-29, 14:39 UTC, English and French. The button opens the file picker; the line under it says what a score can be, and where a mouse can drop one.
-->
<script lang="ts">
	import { pointer } from '$lib/components/Drawer/IntakeCamera.svelte';
	import type { Language } from '$lib/i18n';
	let { language, onchoose }: { language: Language; onchoose: () => void } = $props();
	const WORDS = {
		en: { choose: 'Choose your score', drop: 'Or drop it here: a PDF, a photo, or a MusicXML file.', kinds: 'A PDF, a photo, or a MusicXML file.' },
		fr: { choose: 'Choisir votre partition', drop: 'Ou déposez-la ici\u00a0: un PDF, une photo ou un fichier MusicXML.', kinds: 'Un PDF, une photo ou un fichier MusicXML.' }
	} as const;
	const w = $derived(WORDS[language]);
</script>

<button type="button" data-score-ask onclick={onchoose} aria-describedby="score-ask-kinds">{w.choose}</button>
<p id="score-ask-kinds">{pointer.coarse ? w.kinds : w.drop}</p>

<style>
	button {
		display: block;
		min-height: 44px;
		margin: var(--space-8) 0 var(--space-12);
		padding: 0 var(--space-24);
		border: 0;
		border-radius: 999px;
		background: var(--lavender-ink);
		font-family: var(--font-sans);
		font-size: var(--text-3);
		font-weight: 600;
		color: var(--drawer-bg);
		cursor: pointer;
	}
	p {
		margin: 0 0 var(--space-4);
		font-size: var(--text-2);
		line-height: 1.45;
		color: var(--ink-secondary);
	}
</style>
