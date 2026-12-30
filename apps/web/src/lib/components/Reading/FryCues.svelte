<script lang="ts">
	/** The GUIDE's three ways into a fry, together, in no order: any of them will do. The recording screen gives them one for each try (`voice/circle/fry-cues.svelte.ts`). The words are read from there, so the two can't part. The first line and the note are Dann's own (2026-12-30 02:56 and 02:57 UTC); the French is Claude's, under Dann's delegation. */
	import type { Language } from '$lib/i18n';
	import { FRY_CUES } from '$lib/voice/circle/fry-cues.svelte';
	import { say } from '$lib/voice/circle/words';

	let { language }: { language: Language } = $props();
</script>

<p>{language === 'fr' ? 'Vous pouvez trouver la friture vocale avec l’indication qui vous parle\u00a0:' : 'You can access vocal fry with any cue that speaks to you:'}</p>
<ul data-fry-cues>
	{#each FRY_CUES as cue (cue)}<li>{say(cue, language)}</li>{/each}
</ul>
{#if language === 'fr'}
	<p>Ces indications s’inspirent de Riggs (1992, p. 76), de Titze et Verdolini Abbott (2012, p. 268), de Chapman (2012, p. 70) et de McKinney (1994, p. 94).</p>
{:else}
	<p>These cues are inspired by Riggs (1992, p. 76), Titze and Verdolini Abbott (2012, p. 268), Chapman (2012, p. 70), and McKinney (1994, p. 94).</p>
{/if}
