/** The voices as the screens and the pane use them, over a real stored value: what is written, what is refused, and what comes back on the next visit. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { capturedReading } from './captured-reading.support';
import type { CalibratedFormant, Vowel } from './engine/types';
import { PROFILES_KEY, type ProfileStore } from './profileStore';
import { createVoices } from './voices.svelte';

const SEVEN: Vowel[] = ['i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u'];
const reading = (f1 = 300): CalibratedFormant => capturedReading(f1, 1700);
let kept: Map<string, string>;
const stored = () => JSON.parse(kept.get(PROFILES_KEY) ?? 'null') as ProfileStore;

beforeEach(() => {
	kept = new Map();
	vi.useFakeTimers({ now: new Date('2026-12-25T10:00:00Z') });
	vi.stubGlobal('window', { localStorage: { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => kept.set(k, v), removeItem: (k: string) => kept.delete(k) } });
});
afterEach(() => {
	vi.useRealTimers();
	vi.unstubAllGlobals();
});

function open() {
	const switched: boolean[] = [];
	const voices = createVoices({ firstName: 'My voice 1', nameBase: () => 'My voice', onSwitch: (has) => switched.push(has) });
	return { voices, switched };
}
/** A visit with one voice in it, and whatever is recorded. */
function withVoice(...recorded: Vowel[]) {
	const v = open();
	v.voices.create('Anna');
	for (const x of recorded) v.voices.commit(x, reading());
	return v;
}

describe('the readings', () => {
	it('are not saved below seven core vowels, and all seven are saved with the seventh', () => {
		const { voices } = withVoice(...SEVEN.slice(0, 6));
		expect(Object.keys(voices.profile)).toHaveLength(6);
		expect(stored().voices[0].formants).toEqual({});
		voices.commit('u', reading());
		expect(Object.keys(stored().voices[0].formants).sort()).toEqual([...SEVEN].sort());
		expect(stored().voices[0].calibratedAt).toBe('2026-12-25T10:00:00.000Z');
		expect(Object.keys(open().voices.profile)).toHaveLength(7); // the next visit
	});
	it('go back to what is saved when an intake is left', () => {
		const { voices } = withVoice('i', 'e');
		voices.revert();
		expect(voices.profile).toEqual({});
	});
	it('a re-take replaces one reading of a complete profile, and leaving after it keeps the saved seven', () => {
		const { voices } = withVoice(...SEVEN);
		voices.commit('i', reading(320));
		expect(stored().voices[0].formants.i?.f1).toBe(320);
		voices.revert();
		expect(voices.profile.i?.f1).toBe(320);
		expect(Object.keys(voices.profile)).toHaveLength(7);
	});
	it('Start over clears the readings, their date, and the takes, and keeps the name and the answers', () => {
		const { voices } = withVoice(...SEVEN);
		voices.setOwn({ voiceType: 'bass' });
		voices.recordTake({ vowel: 'i' } as never);
		expect(stored().voices[0].takes).toHaveLength(1);
		voices.clearReadings();
		const [v] = stored().voices;
		expect(v).toMatchObject({ name: 'Anna', voiceType: 'bass', formants: {} });
		expect(v.calibratedAt).toBeUndefined();
		expect(v.takes).toBeUndefined();
	});
});

describe('several voices', () => {
	it('a new voice, a chosen one, and the one left after a delete each bring their own readings, and say whether they have any', () => {
		const { voices, switched } = withVoice(...SEVEN);
		const anna = voices.store.activeId!;
		voices.create('Anna');
		expect(voices.active?.name).toBe('Anna 2');
		expect(voices.profile).toEqual({});
		voices.select(anna);
		expect(Object.keys(voices.profile)).toHaveLength(7);
		voices.select(anna); // already there: nothing moves
		expect(switched).toEqual([false, false, true]);
		voices.remove();
		expect(voices.active?.name).toBe('Anna 2');
		voices.remove(); // the last voice stays
		expect(stored().voices).toHaveLength(1);
		expect(switched).toEqual([false, false, true, false]);
	});
	it('a duplicate takes the working readings, and offers the first free number for the next name', () => {
		const { voices } = withVoice(...SEVEN);
		voices.duplicate('Anna');
		expect(voices.store.voices.map((v) => v.name)).toEqual(['Anna', 'Anna 2']);
		expect(Object.keys(voices.profile)).toHaveLength(7);
		expect(voices.nextDefaultName).toBe('My voice 3');
		voices.rename('My voice 3');
		expect(voices.nextDefaultName).toBe('My voice 4');
	});
});

describe('what the singer types', () => {
	it('is saved at once without moving the date of the readings, and clearing the last note leaves nothing', () => {
		const { voices } = withVoice(...SEVEN);
		vi.setSystemTime(new Date('2026-12-26T10:00:00Z'));
		voices.setCharacteristic('rangeLow', { step: 'E', alter: 0, octave: 2 });
		expect(stored().voices[0]).toMatchObject({ characteristics: { source: 'manual', rangeLow: { step: 'E' } }, calibratedAt: '2026-12-25T10:00:00.000Z', updatedAt: '2026-12-26T10:00:00.000Z' });
		voices.setCharacteristic('rangeLow', undefined);
		expect(stored().voices[0].characteristics).toBeUndefined();
	});
	it('does nothing with no voice', () => {
		const { voices } = open();
		voices.setOwn({ voiceType: 'bass' });
		voices.clearReadings();
		expect(kept.size).toBe(0);
	});
});
