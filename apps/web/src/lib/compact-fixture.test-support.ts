/**
 * Lane 146b. A compact dictionary small enough for a unit test: the loader
 * tests serve these bytes where the app fetches `/data/<core>.bin.gz` and
 * `/data/<gloss>.bin.gz`, built by the same compiler as `pnpm dict:compact`.
 */
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { compileCompactDictionary } from '@ilya/dictionary/src/compact';
import { packCore, packGloss } from '@ilya/dictionary/src/compact-pack';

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

/** The same dictionary as the build ships it: each file named by its hash, and a packed copy beside it, which the app fetches first. */
export function packedFixture(...made: [words: string[], gloss?: Record<string, { E?: string; F?: string }>, homographs?: Record<string, unknown[]>]) {
	const { compact, files } = compactFixture('x', ...made);
	const [core, gloss] = [compact.core, compact.gloss].map((ref) => files.get(ref.file)!);
	const named = (kind: 'core' | 'gloss', bytes: Uint8Array, packed: Uint8Array) => {
		const name = `dictionary.${kind}.${createHash('sha256').update(bytes).digest('hex').slice(0, 8)}`;
		const gz = new Uint8Array(gzipSync(packed));
		files.set(`${name}.bin`, bytes);
		files.set(`${name}.bin.gz`, files.get(`${compact[kind].file}.gz`)!);
		files.set(`${name}.packed.bin.gz`, gz);
		return { ...compact[kind], file: `${name}.bin`, packed: { file: `${name}.packed.bin.gz`, bytes: gz.length } };
	};
	return { compact: { ...compact, core: named('core', core, packCore(core)), gloss: named('gloss', gloss, packGloss(gloss, core)) }, files };
}
