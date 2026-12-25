/**
 * The player's moves and its clock, against a made-up audio context: what is
 * scheduled, where the song stands after each press, and what stops it.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Playback } from '@ilya/score-parser';
import { onQuiet, quietPlayback } from './quiet';

const struck = vi.hoisted(() => [] as { sound: string; midi: number; at: number; seconds: number }[]);
vi.mock('./sounds', async (original) => ({
	...(await original<typeof import('./sounds')>()),
	strike: (_ctx: unknown, _out: unknown, sound: string, s: { midi: number; at: number; seconds: number }) => void struck.push({ sound, ...s }),
}));

import { PlaybackUi, entryAfter, lastStarted, samePlace } from './playback-ui.svelte';

const node = () => ({ gain: { value: 1, setTargetAtTime() {} }, threshold: {}, ratio: {}, attack: {}, release: {}, connect() {}, disconnect() {} });
class FakeContext {
	state = 'suspended';
	currentTime = 0;
	outputLatency = 0;
	destination = {};
	listeners = new Set<() => void>();
	createGain = node;
	createDynamicsCompressor = node;
	addEventListener = (_: string, fn: () => void) => void this.listeners.add(fn);
	removeEventListener = (_: string, fn: () => void) => void this.listeners.delete(fn);
	async resume() {
		this.state = 'running';
	}
	async close() {
		this.state = 'closed';
	}
	become(state: string) {
		this.state = state;
		for (const fn of this.listeners) fn();
	}
}

/** Bars of two seconds; the voice rests through bar 1 and has one note in each bar after it. */
function songOf(bars: number, tempo = 1): Playback {
	const s = 2 * tempo;
	return {
		notes: Array.from({ length: bars - 1 }, (_, i) => ({ eventId: `n${i + 2}`, midi: 60 + i, start: (i + 1) * s, seconds: s, gain: 1 })),
		cues: Array.from({ length: bars }, (_, i) => ({ eventId: `n${i + 1}`, start: i * s })),
		bars: Array.from({ length: bars }, (_, i) => ({ number: String(i + 1), start: i * s, seconds: s })),
		seconds: bars * s,
	} as unknown as Playback;
}

let ctx: FakeContext;
let made = 0;
let store: Map<string, string>;
const newUi = () => new PlaybackUi(() => (made++, (ctx = new FakeContext())) as unknown as AudioContext);

/** The clock, the timers, and the page's frames move on together. */
async function pass(seconds: number) {
	for (let left = Math.round(seconds * 20); left > 0; left--) {
		ctx.currentTime += 0.05;
		await vi.advanceTimersByTimeAsync(50);
	}
}

beforeEach(() => {
	vi.useFakeTimers();
	struck.length = made = 0;
	store = new Map();
	vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) });
	vi.stubGlobal('requestAnimationFrame', (fn: () => void) => setTimeout(fn, 16));
	vi.stubGlobal('cancelAnimationFrame', (id: number) => clearTimeout(id));
});
afterEach(() => {
	vi.useRealTimers();
	vi.unstubAllGlobals();
});

async function playing(song = songOf(6)) {
	const ui = newUi();
	ui.take(song, 'a');
	ui.start();
	await pass(0.1);
	return ui;
}

describe('finding a place in the song', () => {
	const song = songOf(4);
	it('names the last item begun, and none before the first', () => {
		expect([-1, 0, 1.9, 2, 100].map((at) => lastStarted(song.bars, at))).toEqual([-1, 0, 0, 1, 3]);
	});
	it('finds the bar the voice enters in, and none once it has finished', () => {
		expect(entryAfter(song, 0)).toBe(1);
		expect(entryAfter(song, 8)).toBe(-1);
	});
	it('keeps the bar and the share of it when the tempo changes', () => {
		expect(samePlace(song, songOf(4, 2), 3)).toBeCloseTo(6);
	});
});

describe('the player', () => {
	it('makes no audio context until Play is pressed', () => {
		newUi().take(songOf(3), 'a');
		expect(made).toBe(0);
	});

	it('opens where the voice enters, and sounds the notes in order at their times', async () => {
		const ui = await playing();
		expect([ui.open, ui.playing, ui.here?.number]).toEqual([true, true, '2']);
		await pass(5);
		expect(ui.here?.number).toBe('4');
		expect(struck.slice(0, 3).map((n) => n.midi)).toEqual([60, 61, 62]);
		expect(struck[2].at - struck[0].at).toBeCloseTo(4);
	});

	it('pauses where it stands and goes on from there', async () => {
		const ui = await playing();
		await pass(3);
		ui.toggle();
		await pass(5);
		expect([ui.playing, ui.here?.number]).toEqual([false, '3']);
		const before = struck.length;
		ui.toggle();
		await pass(0.2);
		expect(ui.playing).toBe(true);
		// The note under way is entered in its middle, not from its start.
		expect(struck[before].midi).toBe(61);
		expect(struck[before].seconds).toBeLessThan(1.2);
	});

	it('rewinds to the start of the bar, then to the bar before, and says where the voice enters', async () => {
		const ui = await playing();
		await pass(3.5);
		expect(ui.here?.number).toBe('3');
		ui.rewind();
		expect(ui.here?.number).toBe('3');
		ui.rewind();
		expect([ui.here?.number, ui.entersIn]).toEqual(['2', null]);
		ui.rewind();
		expect([ui.here?.number, ui.entersIn]).toEqual(['1', '2']);
		ui.rewind();
		expect(ui.here?.number).toBe('1');
	});

	it('goes forward a bar at a time, and no further than the last', async () => {
		const ui = await playing(songOf(4));
		for (let i = 0; i < 5; i++) ui.forward();
		expect(ui.here?.number).toBe('4');
	});

	it('goes to a measure by its number and refuses one the page does not have', async () => {
		const ui = await playing();
		expect(ui.goTo(' 5 ')).toBe(true);
		expect(ui.here?.number).toBe('5');
		expect(ui.goTo('99')).toBe(false);
		expect(ui.here?.number).toBe('5');
	});

	it('returns to its opening when the song ends, and Play starts it again', async () => {
		const ui = await playing(songOf(3));
		await pass(6);
		expect([ui.playing, ui.open, ui.here?.number]).toEqual([false, true, '2']);
		ui.toggle();
		await pass(0.2);
		expect(ui.playing).toBe(true);
	});

	it('changes the sound without losing the place, and keeps the choice', async () => {
		const ui = await playing();
		await pass(2.5);
		ui.choose('flute');
		await pass(0.3);
		expect(struck.at(-1)?.sound).toBe('flute');
		expect(ui.here?.number).toBe('3');
		const next = newUi();
		next.take(songOf(3), 'a');
		next.start();
		expect(next.sound).toBe('flute');
	});

	it('ignores a kept sound it does not know', () => {
		store.set('ilya:playbackSound', 'kazoo');
		const ui = newUi();
		ui.take(songOf(3), 'a');
		ui.start();
		expect(ui.sound).toBe('piano');
	});

	it('pauses when the device takes the audio away', async () => {
		const ui = await playing();
		ctx.become('interrupted');
		expect(ui.playing).toBe(false);
	});

	it('stays at Play in a browser that refuses to sound', () => {
		const ui = new PlaybackUi(() => {
			throw new Error('no Web Audio');
		});
		ui.take(songOf(3), 'a');
		ui.start();
		expect(ui.playing).toBe(false);
	});

	it('keeps its bar when the tempo changes, and folds away for another song', async () => {
		const ui = await playing();
		ui.goTo('4');
		ui.take(songOf(6, 2), 'a');
		expect([ui.open, ui.here?.number]).toEqual([true, '4']);
		ui.take(songOf(6), 'b');
		expect([ui.open, ui.playing, ui.here?.number]).toEqual([false, false, '2']);
	});

	it('closes to silence and gives the audio back', async () => {
		const ui = await playing();
		ui.close();
		expect([ui.open, ui.playing, ui.cue, ctx.state]).toEqual([false, false, null, 'closed']);
	});
});

describe('quieting playback for the microphone', () => {
	it('pauses the player that registered, and only while it is there', () => {
		const pause = vi.fn();
		const release = onQuiet(pause);
		quietPlayback();
		release();
		quietPlayback();
		expect(pause).toHaveBeenCalledTimes(1);
	});
});
