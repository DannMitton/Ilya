<script lang="ts">
	/*
	 * KEY SIGNATURE (N.192): opens the card, which changes the key from the bar held to the next change or the end, with the notes
	 * following or keeping their pitches. It stands beside the Time signature cell and shares its look, as `.cell-g`.
	 */
	import { t, type Language } from '$lib/i18n';
	import { keyUi } from './key-signature-ui.svelte';

	interface Props {
		/** The bar stands in a gap: there is no measure to act on. */
		inGap: boolean;
		language: Language;
	}
	let { inGap, language }: Props = $props();
</script>

<button type="button" class="cell-g" data-ks-open disabled={inGap || !keyUi.held} aria-haspopup="dialog" aria-label={t('correct.keyChange', language)} onclick={(e) => keyUi.show(e.currentTarget)}>{t('loupe.keySignature', language)}</button>
