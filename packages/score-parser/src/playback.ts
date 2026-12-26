/**
 * Playback (QUEUE N.152): a score as sounding notes on a clock.
 *
 * `playbackOf` turns the score MELODY prints into a list of notes and bars, each
 * with its start in seconds, in the order the song is sung. It makes no sound:
 * `apps/web/src/lib/playback/` plays the list.
 *
 * WHAT SOUNDS IS THE VOICE LINE, because that is the only line `ParsedScore`
 * holds (`accompaniment` is declared in `types.ts` and no parser fills it). A bar
 * in which the voice rests is therefore silent, and lasts as long as it is printed.
 *
 * ORDER. `unfold` over the score's own measures, so repeats and jumps are taken.
 * Hand it the RENDER score (`renderScoreOf`) and a strophic song's verses, already
 * printed one after another, play as printed. Where `unfold` declines, the bars
 * play as written.
 *
 * TEMPO, by `resolveTempo`'s precedence:
 *  - the singer's tempo, constant to the end, as every figure in INSIGHTS reads it;
 *  - else every metronome mark, each from where it stands;
 *  - else the first printed tempo word, and each later word that names a tempo;
 *  - else the estimate from the metre.
 * A printed "♩ = ♩." is followed wherever the singer has set no tempo. "Tempo I"
 * restores the opening tempo. A rit., an accel., and "meno mosso" state no target,
 * so the tempo stays as it was: Ilya does not invent one.
 *
 * THE BEAT the click track gives is the metre's: the dotted beat in 6/8, 9/8, 12/8,
 * 6/4, 9/4, and 12/4; the half note in 2/2 and 3/2; the eighth in 3/8, 5/8, and 7/8; else
 * the denominator's own note. Where the tempo in force counts the metre's other usual
 * beat (`estimateBeat`), as "♪ = 80" in 4/4, that is the beat. The first of each bar is
 * marked `first`. A pickup enters on its own beat, and so does a bar that finishes one a
 * repeat has split. Beats follow every change of tempo, and wait out a fermata or a
 * caesura. Where the source states no metre, each bar lasts as long as its notes and
 * the beat is the quarter note.
 *
 * THE MARKS THAT CHANGE HOW LONG A NOTE SOUNDS are played: fermata, staccato,
 * staccatissimo, breath mark, caesura, tie, grace note. The amounts are JUDGEMENT,
 * gathered in `PLAYBACK_MARKS`.
 */
import type { Fraction, NoteBase, ParsedScore, TimeSignature, VocalLineEvent } from './types';
import type { GraceNote } from './grace';
import { fractionToNumber, midiOf } from './phonation';
import { classifyCue, estimateBeat, feltBeatInWholes, resolveTempo } from './tempo-seam';
import { markersFromMeasures, unfold } from './unfold';

/** How much each mark changes the sound. JUDGEMENT, every one. */
export const PLAYBACK_MARKS = {
	/** A fermata sustains its note or rest this many times its length. */
	fermata: 1.75,
	/** The share of its length a staccato note sounds. */
	staccato: 0.5,
	staccatissimo: 0.3,
	/** Seconds of silence a breath mark takes from the end of its note, and at most this share of it. */
	breathSeconds: 0.25,
	breathShare: 0.4,
	/** Seconds a caesura adds after its note. */
	caesuraSeconds: 0.6,
	/** Seconds one grace note takes from its principal; a group takes at most `graceShare` of it. */
	graceSeconds: 0.12,
	graceShare: 0.5,
	/** An accented note's gain against a plain note's 1. */
	accentGain: 1.25,
} as const;

export interface PlaybackNote {
	/** The event this note was read from: a tied chain keeps its first note's id. */
	eventId: string;
	midi: number;
	/** Seconds from the start of the song. */
	start: number;
	/** Seconds the note sounds. */
	seconds: number;
	/** 1 for a plain note. */
	gain: number;
}

/** One printed event's time on the clock, for the mark that follows the music: rests are here too, and every note of a tie. */
export interface PlaybackCue {
	eventId: string;
	start: number;
}

export interface PlaybackBar {
	/** The bar's index in the score handed in. The same index appears again when a repeat is taken. */
	measureIndex: number;
	/** The number the score prints for it. */
	number: string;
	start: number;
	seconds: number;
	/** Seconds from one beat to the next as the bar opens. */
	beatSeconds: number;
	/** How many beats a whole bar of this metre has. */
	beats: number;
	/** How many of them have gone by when this bar starts: more than 0 for a pickup, and for a bar that finishes one a repeat has split. */
	beatsBefore: number;
}

export interface PlaybackClick {
	start: number;
	/** The first beat of its bar. */
	first: boolean;
}

export interface Playback {
	notes: PlaybackNote[];
	cues: PlaybackCue[];
	bars: PlaybackBar[];
	/** Every beat, for the click track. */
	clicks: PlaybackClick[];
	/** Length of the whole song. */
	seconds: number;
}

interface TempoStep {
	measureIndex: number;
	/** Whole notes from the start of the bar. */
	at: number;
	/** Whole notes a second from here on. */
	rate: number;
	/** The note this tempo counts, in whole notes. */
	counts: number;
}

/** Less than this is no difference, in whole notes. */
const EPS = 1e-6;

const wholes = (f: Fraction): number => fractionToNumber(f);
const beatWholes = (unit: string, dots: number): number => {
	const plain = wholes(feltBeatInWholes({ unit: unit as NoteBase, dots: 0 }));
	return plain * (2 - 2 ** -dots);
};
const rateOf = (bpm: number, unit: string, dots: number): number => (bpm / 60) * beatWholes(unit, dots);

function tempoSteps(score: ParsedScore): TempoStep[] {
	const opening = resolveTempo(score)!;
	const first: TempoStep = { measureIndex: 0, at: 0, rate: rateOf(opening.bpm, opening.beatUnit, opening.beatUnitDots), counts: beatWholes(opening.beatUnit, opening.beatUnitDots) };
	if (opening.provenance === 'user') return [first];

	type Change = { measureIndex: number; at: number; order: number; counts: number; next: (rate: number) => number };
	const changes: Change[] = [];
	const place = (x: { measureIndex: number; rhythmicPosition: { fraction: Fraction } }) => ({
		measureIndex: x.measureIndex,
		at: wholes(x.rhythmicPosition.fraction),
	});
	for (const m of score.metricModulations ?? []) {
		const ratio = beatWholes(m.to.base, m.to.dots) / beatWholes(m.from.base, m.from.dots);
		changes.push({ ...place(m), order: 0, counts: beatWholes(m.to.base, m.to.dots), next: (rate) => rate * ratio });
	}
	for (const w of score.tempoWords ?? []) {
		if (/(?<!\p{L})tempo\s+(i|1|primo)(?!\p{L})/iu.test(w.text)) {
			changes.push({ ...place(w), order: 1, counts: first.counts, next: () => first.rate });
		} else if (opening.provenance === 'inferred' && !classifyCue(w.text)) {
			const read = resolveTempo({ ...score, tempoMarkings: [], tempoWords: [w] });
			if (read?.provenance === 'inferred') {
				const rate = rateOf(read.bpm, read.beatUnit, read.beatUnitDots);
				changes.push({ ...place(w), order: 2, counts: beatWholes(read.beatUnit, read.beatUnitDots), next: () => rate });
			}
		}
	}
	for (const m of score.tempoMarkings) {
		if (!(m.bpm > 0)) continue;
		const rate = rateOf(m.bpm, m.beatUnit, m.beatUnitDots);
		changes.push({ ...place(m), order: 3, counts: beatWholes(m.beatUnit, m.beatUnitDots), next: () => rate }); // a number outranks a word standing at the same place
	}
	changes.sort((a, b) => a.measureIndex - b.measureIndex || a.at - b.at || a.order - b.order);
	const steps = [first];
	for (const c of changes) steps.push({ measureIndex: c.measureIndex, at: c.at, counts: c.counts, rate: c.next(steps[steps.length - 1].rate) });
	return steps;
}

/** The step in force as a bar opens. */
function stepAt(steps: readonly TempoStep[], bar: number): TempoStep {
	let now = steps[0];
	for (const s of steps) if (s.measureIndex < bar || (s.measureIndex === bar && s.at < EPS)) now = s;
	return now;
}

/** Seconds from `from` to `to` (whole notes into the bar) under the steps in force. */
function secondsBetween(steps: readonly TempoStep[], bar: number, from: number, to: number): number {
	let rate = steps[0].rate;
	let at = from;
	let sum = 0;
	for (const s of steps) {
		if (s.measureIndex > bar || (s.measureIndex === bar && s.at >= to)) break;
		if (s.measureIndex === bar && s.at > at) {
			sum += (s.at - at) / rate;
			at = s.at;
		}
		rate = s.rate;
	}
	return sum + (to - at) / rate;
}

/**
 * How long a bar lasts, in whole notes. A bar whose notes stop short of its time
 * signature is short on purpose only where bars are split: at a pickup, at the end of
 * the song, and at a repeat, an ending, or a double bar. Anywhere else it keeps its full
 * length, so a bar still to be corrected does not pull the next one early.
 */
function barWholes(score: ParsedScore, index: number, events: readonly VocalLineEvent[]): number {
	const m = score.measures[index];
	const expected = wholes(m.expectedDuration);
	const filled = events.reduce((end, e) => Math.max(end, wholes(e.rhythmicPosition.fraction) + wholes(e.duration.fraction)), 0);
	if (filled === 0) return expected;
	if (m.timeSignature.assumed) return filled;
	const next = score.measures[index + 1];
	const split =
		!next || m.isPickup || m.repeatStart || m.repeatEnd || m.ending?.startsHere || m.ending?.endsHere || m.doubleBarBefore || next.repeatStart || next.doubleBarBefore || next.ending?.startsHere;
	return split ? filled : Math.max(filled, expected);
}

/** The metre's beat in whole notes. `counts` is the note the tempo in force counts. */
function beatOf(metre: TimeSignature, counts: number): number {
	const usual = estimateBeat(metre);
	const beat = beatWholes(usual.unit, usual.dots);
	const other = beatWholes(usual.alternative.unit, usual.alternative.dots);
	if (counts === beat || counts === other) return counts;
	return metre.beatType === 8 && metre.beats === 3 ? other : beat; // 3/8 is one beat to the bar only where its tempo says so
}

export function playbackOf(score: ParsedScore): Playback {
	const steps = tempoSteps(score);
	const unfolded = unfold(markersFromMeasures(score.measures));
	const order = unfolded.ok ? unfolded.order.map((s) => s.source) : score.measures.map((_, i) => i);

	const eventsOf = new Map<number, VocalLineEvent[]>();
	for (const ev of score.vocalLine) {
		const list = eventsOf.get(ev.measureIndex);
		if (list) list.push(ev);
		else eventsOf.set(ev.measureIndex, [ev]);
	}
	const gracesOf = new Map<string, GraceNote[]>();
	for (const g of score.graceNotes ?? []) {
		const list = gracesOf.get(g.principalId);
		if (list) list.push(g);
		else gracesOf.set(g.principalId, [g]);
	}

	const notes: PlaybackNote[] = [];
	const cues: PlaybackCue[] = [];
	const bars: PlaybackBar[] = [];
	const clicks: PlaybackClick[] = [];
	let clock = 0;
	/** The note a tie leaves open, and whether it does. */
	let open = null as PlaybackNote | null;

	/** How far into its metre the bar before this one stopped, where it stopped short: the next may finish it. */
	let unfinished = 0;

	for (const index of order) {
		const events = eventsOf.get(index) ?? [];
		const barStart = clock;
		let added = 0; // seconds that fermatas and caesuras have put into this bar
		const waits: { after: number; added: number }[] = [];
		for (const ev of events) {
			const from = wholes(ev.rhythmicPosition.fraction);
			const start = barStart + secondsBetween(steps, index, 0, from) + added;
			const written = secondsBetween(steps, index, from, from + wholes(ev.duration.fraction));
			const lasts = ev.fermata ? written * PLAYBACK_MARKS.fermata : written;
			added += lasts - written;
			cues.push({ eventId: ev.id, start });
			const marks = ev.articulations ?? [];
			if (ev.type === 'note' && ev.pitch) {
				const midi = midiOf(ev.pitch);
				let sounds = lasts;
				if (marks.includes('staccatissimo')) sounds *= PLAYBACK_MARKS.staccatissimo;
				else if (marks.includes('staccato')) sounds *= PLAYBACK_MARKS.staccato;
				if (marks.includes('breath-mark')) sounds -= Math.min(PLAYBACK_MARKS.breathSeconds, sounds * PLAYBACK_MARKS.breathShare);
				const tie = ev.tied?.type;
				const graces = gracesOf.get(ev.id) ?? [];
				const before = graces.filter((g) => !g.after);
				const after = graces.filter((g) => g.after);
				const each = graces.length ? Math.min(PLAYBACK_MARKS.graceSeconds, (sounds * PLAYBACK_MARKS.graceShare) / graces.length) : 0;
				before.forEach((g, i) => notes.push({ eventId: ev.id, midi: midiOf(g.pitch), start: start + i * each, seconds: each, gain: 1 }));
				const end = start + sounds - after.length * each;
				// A grace note between two tied notes is sung between them, so the second is struck again.
				if ((tie === 'stop' || tie === 'continue') && open?.midi === midi && before.length === 0) {
					open.seconds = end - open.start;
				} else {
					const from = start + before.length * each;
					const accent = marks.includes('accent') || marks.includes('strong-accent');
					open = { eventId: ev.id, midi, start: from, seconds: end - from, gain: accent ? PLAYBACK_MARKS.accentGain : 1 };
					notes.push(open);
				}
				after.forEach((g, i) => notes.push({ eventId: ev.id, midi: midiOf(g.pitch), start: end + i * each, seconds: each, gain: 1 }));
				if (tie !== 'start' && tie !== 'continue') open = null;
			} else open = null;
			if (marks.includes('caesura')) added += PLAYBACK_MARKS.caesuraSeconds;
			if (added > (waits[waits.length - 1]?.added ?? 0)) waits.push({ after: from + wholes(ev.duration.fraction), added });
		}
		const m = score.measures[index];
		const lasts = barWholes(score, index, events);
		const seconds = secondsBetween(steps, index, 0, lasts) + added;

		const full = wholes(m.expectedDuration);
		const opens = stepAt(steps, index);
		const beat = beatOf(m.timeSignature, opens.counts);
		const short = !m.timeSignature.assumed && lasts < full - EPS;
		const before = short && (m.isPickup || Math.abs(unfinished + lasts - full) < EPS) ? full - lasts : 0;
		unfinished = short && before === 0 ? lasts : 0;
		for (let n = Math.ceil((before - EPS) / beat); n * beat < before + lasts - EPS; n++) {
			const into = n * beat - before;
			const waited = waits.reduce((sum, w) => (w.after <= into + EPS ? w.added : sum), 0);
			clicks.push({ start: barStart + secondsBetween(steps, index, 0, into) + waited, first: n === 0 });
		}
		bars.push({
			measureIndex: index,
			number: m.number,
			start: barStart,
			seconds,
			beatSeconds: beat / opens.rate,
			beats: Math.max(1, Math.round(full / beat)),
			beatsBefore: before / beat,
		});
		clock = barStart + seconds;
	}
	return { notes, cues, bars, clicks, seconds: clock };
}
