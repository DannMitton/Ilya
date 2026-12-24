<script lang="ts">
	import { t, type Language } from '$lib/i18n';
	import type { TabId } from '$lib/destinations';
	import { languageSwitch } from '$lib/language-switch';

	interface Props {
		language: Language;
		activeTab: TabId;
		onlanguagechange: (lang: Language) => void;
		/** Whether CONTROLS stands beside the page. Undefined in the phone's layout, whose pull is at the foot. */
		controlsShown?: boolean;
		ontogglecontrols?: () => void;
		/* `undoLabel`, `redoLabel`, `onundo`, `onredo` AND `drawerWidth` ARE
		   GONE, N.115 increment 3. RULED BY DANN 2026-09-10 late: "I hate where
		   they are placed." Undo and Redo left this bar for the right end of the
		   SCORE MARKUP band header (`Drawer.svelte`, `bandHead`), and the bar
		   keeps the sigil and the language toggle. `drawerWidth` existed only to
		   stand the pair flush with the drawer's edge (N.114b), so it went with
		   them. */
	}

	let { language, activeTab, onlanguagechange, controlsShown, ontogglecontrols }: Props = $props();

	/* ONE control, and it names the language the singer is NOT in. Ruled by
	   Dann 2026-08-20. The pattern is Canada.ca's, which he adopted for
	   convention and familiarity rather than compliance; he is not bound by
	   it. The pair of aria-pressed spans that stood here was built, never
	   decided.

	   The label is an autonym and is deliberately NOT routed through t():
	   on an English page the word is French and on a French page it is
	   English, so a translated string would say the wrong thing in both.
	   The visible word therefore carries its own `lang` in the template,
	   which is what stops a screen reader pronouncing "Français" with
	   English phonetics. */
	const sw = $derived(languageSwitch(language));
	const other = $derived(sw.other);
	const label = $derived(sw.label);

	/** The word beside the icon, for `NAMING_MS` after CONTROLS goes, and when Ilya opens with it hidden. */
	const NAMING_MS = 4000;
	let naming = $state(false);
	$effect(() => {
		const gone = controlsShown === false; // read once: an effect that read `naming` would restart its own timer
		naming = gone;
		if (!gone) return;
		const timer = setTimeout(() => (naming = false), NAMING_MS);
		return () => clearTimeout(timer);
	});

	function switchLanguage() {
		onlanguagechange(other);
	}
</script>

<header
	class="header-bar"
	class:tab-text={activeTab === 'text'}
	class:tab-learn={activeTab === 'learn'}
	class:tab-guide={activeTab === 'guide'}
	class:tab-markup={activeTab === 'markup'}
	class:tab-insights={activeTab === 'insights'}
>
	<h1 class="sr-only">{t('app.title', language)}</h1>
	<div class="sigil" role="img" aria-label="Ilya">
		<span class="sigil-bracket">[</span><span class="sigil-name">Ilya</span><span class="sigil-bracket">]</span>
	</div>

	<!-- ONE BUTTON, ONE PLACE: the panel and a chevron, white on the band, no pill (form D, Dann 2026-12-22; the chevron is his too).
	     The chevron is the bands' own drawing, turned: it points the way CONTROLS will go. The word is the button's name, and it shows on
	     hover, on keyboard focus, and for a few seconds whenever CONTROLS has gone, so the way back is said once and then stays quiet. -->
	{#if controlsShown !== undefined}
		<button type="button" class="controls-toggle" class:naming aria-expanded={controlsShown} aria-controls="drawer-body" onclick={ontogglecontrols}>
			<svg class="panel" aria-hidden="true" width="20" height="16" viewBox="0 0 20 16" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="1" y="1" width="18" height="14" rx="2.5" /><line x1="7.5" y1="1" x2="7.5" y2="15" /></svg>
			<svg class="chevron" class:shown={controlsShown} aria-hidden="true" width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3,1.5 7,5 3,8.5" /></svg>
			<span class="controls-word">{t('drawer.pull', language)}</span>
		</button>
	{/if}

	<!-- TWO CHILDREN AGAIN, N.115 increment 3: the sigil at the left and the
	     language pill at the right, packed by the header's own
	     `space-between`, which is what the bar drew before N.114a. -->
	<button type="button" class="lang-pill" lang={other} onclick={switchLanguage}>{label}</button>
</header>

<style>
	.header-bar {
		height: 48px;
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 16px;
		border-bottom: none;
		transition: background-color 300ms ease;
	}

	/* ── Tab-responsive background ────────────────────────── */

	/* Each bar sets its band and its family's jewel; the language pill below
	   reads the jewel, so a family's colours are written once. */
	.header-bar.tab-text {
		background: var(--sage);
		--tab-jewel: var(--sage-jewel);
	}

	.header-bar.tab-learn {
		background: var(--ochre);
		--tab-jewel: var(--ochre-jewel);
	}

	.header-bar.tab-guide {
		background: var(--cobalt);
		--tab-jewel: var(--cobalt-jewel);
	}

	/* FOUR destinations, four hues. Ruled by Dann 2026-08-19 during the
	   walk: every distinct working surface carries its own hue. This amends
	   the app-bar half of the 2026-08-18 ruling above, which had folded the
	   Marked score into Studio's sage, and it amends S0 ruling 3. The bar and
	   the desk move together; the desk is --lavender-desk in app.css. The
	   sibling rules below that once keyed to --lavender (the inactive
	   language option and its hover underline) were never changed. */
	.header-bar.tab-markup {
		background: var(--lavender);
		--tab-jewel: var(--lavender-jewel);
	}

	/* N.127 increment 1. Insights' governing colour is dusty rose, ruled by
	   Dann 2026-09-11, so the bar takes rose. Learn carried rose too until
	   stage 4 of the colour story moved it to slate (then umber), 2026-09-14, and lane 136 to ochre, 2026-12-13; Insights
	   keeps rose, and its language chip below keeps rose's values. */
	.header-bar.tab-insights {
		background: var(--rose);
		--tab-jewel: var(--rose-jewel);
	}

	/* ── The sigil: [Ilya] and nothing else (N.202) ───────── */

	.sigil {
		display: inline-flex;
		align-items: baseline;
		gap: 0;
		user-select: none;
	}

	.sigil-bracket {
		font-family: var(--font-mono, 'SF Mono', 'Fira Code', 'Cascadia Code', monospace);
		font-size: 22px;
		color: white;
		font-weight: 400;
	}

	.sigil-name {
		font-family: var(--font-serif);
		font-size: 22px;
		font-style: italic;
		color: white;
		font-weight: 400;
	}

	/* `.head-right`, `.head-pill` AND THE 1400 px ANCHOR THAT STOOD THE PAIR
	   OVER THE DRAWER'S EDGE ARE GONE with the pair, N.115 increment 3. The
	   pill ends, the band-inset padding and the dimmed-when-empty rule they
	   carried were the pair's alone; the pair on the band is drawn only
	   while its stack holds something. */

	/* ── The language pill ───────────────────────────────── */
	/* ONE control. It is a <button> because it changes application state
	   and does not navigate, and its own word is its accessible name, per
	   the Canada.ca pattern and WCAG's label-in-name. No aria-label sits
	   over it and no aria-pressed describes it: with one pill there is no
	   pressed state left to name.

	   The radius and the padding are unchanged from the pair. Spec §3.2,
	   the three radii, "full-round only for toggle knobs and the language
	   pills" (docs/sessions/fable-gui-audit-and-spec_r1_2026-08-18.md),
	   and that shape was ruled rather than chosen here. */

	.lang-pill {
		font-family: var(--font-sans);
		font-size: 13px;
		font-weight: 500;
		color: white;
		border: none;
		cursor: pointer;
		transition: background-color 300ms ease;
		user-select: none;
		line-height: 1;
		padding: 4px 12px;
		border-radius: 9999px;
		white-space: nowrap;
		/* The pill is the family's jewel step, white on it (row 165). Guide alone
		   keeps its hairline. The five values live in app.css. */
		background: var(--tab-jewel);
	}

	.controls-toggle {
		position: relative;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		height: 44px;
		margin: 0 auto 0 12px;
		padding: 0 8px;
		border: none;
		border-radius: 4px;
		background: none;
		color: white;
		cursor: pointer;
	}
	.controls-toggle .chevron.shown {
		transform: scaleX(-1);
	}
	/* The name, beside the icon rather than under it, so it covers nothing. White on the family's jewel. */
	.controls-word {
		position: absolute;
		left: 100%;
		padding: 4px 10px;
		border-radius: 4px;
		background: var(--tab-jewel);
		font-family: var(--font-sans);
		font-size: 13px;
		font-weight: 500;
		line-height: 1;
		letter-spacing: 0.06em;
		white-space: nowrap;
		opacity: 0;
		pointer-events: none;
		transition: opacity 180ms ease-out;
	}
	.controls-toggle.naming .controls-word,
	.controls-toggle:focus-visible .controls-word {
		opacity: 1;
	}
	@media (hover: hover) {
		.controls-toggle:hover .controls-word {
			opacity: 1;
		}
	}
	.controls-toggle:focus-visible {
		outline: 2px solid white;
		outline-offset: -2px; /* inside: the band is 48 px and the button 44 */
	}

	.tab-guide .lang-pill {
		box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.22);
	}

	/* Hover is NOT ruled by the brief and this is the smallest thing that
	   invents nothing. The pair's hover drew an underline in the band's own
	   hue; that colour cannot survive here, because on Guide the chip IS
	   the band and the underline would vanish. So the underline stays and
	   takes the text's own white, which is one declaration for all four and
	   already measured against every chip. */
	/* Lane 148 fix 6: a 44 px tall hit area, invisible, inside the header's own height. */
	.lang-pill {
		position: relative;
	}
	.lang-pill::after {
		content: '';
		position: absolute;
		top: calc(50% - 22px);
		bottom: calc(50% - 22px);
		left: min(0px, calc(50% - 22px));
		right: min(0px, calc(50% - 22px));
	}

	.lang-pill:hover {
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 3px;
	}

	.lang-pill:focus-visible {
		outline: 2px solid white;
		outline-offset: 2px;
	}

	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border-width: 0;
	}
</style>
