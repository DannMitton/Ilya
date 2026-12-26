/**
 * The player: a `Playback` (the score on a clock, `@ilya/score-parser`) sounded
 * through Web Audio. It holds the position and the sound, and knows nothing of the
 * page (`playback-ui.svelte.ts` does).
 *
 * THE CLOCK IS THE AUDIO CONTEXT'S. Notes are scheduled `AHEAD_S` in advance and
 * the timer that does it runs far more often than that, so a page in the
 * background, where a browser fires timers once a second, still plays evenly.
 *
 * A MOVE SILENCES WHAT WAS SCHEDULED by closing the gain it all runs through (the
 * run's own `bus`) and opening a new one, so no note is stopped one by one.
 *
 * THE CLICKS ARE ALWAYS SCHEDULED, through a gain of their own that the singer's switch
 * opens and closes, so the switch answers at once and moves no note. A count-in is heard
 * whether the switch is on or off. It comes before the run's place: the song stands
 * still until it is over.
 *
 * PLAY WAITS FOR THE RECORDED PIANO (`piano.ts`), but only `PIANO_WAIT_S`: after that this
 * run sounds the computed one. A run never changes instrument under way.
 *
 * THE CONTEXT IS MADE INSIDE THE TAP on Play: iOS lets no other context sound.
 */
import type { Playback, PlaybackClick } from '@ilya/score-parser';
import { loadPiano, type Piano } from './piano';
import { DEFAULT_SOUND, click, strike, type SoundId } from './sounds';

/** How far ahead notes are scheduled, and how often. */
const AHEAD_S = 2.5;
const EVERY_MS = 300;
/** The breath between a press and the first sound, which the first notes need to be scheduled in time. */
const LEAD_S = 0.06;
/** A note entered this close to its end is left out: it would only click. */
const LEAST_S = 0.08;
/** The silence a sustained sound leaves before the same pitch is struck again. */
const REPEAT_GAP_S = 0.04;
/** How long a run of quick moves (a held button) stays silent after the last. */
const SETTLE_MS = 140;
/** How long the first Play waits for the recorded piano. On a device that has it already, it takes a moment. */
const PIANO_WAIT_S = 4;

const EMPTY: Playback = { notes: [], cues: [], bars: [], clicks: [], seconds: 0 };

/** The beats counted before the song goes on: `clicks` start at 0, and the song `seconds` after. */
export interface CountIn {
	clicks: PlaybackClick[];
	seconds: number;
}
const NO_COUNT: CountIn = { clicks: [], seconds: 0 };

/** Safari's audio session. As `playback`, an iPhone sounds the song with its silent switch on, as it does for a recording. */
function audioSession(type: 'playback' | 'auto'): void {
	try {
		const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
		if (session) session.type = type;
	} catch {
		// Safari 16.4 and later only.
	}
}

export interface PlayerDeps {
	makeContext: () => AudioContext;
	/** Playing began, stopped, or ended. Position changes are read, not told. */
	onchange: () => void;
}

export class Player {
	#deps: PlayerDeps;
	#ctx: AudioContext | null = null;
	#bus: GainNode | null = null;
	#song: Playback = EMPTY;
	#sound: SoundId;
	#clicking = false;
	#piano: Piano | null = null;
	/** The gain every click of this run goes through. */
	#clicks: GainNode | null = null;
	#nextClick = 0;
	#count = NO_COUNT;
	/** Where the song goes back to when it has played to its end. */
	home = 0;
	#playing = false;
	/** Where the song stands while nothing sounds; while it does, where this run began. */
	#from = 0;
	/** The context's time at which this run began, or null while it is still to begin. */
	#began: number | null = null;
	#next = 0;
	#timer: ReturnType<typeof setInterval> | null = null;
	#settle: ReturnType<typeof setTimeout> | null = null;

	constructor(deps: PlayerDeps, sound: SoundId = DEFAULT_SOUND) {
		this.#sound = sound;
		this.#deps = deps;
	}

	get playing(): boolean {
		return this.#playing;
	}

	/** Seconds into the song, as heard: what the device has still to send to the speaker is not yet counted. */
	get position(): number {
		if (!this.#playing || this.#began === null || !this.#ctx) return this.#from;
		const late = this.#ctx.outputLatency || 0;
		return Math.min(this.#song.seconds, this.#from + Math.max(0, this.#ctx.currentTime - late - this.#began));
	}

	/** Take another song, or the same one changed, standing at `position`. Playing goes on. */
	load(song: Playback, position: number): void {
		this.#song = song;
		this.seek(position);
	}

	/** Sound the click track, or silence it. */
	set clicking(on: boolean) {
		this.#clicking = on;
		if (this.#ctx) this.#clicks?.gain.setTargetAtTime(on ? 1 : 0, this.#ctx.currentTime, 0.004);
	}

	/** Call inside the tap. */
	async play(count: CountIn = NO_COUNT): Promise<void> {
		if (this.#playing || this.#song.seconds === 0) return;
		if (this.#from >= this.#song.seconds) this.#from = this.home;
		try {
			if (!this.#ctx || this.#ctx.state === 'closed') {
				this.#ctx = this.#deps.makeContext();
				this.#ctx.addEventListener('statechange', this.#stateChanged);
			}
		} catch {
			return; // A browser with no Web Audio: the button stays at Play.
		}
		this.#count = count;
		this.#playing = true;
		audioSession('playback');
		this.#deps.onchange();
		try {
			await this.#ctx.resume();
		} catch {
			// Refused: caught by the state below.
		}
		if (this.#playing && !this.#piano && this.#ctx?.state === 'running') {
			const late = new Promise<null>((done) => setTimeout(done, PIANO_WAIT_S * 1000, null));
			this.#piano = await Promise.race([loadPiano(this.#ctx), late]);
		}
		if (!this.#playing || this.#began !== null) return; // paused, or begun by a second tap, while the context woke
		if (this.#ctx?.state !== 'running') this.pause();
		else this.#begin();
	}

	pause(): void {
		if (!this.#playing) return;
		const at = this.position;
		this.#silence();
		this.#playing = false;
		this.#from = at;
		audioSession('auto');
		this.#deps.onchange();
	}

	seek(position: number): void {
		const to = Math.min(this.#song.seconds, Math.max(0, position));
		const waking = this.#playing && this.#began === null && this.#settle === null;
		this.#silence();
		this.#count = NO_COUNT;
		this.#from = to;
		if (!this.#playing || waking) return;
		this.#settle = setTimeout(() => {
			this.#settle = null;
			if (this.#playing) this.#begin();
		}, SETTLE_MS);
	}

	/** Silence, and give the device its audio back. */
	close(): void {
		this.pause();
		const ctx = this.#ctx;
		this.#ctx = null;
		ctx?.removeEventListener('statechange', this.#stateChanged);
		void ctx?.close().catch(() => {});
	}

	/* A call, or another app, took the audio: Ilya pauses where the music stopped, and Play goes on from there. */
	#stateChanged = (): void => {
		if (this.#playing && this.#began !== null && this.#ctx?.state !== 'running') this.pause();
	};

	#silence(): void {
		if (this.#timer !== null) clearInterval(this.#timer);
		if (this.#settle !== null) clearTimeout(this.#settle);
		this.#timer = this.#settle = null;
		this.#began = null;
		const bus = this.#bus;
		const ctx = this.#ctx;
		this.#bus = this.#clicks = null;
		if (!bus || !ctx) return;
		bus.gain.setTargetAtTime(0, ctx.currentTime, 0.012);
		setTimeout(() => bus.disconnect(), 120);
	}

	#begin(): void {
		const ctx = this.#ctx;
		if (!ctx) return;
		const bus = ctx.createGain();
		bus.connect(this.#limiter(ctx));
		this.#bus = bus;
		this.#clicks = ctx.createGain();
		this.#clicks.gain.value = this.#clicking ? 1 : 0;
		this.#clicks.connect(bus);
		const lead = ctx.currentTime + LEAD_S;
		for (const c of this.#count.clicks) click(ctx, bus, lead + c.start, c.first);
		this.#began = lead + this.#count.seconds;
		this.#next = this.#song.notes.findIndex((n) => n.start + n.seconds > this.#from + LEAST_S);
		if (this.#next < 0) this.#next = this.#song.notes.length;
		this.#nextClick = this.#song.clicks.findIndex((c) => c.start >= this.#from - 1e-6);
		if (this.#nextClick < 0) this.#nextClick = this.#song.clicks.length;
		this.#tick();
		this.#timer = setInterval(() => this.#tick(), EVERY_MS);
	}

	#limited: { ctx: AudioContext; node: DynamicsCompressorNode } | null = null;
	/** Between the notes and the speaker, so an accent or a tail over a new note never distorts. */
	#limiter(ctx: AudioContext): AudioNode {
		if (this.#limited?.ctx !== ctx) {
			const node = ctx.createDynamicsCompressor();
			node.threshold.value = -6;
			node.ratio.value = 12;
			node.attack.value = 0.002;
			node.release.value = 0.15;
			node.connect(ctx.destination);
			this.#limited = { ctx, node };
		}
		return this.#limited!.node;
	}

	#tick(): void {
		const { notes, clicks, seconds } = this.#song;
		const ctx = this.#ctx;
		if (!ctx || !this.#bus || !this.#clicks || this.#began === null) return;
		const now = this.#from + (ctx.currentTime - this.#began);
		for (; this.#next < notes.length && notes[this.#next].start < now + AHEAD_S; this.#next++) {
			const n = notes[this.#next];
			const after = notes[this.#next + 1];
			const start = Math.max(n.start, this.#from);
			let lasts = n.start + n.seconds - start;
			if (after && after.midi === n.midi && after.start - (start + lasts) < REPEAT_GAP_S) lasts -= Math.min(REPEAT_GAP_S, lasts / 4);
			strike(ctx, this.#bus, this.#sound, { midi: n.midi, at: Math.max(ctx.currentTime, this.#began + start - this.#from), seconds: lasts, gain: n.gain }, this.#piano);
		}
		for (; this.#nextClick < clicks.length && clicks[this.#nextClick].start < now + AHEAD_S; this.#nextClick++) {
			const c = clicks[this.#nextClick];
			click(ctx, this.#clicks, Math.max(ctx.currentTime, this.#began + c.start - this.#from), c.first);
		}
		if (this.position >= seconds) {
			this.pause();
			this.#from = this.home;
			this.#deps.onchange();
		}
	}
}
