/**
 * The test fry through the live session, from the microphone's blocks to the verdict: what a second quiet measure changes, and what it must not. A fake microphone
 * plays one long recording made of parts; fake timers drive the gate. Every sound is synthetic and seeded.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LiveCaptureSession } from './live';
import { rng, synthFry, SYNTH_SR as SR } from './fry-synth';
import { fryView } from '../readiness-view';

const BLOCK = 4096;
let node: { onaudioprocess: ((ev: unknown) => void) | null; connect(): void; disconnect(): void };
class FakeCtx {
	sampleRate = SR;
	state = 'running';
	destination = {};
	resume = () => Promise.resolve();
	close = () => Promise.resolve();
	createMediaStreamSource = () => ({ connect() {}, disconnect() {} });
	createGain = () => ({ gain: { value: 1 }, connect() {}, disconnect() {} });
	createScriptProcessor = () => (node = { onaudioprocess: null, connect() {}, disconnect() {} });
}
beforeEach(() => {
	vi.useFakeTimers();
	vi.spyOn(console, 'info').mockImplementation(() => {});
	const track = { readyState: 'live', label: 'fake', stop() {}, getSettings: () => ({}) };
	vi.stubGlobal('AudioContext', FakeCtx);
	Object.defineProperty(globalThis.navigator, 'mediaDevices', { value: { getUserMedia: async () => ({ getTracks: () => [track], getAudioTracks: () => [track] }) }, configurable: true });
});
afterEach(() => {
	vi.useRealTimers();
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

type Sound = (n: number) => Float64Array;
const nothing: Sound = (n) => new Float64Array(n);
const room = (seed: number, amp = 0.003): Sound => (n) => { const r = rng(seed); return Float64Array.from({ length: n }, () => (r() * 2 - 1) * amp); };
/** Clothes and hands: bursts of low-passed noise, uneven in length, level, and spacing. */
const rustle = (seed: number): Sound => (n) => {
	const r = rng(seed), y = new Float64Array(n);
	for (let at = 0; at < n; ) {
		const long = Math.floor((0.02 + 0.15 * r()) * SR), level = 0.05 + 0.4 * r(), a = 0.3 + 0.65 * r();
		for (let i = 0, p = 0; i < long && at + i < n; i++) y[at + i] = p = a * p + (1 - a) * (r() * 2 - 1) * level * Math.sin((Math.PI * i) / long);
		at += long + Math.floor(0.12 * r() * SR);
	}
	return y;
};
const LONG = synthFry({ formants: [270, 700, 2300, 3000, 3700], bandwidths: [60, 90, 120, 180, 250], rate: 50, jitter: 0.03, seed: 5, durationS: 12 });
const fry: Sound = (n) => LONG.slice(0, n);
const over = (a: Sound, b: Sound): Sound => (n) => { const y = b(n); return a(n).map((x, i) => x + y[i]); };

/** Runs the test. `sound` says what the microphone hears in each stage; Silence may come twice. */
async function test(sound: { quiet: Sound; again?: Sound; breathe: Sound; fry: Sound }) {
	let stage: 'quiet' | 'again' | 'breathe' | 'fry' = 'quiet', at = 0, held: Float64Array | null = null;
	let kind = '';
	const events: string[] = [];
	const to = (s: typeof stage) => ((stage = s), (at = 0), (held = null));
	const s = new LiveCaptureSession('shipped');
	s.startReadiness({
		onQuietAgain: () => (events.push('again'), to('again')),
		onQuiet: () => (events.push('quiet'), to('breathe'), setTimeout(() => to('fry'), 3000)),
		onComplete: (result) => (kind = fryView({ result }, '')!.kind),
		onError: (error) => (kind = fryView({ error }, '')!.kind)
	});
	await vi.advanceTimersByTimeAsync(0);
	for (let i = 0; i < 200 && !kind; i++) {
		held ??= (sound[stage] ?? sound.quiet)(12 * SR);
		const data = Float32Array.from(held.subarray(at, at + BLOCK));
		at += BLOCK;
		node.onaudioprocess?.({ inputBuffer: { getChannelData: () => data } });
		await vi.advanceTimersByTimeAsync((BLOCK / SR) * 1000);
	}
	return { kind, events };
}

const hush = room(1), sung = over(fry, room(2));
describe('the test fry, from the microphone to the verdict', () => {
	it('accepts a fry after a quiet room, measured once', async () => {
		expect(await test({ quiet: hush, breathe: hush, fry: sung })).toEqual({ kind: 'accepted', events: ['quiet'] });
	});
	it('accepts a fry from a microphone that sends nothing in Silence', async () => {
		expect(await test({ quiet: nothing, breathe: nothing, fry: sung })).toEqual({ kind: 'accepted', events: ['quiet'] });
	});
	it('measures the room again when a fry already sounds in Silence, and then hears the singer’s fry', async () => {
		expect(await test({ quiet: sung, again: hush, breathe: hush, fry: sung })).toEqual({ kind: 'accepted', events: ['again', 'quiet'] });
	});
	it('asks once only: a singer who fries through both is heard after a breath', async () => {
		const breath: Sound = (n) => { const y = sung(n), h = hush(n); return y.map((x, i) => (i > 1.6 * SR && i < 2.3 * SR ? h[i] : x)); };
		expect(await test({ quiet: sung, again: sung, breathe: breath, fry: sung })).toEqual({ kind: 'accepted', events: ['again', 'quiet'] });
	});
	it('refuses a sound that never stops: it can’t be told from the room', async () => {
		expect((await test({ quiet: sung, again: sung, breathe: sung, fry: sung })).kind).toBe('refused');
	});
	it.each([['a quiet room', hush, hush, room(3)], ['nothing at all', nothing, nothing, nothing], ['a room heard after a microphone wakes', nothing, hush, room(3)], ['a silent singer who fried through Silence', sung, hush, room(3)]] as const)('refuses %s', async (_, quiet, after, end) => {
		expect((await test({ quiet, again: after, breathe: after, fry: end })).kind).toBe('refused');
	});
	it('takes a low rumble for a room, not a fry, and refuses it, even from a microphone that woke during the breath', async () => {
		const rumble = (seed: number): Sound => (n) => { const r = rng(seed); let p = 0; return Float64Array.from({ length: n }, () => (p = 0.97 * p + 0.03 * (r() * 2 - 1)) * 0.01 + (r() * 2 - 1) * 5e-5); };
		for (let seed = 40; seed < 46; seed++) {
			expect(await test({ quiet: rumble(seed), breathe: rumble(seed + 10), fry: rumble(seed + 20) })).toEqual({ kind: 'refused', events: ['quiet'] });
			expect((await test({ quiet: nothing, breathe: rumble(seed + 10), fry: rumble(seed + 20) })).kind).toBe('refused');
		}
	}, 60_000);
	it('refuses rustling, whatever Silence held', async () => {
		for (const quiet of [hush, nothing, sung]) for (let seed = 20; seed < 28; seed++) expect([seed, (await test({ quiet, again: hush, breathe: hush, fry: over(rustle(seed), room(4)) })).kind]).toEqual([seed, 'refused']);
	}, 60_000);
});
