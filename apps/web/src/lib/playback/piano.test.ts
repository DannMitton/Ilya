/** The recorded piano: its files, where each hammer strikes, which recording a note uses, and a fetch that fails. */
import { existsSync, readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RECORDED, fileOf, hammerAt, loadPiano, nearest, type Piano } from './piano';

const STATIC = new URL('../../../static', import.meta.url).pathname;
const piano = RECORDED.map((midi) => ({ midi })) as unknown as Piano;

describe('the recorded piano', () => {
	it('serves a file for every note, with its source and its licence beside them', () => {
		for (const midi of RECORDED) expect(existsSync(STATIC + fileOf(midi)), fileOf(midi)).toBe(true);
		expect(readFileSync(`${STATIC}/sounds/piano/SOURCE.txt`, 'utf8')).toContain('https://github.com/sgossner/VCSL');
		expect(readFileSync(`${STATIC}/sounds/piano/LICENSE.txt`, 'utf8')).toContain('CC0 1.0 Universal');
	});
	it('is what the service worker keeps for a singer who is offline', () => {
		const list = /const PIANO_FILES = (.*);/.exec(readFileSync(`${STATIC}/sw.js`, 'utf8'))![1];
		expect(new Function(`return ${list}`)()).toEqual(RECORDED.map(fileOf));
	});
	it('takes each note of the voice from a recording at most two semitones away', () => {
		for (let midi = 36; midi <= 88; midi++) expect(Math.abs(nearest(piano, midi).midi - midi)).toBeLessThanOrEqual(2);
	});
	it('finds the hammer after an MP3’s silent lead-in', () => {
		const x = new Float32Array(4410);
		x.fill(0.5, 1000);
		x[10] = 0.001;
		expect(hammerAt(x, 44100)).toBeCloseTo(1000 / 44100 - 0.002, 6);
	});
});

describe('a fetch that fails', () => {
	afterEach(() => vi.unstubAllGlobals());
	const ctx = { decodeAudioData: async () => ({ getChannelData: () => new Float32Array([0, 1]), sampleRate: 44100 }) } as unknown as BaseAudioContext;
	it('gives no piano, and is tried again at the next Play; one that worked is kept', async () => {
		const get = vi.fn(async () => new Response('', { status: 404 }));
		vi.stubGlobal('fetch', get);
		expect(await loadPiano(ctx)).toBeNull();
		get.mockImplementation(async () => new Response('mp3'));
		expect(await loadPiano(ctx)).toHaveLength(RECORDED.length);
		const asked = get.mock.calls.length;
		await loadPiano(ctx);
		expect(get).toHaveBeenCalledTimes(asked);
	});
});
