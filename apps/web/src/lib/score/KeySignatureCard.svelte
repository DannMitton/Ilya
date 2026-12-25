<script lang="ts">
	/**
	 * THE KEY SIGNATURE CARD (N.192, step 6b), on the card the time signature shares (`SignatureCard.svelte`). It lists the fifteen signatures by count, the
	 * labels the upload question used (count the sharps or flats on your paper); the scope is the time signature card's two choices; the notes choice
	 * is ONE checkbox, on by default, with one help line, as "Rebar the notes" is (off is "keep the pitches"). "Remove this key change" appears only on
	 * a bar that opens with one and is not the first. Strings are PENDING DANN (the English drafts stand).
	 */
	import { t, type Language } from '$lib/i18n';
	import { fillSlots } from '$lib/phrasing';
	import { keyUi } from './key-signature-ui.svelte';
	import SignatureCard from './SignatureCard.svelte';
	import { KEY_CHOICES, keyLabelKey } from './key-signature';

	let { language }: { language: Language } = $props();
	const T = (key: string) => t(key, language);
	const label = (f: number): string => {
		const { key, n } = keyLabelKey(f);
		return fillSlots(T(key), [n]);
	};
</script>

{#if keyUi.open}
	<SignatureCard
		kind="ks"
		title={T('loupe.keySignature')}
		action={T('correct.keyChange')}
		cancel={T('upload.ask.cancel')}
		scope={{ next: T('correct.keyToNext'), end: T('correct.keyToEnd') }}
		bind:through={keyUi.through}
		option={{ hook: 'follow', label: T('correct.keyFollow'), help: T('correct.keyFollowHelp') }}
		bind:optionOn={keyUi.follow}
		first="select"
		onapply={() => keyUi.apply()}
		onclose={() => keyUi.close()}
		remove={{ label: T('correct.keyRemove'), shown: keyUi.canRemove, act: () => keyUi.remove() }}
	>
		{#snippet fields()}
			<label class="field">
				<span>{T('correct.keyChange')}</span>
				<select data-ks-key bind:value={keyUi.fifths}>
					{#each KEY_CHOICES as f (f)}<option value={f}>{label(f)}</option>{/each}
				</select>
			</label>
		{/snippet}
	</SignatureCard>
{/if}
