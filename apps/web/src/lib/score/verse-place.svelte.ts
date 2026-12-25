/**
 * Which verse the singer is correcting (strophic lane B, 2026-12-24).
 *
 * The correction cursor names a NOTATED note, because a pitch or a value belongs
 * to every verse at once. The words do not, so a tap on verse 4's copy of a note
 * keeps its verse here, and every act on words reads `key`: the same note's id in
 * the word line (`word-line.ts`), which is what the placements are stored under.
 *
 * The place outlives a walk: from verse 4's last bar into the refrain, whose words
 * are held once, `key` answers the refrain's own note, and back again verse 4's.
 */
import { derivedId, sourceIdOf } from '@ilya/score-parser';
import { idsOfPlace, placeOf } from './word-line';

const GRACE = /(~[ga]\d+)?$/;

export class VersePlace {
	/** The verse last tapped, by its printed place. */
	place = $state(1);
	readonly #ids: () => readonly string[];
	readonly #known = $derived.by(() => new Set(this.#ids()));

	/** `ids`: the word line's note ids, in sung order. */
	constructor(ids: () => readonly string[]) {
		this.#ids = ids;
	}

	/** Takes an id as the page or the word line names it, keeps its verse, and answers the notated note. */
	take = (id: string): string => {
		const bare = sourceIdOf(id);
		this.place = placeOf(id);
		// A second ending is tapped under its notated id, and its words stand on a later verse's.
		if (this.place === 1 && !this.#known.has(bare)) this.place = placeOf(this.#ids().find((k) => sourceIdOf(k) === bare) ?? '');
		return bare;
	};

	/** The word line's id for a notated note, in the verse being corrected. */
	key = (id: string | null): string | null => {
		if (id === null) return null;
		const own = derivedId(id, this.place);
		return this.place > 1 && this.#known.has(own) ? own : id;
	};

	/** The page's id for a notated note, in the verse being corrected: its copy there, whoever holds its words. */
	pageId = (id: string | null): string | null => (id === null || this.place === 1 ? id : id.replace(GRACE, (g) => `~v${this.place}${g}`));

	/** The word line's ids for the verse `key` stands in, in sung order: the reach of a shift. */
	reach = (key: string | null, ids: readonly string[]): string[] => idsOfPlace(ids, key === null ? 1 : placeOf(key));
}
