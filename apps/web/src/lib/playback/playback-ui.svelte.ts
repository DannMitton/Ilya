/**
 * What the player shows and does on the page: whether it is open and playing, the
 * bar it stands in, and the moves a singer makes (one bar back or on, a bar by its
 * number, another sound). `PlaybackBar.svelte` draws it; `player.ts` sounds it.
 *
 * WHERE THE SONG OPENS: at the bar in which the voice enters, not at bar 1. Only the
 * voice line sounds, so a song that opens with the piano would open in silence, and
 * a singer who has just pressed Play would think it broken. Bar 1 is one press of
 * Rewind away, and the bar then says where the voice enters.
 */
import type { Playback, PlaybackBar } from '@ilya/score-parser';
import { Player } from './player';
import { DEFAULT_SOUND, isSoundId, type SoundId } from './sounds';

/** The singer's sound, kept on this device. */
const SOUND_KEY = 'ilya:playbackSound';
/** This far into a bar, Rewind returns to its start; sooner, it goes to the bar before. */
const BAR_START_GRACE_S = 1;

const EMPTY: Playback = { notes: [], cues: [], bars: [], seconds: 0 };

function storedSound(): SoundId {
	try {
		const kept = localStorage.getItem(SOUND_KEY);
		return isSoundId(kept) ? kept : DEFAULT_SOUND;
	} catch {
		return DEFAULT_SOUND;
	}
}

/** The last item that has started by `at`: its place, or -1. */
export function lastStarted(items: ReadonlyArray<{ start: number }>, at: number): number {
	let lo = 0;
	let hi = items.length;
	while (lo < hi) {
		const mid = (lo + hi) >> 1;
		if (items[mid].start <= at + 1e-6) lo = mid + 1;
		else hi = mid;
	}
	return lo - 1;
}

/** The place in `bars` of the bar the voice first sounds in at or after `from`, or -1. */
export function entryAfter(song: Playback, from: number): number {
	const note = song.notes.find((n) => n.start >= from - 1e-6);
	return note ? lastStarted(song.bars, note.start) : -1;
}

/** Where `position` in `was` falls in `now`: the same bar, and the same share of it. */
export function samePlace(was: Playback, now: Playback, position: number): number {
	const i = lastStarted(was.bars, position);
	const a = was.bars[i];
	const b = now.bars[i];
	if (!a || !b) return 0;
	return b.start + (a.seconds > 0 ? Math.min(1, (position - a.start) / a.seconds) : 0) * b.seconds;
}

const sameSong = (a: Playback, b: Playback): boolean =>
	a.seconds === b.seconds &&
	a.notes.length === b.notes.length &&
	a.bars.length === b.bars.length &&
	a.notes.every((n, i) => n.midi === b.notes[i].midi && n.start === b.notes[i].start && n.seconds === b.notes[i].seconds && n.eventId === b.notes[i].eventId);

export class PlaybackUi {
	open = $state(false);
	playing = $state(false);
	sound = $state<SoundId>(DEFAULT_SOUND);
	/** The place, in the order sung, of the bar the song stands in. */
	bar = $state(0);
	/** The event sounding or resting now, while the player is open. */
	cue = $state<string | null>(null);
	/** `cue`, or in a bar that has none, the next event of the song: where on the page the music is. */
	near = $state<string | null>(null);
	/** How many times the singer has said where the song should be: each one brings the page there (`follow.ts`). */
	moves = $state(0);

	#song: Playback = EMPTY;
	/** Which song `#song` is, so another one opens at its own beginning. */
	#key = '';
	#player: Player;
	#frame = 0;

	constructor(makeContext: () => AudioContext = () => new AudioContext()) {
		this.#player = new Player({ makeContext, onchange: () => this.#changed() });
	}

	/** The bar the song stands in. */
	get here(): PlaybackBar | undefined {
		return this.#song.bars[this.bar];
	}

	/** The number of the bar the voice enters in, while it rests through this whole bar; null while the voice has a note here, or has none left. */
	get entersIn(): string | null {
		const here = this.#song.bars[this.bar];
		if (!here) return null;
		const end = here.start + here.seconds;
		if (this.#song.notes.some((n) => n.start < end - 1e-6 && n.start + n.seconds > here.start + 1e-6)) return null;
		return this.#song.bars[entryAfter(this.#song, end)]?.number ?? null;
	}

	/** The score on the page, as it is now. Another `key` is another song. */
	take(song: Playback, key: string): void {
		if (key !== this.#key) {
			this.#key = key;
			this.#player.pause();
			this.open = false;
			this.#song = song;
			this.#player.load(song, this.#opening());
		} else if (!sameSong(song, this.#song)) {
			const at = samePlace(this.#song, song, this.#player.position);
			this.#song = song;
			this.#player.load(song, at);
		}
		this.#player.home = this.#opening();
		this.#look();
	}

	#opening(): number {
		return this.#song.bars[Math.max(0, entryAfter(this.#song, 0))]?.start ?? 0;
	}

	/** Open the player and play. Call inside the tap. */
	start = (): void => {
		this.sound = storedSound();
		this.#player.setSound(this.sound);
		this.open = true;
		this.moves++;
		void this.#player.play();
	};

	toggle = (): void => {
		if (this.#player.playing) return this.#player.pause();
		this.moves++;
		void this.#player.play();
	};

	pause = (): void => this.#player.pause();

	/** Silence, fold the player away, and stand at the beginning again. */
	close = (): void => {
		this.#player.close();
		this.#player.seek(this.#opening());
		this.open = false;
		this.#look();
	};

	rewind = (): void => {
		const at = this.#player.position;
		const i = Math.max(0, lastStarted(this.#song.bars, at));
		const here = this.#song.bars[i];
		if (!here) return;
		this.#to(at - here.start > BAR_START_GRACE_S && this.playing ? i : i - 1);
	};

	forward = (): void => {
		this.#to(lastStarted(this.#song.bars, this.#player.position) + 1);
	};

	/** Go to the bar the page numbers `typed`. False where the page has no such bar. */
	goTo = (typed: string): boolean => {
		const i = this.#song.bars.findIndex((b) => b.number.trim() === typed.trim());
		if (i < 0) return false;
		this.#to(i);
		return true;
	};

	choose = (sound: SoundId): void => {
		this.sound = sound;
		this.#player.setSound(sound);
		try {
			localStorage.setItem(SOUND_KEY, sound);
		} catch {
			// Storage refused: the choice lasts until the page closes.
		}
	};

	#to(i: number): void {
		const bar = this.#song.bars[Math.min(this.#song.bars.length - 1, Math.max(0, i))];
		if (!bar) return;
		this.#player.seek(bar.start);
		this.moves++;
		this.#look();
	}

	#changed(): void {
		this.playing = this.#player.playing;
		cancelAnimationFrame(this.#frame);
		if (this.playing) {
			const step = () => {
				this.#look();
				this.#frame = requestAnimationFrame(step);
			};
			this.#frame = requestAnimationFrame(step);
		} else {
			this.#look();
		}
	}

	#look(): void {
		const at = this.#player.position;
		this.bar = Math.max(0, lastStarted(this.#song.bars, at));
		const bar = this.#song.bars[this.bar];
		const i = lastStarted(this.#song.cues, at);
		const cue = this.#song.cues[i];
		this.cue = this.open && cue && bar && cue.start >= bar.start - 1e-6 ? cue.eventId : null;
		this.near = this.open ? (this.cue ?? this.#song.cues[i + 1]?.eventId ?? cue?.eventId ?? null) : null;
	}
}

export const playbackUi = new PlaybackUi();
