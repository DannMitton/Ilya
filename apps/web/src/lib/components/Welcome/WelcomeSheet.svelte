<script lang="ts">
	/**
	 * THE WELCOME SHEET: what a singer reads before *Ilya* opens for the first time. The design is Dann's, ratified 2026-12-03; the specification is the two
	 * boards in `docs/sessions/welcome-sheet/` (`ilya-welcome-2026-12-03-en.html` and `-fr.html`), and the rulings are in
	 * `docs/sessions/design-system-ilya_r1_2026-12-03.md`.
	 *
	 * BUILT THE WAY THE CARDS ARE: a `<div role="dialog" aria-modal="true">` moved to `<body>` by `use:portal`, and NOT a native `<dialog>`: `app.css` resets
	 * `margin: 0`, which breaks a `showModal()` dialog's centring, and the `close` event does not fire in the in-app browser pane
	 * (`docs/memory/ENVIRONMENT.md`). Two differences from the cards: focus is TRAPPED, and ESCAPE DOES NOTHING (the singer must choose Begin).
	 *
	 * BEFORE ANYTHING ELSE IS USABLE: while it is open the app (`.app-shell`, `+layout.svelte`) is `inert`, so nothing behind the scrim takes a key or
	 * a tap, and the sheet stands over the install banner. It delays neither the dictionary nor the service worker, and it never prints.
	 *
	 * FOCUS lands on the DIALOG ITSELF, and the dialog is its own scroll container, so the arrow keys, Space, Page Down, and End scroll it in a short window.
	 * `aria-describedby` points at the caution, so a screen-reader singer hears it at open and not only the title. Tab order: the pill, then the links in
	 * reading order, then Begin; Shift+Tab from the dialog reaches Begin.
	 *
	 * ON A PHONE (DESK DEFAULT) Begin is drawn above the hairline, so the Canada paragraph is still the lowest text. It stays last in the document, so the tab
	 * order is the same at every width.
	 *
	 * THE VOWEL-SPACE DETAIL is ONE FIXED CROP of *Ilya*'s own chart, as the board holds it. It is NOT computed: no voice exists at a first visit, and a first
	 * screen must not wait on the voice engine. `welcome-sheet-detail.test.ts` holds it to the board, and its colours to the tokens. THE LAST LEG OF THE DASHED
	 * LINE IS DRAWN, NOT MEASURED: the line is the true hull from [i] through [ɛ], [a], and [ɑ], then a leg added so that it does not lead nowhere (Dann,
	 * 2026-12-03, ruling 25). Where each number came from is in `docs/sessions/report-code-welcome-sheet-rebuild_r1_2026-12-04.md`.
	 */
	import { portal } from '$lib/portal';
	import { onMount, tick } from 'svelte';
	import { browser } from '$app/environment';
	import { t, type Language } from '$lib/i18n';
	import { languageSwitch } from '$lib/language-switch';
	import { hasSeenWelcome, markWelcomeSeen } from '$lib/welcome-seen';
	import { LEAVE_MS, SHEET_LEAVE_MS } from './welcome-leave';
	import { SQUIRCLE } from './squircle';

	let { language, onlanguagechange, onbegun }: { language: Language; onlanguagechange: (lang: Language) => void; onbegun?: () => void } = $props();

	const prefersReducedMotion = (): boolean => {
		try {
			return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		} catch {
			return false;
		}
	};

	/** Decided at init, before the first paint, so a first visit never flashes the app and a returning browser never builds the sheet. */
	let open = $state(browser ? !hasSeenWelcome(() => localStorage) : false);
	let leaving = $state(false);
	let sheetEl: HTMLElement | undefined = $state();

	const sw = $derived(languageSwitch(language));
	const T = (key: string) => t(key, language);

	/** Nothing behind the sheet takes a key or a tap while it stands. */
	$effect(() => {
		if (!open) return;
		const shell = document.querySelector('.app-shell');
		shell?.setAttribute('inert', '');
		return () => shell?.removeAttribute('inert');
	});

	/** Focus moves into the sheet and stays; Escape does nothing. */
	$effect(() => {
		if (!open) return;
		const focusables = (): HTMLElement[] =>
			sheetEl
				? [...sheetEl.querySelectorAll<HTMLElement>('button, a[href], [tabindex]:not([tabindex="-1"])')].filter((el) => el.getClientRects().length > 0)
				: [];
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				e.preventDefault();
				e.stopPropagation();
				return;
			}
			if (e.key !== 'Tab' || !sheetEl) return;
			const list = focusables();
			if (list.length === 0) {
				e.preventDefault();
				sheetEl.focus();
				return;
			}
			const first = list[0];
			const last = list[list.length - 1];
			const here = document.activeElement;
			const inside = !!here && sheetEl.contains(here);
			if (e.shiftKey && (here === first || here === sheetEl || !inside)) {
				e.preventDefault();
				last.focus();
			} else if (!e.shiftKey && (here === last || !inside)) {
				e.preventDefault();
				first.focus();
			}
		};
		const onFocusIn = (e: FocusEvent) => {
			if (sheetEl && e.target instanceof Node && !sheetEl.contains(e.target)) sheetEl.focus();
		};
		window.addEventListener('keydown', onKey, true);
		document.addEventListener('focusin', onFocusIn, true);
		// Focus lives on the dialog itself, which is the scroll container, so the keys that scroll work at once.
		queueMicrotask(() => sheetEl?.focus());
		return () => {
			window.removeEventListener('keydown', onKey, true);
			document.removeEventListener('focusin', onFocusIn, true);
		};
	});

	/**
	 * WHERE FOCUS GOES WHEN THE SHEET CLOSES (the desk's review, defect 6; amendment 2026-11-16 item 1): to a real control, never the document. The sheet had
	 * remembered `document.activeElement` at open, which on a first visit is `<body>`, so a keyboard singer who chose Begin was dropped at the top of the page with
	 * nothing focused. Now it is the language pill; failing that, the header's first focusable control, then the app's. NOT the CONTROLS button, which comes first in the header since
	 * 2026-12-22: a second press of Enter would hide CONTROLS on a first visit.
	 */
	function focusFirstControl() {
		const CONTROL = 'button:not([disabled]), a[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
		const shell = document.querySelector('.app-shell');
		(shell?.querySelector<HTMLElement>('header .lang-pill') ?? shell?.querySelector<HTMLElement>(`header ${CONTROL.split(', ').join(', header ')}`) ?? shell?.querySelector<HTMLElement>(CONTROL))?.focus();
	}
	let leaveTimer: ReturnType<typeof setTimeout> | undefined;
	onMount(() => () => {
		if (leaveTimer) clearTimeout(leaveTimer);
	});
	function begin() {
		markWelcomeSeen(() => localStorage);
		const done = async () => {
			open = false;
			// The app is inert until the sheet's effects clean up, so wait for that flush before moving focus.
			await tick();
			focusFirstControl();
			onbegun?.();
		};
		if (prefersReducedMotion()) return done();
		leaving = true;
		leaveTimer = setTimeout(done, LEAVE_MS);
	}
</script>

{#if open}
	<div class="overlay" use:portal>
		<div class="scrim" class:leaving style:--leave="{LEAVE_MS}ms" style:--leave-sheet="{SHEET_LEAVE_MS}ms">
			<div
				bind:this={sheetEl}
				class="sheet squircle-sheet"
				style:corner-shape={SQUIRCLE}
				role="dialog"
				aria-modal="true"
				aria-labelledby="welcome-title"
				aria-describedby="welcome-caution"
				tabindex="-1"
			>
				<div class="stage">
					<svg class="detail" viewBox="300 100 340 250" aria-hidden="true">
					<ellipse cx="372" cy="168.1" rx="82.8" ry="38.6" fill="var(--lavender-jewel)" fill-opacity="0.3" style="mix-blend-mode: multiply"></ellipse>
					<ellipse cx="272" cy="219.9" rx="82.8" ry="61.7" fill="var(--zone-open-e)" fill-opacity="0.24" style="mix-blend-mode: multiply"></ellipse>
					<ellipse cx="365.3" cy="302.1" rx="82.8" ry="38.6" fill="var(--lavender-jewel)" fill-opacity="0.3" style="mix-blend-mode: multiply"></ellipse>
					<ellipse cx="419.9" cy="250.8" rx="82.8" ry="77.2" fill="var(--zone-dark-a)" fill-opacity="0.24" style="mix-blend-mode: multiply"></ellipse>
					<ellipse cx="338.3" cy="264.8" rx="82.8" ry="38.6" fill="var(--lavender-jewel)" fill-opacity="0.3" style="mix-blend-mode: multiply"></ellipse>
					<ellipse cx="536.9" cy="165.9" rx="82.8" ry="69.5" fill="var(--zone-o)" fill-opacity="0.24" style="mix-blend-mode: multiply"></ellipse>
					<ellipse cx="552.4" cy="81" rx="82.8" ry="61.7" fill="var(--zone-u)" fill-opacity="0.24" style="mix-blend-mode: multiply"></ellipse>
					<polyline points="116,92.7 242.2,214.7 389.6,282 447.2,272.5 618.9,156.5" fill="none" stroke="var(--lavender-jewel)" stroke-width="1.19" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="4.17 3.33" opacity="0.85"></polyline>
					<circle cx="389.6" cy="282" r="3.87" fill="var(--lavender-jewel)" stroke="var(--drawer-bg)" stroke-width="0.83"></circle>
					<circle cx="447.2" cy="272.5" r="3.87" fill="var(--lavender-jewel)" stroke="var(--drawer-bg)" stroke-width="0.83"></circle>
					<circle cx="397.2" cy="228.9" r="3.87" fill="var(--lavender-jewel)" stroke="var(--drawer-bg)" stroke-width="0.83"></circle>
					<text x="402.1" y="267" font-size="12.5" fill="var(--ink-primary)" style="paint-order: stroke; stroke: var(--drawer-bg); stroke-width: 1.19px; stroke-linejoin: round">a</text>
					<text x="459.7" y="257.5" font-size="12.5" fill="var(--ink-primary)" style="paint-order: stroke; stroke: var(--drawer-bg); stroke-width: 1.19px; stroke-linejoin: round">ɑ</text>
					<text x="409.7" y="213.9" font-size="12.5" fill="var(--ink-primary)" style="paint-order: stroke; stroke: var(--drawer-bg); stroke-width: 1.19px; stroke-linejoin: round">ʌ</text>
					</svg>

					<button type="button" class="pill" lang={sw.other} onclick={() => onlanguagechange(sw.other)}>{sw.label}</button>

					<div class="copy">
						<p class="mark">Ilya</p>
						<p class="beta">{T('welcome.beta')}</p>
						<h1 id="welcome-title">{T('welcome.title')}</h1>
						<p id="welcome-caution" class="caution">{@html T('welcome.lead')}<br />{T('welcome.caution')}</p>
					</div>

					<div class="foot">
						<p class="credit">{@html T('welcome.credit')}</p>
						<p class="canada">{T('welcome.madeIn')}{@render flag()}<br />{@html T('welcome.licenceShort')}</p>
					</div>

					<button type="button" class="go" onclick={begin}>{T('calib.welcome.beginButton')}</button>
				</div>
			</div>
		</div>
	</div>
{/if}

{#snippet flag()}
	<!-- The flag of Canada, as `footer.attribution`'s and the prototype's: red bars, white field, the leaf. -->
	<svg class="flag" viewBox="0 0 9600 4800" aria-label="Canada" role="img"
		><path fill="#f00" d="m0 0h2400l99 99h4602l99-99h2400v4800h-2400l-99-99h-4602l-99 99H0z" /><path
			fill="#fff"
			d="m2400 0h4800v4800h-4800zm2490 4430-45-863a95 95 0 0 1 111-98l859 151-116-320a65 65 0 0 1 20-73l941-762-212-99a65 65 0 0 1-34-79l186-572-542 115a65 65 0 0 1-73-38l-105-247-423 454a65 65 0 0 1-111-57l204-1052-327 189a65 65 0 0 1-91-27l-332-652-332 652a65 65 0 0 1-91 27l-327-189 204 1052a65 65 0 0 1-111 57l-423-454-105 247a65 65 0 0 1-73 38l-542-115 186 572a65 65 0 0 1-34 79l-212 99 941 762a65 65 0 0 1 20 73l-116 320 859-151a95 95 0 0 1 111 98l-45 863z"
		/></svg
	>
{/snippet}

<style>
	.overlay {
		display: contents;
	}
	/* Over every other first-visit affordance: the install banner is 9000, the cards 9290 and 9300. */
	.scrim {
		position: fixed;
		inset: 0;
		z-index: 9400;
		background: rgba(var(--ink-primary-rgb), 0.36);
		-webkit-backdrop-filter: blur(2px);
		backdrop-filter: blur(2px);
		display: grid;
		place-items: center;
		padding: var(--space-24);
		box-sizing: border-box;
		transition: opacity var(--leave) ease-out;
	}
	/* The board's width, 760, narrower than the shipped 880. A squircle since 2026-12-30 07:13 UTC (Dann's yes, over the square corners of 2026-12-03 20:58); its corner is `.squircle-sheet` in `app.css`. The sheet is its own scroll container. */
	.sheet {
		box-sizing: border-box;
		width: min(100%, 760px);
		max-height: 100%;
		overflow-x: hidden;
		overflow-y: auto;
		background: var(--drawer-bg);
		color: var(--ink-primary);
		font-family: var(--font-sans);
		/* The app's own float shadow (`app.css`, `--float-shadow`): the ratified design names "the app's float shadow" (OPEN.md, the welcome sheet), the desk's amendment of 2026-11-16, item 3. */
		box-shadow: var(--float-shadow);
		transition:
			opacity var(--leave-sheet) ease-out,
			transform var(--leave-sheet) ease-out;
	}
	/* The app's own focus ring, drawn on the dialog at open (DESK DEFAULT, new: see the component comment). Sage jewel,
	   the sheet's own button colour (Dann, 2026-12-13: cobalt belongs to the GUIDE alone); 5.9:1 on the sheet. */
	.sheet:focus-visible {
		outline: 2px solid var(--sage-jewel);
		outline-offset: 2px;
	}
	.leaving.scrim {
		opacity: 0;
		pointer-events: none;
	}
	.leaving .sheet {
		opacity: 0;
		transform: translateY(10px);
	}

	/* The board is 760 by 560. `container-type` lets the detail size itself in `cqw`, so one picture scales with the sheet at every width. */
	.stage {
		position: relative;
		box-sizing: border-box;
		min-height: 560px;
		overflow: hidden;
		container-type: inline-size;
		display: flex;
		flex-direction: column;
	}

	/* Board: left -115, top -95, 571 by 420 at a 760 sheet. 115/760, 95/760, 571/760, 420/760 as container widths. */
	.detail {
		position: absolute;
		left: -15.13158cqw;
		top: -12.5cqw;
		width: 75.13158cqw;
		height: 55.26316cqw;
	}
	/* The three IPA glyphs carry no family in the board and inherit Source Sans 3 from it. */
	.detail text {
		font-family: var(--font-sans);
	}

	/* The language pill: an outlined capsule, an autonym. The board draws no hover state; none is built (NOT ESTABLISHED, brief section 11). */
	.pill {
		position: absolute;
		top: 34px;
		right: 40px;
		font-family: var(--font-sans);
		font-size: var(--text-2);
		line-height: normal;
		color: var(--sage-jewel);
		background: var(--drawer-bg);
		border: 1px solid var(--sage-head);
		border-radius: 999px;
		padding: 10px 18px; /* space: the ratified board */
		cursor: pointer;
		white-space: nowrap;
	}

	@media (pointer: coarse) {
		.pill {
			min-height: 44px;
		}
	}

	.copy {
		margin: 104px 40px 0 auto; /* space: the ratified board */
		width: min(420px, calc(100% - 80px));
		text-align: right;
	}
	.mark {
		margin: 0;
		font-size: var(--display-2);
		line-height: 54px;
		font-weight: 400;
		color: var(--ink-primary);
	}
	/* The public beta's quiet label under the wordmark, in the same grey as the line below it. */
	.beta {
		margin: var(--space-2) 0 0;
		font-size: var(--text-1);
		line-height: 16px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--ink-tertiary);
	}
	h1 {
		margin: 6px 0 0; /* space: the ratified board */
		font-size: var(--text-3);
		line-height: 24px;
		font-weight: 400;
		color: var(--ink-tertiary);
	}
	.caution {
		margin: 26px 0 0 auto; /* space: the ratified board */
		width: min(380px, 100%);
		font-size: var(--text-3);
		line-height: 24px;
		color: var(--ink-primary);
	}
	.sheet :global(em) {
		font-style: italic;
	}

	/* The foot: a hairline across the full measure, two paragraphs set ragged right, and the text stops 150 px clear of Begin rather than wrapping around it.
	   Ragged right, not justified (Dann 2026-12-19): at 11 px in a 530 px measure, with an unbreakable title, justification opened wide word gaps in both languages. */
	.foot {
		position: absolute;
		left: 40px;
		right: 40px;
		bottom: 36px;
		border-top: 1px solid var(--sage-head);
		padding: 18px 150px 0 0; /* space: the ratified board, and clear of Begin */
		font-size: var(--text-1);
		line-height: 17px;
		color: var(--ink-tertiary);
	}
	.foot p {
		margin: 0;
		text-align: left;
	}
	.foot .canada {
		margin-top: 10px; /* space: the ratified board */
	}
	/* The flag sits in the sentence, at the end of the first one (Dann 22:55; his ruling of 22:01). */
	.flag {
		display: inline-block;
		width: 22px;
		height: 11px;
		vertical-align: -1px;
		margin-left: 6px; /* space: the ratified board */
	}
	/* Dann's dissertation title does not break (Dann 22:02). A phone lifts this below the width at which it overflows its measure (brief section 8). */
	.sheet :global(.nowrap) {
		white-space: nowrap;
	}
	.sheet :global(a) {
		color: var(--sage-ink);
		text-decoration-color: var(--sage-head);
		text-underline-offset: 2px;
	}
	.sheet :global(a:hover) {
		color: var(--ink-primary);
	}

	.go {
		position: absolute;
		right: 40px;
		bottom: 36px;
		font-family: var(--font-sans);
		font-size: var(--text-3);
		line-height: normal;
		font-weight: 600;
		color: var(--paper-cream);
		background: var(--sage-jewel);
		border: 0;
		border-radius: 999px;
		padding: 13px 32px; /* space: the ratified board */
		cursor: pointer;
	}
	.go:hover {
		background: var(--sage-ink);
	}
	.go:focus-visible,
	.pill:focus-visible,
	.sheet :global(a):focus-visible {
		outline: 2px solid var(--sage-jewel);
		outline-offset: 2px;
	}

	/* THE PHONE, the desk's (brief section 8). `screen and`, so it never matches paper (`ENVIRONMENT.md`, PRINT). */
	@media screen and (max-width: 700px) {
		.stage {
			min-height: 0;
			padding-bottom: 36px; /* space: the ratified board */
		}
		.pill {
			right: 20px;
		}
		.copy {
			margin-right: var(--space-20);
			width: min(420px, calc(100% - 40px));
		}
		/* Begin above the hairline, flush right; the foot takes the full measure and sits last. */
		.go {
			position: static;
			order: 1;
			align-self: flex-end;
			margin: var(--space-32) var(--space-20) var(--space-24) 0;
		}
		.foot {
			position: static;
			order: 2;
			margin: 0 var(--space-20);
			padding-right: 0;
		}
	}
	/* Dann's title is 234 px wide at 11 px (MEASURED, 2026-12-04, in the English and the French sheet alike: the same string). The foot's measure on a phone is the stage's width less 40 px, so it overflows
	   below a stage of 274 px (a 322 px window); there the title may break rather than cross the margin. His ruling of 22:02 holds above it. The durable form is still NOT ESTABLISHED. */
	@container (max-width: 273px) {
		.sheet :global(.nowrap) {
			white-space: normal;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.scrim,
		.sheet {
			transition: none;
		}
	}
	/* The sheet never prints (`CONTRACT.md` section 8: no control is part of the printed page). */
	@media print {
		.overlay {
			display: none;
		}
	}
</style>
