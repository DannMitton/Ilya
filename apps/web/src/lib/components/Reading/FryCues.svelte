<script lang="ts">
	/** The GUIDE's three ways into a fry, together, as the recording screen gives them one for each try (`voice/circle/fry-cues.svelte.ts`). The words are read from there, so the two can't part. The first line and the note are DRAFTS (2026-12-30). */
	import type { Language } from '$lib/i18n';
	import { FRY_CUES } from '$lib/voice/circle/fry-cues.svelte';
	import { say } from '$lib/voice/circle/words';

	let { language }: { language: Language } = $props();
</script>

<p>{language === 'fr' ? 'Si la friture vocale vous est nouvelle, essayez ces indications dans l’ordre\u00a0:' : 'If fry is new to you, try these cues in order:'}</p>
<ol data-fry-cues>
	{#each FRY_CUES as cue (cue)}<li>{say(cue, language)}</li>{/each}
</ol>
{#if language === 'fr'}
	<p>Ces indications sont celles d’<em>Ilya</em>, inspirées de Riggs (1992, p. 76), de Titze et Verdolini Abbott (2012, p. 268), de Chapman (2012, p. 70) et de McKinney (1994, p. 94).</p>
{:else}
	<p>These cues are <em>Ilya</em>’s own, inspired by Riggs (1992, p. 76), Titze and Verdolini Abbott (2012, p. 268), Chapman (2012, p. 70), and McKinney (1994, p. 94).</p>
{/if}
