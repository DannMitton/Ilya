/**
 * The note comments and the acoustic-event notes, chosen together, so `InsightsPane.svelte` makes one
 * call. The order of the steps is the rule:
 *
 * 1. the comments fire as before (`noteComments`), and the events find their places (`acousticEvents`);
 * 2. NO PLACE CARRIES TWO CUES (DESK, answer 5c to Step 0): a whoop place drops comment 3 on its note, an item 7
 *    place drops comment 2 (`withoutReplaced`);
 * 3. the event notes are worded and consolidated (`eventPage`); item 9 joins a comment at its arrival note;
 * 4. THE BUDGET (DESK, answer 5b): the whoop note is outside it, as the GUIDE promises every ring a description
 *    (`GuideContent.svelte`); each other event note that prints on its own takes one of the comments' slots.
 */
import type { BarName } from './bar-name';
import type { PlaceOf } from './place-text';
import { pitchToMidi as pitchMidi, type IntakeAnswers, type NoteCondition, type PhonationTotals, type VoiceProfileSnapshot } from '@ilya/score-parser';
import type { Language } from '$lib/i18n';
import { COMMENT_DEFAULTS, isTreble, noteComments, noteFacts, selectComments, type CommentsSelection, type NoteComment } from './comments';
import { acousticEvents, headsOf, withoutReplaced } from './acoustic-events';
import { voiceLines } from './voice-lines';
import type { SyllableOf } from '$lib/analysis/sung-syllables';
import { eventPage, type EventPage } from './acoustic-event-text';
import { demandKey } from './explain-once';
import type { LineSyllable } from '$lib/analysis/sung-line';
import { consonantClusters } from './clusters';

export interface CommentsWithEventsInput {
	notes: readonly NoteCondition[];
	profile: VoiceProfileSnapshot;
	intake?: IntakeAnswers;
	/** The declared Tier 1 id, or undefined. */
	voiceType?: string;
	/** The sung time of the score the notes were read from. */
	time: PhonationTotals;
	language: Language;
	/** The printed bar of a measure index. */
	barOf: BarName;
	placeOf?: PlaceOf;
	placeholders?: readonly string[];
	/** The words as sung (`sung-reading.ts`), for the lines that read them. */
	syllableOf?: SyllableOf;
	generic?: boolean;
	/** The song's syllables as sung (`analysis/sung-line.ts`), for the cluster note; absent prints none. */
	syllables?: readonly LineSyllable[];
	/** Which comments the page keeps (today: not treble, and spoken). */
	keep: (c: NoteComment) => boolean;
}

export function commentsWithEvents(o: CommentsWithEventsInput): { selection: CommentsSelection; events: EventPage } {
	const facts = noteFacts(o.notes, o.profile);
	const fired = noteComments({
		facts,
		intake: o.intake,
		treble: isTreble(o.profile, o.voiceType),
		...(o.profile.range ? { ceilingMidi: pitchMidi(o.profile.range.highest) } : {}),
	});
	const acoustic = acousticEvents({ facts, profile: o.profile, voiceType: o.voiceType, time: o.time });
	const pool = withoutReplaced(fired, acoustic.replaces).filter(o.keep);
	const events = eventPage({
		events: acoustic,
		lines: voiceLines({ heads: headsOf(facts), profile: o.profile, voiceType: o.voiceType, time: o.time, syllableOf: o.syllableOf }),
		language: o.language,
		intake: o.intake,
		barOf: o.barOf,
		...(o.placeOf ? { placeOf: o.placeOf } : {}),
		commentIds: new Set(pool.filter((c) => c.kinds.length > 0).map((c) => c.eventId)),
		placeholders: new Set(o.placeholders ?? []),
		generic: o.generic,
		clusters: consonantClusters(o.syllables ?? []),
	});
	const budget = Math.max(0, COMMENT_DEFAULTS.budget - events.budgetSlots);
	const selection = selectComments(pool, { phraseCount: new Set(o.notes.map((n) => n.phrase.index)).size, defaults: { ...COMMENT_DEFAULTS, budget }, groupBy: demandKey });
	return { selection, events };
}

