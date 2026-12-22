/**
 * desk-controls.svelte.ts: CONTROLS beside the page in narrower desktop windows, and hidden when the singer asks.
 *
 * RULED BY DANN 2026-12-22, for 2027b: "yes this evolution in the process does outrank a ruling from September". It replaces his ruling of
 * 2026-09-02 ("no pull, no chevron, no collapsed state"): a desktop singer can hide CONTROLS.
 *
 * The stored key is new. `ilya:drawerCollapsed` is retired and may still hold an old `true` on a singer's device.
 */
import { DESK_PADDING, SHEET_WIDTH, deskDrawerWidth } from './layout';

export const CONTROLS_HIDDEN_KEY = 'ilya:controlsHidden';

/** Room for a scrollbar that takes width (Safari and Firefox with a mouse attached). */
const SCROLLBAR = 20;

export class DeskControls {
	viewWidth = $state(1440);
	hidden = $state(false);

	restore(store: Pick<Storage, 'getItem'>) {
		this.hidden = store.getItem(CONTROLS_HIDDEN_KEY) === 'true';
	}

	/** The singer's own press: the choice is kept on this device. */
	toggle(store: Pick<Storage, 'setItem'>) {
		this.hidden = !this.hidden;
		store.setItem(CONTROLS_HIDDEN_KEY, String(this.hidden));
	}

	/** A link or a word tap needs CONTROLS now. The kept choice does not change. */
	show() {
		this.hidden = false;
	}

	width(wanted: number): number {
		return deskDrawerWidth(this.viewWidth, wanted);
	}

	/** Whether the page may need scaling beside a drawer this wide. `PageFit` measures the real room and never enlarges. */
	fits(drawerWidth: number): boolean {
		return this.viewWidth - (this.hidden ? 0 : drawerWidth) < SHEET_WIDTH + DESK_PADDING * 2 + SCROLLBAR;
	}
}
