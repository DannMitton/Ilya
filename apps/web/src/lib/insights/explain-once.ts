/**
 * EXPLAIN A DEMAND ONCE, IN FULL, THEN POINT BACK TO IT (QUEUE row 130; Dann 2026-10-14 about 14:13, `PRODUCT.md`;
 * re-ruled for the release 2026-12-14). Brief: `insights/row-130/brief-code-insights-explain-once_r2_2026-12-14.md`
 * in the project files, reviewed by Fable (SEND WITH AMENDMENTS, all taken).
 *
 * WHAT. Two note comments make the same demand when they print the same consequence and the same suggestions: the
 * same spoken challenge, and for the resonance and the closed [u] the same vowel (`demandKey`). The first in
 * performance order is the FULL ENTRY: it prints as before, and adds one line naming the later bars ("The same approach
 * serves you again in bars 48, 52, and 86."). Each LATER ENTRY keeps its place, its tag, and its frame sentence
 * (the note's own evidence), and replaces the consequence and the suggestions with one sentence pointing back to the
 * full entry by bar. It cites nothing of its own, so Further reading lists each passage once.
 *
 * Two refinements (Fable's review): a later note whose frame is word for word the full entry's prints no entry of
 * its own and lives only in the full entry's list of bars (`foldIdentical`); and a later note that carries a
 * suggestion its full entry did not print (a leap to another pitch) keeps that suggestion, after the pointer.
 *
 * WHY. The same [u] explained six times over, behind "4 more observations", read as canned (Dann 2026-10-14 03:10).
 * Pure, so the rules have tests.
 */
import { t, type Language } from '$lib/i18n';
import type { NoteComment } from './comments';
import { SUGGESTIONS, renderComments, runsText, type RenderedComment } from './comment-text';
import type { Run } from './comment-sources';

/**
 * The demand a comment makes, or null when it makes none the page explains. The turn's consequence and its
 * suggestions name no vowel (`comment.working.consequence.turn`, `try.closePosture`, `try.mixed`), so every turn is
 * one demand; the resonance and the closed [u] name the vowel, so the vowel is part of their key.
 */
export function demandKey(c: NoteComment): string | null {
	if (c.challenges.includes('turn')) return 'turn';
	if (c.challenges.includes('closedU')) return `closedU|${c.vowel}`;
	if (c.challenges.includes('resonance')) return `resonance|${c.vowel}`;
	return null;
}

export interface ExplainOnceOptions {
	language: Language;
	/** The printed bar of a comment, as its tag names it. */
	barOf: (r: RenderedComment) => string;
	/** The pitch of a comment's note as the page names it. */
	pitchOf: (r: RenderedComment) => string;
	/** A later note whose frame repeats the full entry's prints no entry (DEFAULT on; Fable's amendment 1). */
	foldIdentical?: boolean;
	/** Notes that must keep an entry of their own: item 9's leap sentence joins them (`EventPage.joins`). */
	keep?: ReadonlySet<string>;
}

export interface ExplainedComments {
	shown: RenderedComment[];
	more: RenderedComment[];
	/** Later notes that print no entry: named in their full entry's bars, and still counted where the page counts notes. */
	folded: RenderedComment[];
}

const fill = (s: string, vars: Record<string, string>) => Object.entries(vars).reduce((out, [k, v]) => out.replaceAll(`{${k}}`, v), s);

function joinList(items: readonly string[], language: Language): string {
	if (items.length <= 1) return items.join('');
	if (items.length === 2) return items.join(language === 'fr' ? ' et ' : ' and ');
	return `${items.slice(0, -1).join(', ')}${language === 'fr' ? ' et ' : ', and '}${items[items.length - 1]}`;
}

/** The word that names a bar, and the bar: "bar {bar}", « mesure {bar} ». */
const BAR_REF = /\S+\s\{bar\}/;

/**
 * Lane 151: the pointer sentence as three runs, its middle one the tappable "bar 11" / « mesure 11 », which jumps to
 * the full entry (`observation-jump.ts`). Split at `{bar}` before filling, so a verse tag (« 11 · couplet 2 ») stays
 * whole inside the link. Joined, the runs are the ruled sentence, byte for byte; print draws them as plain text.
 */
export function pointBackRuns(template: string, vars: Record<string, string>, target: string): Run[] {
	const m = BAR_REF.exec(template);
	if (!m) return [{ text: fill(template, vars) }];
	const runs: Run[] = [];
	const before = template.slice(0, m.index);
	const after = template.slice(m.index + m[0].length);
	if (before) runs.push({ text: fill(before, vars) });
	runs.push({ text: fill(m[0], vars), jump: target });
	if (after) runs.push({ text: fill(after, vars) });
	return runs;
}

/** A frame's text without the one-time "(fR1)" gloss. */
const frameText = (r: RenderedComment) => runsText(r.frame).replace(' (fR1)', '');

/** A suggestion as the page prints it, minus its opener: its id, and the pitch where its sentence names one. */
function suggestionKey(id: string, r: RenderedComment, o: ExplainOnceOptions): string {
	return id === 'legato' ? `${id}|${o.pitchOf(r)}` : id;
}

/**
 * The page's comments, explained once. `shown` and `more` are each in performance order, and a demand never sits in
 * both (`selectComments` with `groupBy: demandKey`); the walk still runs over both in page order, so it holds if not.
 */
export function explainOnce(shown: readonly RenderedComment[], more: readonly RenderedComment[], o: ExplainOnceOptions): ExplainedComments {
	const fold = o.foldIdentical !== false;
	const all = [...shown, ...more];
	const fullOf = new Map<string, RenderedComment>();
	const laterBars = new Map<RenderedComment, string[]>();
	const pointer = new Map<RenderedComment, RenderedComment>();
	for (const r of all) {
		const key = demandKey(r.comment);
		if (key === null) continue;
		const full = fullOf.get(key);
		if (!full) {
			fullOf.set(key, r);
			continue;
		}
		pointer.set(r, full);
		const bars = laterBars.get(full) ?? [];
		const bar = o.barOf(r);
		if (!bars.includes(bar)) bars.push(bar);
		laterBars.set(full, bars);
	}

	// A bar named by two entries is not a unique address: the pointer then adds the pitch (Fable's amendment 5).
	const barCount = new Map<string, number>();
	const folded: RenderedComment[] = [];
	const decided = all.map((r) => {
		const full = pointer.get(r);
		if (!full) {
			const bars = laterBars.get(r);
			if (!bars) return { r, kind: 'alone' as const };
			const alsoAt = fill(t(bars.length > 1 ? 'insights.r2.alsoAt.many' : 'insights.r2.alsoAt.one', o.language), { bars: joinList(bars, o.language) });
			return {
				r: { ...r, alsoAt: [{ text: alsoAt }] as Run[] },
				kind: 'full' as const,
			};
		}
		const printed = new Set([...full.visible, ...full.hidden].map((s) => suggestionKey(s.id, full, o)));
		const kept = [...r.visible, ...r.hidden].filter((s) => !printed.has(suggestionKey(s.id, r, o)));
		// The full entry's frame may name "(fR1)" on its first appearance on the page (`renderComments`); that is not evidence.
		const sameFrame = frameText(r) === frameText(full);
		if (fold && sameFrame && kept.length === 0 && !o.keep?.has(r.comment.eventId)) return { r, kind: 'folded' as const, full };
		return { r, kind: 'later' as const, full, kept };
	});
	for (const d of decided) if (d.kind !== 'folded') barCount.set(o.barOf(d.r), (barCount.get(o.barOf(d.r)) ?? 0) + 1);

	const result = decided.map((d) => {
		if (d.kind === 'alone' || d.kind === 'full') return d.r;
		if (d.kind === 'folded') {
			folded.push(d.r);
			return null;
		}
		const fullBar = o.barOf(d.full);
		const pitched = (barCount.get(fullBar) ?? 0) > 1 && o.pitchOf(d.full) !== '';
		const pointBack = pointBackRuns(t(pitched ? 'insights.r2.pointBack.pitched' : 'insights.r2.pointBack', o.language), { bar: fullBar, pitch: o.pitchOf(d.full) }, d.full.comment.eventId);
		// Only the kept suggestions' rows: everything else is cited at the full entry.
		const rows: string[] = [];
		const printedRows: string[] = [];
		for (const k of d.kept) {
			const def = SUGGESTIONS.find((x) => x.id === k.id);
			if (!def) continue;
			for (const id of [def.row, ...def.supportRows]) if (!rows.includes(id)) rows.push(id);
			if (def.cite !== false && !printedRows.includes(def.row)) printedRows.push(def.row);
		}
		const later: RenderedComment = {
			...d.r,
			consequence: [],
			visible: d.kept,
			hidden: [],
			otherApproaches: [],
			rows,
			printedRows,
			pointBack,
		};
		return later;
	});
	const shownOut = result.slice(0, shown.length).filter((r): r is RenderedComment => r !== null);
	const moreOut = result.slice(shown.length).filter((r): r is RenderedComment => r !== null);
	return { shown: shownOut, more: moreOut, folded };
}

/** The pane's one call (`InsightsPane.svelte`): the page's comments rendered and rotated together, as before, then explained once. */
export function renderExplained(
	shown: readonly NoteComment[],
	more: readonly NoteComment[],
	seed: number,
	render: Parameters<typeof renderComments>[2],
	o: ExplainOnceOptions,
): ExplainedComments {
	const rendered = renderComments([...shown, ...more], seed, render);
	return explainOnce(rendered.slice(0, shown.length), rendered.slice(shown.length), o);
}
