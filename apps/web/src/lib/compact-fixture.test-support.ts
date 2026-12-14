/**
 * Lane 146b. A compact dictionary small enough for a unit test: the loader
 * tests serve these bytes where the app fetches `/data/<core>.bin.gz` and
 * `/data/<gloss>.bin.gz`, built by the same compiler as `pnpm dict:compact`.
 */
import { gzipSync } from 'node:zlib';
import { compileCompactDictionary } from '@ilya/dictionary/src/compact';

export interface CompactFixture {
	/** The manifest's `compact` key, file names carrying `tag`. */
	compact: { format: number; entries: number; core: { file: string; bytes: number; gzBytes: number }; gloss: { file: string; bytes: number; gzBytes: number } };
	/** Served bytes by file name: the raw `.bin` and the gzipped `.bin.gz`. */
	files: Map<string, Uint8Array>;
}

export function compactFixture(tag: string, words: string[], gloss: Record<string, { E?: string; F?: string }> = {}, homographs: Record<string, unknown[]> = {}): CompactFixture {
	const build = compileCompactDictionary({
		coreLines: [...words].sort().map((w) => JSON.stringify([w, { s: 1, e: 'x', f: 'y', p: 'noun', l: w }])),
		glossLines: Object.entries(gloss).map((pair) => JSON.stringify(pair)),
		homographs
	});
	const core = { file: `dictionary.core.${tag}.bin`, bytes: build.core.length, gzBytes: 0 };
	const glossRef = { file: `dictionary.gloss.${tag}.bin`, bytes: build.gloss.length, gzBytes: 0 };
	const files = new Map<string, Uint8Array>();
	for (const [ref, bytes] of [[core, build.core], [glossRef, build.gloss]] as const) {
		const gz = new Uint8Array(gzipSync(bytes));
		ref.gzBytes = gz.length;
		files.set(ref.file, bytes);
		files.set(`${ref.file}.gz`, gz);
	}
	return { compact: { format: 1, entries: words.length, core, gloss: glossRef }, files };
}

/** A response carrying `bytes`, with its length, as a static server sends it. */
export function binaryResponse(bytes: Uint8Array): Response {
	return new Response(bytes.slice(), { status: 200, headers: { 'content-length': String(bytes.length) } });
}
