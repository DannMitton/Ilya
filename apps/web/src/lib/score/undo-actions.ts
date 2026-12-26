/**
 * undo-actions.ts: Undo and Redo as the Loupe's header draws them (`LoupeHeader.svelte`). Each is there only while there is something to undo or redo.
 */
import { t, type Language } from '$lib/i18n';
import { fillSlots } from '$lib/phrasing';

interface StackAction {
	kind: 'undo' | 'redo';
	/** The word on the button: the sentence without what follows its colon. */
	verb: string;
	/** The button's spoken name, which says what will change. */
	sentence: string;
}

/** The two labels say what each would change; null where there is nothing. */
export function stackActions(
	undoLabel: string | null,
	redoLabel: string | null,
	language: Language,
): StackAction[] {
	const action = (kind: 'undo' | 'redo', clause: string): StackAction => {
		const key = kind === 'undo' ? 'loupe.undo' : 'loupe.redo';
		return {
			kind,
			verb: t(key, language).replace(/[\s:]*%s\s*$/, ''),
			sentence: fillSlots(t(key, language), [clause]),
		};
	};
	const out: StackAction[] = [];
	if (undoLabel !== null) out.push(action('undo', undoLabel));
	if (redoLabel !== null) out.push(action('redo', redoLabel));
	return out;
}
