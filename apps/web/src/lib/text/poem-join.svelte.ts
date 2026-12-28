/**
 * ROW 181 STEP 5. THE JOIN, ON THE PAGE: when it runs, what it writes, how it is undone.
 *
 * `poem-join.ts` decides; this applies, once, and remembers enough to take it back. It is `poem-offer.svelte.ts`'s shape: the
 * state that outlives nothing (session only), the logic here, one `attach` call in `routes/+page.svelte` (`+page.svelte` is at its
 * size ceiling, so that call is made on a line that already existed and no line was added).
 *
 * WHEN. Poem arrives (the library fills it, or she pastes it) or is edited: `poemOffer` calls `schedule()`, and the join runs
 * after the 600 ms pause that Lyrics typing uses (`QUIET_MS`, `+page.svelte`). A scan's Lyrics edits do not start it: NOT BUILT.
 * It runs only for a SONG READ FROM A SCAN (Dann's ruling is titled "JOINING POEM TO LYRICS ON A SCAN", `docs/memory/OPEN.md`):
 * the page's `state()` is null unless the score carries words AND the scan's kept reading is present (`loupePrint.hasScan()`, the
 * reading's bands: a score opened from a MusicXML or MNX file has none, so its Lyrics are never joined to a Poem; integration step 7b), with the dictionary loaded (without
 * it every word fails and every word would be repaired), and not after Revert for the same poem.
 *
 * WHAT. The repairs and fills it applies are one Lyrics edit, sent by the path a typed edit takes (`setLyrics`), so the seats
 * follow by the diff (`score/reseat.ts`). POEM is never written. A run it cannot fill is an offer: nothing is drawn and nothing is
 * changed (Dann 2026-11-04 14:00); the Loupe is its door.
 *
 * UNDO. In memory for the session, like `poemOffer`'s Revert (and for the same reason): the Lyrics before the join. The marks
 * (the dotted underline), the receipt line, and Revert stand only while the Lyrics still have the words the join left, whatever
 * the line breaks; the first edit to those words ends them, which is how a hand edit clears a repaired word's mark.
 *
 * THE SEATING CHECK (integration step 7a, 2026-11-09). `setLyrics` is `TextEntry.setLyrics`, and a paste is
 * transcribed at once (`transcribeVerdict` says `now` where the dictionary has loaded, which `state().ready` requires), so the
 * reseat (`reseatByDiff`) has run when `setLyrics` returns. `#seated` then counts the syllable pairings whose origin word is a
 * word the join wrote. Where that is fewer than the syllables the join wrote, a note was left blank although the receipt would
 * say it was filled (a run whose open notes straddle a `melisma` note passes the count, `poem-join-wire.ts` skips melisma notes,
 * but the reseat puts each slot at the anchor plus one and leaves a slot unseated where that note already holds a pairing,
 * `score/reseat.ts`), so the join is reverted and one console line names the bar. Where the transcription has not caught up
 * (the token map fails) nothing can be counted: the check is skipped and the console line says so.
 *
 * THE SELF-CHECK (Dann 2026-11-04 10:36, item 7). After the plan is made, the pure cross-check applies it and runs the tiers on
 * the result: anything it would repair a second time is a fault, counted and printed, never looped. The line printed on the
 * console is the desk's measure of the join on a real song.
 */
import type { LineData } from '$lib/types';
import type { PairingMap } from '$lib/score/pairings';
import type { BarRange } from '$lib/score/bar-ranges';
import { layOutLikePoem, tokenize } from './poem-compare';
import { lyricsInPoemLines } from './relining';
import { applyProposals, crossCheck, joinPieces, mendStretches, planJoin, type JoinInput, type JoinResult, type JoinRun, type SlotLike } from './poem-join';
import { buildRuns, byFromScan, describeFailure, joinIsWord, slotsFor, tokenMapReport, tokensIn, type RunEvent } from './poem-join-wire';

/** The quiet pause, as Lyrics typing has it. */
export const JOIN_PAUSE_MS = 600;

/** What the page lends: the open song's text, the one Lyrics edit it can make, and the scan's state. */
export interface JoinDeps {
	doc(): { readonly id: string; readonly inputText: string; readonly publishedPoem: string; readonly readOnly: boolean };
	setLyrics(text: string): void;
	/** The scan's state for the join, or null where the song is not a scan whose score carries words. */
	state(): JoinState | null;
	/** The dictionary and the slot count; the page's own by default. */
	isWord?: (word: string) => boolean;
	slotsOf?: (words: readonly string[]) => SlotLike[];
	/** Nothing is printed: the join runs on no page (`score/scan-replay.ts`). */
	silent?: boolean;
}

export interface JoinState {
	/** The score's own words, as the score gave them. */
	scanText: string;
	/** The transcription of the open Lyrics. */
	lines: readonly LineData[];
	events: readonly RunEvent[];
	pairings: PairingMap;
	unreadBars: readonly BarRange[];
	/** The dictionary has loaded. */
	ready: boolean;
}

/** One join as applied: enough to mark it, count it, and take it back. */
interface Applied {
	songId: string;
	/** The Lyrics before the join. */
	before: string;
	/** The folded words of the Lyrics as the join left them, in order: the marks hold while this is still so. */
	key: string;
	/** The tokens the join wrote, with the scan's word where it was a repair. */
	marks: { token: number; was: string }[];
	syllables: number;
	words: number;
}

/** The words of a text, folded and in order, as one string: what stays the same through a change of line breaks. */
export const wordsOnly = (text: string): string => tokenize(text).map((t) => t.folded).filter((f) => f !== '').join('|');

/**
 * The Lyrics after the repairs, in the poem's lines again. The lines were laid out when the poem arrived, from the words as the scan read
 * them (`relining.ts`), and a word the poem did not have then stood on a line of its own: «его» / «зе леные» / «ук. лоны». Repaired, it is
 * the poem's word and belongs on the poem's line. Lines she broke herself stay hers, and only the white space changes, so no token moves.
 */
export function inPoemLines(before: string, after: string, poem: string): string {
	if (before.trim().includes('\n') && layOutLikePoem(before, poem) !== before) return after;
	const line = after.replace(/\s*\n\s*/gu, ' ');
	return lyricsInPoemLines(line, poem, '', line) ?? after;
}

export class PoemJoin {
	#deps: JoinDeps | null = null;
	#timer: ReturnType<typeof setTimeout> | null = null;
	/** Reactive: a view that reads `marks` or `receipt` updates when a join is applied or reverted. */
	#applied = $state<Applied | null>(null);
	#suppressed = new Set<string>();
	#last = '';
	/** The song, poem, and Lyrics a run could not join because the transcription was not there yet: `retry` runs it again. */
	#owed = '';
	/** The last plan, for the Loupe's "Fill from the poem": the runs the count rule refused, with the poem words that stand between their anchors. Null once the Lyrics have moved on. */
	#plan = $state.raw<{ songId: string; lyrics: string; input: JoinInput; result: JoinResult } | null>(null);
	/** The last run's counts, for the console and the tests. */
	lastLine = '';

	attach(deps: JoinDeps): void {
		this.#deps = deps;
	}

	/** Poem arrived or changed: run after the pause. */
	schedule(): void {
		if (!this.#deps) return;
		if (this.#timer !== null) clearTimeout(this.#timer);
		this.#timer = setTimeout(() => {
			this.#timer = null;
			this.run();
		}, JOIN_PAUSE_MS);
	}

	/**
	 * Lyrics have just been transcribed. A join that came too early, before the dictionary or the transcription, runs now;
	 * nothing else does, so an edit to Lyrics still starts no join of its own.
	 */
	retry(): void {
		const doc = this.#deps?.doc();
		if (doc && this.#owed === `${doc.id}|${doc.publishedPoem}|${doc.inputText}`) this.schedule();
	}

	run(): void {
		const deps = this.#deps;
		if (!deps) return;
		const doc = deps.doc();
		const poem = doc.publishedPoem;
		if (doc.readOnly || poem.trim() === '') return;
		const state = deps.state();
		const lyrics = doc.inputText;
		const sig = `${doc.id}|${poem}|${lyrics}`;
		if (!state || sig === this.#last || this.#suppressed.has(`${doc.id}|${poem}`)) return;
		this.#owed = sig;
		if (!state.ready) return;
		const { map, failure } = tokenMapReport(state.lines, lyrics);
		if (!map) {
			this.#say(failure ? describeFailure(failure) : 'the transcription of Lyrics does not line up with its words, so nothing is joined');
			return;
		}
		this.#owed = '';
		this.#last = sig;
		const tokens = tokenize(lyrics);
		const runs = buildRuns(state.events, state.pairings, map, state.unreadBars, tokens.length);
		const mine = this.#applied && this.#applied.songId === doc.id && this.#applied.key === wordsOnly(lyrics) ? new Set(this.#applied.marks.map((m) => m.token)) : new Set<number>();
		const by = byFromScan(lyrics, state.scanText, mine);
		const slotsOf = deps.slotsOf ?? slotsFor;
		// The words the scan read in pieces come first: every tier after them compares word with word.
		const isWord = deps.isWord ?? joinIsWord;
		const pieces = joinPieces({ lyrics, poem, by, slotsOf });
		const place = (index: readonly number[], text: string) => (token: number): number => index[token] ?? (token < 0 ? token : token - index.length + tokenize(text).length);
		const runsMoved = (to: (token: number) => number): JoinRun[] =>
			runs.runs.map((r) => ({ ...r, afterWord: r.afterWord === null ? null : to(r.afterWord), beforeWord: r.beforeWord === null ? null : to(r.beforeWord) }));
		const fromPieces = place(pieces.newIndex, pieces.text);
		const whole = new Map(pieces.joined.map((j) => [j.token, j]));
		const printed = new Map(pieces.newIndex.map((to, from) => [to, from]));
		/** How many syllables of each word have a note now. */
		const notes = new Map<number, number>();
		for (const p of Object.values(state.pairings)) {
			const token = p.kind === 'syllable' ? map.get(`${p.origin.lineIndex}:${p.origin.wordIndex}`) : undefined;
			if (token !== undefined) notes.set(fromPieces(token), (notes.get(fromPieces(token)) ?? 0) + 1);
		}
		const mended = mendStretches({
			notesOf: (i) => notes.get(i) ?? 0,
			lyrics: pieces.text,
			poem,
			by: (i) => (whole.has(i) ? 'poem' : by(printed.get(i) ?? i)),
			slotsOf,
			isWord,
			runs: runsMoved(fromPieces),
		});
		// Both passes as one: the joined words of the first moved to where the second left them.
		const pieced = {
			text: mended.text,
			joined: [...pieces.joined.map((j) => ({ ...j, token: mended.newIndex[j.token] })), ...mended.joined].sort((a, b) => a.token - b.token),
			newIndex: pieces.newIndex.map((i) => mended.newIndex[i]),
		};
		const oldIndex = new Map(pieced.newIndex.map((to, from) => [to, from]));
		const rejoined = new Set(pieced.joined.map((j) => j.token));
		const moved = place(pieced.newIndex, pieced.text);
		const input: JoinInput = {
			lyrics: pieced.text,
			poem,
			by: (i) => (rejoined.has(i) ? 'poem' : by(oldIndex.get(i) ?? i)),
			slotsOf,
			isWord,
			runs: runsMoved(moved),
		};
		const plan = planJoin(input);
		// Each joined word is one more repair: it is written, marked, counted, and reverted as they are.
		plan.proposals.push(...pieced.joined.map((j) => ({ kind: 'repair' as const, lyricsToken: j.token, poemToken: j.poemToken, from: j.was, to: j.to })));
		const applied = applyProposals(input, plan);
		const check = crossCheck(input, plan);
		this.#plan = { songId: doc.id, lyrics, input, result: plan };
		const count = (kind: string): number => plan.proposals.filter((p) => p.kind === kind).length;
		const offers = plan.proposals.filter((p) => p.kind === 'offer');
		const say = `${count('repair')} repaired (${pieced.joined.length} from pieces), ${count('fill')} filled, ${count('keep-composer')} kept as the composer's, ${offers.length} offered (${[...new Set(offers.map((o) => (o.kind === 'offer' ? o.why : '')))].join(', ') || 'none'}), ${runs.runs.length} run(s) of notes with no word, ${runs.unmapped} syllable(s) not placed, ${plan.dropped.repair + plan.dropped.fill} dropped by the one-vowel check, ${check.fault} fault(s) on the second pass`;
		this.#say(say);
		if (applied.text === lyrics || applied.written.length === 0) return;
		const syllables = plan.proposals.reduce((n, p) => n + (p.kind === 'fill' ? p.slots : p.kind === 'repair' ? (deps.slotsOf ?? slotsFor)([p.to]).length : 0), 0);
		const marked = tokensIn(applied.text, applied.written);
		const wasOf = new Map<number, string>();
		const after = tokenize(applied.text);
		for (const w of applied.written) {
			if (w.kind !== 'repair') continue;
			const t = after.findIndex((x) => x.start <= w.start && x.end >= w.end);
			if (t >= 0) wasOf.set(t, w.was);
		}
		const text = inPoemLines(lyrics, applied.text, poem);
		this.#applied = { songId: doc.id, before: lyrics, key: wordsOnly(text), marks: marked.map((token) => ({ token, was: wasOf.get(token) ?? '' })), syllables, words: marked.length };
		this.#last = `${doc.id}|${poem}|${text}`;
		const before = this.#placed();
		deps.setLyrics(text);
		const filled = plan.proposals.reduce((n, p) => n + (p.kind === 'fill' ? p.slots : 0), 0);
		const fills = plan.proposals.flatMap((p) => (p.kind === 'fill' ? [runs.runs.find((r) => r.id === p.run)?.bars] : []));
		this.#checkSeated(text, marked, syllables, `bar${fills.length === 1 ? '' : 's'} ${fills.map((b) => (b ? (b[0] === b[1] ? `${b[0]}` : `${b[0]} to ${b[1]}`) : '?')).join(', ') || 'repairs only'}`, before + filled);
	}

	/** How many syllables have a note now. */
	#placed(): number {
		return Object.values(this.#deps?.state()?.pairings ?? {}).filter((p) => p.kind === 'syllable').length;
	}

	/**
	 * How many syllable pairings now belong to the words `written` (token indices in `lyrics`), or null when the transcription
	 * does not line up with `lyrics` and nothing can be counted. It reads the page's state again, after the reseat has run.
	 */
	#seated(lyrics: string, written: readonly number[]): number | null {
		const state = this.#deps?.state();
		if (!state || !state.ready) return null;
		const { map } = tokenMapReport(state.lines, lyrics);
		if (!map) return null;
		const mine = new Set(written);
		let n = 0;
		for (const p of Object.values(state.pairings)) {
			if (p.kind !== 'syllable') continue;
			const token = map.get(`${p.origin.lineIndex}:${p.origin.wordIndex}`);
			if (token !== undefined && mine.has(token)) n++;
		}
		return n;
	}

	/**
	 * Checks that every syllable the join wrote has a note, after the reseat. WHEN IT FAILS (fewer seated than written) the join
	 * is reverted, as Revert does, and one console line names the bar(s); WHEN IT CANNOT COUNT it keeps the join and says so.
	 * Returns false only where it reverted.
	 */
	#checkSeated(lyrics: string, written: readonly number[], expected: number, where: string, kept = Infinity): boolean {
		const seated = this.#seated(lyrics, written);
		if (seated === null) {
			this.#say(`not checked (${where}): the transcription had not caught up with the Lyrics, so the seats were not counted`);
			return true;
		}
		if (seated >= expected) return true;
		// A piece the scan itself had left without a note is still without one: the song has every seat it had, and the fills'.
		if (this.#placed() >= kept) return true;
		this.revert();
		this.#say(`reverted (${where}): ${expected} syllable(s) written, ${seated} seated, a note was left blank`);
		return false;
	}

	#say(line: string): void {
		this.lastLine = line;
		if (!this.#deps?.silent) console.info(`[Ilya] poem join: ${line}`);
	}

	/** The join as it stands on this song, while the Lyrics are still the words it left; else null. */
	#current(songId: string, lyrics: string): Applied | null {
		const a = this.#applied;
		return a && a.songId === songId && a.key === wordsOnly(lyrics) ? a : null;
	}

	/** The receipt's counts, or null. */
	receipt(songId: string, lyrics: string): { syllables: number; words: number } | null {
		const a = this.#current(songId, lyrics);
		return a ? { syllables: a.syllables, words: a.words } : null;
	}

	/** The written words as ranges in `lyrics` (any line breaks), each with the scan's word where it was a repair. */
	marks(songId: string, lyrics: string): { start: number; end: number; was: string }[] {
		const a = this.#current(songId, lyrics);
		if (!a) return [];
		const tokens = tokenize(lyrics);
		return a.marks.flatMap((m) => (tokens[m.token] ? [{ start: tokens[m.token].start, end: tokens[m.token].end, was: m.was }] : []));
	}

	/**
	 * The run the Loupe's "Fill from the poem" can fill for this bar (a song bar): a run the count rule refused whose anchors are
	 * both words, with the poem words between them (`poemFrom .. poemTo`). Null where there is none, or the Lyrics have changed
	 * since the plan (the join runs again after the pause and makes a new one).
	 */
	fillable(songId: string, lyrics: string, bar: number): { run: JoinRun; afterWord: number; poemFrom: number; poemTo: number } | null {
		const plan = this.#plan;
		if (!plan || plan.songId !== songId || plan.lyrics !== lyrics) return null;
		for (const p of plan.result.proposals) {
			if (p.kind !== 'offer' || !p.run || p.poemFrom === undefined || p.poemTo === undefined || p.why === 'no-poem' || p.why === 'vowel') continue;
			const run = plan.input.runs?.find((r) => r.id === p.run);
			if (run && bar >= run.bars[0] && bar <= run.bars[1] && run.afterWord !== null && run.beforeWord !== null) return { run, afterWord: run.afterWord, poemFrom: p.poemFrom, poemTo: p.poemTo };
		}
		return null;
	}

	/** `fillable` for the open song as it stands now: what the Loupe asks to decide whether to draw its button. */
	canFill(bar: number): boolean {
		const doc = this.#deps?.doc();
		return !!doc && !doc.readOnly && this.fillable(doc.id, doc.inputText, bar) !== null;
	}

	/**
	 * "Fill from the poem" on a bar: ONE tap inserts the poem's words between the run's two paired neighbours into
	 * Lyrics at that place, marked. The existing reseat seats them on the open notes in order (`score/reseat.ts`); words past the
	 * last open note stay in Lyrics unseated, as stage 3 item 5 does, and the bar stays in the banner until she places them. It
	 * applies even where the count rule refused the run: she asked. A run the one-vowel check refused is never offered (`CONTRACT.md` 0.1). The receipt and Revert cover it with the rest of the join.
	 */
	fillBar(bar: number): boolean {
		const deps = this.#deps;
		if (!deps) return false;
		const doc = deps.doc();
		const can = this.fillable(doc.id, doc.inputText, bar);
		const plan = this.#plan;
		if (!can || !plan || doc.readOnly) return false;
		const result: JoinResult = { ...plan.result, proposals: [{ kind: 'fill', run: can.run.id, afterWord: can.afterWord, poemFrom: can.poemFrom, poemTo: can.poemTo, slots: 0 }] };
		const applied = applyProposals(plan.input, result);
		if (applied.text === doc.inputText || applied.written.length === 0) return false;
		const slots = (deps.slotsOf ?? slotsFor)(Array.from({ length: can.poemTo - can.poemFrom + 1 }, (_, k) => plan.result.comparison!.poem[can.poemFrom + k]).filter((t) => t.folded !== '').map((t) => plan.input.poem.slice(t.start, t.end))).length;
		const marked = tokensIn(applied.text, applied.written);
		const earlier = this.#current(doc.id, doc.inputText);
		const shifted = (earlier?.marks ?? []).map((m) => ({ ...m, token: m.token > can.afterWord ? m.token + marked.length : m.token }));
		this.#applied = {
			songId: doc.id,
			before: earlier?.before ?? doc.inputText,
			key: wordsOnly(applied.text),
			marks: [...shifted, ...marked.map((token) => ({ token, was: '' }))].sort((a, b) => a.token - b.token),
			syllables: (earlier?.syllables ?? 0) + slots,
			words: (earlier?.words ?? 0) + marked.length,
		};
		this.#last = `${doc.id}|${doc.publishedPoem}|${applied.text}`;
		this.#plan = null;
		deps.setLyrics(applied.text);
		return this.#checkSeated(applied.text, marked, slots, `bar ${bar}`);
	}

	/** Take the join back: Lyrics as they were before it, no second join for this poem. */
	revert(): void {
		const deps = this.#deps;
		if (!deps) return;
		const doc = deps.doc();
		const a = this.#current(doc.id, doc.inputText);
		if (!a) return;
		this.#suppressed.add(`${doc.id}|${doc.publishedPoem}`);
		this.#applied = null;
		this.#last = `${doc.id}|${doc.publishedPoem}|${a.before}`;
		deps.setLyrics(a.before);
	}
}

export const poemJoin = new PoemJoin();
