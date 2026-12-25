/**
 * Performance-order unfolding.
 *
 * Computes the sequence of source measures as actually sung, once forward and
 * backward repeats, first/second/N-th endings (voltas), and the da-capo / dal-segno
 * jump family are followed. The output keeps, for every sung measure, its source
 * index and its pass number, so a later stage can attach that pass's own verse text
 * and overlay (per-verse provenance).
 *
 * Source-agnostic by construction: it operates on structural markers, never on raw
 * MusicXML, MNX, or an image, so the same logic serves every ingestion front end,
 * including a future recognised PDF.
 *
 * Endings are modelled as per-measure pass membership (`endingPasses`), not as
 * start/stop edges: a measure carries the passes on which it sounds, and a measure
 * not played on the current pass is skipped. This handles one-bar endings (the same
 * measure opening and closing an ending) and multi-bar endings uniformly.
 *
 * Two layers, deliberately kept separate so increment 1 stays provably correct:
 *   - `unfoldRepeatsAndVoltas`: repeats and voltas, unchanged from increment 1.
 *   - `unfoldWithJumps` (increment 2): the jump family (D.C., D.S., To Coda, Fine),
 *     with simple repeats coexisting. Voltas combined with a jump are FLAGGED, not
 *     guessed, because the interaction is genuinely ambiguous (Sonnet memo, Q4/Q5).
 * `unfold` routes to the second only when a jump marker is present; otherwise the
 * first runs exactly as before.
 *
 * Everything outside the supported scope FLAGS and the caller falls back to
 * as-written order. We never emit a guessed order (the cardinal rule).
 *
 * Modelled on music21's repeat.Expander: linear simulation with a fail-loud result
 * rather than a best guess. Jump semantics are grounded in the reconfirmed Sonnet
 * repeat-unfolding memo (2026-07-16) and read from MusicXML `<sound>` only:
 *   - `dacapo` / `dalsegno` jumps fire the first time through;
 *   - `tocoda` fires on the da-capo / dal-segno return, not the first pass;
 *   - internal repeats are NOT re-taken after a jump (the documented convention);
 *   - `fine` ends the piece on the return.
 * Pass numbering on a return traversal is occurrence-count (a measure's pass is how
 * many times it has been sung so far). This is a JUDGEMENT, not a sourced fact; it is
 * consistent with increment 1 across the no-volta subset, which is all the jump path
 * admits. See the handover for the ruling hook.
 */

import type { Measure } from './types';

/** A measure's structural markers relevant to performance order (source-agnostic). */
export interface MeasureRepeatMarkers {
	/** Forward repeat barline: the start of a repeated span. */
	repeatStart?: boolean;
	/** Backward repeat barline: the end of a repeated span. */
	repeatEnd?: boolean;
	/** Total plays for a backward repeat with no voltas. Default 2. Ignored when voltas govern. */
	repeatTimes?: number;
	/**
	 * Passes on which this measure sounds, when it is inside an ending (volta), e.g.
	 * [1] or [1, 2]. Absent means the measure plays on every pass.
	 */
	endingPasses?: number[];

	// ── Jump family (increment 2), read from MusicXML `<sound>` only ──────────────
	/** This measure is a segno destination; token from `<sound segno>`. */
	segno?: string;
	/** This measure is a coda destination; token from `<sound coda>`. */
	coda?: string;
	/** D.C.: on the first pass, jump to the top. From `<sound dacapo="yes">`. */
	daCapo?: boolean;
	/** D.S.: on the first pass, jump back to the matching segno. Token from `<sound dalsegno>`. */
	dalSegno?: string;
	/** To Coda: on the da-capo / dal-segno return, jump to the matching coda. Token from `<sound tocoda>`. */
	toCoda?: string;
	/** Fine: on the return, the piece ends here. From `<sound fine="yes">`. */
	fine?: boolean;
	/** `<repeat after-jump="yes">`: re-take this repeat on the jump pass. Not supported; flags. */
	repeatAfterJump?: boolean;
	/** A navigation `<sound>` carried `time-only`, overriding default jump timing. Not supported; flags. */
	timeOnly?: boolean;
	/**
	 * A printed jump mark (segno/coda glyph, or "D.C."/"D.S."/"To Coda"/"Fine" words)
	 * with no `<sound>` navigation to make it playable. The parser sets this; the
	 * unfolder flags it rather than guessing (the memo's most likely failure mode).
	 */
	markWithoutSound?: boolean;
}

/** One sung measure in performance order. */
interface UnfoldedMeasure {
	/** 0-based source measure index. */
	source: number;
	/** 1-based pass: which time through the enclosing repeat (or, on a jump return, which sung occurrence). */
	pass: number;
}

/**
 * Why the order could not be computed, so the caller can fall back honestly.
 *   - 'unsupported': a construct this increment does not yet handle (a nested
 *     repeat, a volta combined with a jump, multiple jumps). Our roadmap gap,
 *     not the score's fault.
 *   - 'ambiguous': a malformed or genuinely ambiguous structure a human could fix
 *     by editing the score (a missing jump target, a mark with no playback data).
 */
export interface UnfoldFlag {
	kind: 'unsupported' | 'ambiguous';
	/** Machine tag, e.g. 'nested-repeat', 'volta-with-jump'. */
	code: string;
	/** Human, singer-facing sentence. */
	message: string;
	/** Source measure index where the trouble is, when known. */
	at?: number;
}

export type UnfoldResult =
	| { ok: true; order: UnfoldedMeasure[] }
	| { ok: false; flag: UnfoldFlag };

function flag(kind: UnfoldFlag['kind'], code: string, message: string, at?: number): UnfoldResult {
	return { ok: false, flag: { kind, code, message, at } };
}

/** True when a measure carries any jump-family marker (structured or unstructured). */
function hasAnyJumpMarker(m: MeasureRepeatMarkers): boolean {
	return (
		m.daCapo === true ||
		m.dalSegno !== undefined ||
		m.toCoda !== undefined ||
		m.coda !== undefined ||
		m.segno !== undefined ||
		m.fine === true ||
		m.repeatAfterJump === true ||
		m.timeOnly === true ||
		m.markWithoutSound === true
	);
}

/**
 * Compute performance order. Routes to the jump-aware simulation only when a jump
 * marker is present; otherwise runs the increment-1 repeats-and-voltas engine
 * unchanged. Returns a flag (not a guess) for anything outside scope; the caller
 * then falls back to the written order.
 */
export function unfold(measures: MeasureRepeatMarkers[]): UnfoldResult {
	const n = measures.length;
	if (n === 0) return { ok: true, order: [] };

	let anyJump = false;
	for (let i = 0; i < n; i++) {
		if (hasAnyJumpMarker(measures[i])) {
			anyJump = true;
			break;
		}
	}
	if (!anyJump) return unfoldRepeatsAndVoltas(measures);
	return unfoldWithJumps(measures);
}

/**
 * Increment 1: repeats and voltas, no jumps. Unchanged. Callers reach it through
 * `unfold` when no jump marker is present.
 */
function unfoldRepeatsAndVoltas(measures: MeasureRepeatMarkers[]): UnfoldResult {
	const n = measures.length;
	if (n === 0) return { ok: true, order: [] };

	// Pre-scan for constructs this increment does not handle, and for volta facts.
	let startRepeatCount = 0;
	let hasEndRepeat = false;
	let hasEndings = false;
	let maxEndingPass = 0;
	for (let i = 0; i < n; i++) {
		const m = measures[i];
		if (m.repeatStart) startRepeatCount++;
		if (m.repeatEnd) hasEndRepeat = true;
		if (m.endingPasses && m.endingPasses.length > 0) {
			hasEndings = true;
			for (const p of m.endingPasses) if (p > maxEndingPass) maxEndingPass = p;
		}
	}

	if (hasEndings) {
		// Voltas: this increment supports exactly one explicit repeat span carrying them.
		if (startRepeatCount !== 1) {
			return flag(
				'unsupported',
				'volta-multi-span',
				'This score combines endings with more than one repeat span, which is not yet unfolded.'
			);
		}
		if (!hasEndRepeat) {
			return flag(
				'ambiguous',
				'volta-without-repeat',
				'This score has endings but no repeat barline to govern them.'
			);
		}
		if (maxEndingPass < 2) {
			return flag(
				'ambiguous',
				'ending-pass-degenerate',
				'An ending is marked but no ending plays on a second pass.'
			);
		}
	}

	const order: UnfoldedMeasure[] = [];
	let i = 0;
	let spanStart = 0; // where the active repeat returns to; 0 means the top
	let pass = 1; // current pass of the active span
	let inExplicitSpan = false;
	let steps = 0;
	const maxSteps = n * 64 + 1000; // runaway guard; a real piece never approaches this

	while (i < n) {
		if (++steps > maxSteps) {
			return flag('ambiguous', 'runaway', 'The repeat structure did not resolve to a finite order.', i);
		}
		const m = measures[i];

		// Volta skip: a measure not played on this pass is skipped entirely, including
		// any backward repeat it carries.
		if (m.endingPasses && m.endingPasses.length > 0 && !m.endingPasses.includes(pass)) {
			i++;
			continue;
		}

		// Opening an explicit repeat span. Re-entry via jump-back keeps the same span.
		if (m.repeatStart) {
			if (inExplicitSpan && spanStart !== i) {
				return flag('unsupported', 'nested-repeat', 'Nested repeats are not yet unfolded.', i);
			}
			if (!inExplicitSpan) {
				inExplicitSpan = true;
				spanStart = i;
				pass = 1;
			}
		}

		order.push({ source: i, pass });

		if (m.repeatEnd) {
			const numPasses = hasEndings ? maxEndingPass : m.repeatTimes ?? 2;
			if (pass < numPasses) {
				pass++;
				i = spanStart;
				continue;
			}
			// Span exhausted: leave it and reset the baseline for any later sequential span.
			inExplicitSpan = false;
			spanStart = 0;
			pass = 1;
			i++;
			continue;
		}

		i++;
	}

	return { ok: true, order };
}

/** Resolved, validated facts about the single supported jump in a score. */
interface JumpFacts {
	/** The origin measure index (where D.C./D.S. fires). */
	originIndex: number;
	/** Where the jump returns to: 0 for D.C., the segno index for D.S. */
	destIndex: number;
	/** The measure index carrying the To Coda mark, when this is an al-Coda jump. */
	toCodaIndex?: number;
	/** The coda destination measure index, when this is an al-Coda jump. */
	codaIndex?: number;
	/** The measure index carrying Fine, when this is an al-Fine jump. */
	fineIndex?: number;
}

/** Every reason a jump is not followed, by name: its kind, its code, and the sentence that says so. */
const JUMP_FLAGS = {
	'jump-mark-without-sound': ['ambiguous', 'jump-mark-without-sound', 'This score prints a jump instruction (D.C., D.S., To Coda, or Fine) with no playback data, so its performance order cannot be computed.'],
	'after-jump-unsupported': ['unsupported', 'after-jump-unsupported', 'This score re-takes a repeat after a jump (after-jump), which is not yet unfolded.'],
	'time-only-unsupported': ['unsupported', 'time-only-unsupported', 'This score overrides a jump’s timing (time-only), which is not yet unfolded.'],
	'jump-repeat-collision': ['ambiguous', 'jump-repeat-collision', 'This score places a jump instruction on the same barline as a repeat, so the order of operations is ambiguous.'],
	'volta-with-jump': ['unsupported', 'volta-with-jump', 'This score combines endings (voltas) with a jump, which is not yet unfolded together.'],
	'jump-marker-without-origin': ['ambiguous', 'jump-marker-without-origin', 'This score marks a Coda, To Coda, or Fine but has no Da Capo or Dal Segno to trigger it.'],
	'multiple-jumps': ['unsupported', 'multiple-jumps', 'This score uses more than one Da Capo or Dal Segno, which is not yet unfolded.'],
	'multiple-fine': ['ambiguous', 'multiple-fine', 'This score marks Fine in more than one place, so where it ends is ambiguous.'],
	'segno-missing': ['ambiguous', 'jump-target-missing', 'This score has a Dal Segno but no matching segno sign to return to.'],
	'many-segnos': ['unsupported', 'multiple-targets', 'This score has more than one segno sign, which is not yet unfolded.'],
	'segno-not-named': ['ambiguous', 'jump-target-missing', 'This score’s Dal Segno names a segno sign that is not present.'],
	'segno-after-dalsegno': ['ambiguous', 'segno-after-dalsegno', 'This score’s segno sign is not before its Dal Segno, so the jump cannot be followed.'],
	'many-codas': ['unsupported', 'multiple-targets', 'This score has more than one Coda or To Coda, which is not yet unfolded.'],
	'coda-missing': ['ambiguous', 'jump-target-missing', 'This score has a To Coda or a Coda but not both, so the coda jump cannot be followed.'],
	'coda-not-named': ['ambiguous', 'jump-target-missing', 'This score’s To Coda names a Coda sign that is not present.'],
	'coda-before-tocoda': ['ambiguous', 'coda-before-tocoda', 'This score’s Coda sign is not after its To Coda, so the coda jump cannot be followed.'],
	'fine-and-coda': ['ambiguous', 'fine-and-coda', 'This score marks both Fine and a Coda for one jump, so its ending is ambiguous.'],
} as const satisfies Record<string, readonly [UnfoldFlag['kind'], string, string]>;

type JumpRefusal = { flag: UnfoldFlag };

function refuse(reason: keyof typeof JUMP_FLAGS, at?: number): JumpRefusal {
	const [kind, code, message] = JUMP_FLAGS[reason];
	return { flag: { kind, code, message, ...(at !== undefined ? { at } : {}) } };
}

/** A sign with the token that ties it to its jump. */
interface Sign {
	index: number;
	token: string;
}

/** Where every jump, sign, and ending stands in the score. */
interface JumpMarks {
	daCapo: number[];
	dalSegno: Sign[];
	segno: Sign[];
	coda: Sign[];
	toCoda: Sign[];
	fine: number[];
	hasVolta: boolean;
}

/** Collect the marks, or say which bar carries one that cannot be followed. */
function collectJumpMarks(measures: MeasureRepeatMarkers[]): JumpRefusal | { marks: JumpMarks } {
	const marks: JumpMarks = { daCapo: [], dalSegno: [], segno: [], coda: [], toCoda: [], fine: [], hasVolta: false };
	for (const [i, m] of measures.entries()) {
		// A printed jump mark with no playback data: honest ambiguity, not a guess.
		if (m.markWithoutSound) return refuse('jump-mark-without-sound', i);
		if (m.repeatAfterJump) return refuse('after-jump-unsupported', i);
		if (m.timeOnly) return refuse('time-only-unsupported', i);
		// A jump control sharing a barline with a repeat barline: order of operations is
		// genuinely underspecified (the memo's flagged unresolved case).
		const controls = m.daCapo || m.dalSegno !== undefined || m.toCoda !== undefined || m.fine;
		if (controls && (m.repeatStart || m.repeatEnd)) return refuse('jump-repeat-collision', i);

		if (m.endingPasses?.length) marks.hasVolta = true;
		if (m.daCapo) marks.daCapo.push(i);
		if (m.fine) marks.fine.push(i);
		for (const sign of ['dalSegno', 'segno', 'coda', 'toCoda'] as const) {
			const token = m[sign];
			if (token !== undefined) marks[sign].push({ index: i, token });
		}
	}
	return { marks };
}

/** The bar a Dal Segno returns to: exactly one matching segno, before it. */
function segnoTarget(origin: Sign, segnos: Sign[]): JumpRefusal | { destIndex: number } {
	if (segnos.length === 0) return refuse('segno-missing', origin.index);
	if (segnos.length > 1) return refuse('many-segnos');
	const [segno] = segnos;
	if (segno.token !== origin.token) return refuse('segno-not-named', origin.index);
	if (segno.index >= origin.index) return refuse('segno-after-dalsegno', origin.index);
	return { destIndex: segno.index };
}

/** Coda family: To Coda and Coda must appear together and match, or neither appear. */
function codaPair(toCodas: Sign[], codas: Sign[]): JumpRefusal | { toCodaIndex?: number; codaIndex?: number } {
	if (toCodas.length === 0 && codas.length === 0) return {};
	if (toCodas.length > 1 || codas.length > 1) return refuse('many-codas');
	if (toCodas.length !== codas.length) return refuse('coda-missing');
	const [from] = toCodas;
	const [to] = codas;
	if (from.token !== to.token) return refuse('coda-not-named', from.index);
	if (to.index <= from.index) return refuse('coda-before-tocoda', from.index);
	return { toCodaIndex: from.index, codaIndex: to.index };
}

/**
 * Validate that a jump-bearing score falls inside increment 2's supported scope, and
 * resolve the single jump's facts. Returns a flag for anything outside scope (never a
 * guess), or `{ facts }` for the supported case, or `{ noJumpEffect: true }` when the
 * only jump marker is inert (a lone segno destination with no D.S. to reach it).
 */
function validateJumpScope(measures: MeasureRepeatMarkers[]): JumpRefusal | { facts: JumpFacts } | { noJumpEffect: true } {
	const found = collectJumpMarks(measures);
	if ('flag' in found) return found;
	const { daCapo, dalSegno, segno, coda, toCoda, fine, hasVolta } = found.marks;

	// Voltas combined with any jump: flagged, not guessed (interaction is ambiguous).
	if (hasVolta) return refuse('volta-with-jump');
	const origins = daCapo.length + dalSegno.length;
	if (origins === 0) {
		// No D.C./D.S. origin. To Coda, Coda, or Fine markers with nothing to trigger
		// them are malformed; a lone segno destination is inert.
		return toCoda.length || coda.length || fine.length ? refuse('jump-marker-without-origin') : { noJumpEffect: true };
	}
	if (origins > 1) return refuse('multiple-jumps');
	if (fine.length > 1) return refuse('multiple-fine');

	const target = daCapo.length === 1 ? { destIndex: 0 } : segnoTarget(dalSegno[0], segno);
	if ('flag' in target) return target;
	const codas = codaPair(toCoda, coda);
	if ('flag' in codas) return codas;
	// A jump cannot be both al Coda and al Fine.
	if (codas.codaIndex !== undefined && fine.length > 0) return refuse('fine-and-coda');

	const originIndex = daCapo[0] ?? dalSegno[0].index;
	return { facts: { originIndex, ...target, ...codas, ...(fine.length === 1 ? { fineIndex: fine[0] } : {}) } };
}

/**
 * Increment 2: the jump family, with simple repeats coexisting. Voltas are excluded
 * by `validateJumpScope` before we get here, so pass numbering is occurrence-count
 * (a measure's pass is how many times it has been sung so far), which coincides with
 * increment 1's span-pass across the no-volta subset.
 *
 * The simulation runs one forward traversal (repeats active) until the single
 * D.C./D.S. fires, then a return traversal (repeats suppressed) that ends at Fine,
 * jumps at To Coda, or runs to the end.
 */
function unfoldWithJumps(measures: MeasureRepeatMarkers[]): UnfoldResult {
	const scope = validateJumpScope(measures);
	if ('flag' in scope) return { ok: false, flag: scope.flag };
	if ('noJumpEffect' in scope) return unfoldRepeatsAndVoltas(measures);
	const facts = scope.facts;

	const n = measures.length;
	const order: UnfoldedMeasure[] = [];
	const occ = new Map<number, number>();
	const push = (idx: number): void => {
		const p = (occ.get(idx) ?? 0) + 1;
		occ.set(idx, p);
		order.push({ source: idx, pass: p });
	};

	let i = 0;
	let returning = false; // are we on the post-jump return traversal?
	let consumedJump = false; // the single D.C./D.S. fires exactly once
	let spanStart = 0;
	let inSpan = false;
	let steps = 0;
	const maxSteps = n * 64 + 1000;

	while (i < n) {
		if (++steps > maxSteps) {
			return flag('ambiguous', 'runaway', 'The performance order did not resolve to a finite sequence.', i);
		}
		const m = measures[i];

		// Fine ends the return traversal: play the Fine measure, then stop.
		if (returning && m.fine) {
			push(i);
			break;
		}

		// Opening a repeat span (first traversal only; suppressed on the return).
		if (!returning && m.repeatStart) {
			if (inSpan && spanStart !== i) {
				return flag('unsupported', 'nested-repeat', 'Nested repeats are not yet unfolded.', i);
			}
			if (!inSpan) {
				inSpan = true;
				spanStart = i;
			}
		}

		push(i);

		// To Coda: on the return traversal only, jump forward to the coda destination.
		if (returning && m.toCoda !== undefined && facts.codaIndex !== undefined) {
			i = facts.codaIndex;
			continue;
		}

		// Backward repeat (first traversal only; suppressed on the return). The play
		// count is the occurrence count of this end-repeat measure.
		if (!returning && m.repeatEnd) {
			const times = m.repeatTimes ?? 2;
			const plays = occ.get(i) ?? 1;
			if (plays < times) {
				i = spanStart;
				continue;
			}
			inSpan = false;
			spanStart = 0;
			i++;
			continue;
		}

		// The single D.C./D.S. origin: fires once, on the first traversal.
		if (!returning && !consumedJump && (m.daCapo || m.dalSegno !== undefined)) {
			consumedJump = true;
			returning = true;
			inSpan = false;
			spanStart = 0;
			i = facts.destIndex;
			continue;
		}

		i++;
	}

	return { ok: true, order };
}

/** The fields of a measure the unfolder needs. */
export type MeasureLike = Pick<Measure, 'repeatStart' | 'repeatEnd' | 'repeatTimes' | 'repeatAfterJump' | 'ending' | 'jump'>;

/** Lay a parsed measure's markers flat for the unfolder, under the names the measure gives them. */
export function markersFromMeasures(measures: MeasureLike[]): MeasureRepeatMarkers[] {
	return measures.map((m) => {
		const { segno, coda, daCapo, dalSegno, toCoda, fine, timeOnly, markWithoutSound } = m.jump ?? {};
		return {
			...(m.repeatStart ? { repeatStart: true } : {}),
			...(m.repeatEnd ? { repeatEnd: true } : {}),
			...(m.repeatTimes !== undefined ? { repeatTimes: m.repeatTimes } : {}),
			...(m.repeatAfterJump ? { repeatAfterJump: true } : {}),
			...(m.ending ? { endingPasses: m.ending.passes } : {}),
			...(segno !== undefined ? { segno } : {}),
			...(coda !== undefined ? { coda } : {}),
			...(daCapo ? { daCapo } : {}),
			...(dalSegno !== undefined ? { dalSegno } : {}),
			...(toCoda !== undefined ? { toCoda } : {}),
			...(fine ? { fine } : {}),
			...(timeOnly ? { timeOnly } : {}),
			...(markWithoutSound ? { markWithoutSound } : {}),
		};
	});
}
