<script lang="ts">
	/**
	 * THE REPORT PANEL'S SCREENSHOT (lane 212, 2026-12-25; `lib/report-picture.ts` does the taking). It stands between
	 * the writing box and the buttons, where the line about screenshots stood, and shows one of three things:
	 *
	 *   - a picture taken: the thumbnail, which opens at full size, with Remove and Save beside it;
	 *   - a browser that can take one: what the browser will ask, why, and the button that takes it;
	 *   - any other browser, or a failure: the line about taking a screenshot by hand (Dann, 2026-12-18), and Show my
	 *     page, which clears the panel out of the way until the singer taps, clicks, or presses a key to come back.
	 *     There is no "choose a picture" here on purpose: attaching a screenshot in the email itself takes fewer steps.
	 *
	 * `auto` takes the screenshot as the panel opens, once the singer has allowed one on this browser before.
	 * The picture lives only as long as the panel.
	 */
	import { onMount, tick } from 'svelte';
	import { t, type Language } from '$lib/i18n';
	import { PICTURE_ALLOWED_KEY, canTakePicture, pictureFileName, takePicture, wasCancelled } from '$lib/report-picture';

	interface Props {
		language: Language;
		/** Take the screenshot at open when the singer has allowed one before. */
		auto: boolean;
		/** Whether the message is short enough for Open in email. When it is not, the picture goes as a file. */
		fits: boolean;
		/** The singer took the picture away, so a line that says it was copied no longer stands. */
		onremove: () => void;
		/** The picture, or null. The panel copies it when the singer opens the email. */
		picture: Blob | null;
		/** Whether something stands over the panel: the full-size view, or the singer's clear page. Escape ends that first. */
		large: boolean;
		/** Clears the panel off the page for the one frame, and brings it back. */
		onhide: () => void;
		onshow: () => void;
	}

	let { language, auto, fits, onremove, picture = $bindable(), large = $bindable(), onhide, onshow }: Props = $props();

	const can = canTakePicture(navigator);
	let failed = $state(false);
	let asking = $state(false);
	let url = $state('');
	let fileName = $state('');
	/** The panel is out of the way, so the singer can take a screenshot of the page by hand. */
	let clear = $state(false);
	let gone = false;
	let showEl: HTMLButtonElement | undefined = $state();
	let takeEl: HTMLButtonElement | undefined = $state();
	let thumbEl: HTMLButtonElement | undefined = $state();
	let backEl: HTMLButtonElement | undefined = $state();

	const T = (key: string) => t(key, language);

	function remember(allowed: boolean) {
		try {
			if (allowed) localStorage.setItem(PICTURE_ALLOWED_KEY, '1');
			else localStorage.removeItem(PICTURE_ALLOWED_KEY);
		} catch {
			// Storage refused: the panel explains again next time.
		}
	}

	function allowedBefore(): boolean {
		try {
			return localStorage.getItem(PICTURE_ALLOWED_KEY) === '1';
		} catch {
			return false;
		}
	}

	function drop() {
		if (url) URL.revokeObjectURL(url);
		url = '';
		picture = null;
		large = false;
	}

	async function take(fromButton: boolean) {
		if (asking) return;
		asking = true;
		try {
			const taken = await takePicture(onhide, onshow);
			if (gone) return;
			remember(true);
			fileName = pictureFileName(new Date());
			url = URL.createObjectURL(taken);
			picture = taken;
		} catch (error) {
			remember(false);
			if (!wasCancelled(error)) failed = true;
		} finally {
			asking = false;
		}
		// The pressed button has gone; its place is the thumbnail's now.
		if (fromButton && picture && !gone) {
			await tick();
			thumbEl?.focus();
		}
	}

	async function remove() {
		drop();
		onremove();
		await tick();
		takeEl?.focus();
	}

	async function openLarge() {
		large = true;
		await tick();
		backEl?.focus();
	}

	async function showPage() {
		clear = true;
		large = true;
		onhide();
		await tick();
		backEl?.focus();
	}

	/** Focus returns to the control that opened the view, whether its own button or the panel's Escape closed it. */
	let wasLarge = false;
	$effect(() => {
		if (wasLarge && !large) {
			if (clear) {
				clear = false;
				onshow();
				showEl?.focus();
			} else thumbEl?.focus();
		}
		wasLarge = large;
	});

	onMount(() => {
		if (can && auto && allowedBefore()) void take(false);
		return () => {
			gone = true;
			drop();
		};
	});
</script>

{#if picture}
	<div class="picture" data-report-picture>
		<button bind:this={thumbEl} type="button" class="thumb" aria-label={T('report.picture.enlarge')} onclick={openLarge} data-report-picture-thumb>
			<img src={url} alt="" />
		</button>
		<div class="beside">
			<p>{@html T(fits ? 'report.picture.taken' : 'report.picture.attach')}</p>
			<div class="picture-actions">
				<button type="button" class="text-btn" onclick={remove} data-report-picture-remove>{T('report.picture.remove')}</button>
				<a class="text-btn" href={url} download={fileName} data-report-picture-save>{T('report.picture.save')}</a>
			</div>
		</div>
	</div>
	{#if large}
		<div class="large" data-report-picture-large data-report-over>
			<div class="large-bar">
				<button bind:this={backEl} type="button" class="take" onclick={() => (large = false)}>{T('report.picture.back')}</button>
			</div>
			<!-- svelte-ignore a11y_no_noninteractive_tabindex (a picture larger than the window scrolls by keyboard) -->
			<div class="large-scroll" tabindex="0" role="group" aria-label={T('report.picture.alt')}>
				<img src={url} alt={T('report.picture.alt')} />
			</div>
		</div>
	{/if}
{:else if can && !failed}
	<div class="offer" data-report-picture-offer>
		<p>{@html T('report.picture.offer')}</p>
		<button bind:this={takeEl} type="button" class="take" aria-disabled={asking} onclick={() => take(true)} data-report-picture-take
			>{T('report.picture.take')}</button
		>
	</div>
{:else}
	<p class="by-hand" data-report-screenshot>{T('report.panel.screenshot')}</p>
	<div class="offer">
		<p>{T('report.picture.cover')}</p>
		<button bind:this={showEl} type="button" class="take" onclick={showPage} data-report-show-page>{T('report.picture.showPage')}</button>
	</div>
	{#if clear}
		<div class="clear" data-report-over>
			<button bind:this={backEl} type="button" aria-label={T('report.picture.back')} onclick={() => (large = false)}></button>
		</div>
	{/if}
{/if}

<style>
	p {
		margin: 0;
		font-size: var(--text-2);
		color: var(--ink-secondary);
	}

	.by-hand {
		margin-top: 0.5rem;
	}

	.offer {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin-top: 0.75rem;
	}

	.take {
		flex: none;
		min-height: 44px;
		padding: 0 16px;
		border-radius: 999px;
		border: 1.5px solid var(--ink-primary);
		background: transparent;
		color: var(--ink-primary);
		font: 600 15px/1.2 var(--font-sans);
		cursor: pointer;
	}

	.picture {
		display: flex;
		align-items: flex-start;
		gap: 1rem;
		margin-top: 0.75rem;
	}

	.thumb {
		flex: none;
		width: 168px;
		padding: 0;
		border: 1.5px solid var(--stone-500);
		border-radius: 6px;
		background: var(--control-surface);
		overflow: hidden;
		cursor: zoom-in;
	}

	.thumb img {
		display: block;
		width: 100%;
		height: auto;
		max-height: 126px;
		object-fit: cover;
		object-position: top;
	}

	.picture-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1rem;
	}

	.text-btn {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding: 0;
		border: 0;
		background: none;
		color: var(--ink-primary);
		font: 600 var(--text-2)/1.2 var(--font-sans);
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}

	.take:focus-visible,
	.thumb:focus-visible,
	.text-btn:focus-visible,
	.large-scroll:focus-visible {
		outline: 2px solid var(--ink-secondary);
		outline-offset: 2px;
	}

	.large {
		position: fixed;
		inset: 0;
		z-index: 1;
		display: flex;
		flex-direction: column;
		background: var(--drawer-bg);
	}

	/* The whole window is the way back. The panel around it is already invisible. */
	.clear,
	.clear button {
		position: fixed;
		inset: 0;
		z-index: 1;
		width: 100%;
		height: 100%;
		border: 0;
		background: none;
		cursor: pointer;
	}

	.large-bar {
		flex: none;
		padding: 0.75rem 16px;
		border-bottom: 1px solid var(--stone-300);
	}

	.large-scroll {
		flex: 1;
		min-height: 0;
		overflow: auto;
		padding: 16px;
	}

	.large-scroll:focus-visible {
		outline-offset: -2px;
	}

	.large-scroll img {
		display: block;
		margin: 0 auto;
		max-width: 100%;
		height: auto;
		border: 1px solid var(--stone-300);
	}

	@media (max-width: 699px) {
		.offer {
			flex-direction: column;
			align-items: flex-start;
		}

		.thumb {
			width: 120px;
		}
	}
</style>
