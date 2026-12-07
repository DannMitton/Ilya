/**
 * The capture screen's decisions, as pure functions (N.199 Step 4b): what each vowel's button says, which hint to show, what the main
 * button reads, what the cue says. The component (`VowelCapture.svelte`) calls them; they are tested here without mounting anything.
 * Words are `i18n.ts`'s, English and French, through `t()` and `tv()` (N.199 Step 7).
 */
import { t, tv, type Language } from '$lib/i18n';
import { borrowedStaffLabel, fillVoiceType } from '$lib/voice/voiceTypes';
import type { Vowel } from '../engine/types';
import { VOWELS } from '../engine/types';
import { spoken, spokenName } from '../vowel-names';
import type { RitualCue, RitualPhase } from '../capture-ritual.svelte';

/** The bracketed symbol the eye reads in a sentence. */
export const bracket = (v: Vowel): string => `[${v}]`;

/**
 * A vowel's button: sung (a stored reading), placed (a placeholder stands for it), or open (neither: no placeholder is drawn for it, lane 106, item 1b),
 * each with `selected` on top.
 */
export type ButtonState = 'sung' | 'placed' | 'open';

/** `placed`: the vowels the chart draws a placeholder for (`ZoneSet.placeholders`). Absent: every vowel not sung has one, as before lane 106. */
export function buttonStates(sung: ReadonlySet<Vowel>, placed?: ReadonlySet<Vowel>): Record<Vowel, ButtonState> {
	return Object.fromEntries(VOWELS.map((v) => [v, sung.has(v) ? 'sung' : !placed || placed.has(v) ? 'placed' : 'open'])) as Record<Vowel, ButtonState>;
}

/** The button's accessible name: the vowel's spoken name, then its state (an open vowel has no state word: nothing stands for it), then "selected" when it is. */
export function buttonLabel(v: Vowel, state: ButtonState, selected: boolean, language: Language): string {
	const parts = [spokenName(v, language)];
	if (state !== 'open') parts.push(tv(state === 'sung' ? 'capture.button.sung' : 'capture.button.placed', language));
	if (selected) parts.push(tv('capture.button.selected', language));
	return parts.join(', ');
}

export interface HintInput {
	/** The ritual is mid-take (any phase but idle and landing). */
	active: boolean;
	/** The singer has tapped Start over once. */
	confirmingClear: boolean;
	/** The vowel in the selection. */
	selected: Vowel;
	sung: ReadonlySet<Vowel>;
	voiceType?: string;
	/** The vowels the chart draws a zone for (lane 106). Absent: all ten, as before lane 106. */
	zoned?: ReadonlySet<Vowel>;
}

export interface Hint {
	key: string;
	vars: Record<string, string | number>;
	/** The Tier 1 id whose staff fills `{borrowed}` (QUEUE row 167); set only on `capture.hint.placed.typed`, which `hintText` fills through `fillVoiceType`. */
	staffOf?: string;
}

/**
 * The hint line: one sentence about the moment, and, when idle with some vowels sung and some not, a second about what is left.
 * One at a time while a take runs or a clear is being confirmed. Where the vowel in the selection has no zone (lane 106, item 1b: no area and no
 * placeholder on the union bands), `capture.hint.noZones` stands in place of the placeholder sentence and `capture.hint.toGo`, which speak of
 * placeholders the chart does not draw.
 */
export function hintsFor(h: HintInput): Hint[] {
	const v = { v: bracket(h.selected) };
	if (h.confirmingClear) return [{ key: 'capture.hint.confirmClear', vars: {} }];
	if (h.active) return [{ key: 'capture.hint.active', vars: {} }]; // the sheet's sentence has no {v} (Step 7)
	const all = h.sung.size === VOWELS.length;
	if (all) return [{ key: 'capture.hint.finished', vars: {} }];
	if (h.sung.size === 0) return [{ key: 'capture.hint.first', vars: {} }];
	const out: Hint[] = [];
	if (h.zoned && !h.zoned.has(h.selected)) {
		if (h.sung.has(h.selected)) out.push({ key: 'capture.hint.retake', vars: v });
		out.push({ key: 'capture.hint.noZones', vars: {} });
		return out;
	}
	out.push(
		h.sung.has(h.selected)
			? { key: 'capture.hint.retake', vars: v }
			: borrowedStaffLabel(h.voiceType, 'en') !== undefined
			? { key: 'capture.hint.placed.typed', vars: v, staffOf: h.voiceType }
			: { key: 'capture.hint.placed.untyped', vars: v }
	);
	out.push({ key: 'capture.hint.toGo', vars: { count: VOWELS.length - h.sung.size } });
	return out;
}

export const hintText = (hints: Hint[], language: Language): string =>
	hints.map((x) => (x.staffOf ? fillVoiceType(tv(x.key, language, x.vars), borrowedStaffLabel(x.staffOf, language) ?? '', language, 'borrowed') : tv(x.key, language, x.vars))).join(' ');

/**
 * The vowel-space sheet's sources note (QUEUE row 167; brief r4 section 4.10). Its last clause names the staff the placeholder values were scaled to: `{borrowed}`, through
 * `fillVoiceType`. A voice with no staff to name takes the undeclared form, which says "the middle of Ilya's five staves". The branch is on `borrowedStaffLabel` being
 * `undefined`: "Not sure", no type, and an id this build does not know all draw the undeclared form, and a declared type never draws a raw token.
 */
export function sheetProvenance(voiceType: string | undefined, language: Language): string {
	const staff = borrowedStaffLabel(voiceType, language);
	return staff === undefined ? tv('sheet.provenance.undeclared', language) : fillVoiceType(tv('sheet.provenance', language), staff, language, 'borrowed');
}

export type MainButton = { kind: 'start' | 'retake' | 'inProgress'; label: string; disabled: boolean };

/** The main button: Start for the focused vowel, Re-take once it is recorded (all ten included: the way on is "See your vowel space"), or "in progress" (disabled). */
export function mainButton(active: boolean, sung: ReadonlySet<Vowel>, selected: Vowel, language: Language): MainButton {
	const v = { v: bracket(selected) };
	if (active) return { kind: 'inProgress', label: tv('capture.inProgress', language, v), disabled: true };
	return sung.has(selected)
		? { kind: 'retake', label: tv('capture.retake', language, v), disabled: false }
		: { kind: 'start', label: tv('capture.start', language, v), disabled: false };
}

/**
 * What a tap on a vowel does, from its button or from the chart (N.203 Step 5): it focuses at rest and never records; during the dwell on a new dot it ends
 * the dwell and focuses; during a take it does nothing.
 */
export function tapEffect(phase: RitualPhase): 'focus' | 'endDwellAndFocus' | 'ignore' {
	if (phase === 'idle') return 'focus';
	return phase === 'landing' ? 'endDwellAndFocus' : 'ignore';
}

/**
 * What a tap clear of every dot does (N.204 item 6): at rest it widens the view to all ten; in the landing and during a take it does nothing, so a stray tap
 * neither ends the dwell (which would send the screen to the summary at once, the hazard `focusFromDwell`'s comment names) nor moves the queue. DESK DEFAULT.
 */
export function clearTapEffect(phase: RitualPhase): 'widen' | 'ignore' {
	return phase === 'idle' ? 'widen' : 'ignore';
}

/**
 * What a tap on a vowel during the dwell leaves behind (follow-up fix 4): the focus is the tapped vowel, and both things the dwell had queued are cleared, the
 * vowel Ilya's rule would have moved to, and the return to the summary that ends a re-take pass. Cleared together, so the screen does not leave under a
 * singer who has just chosen a vowel.
 */
export function focusFromDwell(tapped: Vowel): { selected: Vowel; pendingSelected: null; returnWhenIdle: false } {
	return { selected: tapped, pendingSelected: null, returnWhenIdle: false };
}

/** What the secondary button reads: Stop while a take runs, "Clear all" once Start over is tapped, "Start over" otherwise. */
export function stopLabel(active: boolean, confirmingClear: boolean, language: Language): string {
	if (active) return tv('capture.stop', language);
	return confirmingClear ? tv('capture.clearAll', language) : t('calib.summary.startOverButton', language);
}

/** The cue as the eye reads it (bracketed symbol) and as the ear hears it (the spoken name), from the ritual's key and vowel. */
export function cueText(cue: RitualCue, language: Language): { eye: string; ear: string } {
	if (!cue.key) return { eye: '', ear: '' };
	const raw = t(cue.key, language);
	const eye = cue.vowel ? raw.split('{v}').join(bracket(cue.vowel)) : raw;
	const ear = cue.vowel ? raw.split('{v}').join(spoken(cue.vowel, language)) : raw;
	return { eye, ear };
}

/** The cue when no take is running and nothing needs saying about the last one: Ilya's invitation for the selection. */
export function idleCue(selected: Vowel, sung: ReadonlySet<Vowel>): RitualCue {
	if (sung.size === VOWELS.length) return { key: 'capture.cue.allTen', vowel: null };
	return { key: sung.has(selected) ? 'capture.cue.isCaptured' : 'capture.cue.ready', vowel: selected };
}

/** Cues that stay on the screen after a take ends because the singer needs to read them: everything but a plain capture. */
export const staysAfterTake = (key: string): boolean => key !== 'pacifier.captured';

/** The first-time explanation of the take (sheet line 17, ratified), under the cue until the first take has begun; `{v}` is the bracketed symbol. */
export function firstTimeExplanation(v: Vowel, language: Language): string {
	return tv('capture.firstTime', language, { v: bracket(v) });
}

/** Board D's optical nudges for each vowel's symbol in the circle, in em, in `VOWELS` order (Dann 2026-11-12: "visually centre the vowel"). */
export const GLYPH_NUDGE: Record<Vowel, [number, number]> = {
	i: [0, -0.022],
	e: [-0.002, -0.133],
	ɪ: [0, -0.134],
	ɨ: [0, -0.022],
	ɛ: [-0.008, -0.133],
	a: [0.016, -0.133],
	ɑ: [0.014, -0.133],
	ʌ: [0, -0.134],
	o: [0, -0.133],
	u: [0.003, -0.138]
};
