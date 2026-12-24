<!--
	THE LINE BEFORE THE BROWSER'S MICROPHONE PROMPT (lane 117, brief `brief-code-microphone-step_r2_2026-12-08.md` step 2). One line, `calib.mic.before`,
	on the readiness screen's `before` state and on the capture screen beside the take button. It owns the permission's reading
	(`mic-permission.ts`), so the wizard pays one import and one tag.

	It shows for `prompt` and `unknown`, while this visit has not asked for the microphone (`session.micRequested`); never while the answer is
	`pending`, never for `granted` or `denied`. The permission is read at mount (each time either screen shows the line's place), when the page
	becomes visible, and on the status's `change` event. `refresh` is any value the parent changes when the session may have asked (the capture
	screen passes the take's phase), so the visit's fact is read again. `permission` is bindable, for the capture screen's Start (brief step 1).
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { t, type Language } from '$lib/i18n';
	import type { CaptureSession } from './engine/session';
	import { micLineShows, watchMicPermission, type MicPermission } from './mic-permission';

	let {
		session,
		language,
		place,
		refresh = undefined,
		permission = $bindable<MicPermission>('pending')
	}: {
		session: Pick<CaptureSession, 'micRequested'>;
		language: Language;
		/** Which screen: the readiness screen's lede, or the capture screen's quieter note. */
		place: 'readiness' | 'capture';
		refresh?: unknown;
		permission?: MicPermission;
	} = $props();

	/** Bumped at each answer, so the visit's fact is read again with it. */
	let reads = $state(0);
	onMount(() =>
		watchMicPermission((s) => {
			permission = s;
			reads++;
		})
	);
	const asked = $derived((void refresh, void reads, session.micRequested));
	const shows = $derived(micLineShows(permission, asked));
</script>

{#if shows}<p class="mic-before {place}" data-mic-before>{t('calib.mic.before', language)}</p>{/if}

<style>
	.mic-before {
		margin: 0;
		font-family: var(--font-ui, var(--font-sans));
		color: var(--ink-secondary);
	}
	/* Matches the readiness screen's lede beside it (`CalibrationWizard.svelte`, `.wizard-lede`). */
	.readiness {
		max-width: 30rem;
		font-size: var(--text-3);
		line-height: 1.5;
		text-align: center;
	}
	/* Matches the capture screen's first-time explanation (`VowelCapture.svelte`, `.explain-first`). */
	.capture {
		font-size: var(--text-2);
		line-height: 1.4;
	}
</style>
