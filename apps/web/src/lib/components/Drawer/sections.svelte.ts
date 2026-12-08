/**
 * sections.svelte.ts — THE DRAWER'S ONE RETRACTION MECHANISM.
 *
 * N.65, the drawer's stations, ship B. Dann's ruling of 2026-08-21: "I'd like
 * a retraction chevron applied to every header. Every header begins a section
 * that is retractable and expandable."
 *
 * EXTRACTED, NOT WRITTEN FRESH. `Drawer.svelte` already held this exact shape
 * inline as `expandedSections`, a `Set<string>`, with a `toggleSection(id)`
 * that rebuilt the set rather than mutating it, and it drove Learn and Guide's
 * table of contents. The brief's instruction was "extract it so the drawer has
 * one mechanism, do not write a second," so this file is that code moved out,
 * with the reassign-rather-than-mutate discipline kept: Svelte does not proxy
 * a `Set`, so a fresh set assigned to the field is what makes a reader run.
 *
 * TWO INSTANCES OF ONE MECHANISM, NOT TWO MECHANISMS. The table of contents
 * keeps its own instance, which persists nothing and holds heading ids. The
 * stations take a second, which persists and holds station ids. They are
 * separate state because they are separate things: a remembered table of
 * contents is not what §B.4 asks to remember, and one shared set would have
 * written Learn's open units into the stations' key.
 *
 * THE PERSISTENCE IS IMPERATIVE, NOT AN EFFECT. Every mutation runs through
 * `toggle` and `open`, so the write sits at the two mutation sites and needs
 * no effect context. `SongDocument` reaches the same conclusion for the same
 * reason and its header says so: this repository's vitest runs in the `node`
 * environment, where a `.svelte.ts` module compiles in server mode, `$state`
 * is a plain assignment and `$effect` compiles to nothing. Anything with a
 * decision in it belongs in plain TypeScript, which is why `parseOpenSections`
 * below is a free function and this class holds fields and writes.
 */

/**
 * The one new key of ship B, `ilya:` namespaced like every other key this app
 * writes. It stores a JSON array of station ids.
 */
export const OPEN_STATIONS_KEY = 'ilya:openStations';

/**
 * FIRST RUN: INPUT ALONE. N.115, the path pass.
 *
 * IT WAS `[]`, and the reason it was is gone. Under N.108 the four groups had
 * no open state at all, so "the opening state is the MAP" was satisfied by
 * construction: every band was a name with its contents under it and nothing
 * could be shut. THE BANDS ARE DOORS NOW, ruled by Dann 2026-09-10, so a map
 * with nothing open is a column of four closed doors.
 *
 * The ruling names what opens: "An empty drawer opens Input alone; Piece,
 * Text, and Score markup show their band and nothing under it"
 * (`PRODUCT.md` §The drawer grammar and the path). This array is that
 * sentence, and it is the ONLY place it is written.
 */
export const FIRST_RUN_STATIONS: readonly string[] = ['input'];

/**
 * THE VOICE PANE'S THREE ROWS JOIN NOTATION HERE (N.203 lane 61, Step 1; plan r4 D1, DESK DEFAULT; the voice type row joined in lane 66, Step 3):
 * "Voice type" (its state the type chosen, or "Choose a voice type"; lane 113), "Describe your voice", and "What INSIGHTS shares, and how" open in place, closed on arrival and
 * never stored open, as NOTATION is. The row's state lives in the page's set, so it stays open across a remount of the pane within one page load.
 *
 * NOTATION DOES NOT JOIN THE PERSISTED SET, AND THIS IS DELIBERATE (§B.4).
 * `+page.svelte`'s own comment carries the reason and it is unchanged: "a
 * remembered collapse hides the toggles from a singer who forgot they exist."
 * NOTATION keeps its ruled collapsed-on-arrival default, so it is filtered out
 * on the way to storage and is never read back in. Do not tidy this away.
 */
export const UNPERSISTED_STATIONS: readonly string[] = ['notation', 'voiceType', 'describeVoice', 'insightsShares'];

/**
 * The station ids, which are WIRE VALUES: they are written to `localStorage`
 * and read back on the next visit, so renaming one drops that singer's stored
 * open set back to the first-run default. `destinations.ts` carries the same
 * warning about `ilya:activeTab` for the same reason.
 */
export const STATION_IDS = {
	binder: 'binder',
	notation: 'notation',
	/* N.203 lane 66: the VOICE pane's voice type row, a station of this tier so the pane's three rows open one at a time on a phone.
	   Not `voice`: that id is struck (`migrateOpenStations`). `UNPERSISTED_STATIONS` keeps it from storage. */
	voiceType: 'voiceType',
	/* N.203 lane 61: the VOICE pane's two stations, wire values (`UNPERSISTED_STATIONS` keeps them from storage). */
	describeVoice: 'describeVoice',
	insightsShares: 'insightsShares',
	/* `repertoire` AND `analysis` LEFT FOR `BAND_IDS`, N.201 step 1. Their
	   strings are unchanged; only the tier moved. */
	/* `corrections` IS GONE, N.149, RULED BY DANN 2026-09-20: it moved to
	   the loupe, so a stored `corrections` names no door and
	   `migrateOpenStations` drops it like `text`, with no version bump.
	   `text` IS GONE, N.115 increment 3. RULED BY DANN 2026-09-10 late: the
	   Text fold is deleted, "as a child of Input it adds no value except to
	   bottleneck access to Notation and Analysis." The two stations stand in
	   INPUT under the poem box as the plain stations they always were. A
	   stored `text` now names no door, so `migrateOpenStations` drops it like
	   any other struck id, and no version bump is needed. */
} as const;

/**
 * THE THREE BANDS, N.115 increment 2. They were four, "Piece, Input, Text,
 * Score markup" (ruled 2026-09-10); TEXT folded into INPUT the same night,
 * and increment 3 deleted the fold it folded into, so Notation and Analysis
 * stand in INPUT as stations and no id of TEXT's survives.
 *
 * They are members of THIS set and not of a second one, so one mechanism
 * persists every tier and a band cannot disagree with a station about what
 * "open" means.
 *
 * WIRE VALUES, like `STATION_IDS`, and `piece` is a REUSED one: ship B wrote
 * it for the Piece STATION, which became `metadata` at N.108 and is struck
 * altogether at N.115. Reusing the string is safe only because
 * `OPEN_STATIONS_VERSION` is 3: every set that could carry ship B's meaning is
 * reset before `migrateOpenStations` ever sees it. If that version is ever
 * lowered, this is the line that breaks.
 */
export const BAND_IDS = {
	/* N.201: FIVE BANDS, in the Drawer's order. `repertoire` and `analysis`
	   were stations; their strings are the same wire values, so what changed
	   is the tier, and `OPEN_STATIONS_VERSION` 4 carries a stored set across
	   (see `carryVersion3`). */
	repertoire: 'repertoire',
	piece: 'piece',
	input: 'input',
	analysis: 'analysis',
	scoreMarkup: 'scoreMarkup',
} as const;

/**
 * Which tier an id belongs to. THE PHONE'S "ONE AT A TIME" IS PER TIER.
 *
 * N.115. `exclusive` shuts the other open id when a singer opens one, and a
 * band CONTAINS stations: shutting Piece because the singer opened Repertoire
 * would hide the station they just asked for, one frame after asking. So the
 * rule is applied within a tier, which leaves the 2026-09-02 ruling exactly
 * where it was for stations and gives the bands the same rule among
 * themselves.
 */
const BAND_ID_SET: ReadonlySet<string> = new Set(Object.values(BAND_IDS));

export function isBandId(id: string): boolean {
	return BAND_ID_SET.has(id);
}

/**
 * TWO TIERS AGAIN, N.115 increment 3. Increment 2 added a third, the Text
 * fold, so a phone singer opening Notation would not shut the fold Notation
 * stood in. The fold is deleted, so Notation and Analysis are stations in
 * the station tier like Repertoire and Corrections, and on a phone opening
 * one shuts whichever other station was open, which is the 2026-09-02 rule.
 */
export type Tier = 'band' | 'station';

export function tierOf(id: string): Tier {
	return BAND_ID_SET.has(id) ? 'band' : 'station';
}

/**
 * THE MIGRATION. It was Design's revision 2 §4.4, `piece` to `metadata`,
 * `songs` to `repertoire`, `analysis` to `analysis`; N.115 EMPTIED THE SHIP B
 * HALF OF IT AND THE REASON IS THE VERSION.
 *
 * `OPEN_STATIONS_VERSION` is 3, and `restore` lands every set below 3 on the
 * first-run default without consulting this table. Ship B's ids could only
 * ever arrive in a version 1 value, so `piece`, `songs` and `shiftLyrics` can
 * no longer reach this function from storage at all: their entries would be
 * unreachable code claiming to be a migration. `metadata`, their one surviving
 * destination, is struck as well, because the METADATA station is struck
 * (ruled 2026-09-10) and a map may not point at a door that is gone.
 *
 * WHAT IS LEFT IS THE PART THAT STILL RUNS. A version 3 set holds band ids and
 * station ids, each maps to itself, and anything else is dropped: an id this
 * build does not know cannot name a door a singer can see, and a set carrying
 * one would write it back out again on the next toggle.
 *
 * THE DROPS ARE STILL DROPS, and each was ruled once. `source`: the intake is
 * always open and has no id, so a stored `source` has nothing to become
 * (2026-09-02). `underlay` and `shiftLyrics`: the station moved under the poem
 * field and is a row, not a station (N.114, 2026-09-07). `voice`: a station
 * that cannot close has no open state to store (N.114a, 2026-09-09).
 * `metadata`: the label on the Piece band is struck and collapsing Piece is
 * the collapse (N.115, 2026-09-10). `text`: it named the band until increment
 * 2 and the fold until increment 3, and Dann deleted the fold 2026-09-10
 * late, so nothing it could open is left.
 *
 * A KNOWN ID MAPS TO ITSELF, which is what makes this idempotent. Run it on an
 * already-migrated array and it returns that array, so a browser that has been
 * here once is not rewritten a second time; `restore` below is what decides
 * whether anything is written at all.
 */
const SUCCESSOR: Readonly<Record<string, string>> = {
	...Object.fromEntries(Object.values(STATION_IDS).map((id) => [id, id])),
	...Object.fromEntries(Object.values(BAND_IDS).map((id) => [id, id])),
};

/**
 * Map a stored open set onto the drawer's two tiers.
 *
 * ON A PHONE, ONE SURVIVOR PER TIER. It was one survivor altogether, which was
 * right while every id named a station. N.115 puts BANDS in the same set, and
 * a band contains stations: keeping `['piece']` and dropping `['repertoire']`
 * would reopen Piece onto a station the singer had left open and then closed
 * for them. So the phone keeps the first band and the first station, which is
 * the 2026-09-02 ruling read within each tier and is what makes a reload land
 * a phone where the singer left it.
 *
 * FIRST RATHER THAN LAST, unchanged: the stored array is in the order the ids
 * were added and the first is the one that has been open longest.
 */
export function migrateOpenStations(stored: readonly string[], onPhone: boolean): string[] {
	const out: string[] = [];
	for (const id of stored) {
		const successor = SUCCESSOR[id];
		if (successor === undefined) continue;
		if (out.includes(successor)) continue;
		out.push(successor);
	}
	if (!onPhone) return out;
	/* ONE SURVIVOR PER TIER (`tierOf`). Increment 2 had three tiers while the
	   Text fold existed; increment 3 deleted it, so a phone keeps the first
	   band and the first station, which is what this did before the fold. */
	const kept = new Map<Tier, string>();
	for (const id of out) if (!kept.has(tierOf(id))) kept.set(tierOf(id), id);
	return out.filter((id) => kept.get(tierOf(id)) === id);
}

/**
 * N.201 ARRIVAL: whether REPERTOIRE opens by itself after `restore`. A desk
 * opens it when the library holds two or more songs, so the singer sees the
 * files once and they recede after a pick; a list of one offers no choice,
 * and a phone never opens it (sixteen open rows would push every other band
 * off the raised Drawer). The count is the library pointer's: `songs` is
 * still empty when `restore` runs.
 */
export function repertoireOpensOnArrival(onPhone: boolean, songCount: number): boolean {
	return !onPhone && songCount >= 2;
}

/** Whether two open sets, in order, are the same array. */
function sameOrder(a: readonly string[], b: readonly string[]): boolean {
	return a.length === b.length && a.every((id, i) => id === b[i]);
}

/**
 * THE STORED SHAPE CARRIES ITS OWN VERSION. N.108 increment 1a.
 *
 * Ruled by Dann 2026-09-02 on his walk of `2c1cecf`: the migration "lands
 * every singer on the opening state once: drop the old set, write the empty
 * array, so nothing is open except the intake." His own drawer had come back
 * with Repertoire and Analysis open and pushed the Score markup group off the
 * bottom, which is the defect this closes.
 *
 * WHY A VERSION AND NOT JUST AN EMPTY ARRAY, and this is the whole reason the
 * shape changed. "Once" needs a mark. After increment 1 a returning singer's
 * key already holds NEW ids, `["repertoire","analysis"]`, and a bare array
 * cannot say whether that was written by increment 1 or by the singer's own
 * hand five seconds ago. Reset every boot and no station could ever stay open;
 * reset only sets holding OLD ids and Dann's own drawer is not reset, which is
 * the one case he reported. So the SHAPE is the mark: a bare array is what
 * every build before 1a wrote, and an object is what 1a writes.
 *
 * IT IS STILL ONE KEY AND ONE SAVE SITE. N.27 is open and no second silent
 * save may enter; `#write` below is the same single writer it has always been,
 * and the only thing that changed is the bytes it puts there.
 *
 * AN UNRECOGNISED OR CORRUPT VALUE FALLS BACK AND DOES NOT THROW (§B.4), the
 * pattern N.73 S3 ship two established for `ilya:activeTab` in
 * `restoreSurface`. A corrupt value reads as version 0, so it is reset with
 * everything else rather than being trusted.
 */
export const OPEN_STATIONS_VERSION = 4;

/**
 * THE VERSION 3 TO 4 CARRY, N.201 step 1. It resets nothing.
 *
 * At version 3 `repertoire` and `analysis` were stations, drawn only inside
 * an open band (`piece`, `input`), so a stored id could be invisible. As
 * bands they open by themselves. A version 3 set therefore keeps
 * `repertoire` only if `piece` was stored (the singer saw it open) and
 * `analysis` only if `input` was stored; every other id is kept as it is.
 * Versions below 3 land on the first-run default, as before.
 */
export function carryVersion3(stored: readonly string[]): string[] {
	return stored.filter(
		(id) =>
			(id !== BAND_IDS.repertoire || stored.includes(BAND_IDS.piece)) &&
			(id !== BAND_IDS.analysis || stored.includes(BAND_IDS.input))
	);
}

/* VERSION 3 IS N.115, and it is the same device for the same reason. The MAP
   changed: the four bands became doors and took ids, `metadata` stopped being
   a door at all, and a version 2 set names none of the bands. Read one forward
   unchanged and a returning singer meets four shut bands with nothing under
   them, which is the state Dann's walk of `2c1cecf` called the defect. So
   every set below 3 lands on `FIRST_RUN_STATIONS` once, exactly as every set
   below 2 landed on the empty array once, and the mark is the version rather
   than the shape this time because the shape already carries one. */

/** What a stored value turned out to be. */
export interface StoredOpenSet {
	/**
	 * The version the bytes were written by. 1 for the bare array every build
	 * before N.108 increment 1a wrote; 0 for absent, corrupt or unreadable.
	 */
	version: number;
	/** The ids it carried, empty when there were none to read. */
	open: string[];
}

/**
 * Read a stored value into its version and its ids.
 *
 * An empty array is NOT corrupt. It is a singer who shut everything, and it
 * round-trips as everything shut.
 */
export function readStoredOpenSet(raw: string | null): StoredOpenSet {
	if (raw === null) return { version: 0, open: [] };
	let parsed: unknown;
	try {
		parsed = JSON.parse(raw);
	} catch {
		return { version: 0, open: [] };
	}
	if (Array.isArray(parsed)) {
		if (!parsed.every((id) => typeof id === 'string')) return { version: 0, open: [] };
		return { version: 1, open: parsed as string[] };
	}
	if (parsed !== null && typeof parsed === 'object') {
		const o = parsed as { v?: unknown; open?: unknown };
		const version = typeof o.v === 'number' ? o.v : 0;
		const open = Array.isArray(o.open) && o.open.every((id) => typeof id === 'string')
			? (o.open as string[])
			: [];
		return { version, open };
	}
	return { version: 0, open: [] };
}

/**
 * `parseOpenSections`, KEPT AND NARROWED. It was ship B's whole reader; it is
 * now the array half of `readStoredOpenSet` above, and it survives because the
 * fallback behaviour it documents is a ruling (§B.4) and because a caller that
 * only wants ids should not have to know about versions. Nothing in the tree
 * calls it but the tests that pin that ruling.
 */
export function parseOpenSections(raw: string | null, fallback: readonly string[]): string[] {
	const stored = readStoredOpenSet(raw);
	return stored.version === 0 ? [...fallback] : stored.open;
}

/** What the class needs to know to be either instance. */
interface SectionSetOptions {
	/** Open on construction. The fallback a corrupt stored value lands on. */
	open?: readonly string[];
	/** Where to write. Omit for an instance that remembers nothing. */
	storageKey?: string;
	/** Ids that are held but never written. See `UNPERSISTED_STATIONS`. */
	unpersisted?: readonly string[];
}

/**
 * A set of open section ids. `Drawer.svelte`'s `expandedSections` and
 * `toggleSection`, moved out, with `open` added for the table of contents'
 * two bulk cases and the storage write added for the stations.
 */
export class SectionSet {
	#open = $state(new Set<string>());
	readonly #storageKey: string | null;
	readonly #unpersisted: ReadonlySet<string>;

	/**
	 * ONE OPEN STATION AT A TIME. N.108 increment 1, ruled 2026-09-02: on a
	 * phone "one at a time; opening a second closes the first."
	 *
	 * A FIELD RATHER THAN A CONSTRUCTOR OPTION, because the answer changes
	 * under the singer: a desk rotated, a window narrowed, and `+page.svelte`'s
	 * `checkMobile` is the one owner of the 767 px rule. It sets this on the
	 * same line it sets `isMobile`. The table of contents' instance never
	 * touches it and stays at `false`, which is what it has always done.
	 *
	 * NARROWING DOES NOT CLOSE ANYTHING. A desktop singer with three stations
	 * open who drags the window under 768 keeps all three until the next
	 * toggle, which then leaves one. Closing two of them on a resize would be
	 * the drawer rearranging itself under the hand, which is the thing the
	 * whole item forbids.
	 */
	exclusive = $state(false);

	/* WHAT A RESET LANDS ON. N.115: it was the literal `[]` inside `restore`,
	   which was true only while the opening state was "nothing open". The
	   opening state is `FIRST_RUN_STATIONS` now, the caller already hands it
	   in as `open`, and one file may not hold two opinions about what a fresh
	   drawer looks like. */
	readonly #firstRun: readonly string[];

	constructor(options: SectionSetOptions = {}) {
		this.#open = new Set(options.open ?? []);
		this.#firstRun = options.open ?? [];
		this.#storageKey = options.storageKey ?? null;
		this.#unpersisted = new Set(options.unpersisted ?? []);
	}

	/** Whether the section is open. This is what a chevron and a body read. */
	has(id: string): boolean {
		return this.#open.has(id);
	}

	/**
	 * The singer's own gesture on a header.
	 *
	 * N.108 increment 1 adds ONE branch and nothing else: on a phone, opening
	 * a station closes whatever was open. Ruled 2026-09-02, and it is the
	 * existing 767 px rule, read from `exclusive` rather than measured here so
	 * this file keeps no second opinion about what a phone is.
	 *
	 * THE INTAKE IS NOT COUNTED, because it has no id and is never closed.
	 * Design's revision 2 §4 recorded that reading as its own; the build brief
	 * ruled it by giving the intake no station row.
	 */
	toggle(id: string): void {
		const opening = !this.#open.has(id);
		/* N.115: THE SHUTTING IS PER TIER. Opening a band shuts the other open
		   band and opening a station shuts the other open station; a band does
		   not shut the stations it contains, because those are inside the door
		   the singer just opened. See `isBandId`. Increment 2's third tier, the
		   Text fold, went with the fold at increment 3; see `tierOf`. */
		const next =
			opening && this.exclusive
				? new Set([...this.#open].filter((held) => tierOf(held) !== tierOf(id)))
				: new Set(this.#open);
		if (opening) next.add(id);
		else next.delete(id);
		this.#open = next;
		this.#write();
	}

	/**
	 * N.201 "reveal": open `id` if it is closed, shutting the other open id
	 * of its tier when `exclusive`; do nothing if it is open. A word tap
	 * calls this on ANALYSIS: `toggle` would shut it on the second tap. It
	 * writes through `#write` like every other change.
	 */
	reveal(id: string): void {
		if (!this.#open.has(id)) this.toggle(id);
	}

	/**
	 * N.201 "fold": close `id` if it is open, and do nothing if it is not.
	 * REPERTOIRE folds on a pick and on New song; the fold is here so no open
	 * state is changed outside this file. Writes through `#write`.
	 */
	fold(id: string): void {
		if (!this.#open.has(id)) return;
		const next = new Set(this.#open);
		next.delete(id);
		this.#open = next;
		this.#write();
	}

	/**
	 * Open sections without shutting any. The table of contents' two bulk
	 * cases: a click that opens a heading's parents, and the auto-expand that
	 * follows the active heading. IT RETURNS EARLY WHEN NOTHING CHANGES, which
	 * the auto-expand effect depends on: reassigning an equal set would make
	 * that effect re-run itself.
	 */
	open(ids: readonly string[]): void {
		const next = new Set(this.#open);
		let changed = false;
		for (const id of ids) {
			if (!next.has(id)) {
				next.add(id);
				changed = true;
			}
		}
		if (!changed) return;
		this.#open = next;
		this.#write();
	}

	/**
	 * Take a stored value. The caller reads `localStorage` and hands the raw
	 * string in, so this class is testable without a browser and the boot
	 * sequence stays in `+page.svelte` beside the other restores.
	 *
	 * N.108 increment 1: THE RESTORE IS ALSO THE MIGRATION, and it writes back.
	 * N.108 increment 1a: AND IT RESETS EVERY SINGER ONCE.
	 *
	 * THE TWO BRANCHES, and they are the whole of it:
	 *
	 * - **Anything written before 1a** (a bare array, or bytes this build
	 *   cannot read) lands on the OPENING STATE: nothing open but the intake,
	 *   which is never closed. Ruled by Dann, and it is what his own walk
	 *   asked for. The old ids are not mapped, because the point is not to
	 *   carry them across under new names; it is to land on the map.
	 * - **Anything written by 1a or later** is the singer's own and is kept.
	 *   It still goes through `migrateOpenStations`, which for a set of new
	 *   ids is the identity, and which is kept for exactly the case its own
	 *   comment describes: an id this build does not know is still dropped,
	 *   and a phone still holds one station.
	 *
	 * IT WRITES ONLY WHEN SOMETHING CHANGED, which is what makes "once" true
	 * rather than merely intended: the second boot reads version 2, keeps what
	 * it finds, and writes nothing. Constraint: N.27 is open, so no second
	 * silent save site may enter; this routes through `#write`, the one site
	 * that has always owned this key, and adds none.
	 *
	 * A FIRST-RUN BROWSER IS WRITTEN, and that is a change from increment 1.
	 * It has to be: without the mark, the next boot would read version 0 again
	 * and reset a singer who had opened a station in between.
	 */
	restore(raw: string | null, onPhone = false): void {
		const stored = readStoredOpenSet(raw);
		const next =
			stored.version < 3
				? migrateOpenStations([...this.#firstRun], onPhone)
				: migrateOpenStations(stored.version === 3 ? carryVersion3(stored.open) : stored.open, onPhone);
		this.#open = new Set(next);
		if (stored.version < OPEN_STATIONS_VERSION || !sameOrder(stored.open, next)) this.#write();
	}

	/**
	 * THE ONE SAVE SITE FOR THIS KEY, and N.108 increment 1a changed only the
	 * bytes: the array is wrapped in `{ v, open }` so a later build can tell
	 * what wrote it. See `OPEN_STATIONS_VERSION`.
	 */
	#write(): void {
		if (this.#storageKey === null) return;
		const ids = [...this.#open].filter((id) => !this.#unpersisted.has(id));
		try {
			localStorage.setItem(
				this.#storageKey,
				JSON.stringify({ v: OPEN_STATIONS_VERSION, open: ids })
			);
		} catch {
			// localStorage unavailable. The open set still works for this visit.
		}
	}
}
