<script lang="ts">
	/**
	 * The phone's one control for the drawer: a labelled bar along the bottom edge, 44 px tall, in the same place whether the drawer is up or down
	 * (Dann 2026-09-02). It names what a press brings, and its chevron points the way the drawer will move.
	 *
	 * It stands beside the drawer and before it in the page: the drawer travels off the screen and the bar must stay, and Tab goes from the bar into
	 * the drawer it raised. An upward swipe on the bar raises the drawer. The paper has no such swipe, because it scrolls under a thumb all day.
	 */
	import { t, type Language } from '$lib/i18n';
	import { TAB_NAME_KEY, type TabId } from '$lib/destinations';
	import { drawerSwipe } from './drawer-swipe';

	interface Props {
		raised: boolean;
		language: Language;
		/** The document on the paper, which the bar names while the drawer covers it. */
		activeTab: TabId;
		gesturesBlocked: boolean;
		onpull: () => void;
	}
	let { raised, language, activeTab, gesturesBlocked, onpull }: Props = $props();

	const swipe = drawerSwipe(() => gesturesBlocked, (way) => { if (way === 'up' && !raised) onpull(); });
</script>

<button type="button" class="drawer-pull" onclick={onpull} ontouchstart={swipe.begin} ontouchend={swipe.end} aria-expanded={raised} aria-controls="drawer-body">
	<svg class="pull-chevron" class:up={!raised} aria-hidden="true" width="14" height="9" viewBox="0 0 14 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
		<polyline points="2,2 7,7 12,2" />
	</svg>
	<span class="pull-label caps-label">{raised ? t(TAB_NAME_KEY[activeTab] ?? 'drawer.paper', language) : t('drawer.pull', language)}</span>
</button>

<style>
	/* 44 px on every pointer: the ruled height is also the touch floor. In the groups' own fill, with a hairline above it and no shadow, because
	   nothing in the drawer is lifted. Above the drawer (60), and under the Loupe and its dock (9100) and the update toast (200). */
	.drawer-pull {
		display: none;
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		height: var(--pull-height);
		align-items: center;
		justify-content: center;
		gap: var(--space-8);
		margin: 0;
		padding: 0;
		background: var(--drawer-bg);
		border: none;
		border-top: 1px solid rgba(var(--ink-primary-rgb), 0.1);
		cursor: pointer;
		z-index: 70;
		-webkit-tap-highlight-color: transparent;
		touch-action: manipulation;
	}

	/* The phone's layout; `layout.ts` owns the width. */
	@media (max-width: 1399px) {
		.drawer-pull {
			display: flex;
		}
	}

	.drawer-pull:focus-visible {
		outline: 2px solid var(--ink-primary);
		outline-offset: -2px;
	}

	.pull-label {
		color: var(--ink-secondary);
	}

	/* Drawn pointing down. */
	.pull-chevron {
		flex: none;
		color: var(--ink-secondary);
		transition: transform var(--motion);
	}

	.pull-chevron.up {
		transform: rotate(180deg);
	}

	@media (prefers-reduced-motion: reduce) {
		.pull-chevron {
			transition: none;
		}
	}
</style>
