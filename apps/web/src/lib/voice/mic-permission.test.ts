/**
 * Lane 117 (brief `brief-code-microphone-step_r2_2026-12-08.md` steps 2 and 3): the microphone's permission as the page reads it, and the line that
 * announces the browser's prompt. The module is driven with a fake `navigator.permissions`; the line is rendered on the server with each state passed
 * in (on the server nothing is read, so the state is the one given).
 */
import type { Language } from '$lib/i18n';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { render } from 'svelte/server';
import { micLineShows, primeAtTap, watchMicPermission, type MicPermission, type MicPermissionEnv } from './mic-permission';
import MicBefore from './MicBefore.svelte';
import VowelCapture from './VowelCapture.svelte';
import { StubCaptureSession } from './engine/stub';

const EN = 'Tap Start, then allow your browser to use your microphone. Ilya listens while you intone your vowels in fry. It keeps only the measurements of that fry, but discards the audio. Your microphone shuts off once you leave the recording. Your voice never leaves this device.';
const FR = 'Appuyez sur « Commencer », puis autorisez votre navigateur à accéder à votre microphone. Ilya écoute pendant que vous produisez vos voyelles en friture vocale. Il ne garde que les mesures de cette friture et efface le son. Votre microphone s’éteint dès que vous quittez l’enregistrement. Votre voix ne quitte jamais cet appareil.';

/** A fake `PermissionStatus` whose state a test can change, firing `change` as a browser does. */
function fakeStatus(state: PermissionState) {
	const listeners = new Set<() => void>();
	return {
		state,
		addEventListener: (_: string, fn: () => void) => listeners.add(fn),
		removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
		set(next: PermissionState) {
			this.state = next;
			for (const fn of listeners) fn();
		},
		listeners
	};
}
const envWith = (query: () => Promise<unknown>) => ({ permissions: { query } as unknown as Pick<Permissions, 'query'>, stub: false });

afterEach(() => vi.unstubAllGlobals());

/** The first answer the watch gives. */
const firstAnswer = (env: MicPermissionEnv) =>
	new Promise<string>((resolve) => {
		const stop = watchMicPermission((state) => {
			resolve(state);
			queueMicrotask(() => stop());
		}, env);
	});

describe('watchMicPermission: what it answers first', () => {
	it.each(['granted', 'prompt', 'denied'] as const)('answers the browser’s own %s', async (state) => {
		expect(await firstAnswer(envWith(async () => fakeStatus(state)))).toBe(state);
	});
	it('answers unknown when the API is missing (the server, an old browser)', async () => {
		expect(await firstAnswer({ permissions: undefined, stub: false })).toBe('unknown');
	});
	it('answers unknown when query throws', async () => {
		expect(await firstAnswer(envWith(() => { throw new TypeError('microphone is not a valid PermissionName'); }))).toBe('unknown');
	});
	it('answers unknown when query rejects (older Firefox)', async () => {
		expect(await firstAnswer(envWith(() => Promise.reject(new TypeError('no'))))).toBe('unknown');
	});
	it('answers unknown for a state it does not know', async () => {
		expect(await firstAnswer(envWith(async () => ({ state: 'something-new' })))).toBe('unknown');
	});
	it('answers granted under the stub, without asking the browser', async () => {
		const query = vi.fn();
		expect(await firstAnswer({ permissions: { query } as never, stub: true })).toBe('granted');
		expect(query).not.toHaveBeenCalled();
	});
	it('reads `captureStubOn()` by default: off on a page with no `?capture=stub`', async () => {
		vi.stubGlobal('location', { search: '?capture=stub' });
		// The switch is a development-server switch: vitest runs with `import.meta.env.DEV` true, so the address alone turns it on here.
		expect(await firstAnswer({ permissions: { query: async () => fakeStatus('prompt') } as never })).toBe('granted');
		vi.stubGlobal('location', { search: '' });
		expect(await firstAnswer({ permissions: { query: async () => fakeStatus('prompt') } as never })).toBe('prompt');
	});
});

describe('watchMicPermission: read now, on `change`, and when the page becomes visible', () => {
	it('answers at once, then follows the status’s change event, and stops', async () => {
		const status = fakeStatus('prompt');
		const seen: string[] = [];
		const stop = watchMicPermission((s) => seen.push(s), envWith(async () => status));
		await Promise.resolve();
		await Promise.resolve();
		expect(seen).toEqual(['prompt']);
		status.set('granted');
		expect(seen).toEqual(['prompt', 'granted']);
		stop();
		expect(status.listeners.size).toBe(0);
		status.set('denied');
		expect(seen).toEqual(['prompt', 'granted']);
	});
	it('reads again when the page becomes visible', async () => {
		const handlers: Record<string, () => void> = {};
		vi.stubGlobal('document', {
			visibilityState: 'visible',
			addEventListener: (k: string, fn: () => void) => (handlers[k] = fn),
			removeEventListener: (k: string) => delete handlers[k]
		});
		let state: PermissionState = 'prompt';
		const seen: string[] = [];
		const stop = watchMicPermission((s) => seen.push(s), envWith(async () => fakeStatus(state)));
		await new Promise((r) => setTimeout(r, 0));
		state = 'granted'; // the singer allowed it in the browser's settings while the tab was away
		handlers.visibilitychange();
		await new Promise((r) => setTimeout(r, 0));
		expect(seen).toEqual(['prompt', 'granted']);
		stop();
		expect(handlers.visibilitychange).toBeUndefined();
	});
	it('answers unknown when the query fails, and does nothing on the server', async () => {
		const seen: string[] = [];
		watchMicPermission((s) => seen.push(s), envWith(() => Promise.reject(new Error('no'))));
		await new Promise((r) => setTimeout(r, 0));
		expect(seen).toEqual(['unknown']);
		const none: string[] = [];
		watchMicPermission((s) => none.push(s)); // no document here: the server
		await new Promise((r) => setTimeout(r, 0));
		expect(none).toEqual([]);
	});
});

describe('when the line shows, and when the first Start asks at the tap', () => {
	const STATES: MicPermission[] = ['pending', 'granted', 'prompt', 'denied', 'unknown'];
	it('shows for prompt and unknown only, and never once the visit has asked', () => {
		expect(STATES.filter((s) => micLineShows(s, false))).toEqual(['prompt', 'unknown']);
		expect(STATES.filter((s) => micLineShows(s, true))).toEqual([]);
	});
	it('asks at the tap for every state but granted, and never once the visit has asked', () => {
		expect(STATES.filter((s) => primeAtTap(s, false))).toEqual(['pending', 'prompt', 'denied', 'unknown']);
		expect(STATES.filter((s) => primeAtTap(s, true))).toEqual([]);
	});
});

const line = (props: { permission?: MicPermission; asked?: boolean; place?: 'readiness' | 'capture'; language?: Language }) => {
	const session = { micRequested: props.asked ?? false };
	return render(MicBefore, { props: { session, language: props.language ?? 'en', place: props.place ?? 'readiness', ...(props.permission ? { permission: props.permission } : {}) } as never }).body.replace(/&#39;/g, "'");
};

describe('MicBefore on both screens', () => {
	for (const place of ['readiness', 'capture'] as const) {
		it(`${place}: hidden while pending (and on a server render), for granted, and for denied`, () => {
			expect(line({ place })).not.toContain('data-mic-before');
			for (const permission of ['pending', 'granted', 'denied'] as const) expect(line({ place, permission }), permission).not.toContain('data-mic-before');
		});
		it(`${place}: shown for prompt and unknown, in English and French`, () => {
			for (const permission of ['prompt', 'unknown'] as const) {
				expect(line({ place, permission }), permission).toContain(EN);
				expect(line({ place, permission, language: 'fr' }), permission).toContain(FR);
			}
			expect(line({ place, permission: 'prompt' })).toContain(`class="mic-before ${place}`);
		});
		it(`${place}: hidden once the visit has asked for the microphone`, () => {
			for (const permission of ['prompt', 'unknown'] as const) expect(line({ place, permission, asked: true }), permission).not.toContain('data-mic-before');
		});
	}

	it('the capture screen rendered on the server carries no line (the state is pending there)', () => {
		const h = render(VowelCapture, {
			props: { session: new StubCaptureSession(), language: 'en', voiceType: 'bass', profile: {}, startVowel: 'i', onCaptured: () => {}, onReturn: () => {}, onClearAll: () => {} } as never
		}).body;
		expect(h).not.toContain('data-mic-before');
	});

	const src = (f: string) => readFileSync(fileURLToPath(new URL(f, import.meta.url)), 'utf8');
	it('sits after the readiness intro on the `before` state, and after the Start row on the capture screen', () => {
		const wizard = src('./CalibrationWizard.svelte');
		expect(wizard).toMatch(/\{T\('calib\.readiness\.intro'\)\}<\/p> <MicBefore session=\{captureSession\} \{language\} place="readiness" \/>/);
		const before = wizard.slice(wizard.indexOf("{#if fry.step === 'before'}"), wizard.indexOf('{:else if fry.running}'));
		expect(before).toContain('<MicBefore');
		const capture = src('./VowelCapture.svelte');
		const actionsEnd = capture.indexOf('</div>', capture.indexOf('<div class="actions">'));
		expect(capture.lastIndexOf('<MicBefore')).toBeGreaterThan(actionsEnd);
		expect(capture.lastIndexOf('<MicBefore')).toBeLessThan(capture.indexOf('<div class="chart-box">'));
	});
});
