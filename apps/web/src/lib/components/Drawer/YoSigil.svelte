<script lang="ts">
	/**
	 * The small ⟨ё⟩ at the foot of a letter's tile in the word card: press it to read a printed ⟨е⟩ as ⟨ё⟩, or back.
	 * Moved out of `InspectorPanel.svelte` in lane 192. It was a span inside the letter's own button, which a keyboard could
	 * not reach and a screen reader does not look into; it stands beside that button now, at the same place on the tile, and
	 * takes the Tab stop after its letter.
	 */
	interface Props {
		/** The letter is read as ⟨ё⟩ now. */
		isYo: boolean;
		/** The singer changed it. */
		toggled: boolean;
		/** Its chooser is open. */
		pending: boolean;
		tabindex: 0 | -1;
		onpress: () => void;
	}

	let { isYo, toggled, pending, tabindex, onpress }: Props = $props();

	/** The letters' toolbar claims Enter and Space for the letter in hand; pressed here, they are this button's. */
	function keep(e: KeyboardEvent) {
		if (e.key === 'Enter' || e.key === ' ') e.stopPropagation();
	}
</script>

<button type="button" class="yo-sigla" class:pending class:toggled class:is-yo={isYo} {tabindex} lang="ru" aria-label={isYo ? 'ё → е' : 'е → ё'} onclick={onpress} onkeydown={keep}><span class="sigil-yo-char">ё</span></button>

<style>
	.yo-sigla {
		position: absolute;
		left: 8px;
		bottom: 5px;
		padding: 0;
		width: 16px;
		height: 16px;
		border-radius: 50%;
		border: 1px solid var(--stone-500);
		background: transparent;
		display: flex;
		align-items: center;
		justify-content: center;
		opacity: 0.25;
		cursor: pointer;
		transition: opacity 150ms ease, background-color 150ms ease, border-color 150ms ease;
		pointer-events: auto;
	}

	.yo-sigla::before { content: ''; position: absolute; inset: -5px; } /* a 24 px target, WCAG 2.5.8 */
	.yo-sigla:hover { opacity: 1; }

	.yo-sigla:focus-visible {
		outline: 2px solid var(--sage-jewel);
		outline-offset: 1px;
		opacity: 1;
	}

	.yo-sigla.pending {
		opacity: 0.8;
		border-color: var(--sage);
	}

	.yo-sigla.is-yo {
		opacity: 0.4;
		background: var(--sage-jewel);
		border-color: var(--sage-jewel);
	}

	.yo-sigla.is-yo .sigil-yo-char {
		color: var(--ink-on-jewel);
	}

	.yo-sigla.is-yo:hover {
		opacity: 1;
	}

	.yo-sigla.toggled {
		opacity: 0.6;
		border-color: var(--sage);
	}

	.sigil-yo-char {
		font-family: var(--font-sans);
		font-size: 9px; /* type: a letter drawn inside a ring, sized by the ring */
		font-weight: 700;
		line-height: 1;
		color: var(--ink-secondary);
	}

	/* A finger's floor, 44 px (lane 201, audit g-4.3): the area covers the foot of the letter's box, which the word card widens to 44 px. */
	@media (pointer: coarse) {
		.yo-sigla { left: 14px; opacity: 0.7; } /* centred in that box; no hover to raise it */
		.yo-sigla::before { inset: auto -15px -6px; height: 44px; }
	}

	/* A finger's floor, 44 px: the foot of the letter's tile, which InspectorPanel widens to 44 px for it. The mark keeps its size. */
	@media (pointer: coarse) {
		.yo-sigla { left: 14px; opacity: 0.7; } /* centred on the wider tile; no hover to raise it */
		.yo-sigla::before { inset: auto -15px -6px; height: 44px; }
	}
</style>
