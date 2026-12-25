<script lang="ts">
	/**
	 * THE REPORT CONTROL (feedback channels, 2026-12-09; lane 167, 2026-12-18). A quiet "Report" control on a word's
	 * card, after each INSIGHTS observation, and in the GUIDE's privacy statement. It used to be a `mailto:` link; it is
	 * now a button that opens the Report panel (`ReportPanel.svelte`), where the singer writes in a box with a true
	 * placeholder and then opens the message in their email or copies it. It never prints.
	 *
	 * `inline` draws it as the running text's own link (the GUIDE's privacy paragraph); otherwise it is the small
	 * grey link of the card and INSIGHTS.
	 */
	import { t, type Language } from '$lib/i18n';
	import type { ReportSubject } from '$lib/report';
	import ReportPanel from './ReportPanel.svelte';

	interface Props {
		subject: ReportSubject;
		language: Language;
		inline?: boolean;
	}

	let { subject, language, inline = false }: Props = $props();

	let open = $state(false);
	let button: HTMLButtonElement | undefined = $state();
	/** The subject as it stood when the panel opened, so a re-render behind the panel cannot change what is reported. */
	let shown: ReportSubject | undefined = $state();

	const label = $derived(
		inline ? undefined : t(subject.kind === 'word' ? 'report.aria.word' : subject.kind === 'claim' ? 'report.aria.claim' : 'report.link', language),
	);
</script>

<button
	bind:this={button}
	type="button"
	class="report-link"
	class:inline
	aria-label={label}
	aria-haspopup="dialog"
	data-report={subject.kind}
	onclick={() => {
		shown = $state.snapshot(subject) as ReportSubject;
		open = true;
	}}>{t('report.link', language)}</button
>

{#if open && shown}
	<ReportPanel subject={shown} {language} opener={button} onclose={() => (open = false)} />
{/if}

<style>
	.report-link {
		appearance: none;
		background: none;
		border: 0;
		padding: 0;
		margin: 0;
		cursor: pointer;
		font-family: var(--font-sans);
		font-size: var(--text-1);
		font-weight: 500;
		letter-spacing: 0.02em;
		color: var(--ink-secondary);
		text-decoration: underline;
		text-underline-offset: 2px;
		white-space: nowrap;
	}

	.report-link:hover {
		color: var(--ink-primary);
	}

	/* In running text it takes the paragraph's own type and the GUIDE's link colour. */
	.report-link.inline {
		font: inherit;
		letter-spacing: inherit;
		color: inherit;
		white-space: normal;
	}

	.report-link:focus-visible {
		outline: 2px solid var(--lavender-ink);
		outline-offset: 2px;
		border-radius: 6px;
	}

	@media print {
		.report-link {
			display: none;
		}
	}
</style>
