<script lang="ts">
	/**
	 * The calibration's frame: it takes the whole drawer, shows one way back at the top, and leaves the drawer as it was.
	 *
	 * It is always in the page and hidden until it is entered, because the wizard inside it publishes the voice the page draws with. A wizard that
	 * was not mounted would leave the page with no voice and its Print button off until the singer opened the calibration once.
	 *
	 * The band names the group the calibration belongs to, VOICE, and the title names the station.
	 */
	import type { Snippet } from 'svelte';
	import { t, type Language } from '$lib/i18n';

	interface Props {
		active: boolean;
		language: Language;
		onexit?: () => void;
		children: Snippet;
	}
	let { active, language, onexit, children }: Props = $props();

	/* It always opens at its top. The scroll is put back on the way OUT, while the box still has its layout: a hidden box keeps its offset, and
	   Chrome restores it after the next entry's first frame, so a write on the way in is lost. */
	let body: HTMLElement | undefined = $state();
	let was = false;
	$effect.pre(() => {
		if (was && !active && body) body.scrollTop = 0;
		was = active;
	});
</script>

<div class="drawer-takeover" class:stowed={!active}>
	<div class="takeover-frame">
		<h2 class="takeover-band caps-label">
			<button type="button" class="takeover-back" onclick={() => onexit?.()}>
				{t('inspector.back', language)}
			</button>
			<span class="band-name">{t('group.scoreMarkup', language)}</span>
		</h2>
		<div class="takeover-body" bind:this={body}>
			<p class="takeover-title caps-label">{t('voice.heading', language)}</p>
			{@render children()}
		</div>
	</div>
</div>

<style>
	/* The groups' own inset, so the frame arrives exactly where they stood, and the desk shows at its corners. */
	.drawer-takeover {
		flex: 1;
		min-width: 0;
		min-height: 0;
		display: flex;
		flex-direction: column;
		padding: var(--drawer-gutter) var(--drawer-gutter) var(--space-12);
	}

	.drawer-takeover.stowed {
		display: none;
	}

	/* One group, grown to fill the drawer. It arrives on the drawer's one motion, as a station's body does. */
	.takeover-frame {
		display: flex;
		flex-direction: column;
		flex: 1;
		min-height: 0;
		background: var(--drawer-bg);
		border-radius: 20px; /* shape: the drawer's surface, 20 px (Dann, 2026-09-02) */
		overflow: hidden;
		animation: drawer-body-in var(--motion) both;
	}

	/* The VOICE group's band and hue, because this is that group's station filling the drawer. */
	.takeover-band {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-12);
		flex: none;
		height: 40px;
		margin: 0;
		padding: 0 var(--space-16);
		background: var(--rose-head);
		color: var(--rose-ink);
		white-space: nowrap;
	}

	.band-name {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	/* Not in the band's capitals, so the band reads as a name and this as a control. The arrow is the string's own. Its height is the band's 40 px:
	   44 would be a target taller than the band. No opacity: at 0.88 the word was 4.06:1 on the rose head. */
	.takeover-back {
		display: inline-flex;
		align-items: center;
		gap: var(--space-8);
		flex: none;
		min-height: 40px;
		padding: 0;
		font-family: var(--font-sans);
		font-size: var(--text-1);
		font-weight: 500;
		letter-spacing: 0.04em;
		text-transform: none;
		color: inherit;
		background: transparent;
		border: none;
		cursor: pointer;
	}

	.takeover-back:hover {
		text-decoration: underline;
	}

	.takeover-back:focus-visible {
		outline: 2px solid currentColor;
		outline-offset: -2px;
	}

	.takeover-body {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		padding: var(--space-4) var(--space-16) var(--space-16);
	}

	.takeover-title {
		margin: 0;
		padding-top: var(--space-12);
		color: var(--ink-tertiary);
	}

	@media (prefers-reduced-motion: reduce) {
		.takeover-frame {
			animation: none;
		}
	}
</style>
