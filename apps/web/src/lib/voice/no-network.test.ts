/**
 * "THE SOUND STAYS ON THIS DEVICE" (lane 117, brief `brief-code-microphone-step_r2_2026-12-08.md` step 4; Fable's review B2 and N5). The line
 * `calib.mic.before` says so; these tests hold the code to it.
 *
 *   1. No source file under `voice/` or `components/Drawer/` (`.ts` and `.svelte`, tests excluded) names a way to reach the network. Raw text, no
 *      comment stripping: a comment that names one fails too, and its writer rewords it. `postMessage` is allowed: `live.ts` posts the audio
 *      worklet's chunks to the page with it, which is not the network.
 *   2. `live.ts`, the one file that holds the microphone's audio, imports only from `voice/engine/`, and only the modules listed here.
 *   3. The session's contract and the modules that carry a take's record out of the engine name no audio type, so the session hands out numbers,
 *      never audio.
 */
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url));
const LIB = join(HERE, '..');

function sources(dir: string): string[] {
	const out: string[] = [];
	for (const name of readdirSync(dir)) {
		const p = join(dir, name);
		if (statSync(p).isDirectory()) out.push(...sources(p));
		else if ((name.endsWith('.ts') || name.endsWith('.svelte')) && !name.endsWith('.test.ts')) out.push(p);
	}
	return out;
}

/** What can send a byte off the device from a page, or load code that could. */
export const NETWORK = ['fetch(', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'EventSource', 'RTCPeerConnection', 'FormData', 'importScripts', 'serviceWorker', 'new Worker', 'import('];

describe('the sound stays on this device', () => {
	const files = [...sources(join(LIB, 'voice')), ...sources(join(LIB, 'components', 'Drawer'))];

	it('reads the two folders (a sanity check on the walk)', () => {
		const names = files.map((f) => relative(LIB, f));
		expect(names).toContain(join('voice', 'engine', 'live.ts'));
		expect(names).toContain(join('voice', 'MicBefore.svelte'));
		expect(names).toContain(join('components', 'Drawer', 'Drawer.svelte'));
		expect(names.some((n) => n.endsWith('.test.ts'))).toBe(false);
	});

	it('no voice or Drawer source names a way to the network', () => {
		const found: string[] = [];
		for (const f of files) {
			const text = readFileSync(f, 'utf8');
			for (const token of NETWORK) if (text.includes(token)) found.push(`${relative(LIB, f)}: ${token}`);
		}
		expect(found).toEqual([]);
	});

	it('live.ts and the modules it was split into import only these modules, all under voice/engine/', () => {
		const importsOf = (file: string): string[] => {
			const text = readFileSync(join(LIB, 'voice', 'engine', file), 'utf8');
			const from = [...text.matchAll(/^(?:import|export)[^;]*?from\s+'([^']+)'/gms)].map((m) => m[1]);
			const bare = [...text.matchAll(/^import\s+'([^']+)'/gm)].map((m) => m[1]);
			return [...from, ...bare].sort();
		};
		expect(importsOf('live.ts')).toEqual(['./analyze', './capture-file', './clock', './detector', './errors', './extract', './live-debug', './mic-graph', './readiness', './session', './take-buffer', './types']);
		expect(importsOf('mic-graph.ts')).toEqual(['./errors', './live-debug']);
		expect(importsOf('take-buffer.ts')).toEqual([]);
		expect(importsOf('live-debug.ts')).toEqual(['./voice-log']);
		expect(importsOf('voice-log.ts')).toEqual([]);
	});

	it('the session’s contract and the take’s record name no audio type: the session hands out numbers, never audio', () => {
		for (const f of ['engine/session.ts', 'engine/types.ts', 'takes.ts', 'seam.ts']) {
			const text = readFileSync(join(LIB, 'voice', f), 'utf8');
			for (const word of ['Float32Array', 'Float64Array', 'ArrayBuffer', 'Blob', 'MediaStream']) expect(text, `${f}: ${word}`).not.toContain(word);
		}
	});
});
