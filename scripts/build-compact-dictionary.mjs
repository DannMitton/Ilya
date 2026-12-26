#!/usr/bin/env node
/**
 * build-compact-dictionary.mjs — compile the compact dictionary (lane 146a, 2026-12-14)
 *
 * THE ONE COMMAND. Run it from the repository root after ANY change to the
 * dictionary JSON in data/ (the four NDJSON shards the manifest names, or
 * data/homographs.json), then commit everything it changed in data/:
 *
 *   pnpm dict:compact
 *   (same as: node scripts/build-compact-dictionary.mjs)
 *
 * It reads data/dictionary-manifest.json (`files`, `glossFiles`) and
 * data/homographs.json, compiles them with compileCompactDictionary()
 * (packages/dictionary/src/compact.ts), and then:
 *
 *   1. writes data/dictionary.core.<hash>.bin and data/dictionary.gloss.<hash>.bin,
 *      each also pre-gzipped as .bin.gz (<hash> = first 8 hex of the SHA-256
 *      of the uncompressed bytes), and packed, then gzipped, as .packed.bin.gz
 *      (packages/dictionary/src/compact-pack.ts), which the app fetches first;
 *   2. removes compact binaries the manifest will no longer name;
 *   3. PATCHES the manifest's `compact` key, leaving `hash`, `files`,
 *      `glossFiles`, and every other key as they were;
 *   4. rewrites the marked compact-dictionary block in .gitignore so the
 *      current binaries are tracked and old ones are not.
 *
 * The JSON stays the source of truth. A binary that no longer matches the
 * JSON fails packages/dictionary/tests/compact-dictionary.test.ts, which
 * names this command. scripts/build-dictionary.ts rewrites the manifest
 * wholesale, so after a dictionary rebuild run this command too.
 *
 *   node scripts/build-compact-dictionary.mjs --check   exits 1 if stale, writes nothing
 *
 * Needs Node 22.18 or later (it loads the TypeScript module directly). The
 * repository pins Node 24.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { compileCompactDictionary, COMPACT_FORMAT_VERSION } from '../packages/dictionary/src/compact.ts';
import { packCore, packGloss, unpackCore, unpackGloss } from '../packages/dictionary/src/compact-pack.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BIN_PATTERN = /^dictionary\.(core|gloss)\.[0-9a-f]{8}\.(bin|bin\.gz|packed\.bin\.gz)$/;
const IGNORE_BEGIN = '# Compact dictionary binaries: written by scripts/build-compact-dictionary.mjs. Do not edit by hand.';
const IGNORE_END = '# End compact dictionary binaries';

function lines(file) {
	return fs.readFileSync(file, 'utf-8').split(/\r?\n/);
}

/** Read the sources the manifest names and compile them. Writes nothing. */
export function compileFromData(dataDir = path.join(ROOT, 'data')) {
	const manifest = JSON.parse(fs.readFileSync(path.join(dataDir, 'dictionary-manifest.json'), 'utf-8'));
	const files = manifest.files ?? (manifest.file ? [manifest.file] : []);
	if (files.length === 0) throw new Error('the manifest names no dictionary files');
	const started = performance.now();
	const build = compileCompactDictionary({
		coreLines: files.flatMap((f) => lines(path.join(dataDir, f))),
		glossLines: (manifest.glossFiles ?? []).flatMap((f) => lines(path.join(dataDir, f))),
		homographs: JSON.parse(fs.readFileSync(path.join(dataDir, 'homographs.json'), 'utf-8'))
	});
	const compileMs = Math.round(performance.now() - started);
	const name = (kind, bytes) => `dictionary.${kind}.${sha8(bytes)}.bin`;
	return {
		manifest,
		build,
		compileMs,
		core: { name: name('core', build.core), bytes: build.core },
		gloss: { name: name('gloss', build.gloss), bytes: build.gloss }
	};
}

export function sha8(bytes) {
	return crypto.createHash('sha256').update(bytes).digest('hex').slice(0, 8);
}

/** Level-9 gzip with a fixed header (mtime 0, OS byte 3), so it is the same on every machine running one zlib. */
export function gzip(bytes) {
	const out = zlib.gzipSync(bytes, { level: 9 });
	out[9] = 3;
	return out;
}

/** The name that a binary's packed copy is served under. */
const packedName = (name) => name.replace(/\.bin$/, '.packed.bin.gz');

/** Both binaries, packed and gzipped. Stops the build unless each comes back byte for byte. */
export function packBoth(core, gloss) {
	const packed = { core: packCore(core), gloss: packGloss(gloss, core) };
	const same = Buffer.compare(unpackCore(packed.core), core) === 0 && Buffer.compare(unpackGloss(packed.gloss, core), gloss) === 0;
	if (!same) throw new Error('a packed dictionary does not unpack to the same bytes');
	return { core: gzip(packed.core), gloss: gzip(packed.gloss) };
}

/** The manifest with the `compact` key set and every other key as it was. */
export function withCompactKey(manifest, result, gzSizes, packed) {
	const ref = (kind) => ({
		file: result[kind].name,
		bytes: result[kind].bytes.length,
		gzBytes: gzSizes[kind],
		packed: { file: packedName(result[kind].name), bytes: packed[kind].length }
	});
	return {
		...manifest,
		compact: {
			format: COMPACT_FORMAT_VERSION,
			entries: result.build.stats.entries,
			core: ref('core'),
			gloss: ref('gloss')
		}
	};
}

function gitignoreBlock(names) {
	const lines = [IGNORE_BEGIN, 'data/dictionary.core.*.bin', 'data/dictionary.core.*.bin.gz', 'data/dictionary.gloss.*.bin', 'data/dictionary.gloss.*.bin.gz'];
	for (const n of names) lines.push(`!data/${n}`, `!data/${n}.gz`, `!data/${packedName(n)}`);
	lines.push(IGNORE_END);
	return lines.join('\n');
}

function updateGitignore(names) {
	const file = path.join(ROOT, '.gitignore');
	const text = fs.readFileSync(file, 'utf-8');
	const block = gitignoreBlock(names);
	const start = text.indexOf(IGNORE_BEGIN);
	const end = text.indexOf(IGNORE_END);
	let next;
	if (start >= 0 && end > start) next = text.slice(0, start) + block + text.slice(end + IGNORE_END.length);
	else next = text.replace(/\n*$/, '\n\n') + block + '\n';
	if (next !== text) fs.writeFileSync(file, next, 'utf-8');
}

function mb(n) {
	return (n / 1e6).toFixed(2) + ' MB';
}

function main() {
	const dataDir = path.join(ROOT, 'data');
	const check = process.argv.includes('--check');
	const result = compileFromData(dataDir);
	const { stats } = result.build;

	if (check) {
		const stale = [];
		const named = result.manifest.compact;
		const fresh = packBoth(result.core.bytes, result.gloss.bytes);
		for (const kind of ['core', 'gloss']) {
			const want = result[kind];
			const file = path.join(dataDir, want.name);
			if (named?.[kind]?.file !== want.name) stale.push(`manifest compact.${kind}.file is ${named?.[kind]?.file ?? 'absent'}, expected ${want.name}`);
			if (!fs.existsSync(file) || !fs.readFileSync(file).equals(want.bytes)) stale.push(`${want.name} is missing or differs`);
			const packed = path.join(dataDir, packedName(want.name));
			if (!fs.existsSync(packed) || !zlib.gunzipSync(fs.readFileSync(packed)).equals(zlib.gunzipSync(fresh[kind]))) stale.push(`${packedName(want.name)} is missing or differs`);
			if (!fs.existsSync(file + '.gz') || !zlib.gunzipSync(fs.readFileSync(file + '.gz')).equals(want.bytes)) stale.push(`${want.name}.gz is missing or differs`);
		}
		if (stale.length) {
			console.error(`Compact dictionary is stale. Run: pnpm dict:compact\n  ${stale.join('\n  ')}`);
			process.exit(1);
		}
		console.log(`Compact dictionary is current (${result.core.name}, ${result.gloss.name}).`);
		return;
	}

	const gzSizes = {};
	const packed = packBoth(result.core.bytes, result.gloss.bytes);
	for (const kind of ['core', 'gloss']) {
		const { name, bytes } = result[kind];
		const gz = gzip(bytes);
		fs.writeFileSync(path.join(dataDir, name), bytes);
		fs.writeFileSync(path.join(dataDir, name + '.gz'), gz);
		fs.writeFileSync(path.join(dataDir, packedName(name)), packed[kind]);
		gzSizes[kind] = gz.length;
		console.log(`  Written: ${name} (${mb(bytes.length)}; gzip ${mb(gz.length)}; packed ${mb(packed[kind].length)})`);
	}

	const keep = new Set([result.core.name, result.gloss.name].flatMap((n) => [n, n + '.gz', packedName(n)]));
	for (const f of fs.readdirSync(dataDir)) {
		if (BIN_PATTERN.test(f) && !keep.has(f)) {
			fs.unlinkSync(path.join(dataDir, f));
			console.log(`  Removed: ${f}`);
		}
	}

	const manifestPath = path.join(dataDir, 'dictionary-manifest.json');
	const next = withCompactKey(result.manifest, result, gzSizes, packed);
	fs.writeFileSync(manifestPath, JSON.stringify(next, null, 2) + '\n', 'utf-8');
	updateGitignore([result.core.name, result.gloss.name]);

	const k = (x) => x.toLocaleString('en-CA');
	const st = stats.strings;
	console.log(`  Entries ${k(stats.entries)}; homograph headwords ${k(stats.homographs)}; distinct short strings e ${k(st.e)}, f ${k(st.f)}, p ${k(st.p)}, l ${k(st.l)}.`);
	console.log(`  Gloss tier: ${k(stats.glossStrings)} distinct strings; E on ${k(stats.glossE)}, F on ${k(stats.glossF)}; ${k(stats.glossSkipped)} lines skipped (word not in core). Flag T: core ${k(stats.flagsCore)}, gloss ${k(stats.flagsGloss)}.`);
	console.log(`  Compiled in ${result.compileMs} ms. Manifest: compact key set; hash ${next.hash} unchanged.`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
