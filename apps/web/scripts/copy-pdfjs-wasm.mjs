/**
 * copy-pdfjs-wasm.mjs — put pdf.js's own codec modules, and its character
 * tables, where the browser can fetch them.
 *
 * N.96. `pdfjs-dist` 6.x decodes JBIG2, JPEG 2000, and ICC colour in
 * WebAssembly rather than in JavaScript. The worker fetches those modules at
 * decode time from whatever directory `getDocument`'s `wasmUrl` names, and
 * with no `wasmUrl` it builds the literal URL `"null" + "jbig2.wasm"`, fails
 * the fetch, fails the fallback `import()`, and paints NOTHING. A JBIG2 scan
 * then renders as a correctly sized, entirely white page with no error thrown
 * anywhere the app can see it. That is the whole of N.96.
 *
 * `page-pdf.ts` passes `wasmUrl: '/pdfjs-wasm/'`, which is this directory.
 *
 * THE COPIES ARE GENERATED, NEVER EDITED, AND NEVER COMMITTED, for
 * the reason the old page reader's copy was (`apps/web/static/reader/`):
 * `apps/web/static/pdfjs-wasm/` is gitignored,
 * because an untracked file blocks the ship script, and because a second copy
 * of a dependency's binaries in the repository is a copy that can drift from
 * the pinned version in the lockfile. `pdfjs-dist` is pinned exactly, so the
 * lockfile is the source of truth for these bytes.
 *
 * THE WHOLE DIRECTORY IS COPIED, not only `jbig2.*`. The other codecs fail the
 * identical way on the identical code path, so shipping a subset would leave
 * the same silent blank page waiting behind a JPEG 2000 scan. The LICENSE_*
 * files travel with the binaries they cover.
 *
 * THE CHARACTER TABLES (`cmaps/`, served from `/pdfjs-cmaps/`) are the ones the
 * PDF standard names and a PDF need not carry. A PDF that names one could not be
 * opened at all without them (2026-12-25).
 * All are copied, for the reason above, with their licence.
 *
 * IT FAILS LOUDLY, for stamp-sw.mjs's reason. A silent no-op here restores
 * N.96 in a build that otherwise looks healthy.
 */
import { copyFileSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const fail = (why) => {
	console.error(`copy-pdfjs-wasm: ${why}`);
	process.exit(1);
};

/** `required` is named rather than counted, so a file that disappears upstream is
 * a failure here and not a blank or refused page in front of a singer. */
const FOLDERS = [
	{
		from: 'wasm',
		to: 'pdfjs-wasm',
		required: [
			'jbig2.wasm',
			'jbig2_nowasm_fallback.js',
			'openjpeg.wasm',
			'openjpeg_nowasm_fallback.js',
			'qcms_bg.wasm',
			'quickjs-eval.js',
			'quickjs-eval.wasm'
		],
		without: 'a build without it renders JBIG2 and JPEG 2000 pages blank with no error'
	},
	{
		from: 'cmaps',
		to: 'pdfjs-cmaps',
		required: ['LICENSE', 'UniJIS-UTF16-H.bcmap', 'Adobe-Japan1-UCS2.bcmap', '90ms-RKSJ-H.bcmap'],
		without: 'a build without it refuses every PDF that names a character table it does not carry'
	}
];

for (const { from, to, required, without } of FOLDERS) {
	const source = new URL(`../node_modules/pdfjs-dist/${from}/`, import.meta.url);
	const dest = new URL(`../static/${to}/`, import.meta.url);
	let files;
	try {
		files = readdirSync(source).filter((n) => !n.startsWith('.') && statSync(new URL(n, source)).isFile());
	} catch (err) {
		fail(
			`could not read ${fileURLToPath(source)}: ${err.message}. ` +
				'Install dependencies first; these bytes come from the pinned pdfjs-dist.'
		);
	}
	for (const name of required) {
		if (!files.includes(name)) {
			fail(`${name} is missing from ${fileURLToPath(source)}. pdf.js fetches it by that exact name, so ${without}.`);
		}
	}

	// Rebuilt from scratch each time, so a file dropped upstream cannot linger here
	// and go on being served after the dependency stops shipping it.
	rmSync(dest, { recursive: true, force: true });
	mkdirSync(dest, { recursive: true });

	let bytes = 0;
	for (const name of files) {
		copyFileSync(new URL(name, source), new URL(name, dest));
		bytes += statSync(new URL(name, source)).size;
	}
	console.log(`copy-pdfjs-wasm: ${files.length} files, ${bytes} bytes -> static/${to}/`);
}
