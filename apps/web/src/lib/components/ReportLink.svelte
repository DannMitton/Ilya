<script lang="ts">
	/**
	 * THE REPORT LINK (feedback channels, 2026-12-09): a quiet `mailto:` link that opens the singer's own mail app with
	 * a filled-in email (`lib/report.ts`). It is a plain link, so nothing is sent until the singer presses Send there.
	 * It never prints.
	 */
	import { t, type Language } from '$lib/i18n';
	import { reportHref, type ReportSubject } from '$lib/report';

	interface Props {
		subject: ReportSubject;
		language: Language;
	}

	let { subject, language }: Props = $props();

	const href = $derived(reportHref(subject, language));
</script>

<a
	class="report-link"
	{href}
	aria-label={t(subject.kind === 'word' ? 'report.aria.word' : 'report.aria.claim', language)}
	data-report={subject.kind}>{t('report.link', language)}</a
>

<style>
	.report-link {
		font-family: var(--font-sans);
		font-size: 11px;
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

	.report-link:focus-visible {
		outline: 2px solid var(--lavender);
		outline-offset: 2px;
		border-radius: 3px;
	}

	@media print {
		.report-link {
			display: none;
		}
	}
</style>
