<!--
	THE SHEET ON THE SUMMARY (N.199 Step 2; for every singer since Step 8). The wizard is at its line ceiling, so the sheet lives
	here and the wizard carries one line for it. Print this sheet is the wizard's own button (N.204 item 7), after Finish.
-->
<script lang="ts">
	import type { Language } from '$lib/i18n';
	import type { CalibratedFormant, Vowel } from '../engine/types';
	import VowelSpaceSheet from './VowelSpaceSheet.svelte';

	let { profile, voiceType, language, voiceName, onOpenLearnNote }: { profile: Partial<Record<Vowel, CalibratedFormant>>; voiceType?: string; language: Language; voiceName?: string; onOpenLearnNote?: () => void } = $props();
</script>

<VowelSpaceSheet {profile} {voiceType} {language} {voiceName} onLearnNote={onOpenLearnNote} />
