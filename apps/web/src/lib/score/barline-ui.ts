/**
 * What the Loupe's Barline cell reads and presses. A singleton the page attaches, as `loupePrint` and `clefUi` are, so a cell
 * two components below the page needs no prop through each. It holds no state of its own: the page lends two functions that
 * read its derived state, so what the cell shows follows the held note as the Rest and Tie cells do.
 */
export interface BarlineUiDeps {
	/** `'add'` where the held note's neighbour is in its bar, `'remove'` where a barline follows it, null where neither is offered. */
	mode(): 'add' | 'remove' | null;
	act(): void;
}

class BarlineUi {
	#deps: BarlineUiDeps | null = null;
	attach(deps: BarlineUiDeps): void {
		this.#deps = deps;
	}
	get mode(): 'add' | 'remove' | null {
		return this.#deps?.mode() ?? null;
	}
	act(): void {
		this.#deps?.act();
	}
}

export const barlineUi = new BarlineUi();
