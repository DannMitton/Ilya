/**
 * The Corrections panel's tuplet row. The DURATION station is swapped in place for it, and the definition applies live, with
 * no confirm, as every other verb does.
 *
 * One Undo reverses the whole operation. Each nudge applies the definition again from `#base`, the map as it stood before the
 * row was first applied, so ten nudges leave one change on the stack. `#base` is a plain field: nothing draws it.
 */
import type { VocalLineEvent } from '@ilya/score-parser';
import type { CorrectionMap } from './correction';
import { applyTuplet, DEFAULT_TUPLET, tupletRun, unapplyTuplet, type TupletDefinition, type TupletWrite } from './entry';
import type { UndoNote } from './undo-history.svelte';

export interface TupletRowDeps {
	corrections: () => CorrectionMap;
	setCorrections: (next: CorrectionMap) => void;
	/** The line as the page draws it, corrections applied. */
	line: () => readonly VocalLineEvent[];
	selectedEventId: () => string | null;
	inGap: () => boolean;
	pushUndo: (note: UndoNote) => void;
}

export class TupletRow {
	open = $state(false);
	/** The last definition, kept as the session default (Finale's own rule). */
	def = $state<TupletDefinition>({ ...DEFAULT_TUPLET });

	#base: CorrectionMap | null = null;
	/** The entry the base was taken for. */
	#baseId: string | null = null;
	/** The map as the page held it right after the row last wrote. */
	#written: CorrectionMap | null = null;
	/** The row's last write at each entry it was applied from, since it was opened. */
	readonly #writes = new Map<string, TupletWrite>();
	readonly #deps: TupletRowDeps;

	constructor(deps: TupletRowDeps) {
		this.#deps = deps;
	}

	/** Whether the taken entry begins a run the definition's count fits. */
	get fits(): boolean {
		const id = this.#deps.selectedEventId();
		return !this.#deps.inGap() && !!id && tupletRun(this.#deps.line(), id, this.def.actualNotes).length > 0;
	}

	/* Arrow fields so the page can hand them to a component as they are. */

	openRow = (): void => {
		this.open = true;
		this.#forget();
	};

	close = (): void => {
		this.open = false;
		this.#forget();
	};

	#forget(): void {
		this.#base = null;
		this.#baseId = null;
		this.#written = null;
		this.#writes.clear();
	}

	apply = (next: TupletDefinition): void => {
		this.def = next;
		const id = this.#deps.selectedEventId();
		if (!id) return;
		const line = this.#deps.line();
		if (tupletRun(line, id, next.actualNotes).length === 0) return;
		/* A fresh base when the row has none, when the taken entry is not the one
		   the base was for, or when the map is no longer the one the row last
		   wrote (the singer corrected something between, or undid). Otherwise
		   a re-apply would put back a map older than her work. */
		if (this.#base === null || this.#baseId !== id || this.#deps.corrections() !== this.#written) {
			/* Where the row has written at this entry before, the map holds that write, and
			   applying again only overlays: a smaller count would leave the old
			   run's last member on the old count. Take that write back first, a
			   step to another entry and back between them or not (row 207). */
			const wrote = this.#writes.get(id);
			this.#base = wrote ? unapplyTuplet(this.#deps.corrections(), wrote) : this.#deps.corrections();
			this.#baseId = id;
			this.#deps.pushUndo({ kind: 'text', key: 'loupe.undo.tuplet' });
		}
		this.#deps.setCorrections(applyTuplet(this.#base, line, id, next));
		/* Read back, not kept from `next`: the page's store may hand back a
		   proxy of what it was given, and identity is what is compared. */
		this.#written = this.#deps.corrections();
		this.#writes.set(id, { ids: tupletRun(line, id, next.actualNotes).map((e) => e.id), def: next, before: this.#base });
	};
}
