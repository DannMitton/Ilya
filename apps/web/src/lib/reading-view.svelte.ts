/**
 * THE PHONE'S VIEW OF TEXT, AND THE SINGER'S CHOICE OF IT (lane 158; Dann 2026-12-15). Kept out of `+page.svelte`, which is at
 * its line ceiling. The rule itself is `readingViewFor` in `reading-aid.ts`; this holds its two pieces of state.
 *
 * On a phone held upright the singer's choice is kept across visits (`READING_VIEW_KEY`). A choice made sideways, or on a
 * tablet, lasts until the device turns again. Leaving TEXT forgets it.
 */
import { READING_VIEW_KEY, readingViewFor, storedReadingView } from './reading-aid';

type View = 'page' | 'aid';

export class ReadingViewChoice {
	remembered = $state<View | null>(null);
	sinceTurn = $state<View | null>(null);
	#heldUpright: boolean | null = null;

	/** Read the stored choice. Storage that throws (private browsing) leaves it unset. */
	restore(store: Pick<Storage, 'getItem'>): void {
		try {
			this.remembered = storedReadingView(store.getItem(READING_VIEW_KEY));
		} catch {
			// localStorage unavailable
		}
	}

	/** The singer chose a view. Upright on a phone it is kept; anywhere else it lasts until the device turns. */
	choose(next: View, upright: boolean, store: Pick<Storage, 'setItem'>): void {
		if (!upright) {
			this.sinceTurn = next;
			return;
		}
		this.remembered = next;
		try {
			store.setItem(READING_VIEW_KEY, next);
		} catch {
			// private browsing: kept for this visit
		}
	}

	/** The view TEXT shows now. Off TEXT, or off the non-desk layout, it is the page. */
	view(onText: boolean, upright: boolean, hasText: boolean): View {
		if (upright !== this.#heldUpright) {
			this.#heldUpright = upright;
			this.sinceTurn = null;
		}
		if (!onText) {
			this.sinceTurn = null;
			return 'page';
		}
		return readingViewFor({ phonePortrait: upright, hasText, remembered: this.remembered, sinceTurn: this.sinceTurn });
	}
}
