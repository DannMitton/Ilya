// @ts-nocheck: a plain build script; src/lib/third-party-licences.test.ts imports it, which brings it into svelte-check.
/**
 * third-party-licences.mjs: write the licence notices of the code Ilya ships, in one file
 * a singer can open (C6, the release licence sweep, 2026-12-14).
 *
 * WHY. Vite's minifier keeps few licence comments: the MIT notices of Svelte, SvelteKit,
 * Vite, clsx, and esm-env, and most of pdf.js's and tesseract.js's, are not in the built
 * JavaScript. MIT, ISC, BSD, and Apache 2.0 each ask that their notice go with every copy,
 * so Ilya serves them here, at `/licences/third-party.txt`.
 *
 * WHAT. `SHIPPED` lists every package whose code reaches the browser, as read from the
 * source maps of a production build (`tools/licence-sweep/shipped-packages.mjs`), plus the
 * files Ilya serves unchanged from a package or from `static/`. Each entry's text comes from
 * the installed package's own licence file, or, where a component carries none, from
 * `third_party/licences/` (its README says where each was copied from).
 *
 * The output is committed, so a change shows in review, and
 * `src/lib/third-party-licences.test.ts` fails when this script would write something else
 * (a bumped package, a new licence text). Run: `node scripts/third-party-licences.mjs`.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = fileURLToPath(new URL('../', import.meta.url));
const REPO = join(WEB, '..', '..');
const VENDORED = join(REPO, 'third_party', 'licences');
export const OUT = join(WEB, 'static', 'licences', 'third-party.txt');

/** Finds a package's folder the way Node would, from `from` upwards (pnpm links each package's own dependencies beside it). */
function packageDir(name, from = WEB) {
	for (let dir = from; ; dir = dirname(dir)) {
		for (const candidate of [join(dir, 'node_modules', name), ...(dir.endsWith('node_modules') ? [join(dir, name)] : [])]) {
			if (existsSync(join(candidate, 'package.json'))) return realpathSync(candidate);
		}
		if (dirname(dir) === dir) throw new Error(`third-party-licences: ${name} is not installed (looked from ${from})`);
	}
}

/** The package's own licence file: LICENSE, LICENSE.md, LICENCE, COPYING, in that order of preference. */
function licenceFileOf(dir) {
	const names = readdirSync(dir).filter((f) => /^(licen[cs]e|copying)(\.(md|txt))?$/i.test(f)).sort();
	return names.length ? join(dir, names[0]) : null;
}

/** Packages that carry no licence file in npm: the texts from their own repositories (`third_party/licences/README.md`). */
const NO_FILE = {
	webmscore: ['webmscore-LICENSE.GPL.txt'],
	'onnxruntime-web': ['onnxruntime-LICENSE.txt', 'onnxruntime-ThirdPartyNotices.txt'],
	'onnxruntime-common': ['onnxruntime-LICENSE.txt'],
};

const npm = (name, via, use) => ({ kind: 'npm', name, via, use });
const vendored = (title, licence, file, use) => ({ kind: 'vendored', title, licence, file, use });

/** Order: what a singer meets first (the interface), then each reader, then data. */
export const SHIPPED = [
	npm('svelte', null, 'The interface (compiled into every page).'),
	npm('@sveltejs/kit', null, 'The interface: routing and loading.'),
	npm('clsx', 'svelte', 'Used by Svelte.'),
	npm('esm-env', 'svelte', 'Used by Svelte and SvelteKit.'),
	npm('vite', null, 'A small loader Vite writes into the built pages.'),
	npm('pdfjs-dist', null, 'Opens a PDF score (pdf.js, Mozilla). Its WebAssembly decoders are served with their own licence files in /pdfjs-wasm/, and Adobe’s character tables with theirs in /pdfjs-cmaps/.'),
	vendored('core-js 3.49.0 (inside pdf.js’s legacy build)', 'MIT', 'core-js-LICENSE.txt', 'Gives an older browser the functions pdf.js calls.'),
	npm('webmscore', null, 'Opens a MuseScore file (.mscz). The npm package carries no licence file; the text below is the project’s own.'),
	vendored('denigma', 'MIT', 'denigma-LICENSE.txt', 'Opens a Finale file (/denigma_wasm_mnx.wasm), by Robert G. Patterson and Chris Roode.'),
	vendored('musxdom (linked into denigma)', 'MIT', 'musxdom-LICENSE.txt', 'Reads Finale’s document model.'),
	vendored('mnxdom (linked into denigma)', 'MIT', 'mnxdom-LICENSE.txt', 'Writes MNX.'),
	vendored('pugixml (linked into denigma)', 'MIT', 'pugixml-LICENSE.md', 'Reads XML.'),
	vendored('JSON for Modern C++ (linked into denigma)', 'MIT', 'nlohmann-json-LICENSE.MIT', 'Reads and writes JSON.'),
	vendored('Modern C++ JSON schema validator (linked into denigma)', 'MIT', 'json-schema-validator-LICENSE.txt', 'Checks MNX against its schema.'),
	npm('homr-web', null, 'Reads a scanned score (Ilya’s changed copy, source in third_party/homr-web/).'),
	npm('@techstark/opencv-js', 'homr-web', 'Image processing for the scan reader.'),
	npm('delaunator', 'homr-web', 'Geometry for the scan reader.'),
	npm('robust-predicates', ['homr-web', 'delaunator'], 'Geometry for the scan reader.'),
	npm('onnxruntime-web', null, 'Runs the scan reader’s models. Its WebAssembly engine is served from /omr/ort/.'),
	npm('onnxruntime-common', 'onnxruntime-web', 'Part of onnxruntime-web.'),
	npm('tesseract.js', null, 'Reads the words under the notes and in a photographed poem. Also served as /omr/models/underlay/worker.min.js.'),
	npm('tesseract.js-core', 'tesseract.js', 'Tesseract itself, compiled to WebAssembly (/omr/models/underlay/tesseract-core-simd-lstm.wasm.js).'),
	npm('regenerator-runtime', 'tesseract.js', 'Used by tesseract.js.'),
	vendored('Tesseract Russian language data (@tesseract.js-data/rus 1.0.0, from naptha/tessdata)', 'Apache-2.0', 'tessdata-naptha-LICENSE.txt', 'Reads a photographed poem in the modern spelling (/omr/models/underlay/rus.traineddata.gz, unchanged). The npm package’s licence field says MIT and it carries no licence file; the data comes from naptha/tessdata, whose licence follows.'),
	vendored('Tesseract Italian language data (@tesseract.js-data/ita 1.0.0, from naptha/tessdata)', 'Apache-2.0', 'tessdata-naptha-LICENSE.txt', 'Reads the tempo words of a scanned score (/omr/models/underlay/ita.traineddata.gz, unchanged). The npm package’s licence field says MIT and it carries no licence file; the data comes from naptha/tessdata, whose licence follows.'),
	vendored('Tesseract tessdata_best, Cyrillic', 'Apache-2.0', 'tessdata_best-LICENSE.txt', 'Ilya’s own model for the words under the notes and for photographed poems (/omr/models/underlay/rus_prereform_r2_29000.traineddata) was fine-tuned from Tesseract’s Cyrillic.traineddata, changed by Ilya to read pre-reform Russian.'),
	npm('libheif-js', null, 'Opens a HEIC photograph (/heif/libheif.wasm, its licence served beside it).'),
];

function entryText(e) {
	if (e.kind === 'npm') {
		// `via` is the package (or chain of packages) that depends on this one.
		const parent = [e.via ?? []].flat().reduce((from, name) => packageDir(name, from), WEB);
		const dir = packageDir(e.name, parent);
		const pj = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
		const file = licenceFileOf(dir);
		const text = file ? readFileSync(file, 'utf8') : (NO_FILE[e.name] ?? null)?.map((f) => readFileSync(join(VENDORED, f), 'utf8')).join('\n\n');
		if (text == null) throw new Error(`third-party-licences: ${e.name} carries no licence file and none is vendored`);
		return { heading: `${pj.name} ${pj.version}`, licence: e.name === 'webmscore' ? 'GPL-3.0 (the package’s licence field says only "GPL"; its project’s LICENSE.GPL names version 3)' : String(pj.license), use: e.use, text };
	}
	return { heading: e.title, licence: e.licence, use: e.use, text: readFileSync(join(VENDORED, e.file), 'utf8') };
}

export function render() {
	const rule = '='.repeat(78);
	const parts = [
		'Ilya: licences of the third-party code it ships',
		'',
		'Ilya is © 2026 Dann Mitton, licensed under the GNU Affero General Public License,',
		'version 3 only; its source is at https://github.com/DannMitton/Ilya.',
		'',
		'This file gives the licence of each component that reaches your browser and that',
		'Ilya did not write, in the words its authors chose. Fonts carry their licences',
		'beside them in /fonts/; homr’s models and their licence are listed in NOTICES.md.',
		'Generated by apps/web/scripts/third-party-licences.mjs.',
		'',
	];
	for (const e of SHIPPED) {
		const { heading, licence, use, text } = entryText(e);
		parts.push(rule, heading, `Licence: ${licence}`, `In Ilya: ${use}`, rule, '', text.replace(/\r\n/g, '\n').trimEnd(), '', '');
	}
	return parts.join('\n');
}

if (import.meta.url === `file://${process.argv[1]}`) {
	mkdirSync(dirname(OUT), { recursive: true });
	writeFileSync(OUT, render());
	console.log(`third-party-licences: ${SHIPPED.length} components -> static/licences/third-party.txt`);
}
