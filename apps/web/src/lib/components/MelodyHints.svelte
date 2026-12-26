<script lang="ts">
	/* The one card that may stand over MELODY (`WordlessHint.svelte`): the score's banner where words are missing, or else the note that a
	   chorus takes over from the soloist (`ChorusNote.svelte`). Closing either closes it for this score. */
	import type { ScoreArrival } from '$lib/score/score-arrival.svelte';
	import { loupePrint } from '$lib/score/loupe-print.svelte';
	import { scanBanners } from '$lib/score/scan-banner-state.svelte';
	import { t, type Language } from '$lib/i18n';
	import ChorusNote from './Drawer/ChorusNote.svelte';
	import WordlessHint from './WordlessHint.svelte';

	interface Props {
		language: Language;
		arrival: ScoreArrival;
		/** Neither text field has words. */
		wordless: boolean;
		keepChorus: boolean;
		/** Opens INPUT on POEM. */
		onpoem: () => void;
	}
	let { language, arrival, wordless, keepChorus, onpoem }: Props = $props();

	/** The score's banner, where words are missing: from the scan, or from both text fields. It names the next step. */
	const notice = $derived.by(() => {
		const { notice } = arrival;
		if (!notice || scanBanners.isDismissed(notice.key, notice.arg)) return null;
		const partlyRead = notice.key.startsWith('upload.banner.wordsPartlyRead') || notice.key.startsWith('upload.banner.page');
		return partlyRead || wordless ? notice : null;
	});

	const chorusFrom = $derived(keepChorus ? undefined : arrival.score?.chorus?.from);
</script>

{#if notice}
	{@const { key, arg } = notice}
	<WordlessHint {language} noticeKey={key} {arg} {onpoem} onbar={(bar) => loupePrint.goto(bar)} ondismiss={() => scanBanners.dismiss(key, arg)} />
{:else if chorusFrom !== undefined && !scanBanners.isDismissed('chorus.leftOut', `${chorusFrom}`)}
	<WordlessHint {language} label={t('chorus.label', language)} ondismiss={() => scanBanners.dismiss('chorus.leftOut', `${chorusFrom}`)}>
		<ChorusNote {language} bar={chorusFrom} bare kept={false} onchoose={(keep) => void arrival.chooseChorus(keep)} />
	</WordlessHint>
{/if}
