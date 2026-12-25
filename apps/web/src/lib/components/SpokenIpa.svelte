<script lang="ts">
	/**
	 * IPA drawn as symbols and said in words (lane 215; `$lib/spoken-ipa.js` says how and why). `kind` says what `text` is:
	 * `ipa`, one transcription; `prose`, a sentence with its IPA in brackets; `line`, a word and its IPA joined by a middle dot
	 * (ANALYSIS's closed line).
	 */
	import type { Language } from '$lib/i18n';
	import Ru from '$lib/components/Ru.svelte';
	import { sayIpa, spokenRuns } from '$lib/spoken-ipa.js';

	let { text, language, kind = 'ipa' }: { text: string; language: Language; kind?: 'ipa' | 'prose' | 'line' } = $props();

	const runs = $derived.by((): { text: string; said: string | null }[] => {
		if (kind === 'prose') return spokenRuns(text, language);
		if (kind === 'ipa') return [{ text, said: sayIpa(text, language) }];
		const at = text.lastIndexOf(' · ') + 3;
		const said = at > 2 ? sayIpa(text.slice(at), language) : null;
		return said ? [{ text: text.slice(0, at), said: null }, { text: text.slice(at), said }] : [{ text, said: null }];
	});
</script>

{#each runs as run}{#if run.said}<span data-said={run.said}><span aria-hidden="true">{run.text}</span></span>{:else}<Ru text={run.text} />{/if}{/each}
