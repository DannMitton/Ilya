/**
 * THE MICROPHONE'S PERMISSION, AS THE PAGE CAN READ IT (lane 117, brief `brief-code-microphone-step_r2_2026-12-08.md` step 3).
 *
 * One answer, five states:
 *   - `pending`: not yet answered. The start state, and the only state on the server. The line that announces the browser's prompt shows
 *     for nothing while `pending`, so a granted singer never sees it flash and a server render carries none.
 *   - `granted`, `prompt`, `denied`: `navigator.permissions.query({ name: 'microphone' })`'s own answer.
 *   - `unknown`: the API is missing, or the query throws or rejects (older Firefox rejects `microphone` with a TypeError).
 *
 * The query knows nothing of an operating system's own dialogue (macOS asks the first time a browser uses the microphone), so the line
 * cannot promise one prompt; it says what the page knows.
 *
 * THE STUB: under `?capture=stub` (development server only, `chart/stub-switch.ts`) the answer is `granted`, so the browser tests that use the
 * stub see the screens as a granted singer does, and need no edit.
 */
import { captureStubOn } from './chart/stub-switch';

export type MicPermission = 'pending' | 'granted' | 'prompt' | 'denied' | 'unknown';

/** What the reader needs from the browser; injectable for tests. */
export interface MicPermissionEnv {
	/** `navigator.permissions`, or undefined where there is none (the server, an old browser). */
	permissions?: Pick<Permissions, 'query'>;
	/** Whether the development stub is on. Defaults to `captureStubOn()`. */
	stub?: boolean;
}

const browserEnv = (): MicPermissionEnv => ({
	permissions: typeof navigator === 'undefined' ? undefined : navigator.permissions
});

/** The browser's answer as a status object, or null for `unknown` (no API, a throw, a rejection, or a state this file does not know). */
async function queryStatus(env: MicPermissionEnv): Promise<PermissionStatus | null> {
	const permissions = env.permissions;
	if (!permissions || typeof permissions.query !== 'function') return null;
	try {
		// `microphone` is not in every lib's PermissionName; the cast is the API's own shape.
		const status = await permissions.query({ name: 'microphone' as PermissionName });
		return status && ['granted', 'prompt', 'denied'].includes(status.state) ? status : null;
	} catch {
		return null;
	}
}

/** Reads the permission once. Never `pending`: that is the caller's state until this settles. */
export async function readMicPermission(env: MicPermissionEnv = browserEnv()): Promise<Exclude<MicPermission, 'pending'>> {
	if (env.stub ?? captureStubOn()) return 'granted';
	const status = await queryStatus(env);
	return status ? (status.state as 'granted' | 'prompt' | 'denied') : 'unknown';
}

/**
 * Reads the permission now, again when the page becomes visible, and on the status's `change` event where the browser offers it. Calls
 * `onState` with each answer. Returns the way to stop. Does nothing on the server, where the caller's state stays `pending`.
 */
export function watchMicPermission(onState: (state: Exclude<MicPermission, 'pending'>) => void, env?: MicPermissionEnv): () => void {
	if (typeof document === 'undefined' && !env) return () => undefined;
	const e = env ?? browserEnv();
	let stopped = false;
	let status: PermissionStatus | null = null;
	const onChange = () => {
		if (!stopped && status) onState(status.state as 'granted' | 'prompt' | 'denied');
	};
	const read = () => {
		if (e.stub ?? captureStubOn()) {
			if (!stopped) onState('granted');
			return;
		}
		void queryStatus(e).then((s) => {
			if (stopped) return;
			if (s !== status) {
				status?.removeEventListener?.('change', onChange);
				status = s;
				status?.addEventListener?.('change', onChange);
			}
			onState(s ? (s.state as 'granted' | 'prompt' | 'denied') : 'unknown');
		});
	};
	const onVisible = () => {
		if (document.visibilityState !== 'hidden') read();
	};
	read();
	if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVisible);
	return () => {
		stopped = true;
		status?.removeEventListener?.('change', onChange);
		if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVisible);
	};
}

/**
 * Whether the line that announces the browser's prompt shows: for `prompt` and `unknown` only, and only while this visit has not asked for
 * the microphone. Never while `pending`, never for `granted`, never for `denied` (the existing paths speak then: `calib.readiness.noMic` on
 * the readiness screen, `pacifier.error.micPermission` on the capture screen).
 */
export function micLineShows(state: MicPermission, visitAsked: boolean): boolean {
	return (state === 'prompt' || state === 'unknown') && !visitAsked;
}

/** Whether the first Start of a take asks for the microphone inside the tap (brief step 1): any state but `granted`, while this visit has not asked. */
export function primeAtTap(state: MicPermission, visitAsked: boolean): boolean {
	return state !== 'granted' && !visitAsked;
}
