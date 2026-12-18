<script module lang="ts">
	/**
	 * Unsent words, kept in memory (never in storage) per subject, so a stray Escape or Close loses nothing. A draft
	 * is let go once the singer has copied the report or opened it in their email, and the panel closes.
	 */
	const drafts = new Map<string, string>();
</script>

<script lang="ts">
	/**
	 * THE REPORT PANEL (lane 167, 2026-12-18). Report on a word's card, after an INSIGHTS observation, and in the
	 * GUIDE's privacy statement opens this panel inside Ilya instead of handing a `mailto:` straight to the browser.
	 * Dann's test (2026-12-17): Chrome passed the link to a mail service that demanded an account, and the old body's
	 * instruction line was real text that his typing ran into. Here the box has a TRUE placeholder that disappears
	 * when the singer types, the details sit read-only below it, and there are two ways out:
	 *
	 *   - Open in email: a real `mailto:` link, the singer's words first and then the details, nothing else. The
	 *     panel stays open afterwards, so if the wrong app or none opens, Copy report is still one tap away. It is
	 *     offered only while the encoded link fits `MAX_HREF`; past that a hint points to Copy report.
	 *   - Copy report: the address, the subject, the words, and the details as one plain-text block, for any mail
	 *     the singer uses. If the browser refuses the clipboard, the whole block appears in a read-only box,
	 *     selected, for the singer to copy by hand.
	 *
	 * Order, top to bottom (Dann, 2026-12-18 01:41 UTC): heading; box; screenshot hint; Open in email and Copy report side by
	 * side; then the details in quieter type; the address and the privacy line last.
	 *
	 * Ilya itself sends nothing: both ways leave the sending to the singer's own mail.
	 *
	 * BUILT AS THE WELCOME SHEET IS: a `div role="dialog" aria-modal="true"` moved to `<body>`, NOT a native
	 * `<dialog>` (`app.css` resets `margin: 0`, and `close` does not fire in the in-app browser pane; see
	 * `WelcomeSheet.svelte`). The app behind it is `inert`, focus is trapped, Escape closes it, and focus returns to
	 * the Report control that opened it. The dialog is named by its heading and described by the privacy line.
	 * Focus lands in the writing box on a wide screen; on a phone (under 700 px) it lands on the heading, so the
	 * on-screen keyboard does not rise over the details and buttons before the singer chooses to type.
	 */
	import { tick, untrack } from 'svelte';
	import { t, type Language } from '$lib/i18n';
	import {
		REPORT_ADDRESS,
		reportCopyText,
		reportDetails,
		reportDraftKey,
		reportFitsEmail,
		reportHref,
		type ReportSubject,
	} from '$lib/report';

	interface Props {
		subject: ReportSubject;
		language: Language;
		/** The control that opened the panel; focus returns to it on close. */
		opener?: HTMLElement | null;
		onclose: () => void;
	}

	let { subject, language, opener = null, onclose }: Props = $props();

	const uid = `report-${Math.random().toString(36).slice(2, 9)}`;
	const draftKey = $derived(reportDraftKey(subject));
	let words = $state(untrack(() => drafts.get(reportDraftKey(subject)) ?? ''));
	let status = $state('');
	let copyFallback = $state('');
	let done = $state(false);
	let dialogEl: HTMLElement | undefined = $state();
	let headingEl: HTMLElement | undefined = $state();
	let boxEl: HTMLTextAreaElement | undefined = $state();
	let fallbackEl: HTMLTextAreaElement | undefined = $state();

	const T = (key: string, values: Record<string, string> = {}) =>
		t(key, language).replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? values[k] : m));

	const title = $derived(
		T(subject.kind === 'word' ? 'report.panel.title.word' : subject.kind === 'claim' ? 'report.panel.title.claim' : 'report.panel.title.general'),
	);
	const details = $derived(reportDetails(subject, language));
	/** The address line, split where the address goes, so the address can be its own selectable span. */
	const addressParts = $derived(t('report.panel.address', language).split('{address}'));
	const href = $derived(reportHref(subject, language, words));
	const fits = $derived(reportFitsEmail(subject, language, words));

	$effect(() => {
		drafts.set(draftKey, words);
	});

	function portal(node: HTMLElement) {
		document.body.appendChild(node);
		return { destroy: () => node.remove() };
	}

	/** Nothing behind the panel takes a key or a tap while it stands. */
	$effect(() => {
		const shell = document.querySelector('.app-shell');
		const wasInert = shell?.hasAttribute('inert') ?? false;
		if (!wasInert) shell?.setAttribute('inert', '');
		return () => {
			if (!wasInert) shell?.removeAttribute('inert');
		};
	});

	function close() {
		if (done) drafts.delete(draftKey);
		onclose();
		const back = opener;
		// The app is inert until this component's effects clean up; wait for that flush before moving focus.
		void tick().then(() => setTimeout(() => back?.isConnected && back.focus(), 0));
	}

	/** Focus moves in at open and stays; Escape closes. */
	$effect(() => {
		const focusables = (): HTMLElement[] =>
			dialogEl
				? [...dialogEl.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], textarea, [tabindex]:not([tabindex="-1"])')].filter(
						(el) => el.getClientRects().length > 0,
					)
				: [];
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				e.preventDefault();
				e.stopPropagation();
				close();
				return;
			}
			if (e.key !== 'Tab' || !dialogEl) return;
			const list = focusables();
			if (list.length === 0) return;
			const first = list[0];
			const last = list[list.length - 1];
			const here = document.activeElement;
			const inside = !!here && dialogEl.contains(here);
			if (e.shiftKey && (here === first || !inside || here === headingEl)) {
				e.preventDefault();
				last.focus();
			} else if (!e.shiftKey && (here === last || !inside)) {
				e.preventDefault();
				first.focus();
			}
		};
		const onFocusIn = (e: FocusEvent) => {
			if (dialogEl && e.target instanceof Node && !dialogEl.contains(e.target)) headingEl?.focus();
		};
		window.addEventListener('keydown', onKey, true);
		document.addEventListener('focusin', onFocusIn, true);
		queueMicrotask(() => {
			let narrow = false;
			try {
				narrow = window.matchMedia('(max-width: 699px)').matches;
			} catch {
				narrow = false;
			}
			(narrow ? headingEl : boxEl)?.focus();
		});
		return () => {
			window.removeEventListener('keydown', onKey, true);
			document.removeEventListener('focusin', onFocusIn, true);
		};
	});

	function copyByCommand(text: string): boolean {
		const area = document.createElement('textarea');
		area.value = text;
		area.setAttribute('readonly', '');
		area.style.position = 'fixed';
		area.style.opacity = '0';
		area.style.pointerEvents = 'none';
		dialogEl?.appendChild(area);
		area.select();
		let ok = false;
		try {
			ok = document.execCommand('copy');
		} catch {
			ok = false;
		}
		area.remove();
		return ok;
	}

	async function copy() {
		const text = reportCopyText(subject, language, words);
		let ok = false;
		try {
			if (navigator.clipboard?.writeText) {
				await navigator.clipboard.writeText(text);
				ok = true;
			}
		} catch {
			ok = false;
		}
		if (!ok) ok = copyByCommand(text);
		if (ok) {
			copyFallback = '';
			done = true;
			status = T('report.panel.copied', { address: REPORT_ADDRESS });
		} else {
			copyFallback = text;
			status = T('report.panel.copyFailed');
			await tick();
			fallbackEl?.focus();
			fallbackEl?.select();
		}
	}

	function opened() {
		done = true;
	}
</script>

<div class="report-overlay" use:portal>
	<div
		class="report-scrim"
		role="presentation"
		onclick={(e) => {
			if (e.target === e.currentTarget) close();
		}}
	>
		<div
			bind:this={dialogEl}
			class="report-panel"
			role="dialog"
			aria-modal="true"
			aria-labelledby="{uid}-title"
			aria-describedby="{uid}-privacy"
			data-report-panel={subject.kind}
			lang={language}
		>
			<h2 bind:this={headingEl} id="{uid}-title" class="report-title" tabindex="-1">{title}</h2>

			<label class="report-label" for="{uid}-words">{T('report.panel.label')}</label>
			<textarea
				bind:this={boxEl}
				bind:value={words}
				id="{uid}-words"
				class="report-words"
				rows="4"
				maxlength="5000"
				placeholder={T('report.panel.placeholder')}
				data-report-words
			></textarea>

			<p class="report-shot" data-report-screenshot>{T('report.panel.screenshot')}</p>

			<div class="report-actions">
				{#if fits}
					<a class="report-btn primary" {href} onclick={opened} data-report-send>{T('report.panel.send')}</a>
				{:else}
					<button type="button" class="report-btn primary" disabled aria-describedby="{uid}-long" data-report-send>{T('report.panel.send')}</button>
				{/if}
				<button type="button" class="report-btn" onclick={copy} data-report-copy>{T('report.panel.copy')}</button>
				<button type="button" class="report-btn quiet" onclick={close} data-report-close>{T('report.panel.close')}</button>
			</div>
			{#if !fits}<p id="{uid}-long" class="report-hint">{T('report.panel.tooLong')}</p>{/if}

			<p class="report-status" role="status" aria-live="polite" data-report-status>{status}</p>
			{#if copyFallback}
				<textarea bind:this={fallbackEl} class="report-fallback" readonly rows="8" aria-label={T('report.panel.copy')} data-report-fallback
					>{copyFallback}</textarea
				>
			{/if}

			<p class="report-details-head">{@html T('report.panel.details')}</p>
			<ul class="report-details" data-report-details>
				{#each details as line, i (i)}<li>{line}</li>{/each}
			</ul>

			<p class="report-address">{addressParts[0]}<span class="addr" data-report-address>{REPORT_ADDRESS}</span>{addressParts[1] ?? ''}</p>
			<p id="{uid}-privacy" class="report-privacy">{@html T('report.panel.privacy')}</p>
		</div>
	</div>
</div>

<style>
	.report-overlay {
		position: fixed;
		inset: 0;
		z-index: 9300;
	}

	.report-scrim {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 24px;
		background: rgba(26, 22, 18, 0.38);
	}

	.report-panel {
		box-sizing: border-box;
		width: min(560px, 100%);
		max-height: calc(100dvh - 48px);
		overflow-y: auto;
		background: var(--drawer-bg);
		color: var(--ink-primary);
		border-radius: 10px;
		box-shadow: 0 12px 40px rgba(26, 22, 18, 0.28);
		padding: 22px 24px 20px;
		font-family: var(--font-sans);
		font-size: 15px;
		line-height: 1.45;
		text-align: left;
	}

	.report-title {
		margin: 0 0 14px;
		font-family: var(--font-serif);
		font-size: 1.3rem;
		font-weight: 600;
		line-height: 1.25;
	}

	.report-title:focus {
		outline: none;
	}

	.report-title:focus-visible {
		outline: 2px solid var(--ink-secondary);
		outline-offset: 3px;
		border-radius: 3px;
	}

	.report-label {
		display: block;
		font-weight: 600;
		margin-bottom: 4px;
	}

	.report-words,
	.report-fallback {
		box-sizing: border-box;
		width: 100%;
		min-height: 6.5em;
		resize: vertical;
		padding: 8px 10px;
		border: 1.5px solid var(--stone-500);
		border-radius: 6px;
		background: #fff;
		color: var(--ink-primary);
		/* 16 px keeps iOS Safari from zooming the page when the box takes focus. */
		font: 16px/1.45 var(--font-sans);
	}

	/* The placeholder at the ink hierarchy's caption grey: 5.7:1 on white. */
	.report-words::placeholder {
		color: var(--ink-tertiary);
		opacity: 1;
	}

	.report-words:focus-visible,
	.report-fallback:focus-visible {
		outline: 2px solid var(--ink-secondary);
		outline-offset: 1px;
	}

	.report-shot {
		margin: 6px 0 0;
		font-size: 14px;
		color: var(--ink-secondary);
	}

	/* The details sit below the buttons in quieter type (Dann, 2026-12-18 01:41 UTC). */
	.report-details-head {
		margin: 18px 0 4px;
		font-size: 13px;
		font-weight: 600;
		color: var(--ink-secondary);
	}

	.report-details {
		margin: 0;
		padding: 8px 12px;
		list-style: none;
		background: var(--paper-light);
		border-radius: 6px;
		color: var(--ink-secondary);
		font-size: 13px;
		overflow-wrap: anywhere;
	}

	.report-address {
		margin: 12px 0 0;
		font-size: 13px;
		color: var(--ink-secondary);
	}

	.addr {
		color: var(--ink-primary);
		font-weight: 600;
		user-select: all;
		-webkit-user-select: all;
		overflow-wrap: anywhere;
	}

	.report-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 14px;
	}

	.report-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 44px;
		padding: 0 16px;
		border-radius: 999px;
		border: 1.5px solid var(--ink-primary);
		background: transparent;
		color: var(--ink-primary);
		font: 600 15px/1 var(--font-sans);
		text-decoration: none;
		cursor: pointer;
	}

	.report-btn.primary {
		background: var(--ink-primary);
		color: var(--cream-on-jewel);
	}

	.report-btn.quiet {
		border-color: transparent;
		margin-left: auto;
	}

	.report-btn:disabled {
		opacity: 0.45;
		cursor: not-allowed;
	}

	.report-btn:focus-visible {
		outline: 2px solid var(--ink-secondary);
		outline-offset: 2px;
	}

	.report-hint {
		margin: 8px 0 0;
		font-size: 14px;
		color: var(--ink-secondary);
	}

	.report-status {
		margin: 10px 0 0;
		font-size: 14px;
		font-weight: 600;
		min-height: 1em;
	}

	.report-status:empty {
		margin: 0;
	}

	.report-fallback {
		margin-top: 8px;
		font-size: 14px;
	}

	.report-privacy {
		margin: 14px 0 0;
		font-size: 13px;
		color: var(--ink-secondary);
	}

	/* A phone: a sheet from the bottom edge, full width, scrolling within itself. */
	@media (max-width: 699px) {
		.report-scrim {
			align-items: flex-end;
			padding: 0;
		}

		.report-panel {
			width: 100%;
			max-height: 92dvh;
			border-radius: 14px 14px 0 0;
			padding: 18px 16px calc(16px + env(safe-area-inset-bottom));
		}

		.report-btn.quiet {
			margin-left: 0;
		}
	}

	@media print {
		.report-overlay {
			display: none;
		}
	}
</style>
