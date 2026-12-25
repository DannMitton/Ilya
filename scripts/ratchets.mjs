#!/usr/bin/env node
/**
 * The architecture ratchets. Run from the repository root:
 *
 *   node scripts/ratchets.mjs
 *
 * Exits non-zero, naming each breach, when any of these is true:
 *
 * 1. FILE SIZE. A source file listed in scripts/ratchets.json has grown past
 *    its ceiling, or an unlisted source file is longer than newFileMaxLines.
 *    New work goes into a new module rather than into an already large file.
 *    A file that has shrunk more than MAX_SLACK lines under its ceiling is a
 *    breach too, so the room it gave up cannot be filled again unseen. This
 *    check alone also walks tools/, scripts/, and tests/.
 * 2. LAYERING. Code under packages/<name>/src imports from the application
 *    (apps/, or SvelteKit's $lib alias). Dependencies run one way: the app
 *    uses the packages, and the packages know nothing about the app.
 * 3. PACKAGE SURFACE. Application source reaches into a package's files by
 *    a relative path (../packages/...) instead of through its @ilya/ name.
 *    Tests are exempt, because they may load a package's fixtures directly.
 * 4. MODULES. A file under apps/web/src/lib/<m>/, for <m> one of the six
 *    modules in MODULES below, imports a module <m> may not import. Tests
 *    are NOT exempt here: they obey the same table. Added by N.174 D.2.0,
 *    2026-09-27, per the module map (n174-B, section 8).
 *
 * 5. ONE FILE'S IMPORTS. A rule in scripts/ratchets.json, `importRules`, is
 *    broken. Each rule names a file and one of three limits: `only` (it may
 *    import these and nothing else), `never` (it may import none of these),
 *    or `importedOnlyBy` (these files, and tests, may import it).
 *
 * A ceiling or an import rule whose file no longer exists is a breach too, so
 * a moved file cannot lose its rule silently: move the key with the file.
 *
 * An import is read from code, never from a comment: `import x from`,
 * `import 'x'`, `export … from`, `import('x')`, `new URL('x', import.meta.url)`,
 * and `import.meta.glob`. `tests/ratchets.test.ts` holds each check.
 *
 * Added on the audit branch, 2026-09-26. The idea of a ratchet in CI comes
 * from Fable's ruling of 2026-08-03 (claude/fable-ruling-e22-three-audit-
 * assessment_2026-08-03.md, 7.2), which asked for one on the colour fallbacks.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, posix, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const IS_SOURCE = /\.(ts|svelte)$/;
const IS_TOOL = /\.(ts|mjs|svelte)$/;
const IS_TEST = /\.(test|spec)\.ts$|\.d\.ts$/;
/** A test's helper loads fixtures as a test does. */
const IS_TEST_SUPPORT = /\.(test-)?support\.ts$/;
/** How far a file may sit under its ceiling before the ceiling must follow it down. */
export const MAX_SLACK = 25;

const LIB = 'apps/web/src/lib/';
/** Check 4: what each module under apps/web/src/lib/ may import. */
const MODULES = {
	reader: [],
	score: ['reader'],
	voice: ['reader', 'score'],
	analysis: ['reader', 'score', 'voice'],
	melody: ['reader', 'score', 'voice', 'analysis'],
	insights: ['reader', 'score', 'voice', 'analysis'],
};

/** The files under `dir` whose names match, as paths from `root`. A folder that does not exist has none. */
function walk(root, dir, wanted, out = []) {
	let entries;
	try {
		entries = readdirSync(join(root, dir));
	} catch {
		return out;
	}
	for (const name of entries) {
		if (name === 'node_modules') continue;
		const rel = `${dir}/${name}`;
		if (statSync(join(root, rel)).isDirectory()) walk(root, rel, wanted, out);
		else if (wanted.test(name)) out.push(rel.split(sep).join('/'));
	}
	return out;
}

/** A file's text with its comments blanked. A string is passed over whole, so that a `//` or a glob's `/*` inside one stays. */
const withoutComments = (text) =>
	text.replace(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (m) => (m[0] === "'" || m[0] === '"' ? m : ' '));

const SPEC = String.raw`['"]([$@.\w][^'"\s]*)['"]`;
/** An import the way a script writes it. */
const STATEMENT = new RegExp(String.raw`\b(?:import|export)\s[^'"]*?from\s*${SPEC}|\bimport\s*${SPEC}|new\s+URL\(\s*${SPEC}\s*,\s*import\.meta\.url\s*\)`, 'g');
/** An import that is asked for while the page runs, which a Svelte file's markup may hold too. */
const CALL = new RegExp(String.raw`\bimport\(\s*${SPEC}\s*\)`, 'g');
const GLOB = /import\.meta\.glob(?:<[^(]*>)?\(\s*(\[[^\]]*\]|'[^']*'|"[^"]*")/g;
const SCRIPT_BLOCK = /<script[^>]*>([\s\S]*?)<\/script>/g;

/** Every specifier a file imports, however it is written. */
export function importsOf(file, text) {
	const svelte = file.endsWith('.svelte');
	const code = withoutComments(svelte ? [...text.matchAll(SCRIPT_BLOCK)].map((m) => m[1]).join('\n') : text);
	const markup = svelte ? text.replace(SCRIPT_BLOCK, '').replace(/<!--[\s\S]*?-->/g, '') : '';
	return [
		...[...code.matchAll(STATEMENT)].map((m) => m[1] ?? m[2] ?? m[3]),
		...[...`${code}\n${markup}`.matchAll(CALL)].map((m) => m[1]),
		...[...code.matchAll(GLOB)].flatMap((m) => [...m[1].matchAll(/['"]([^'"]+)['"]/g)].map((g) => g[1])),
	];
}

/** An import as a path from the root, with no `.ts`; a package's name stays as it is written. */
function pathOfSpec(file, spec) {
	const path = spec.startsWith('$lib/') ? LIB + spec.slice('$lib/'.length) : spec.startsWith('.') ? posix.normalize(posix.join(posix.dirname(file), spec)) : spec;
	return path.replace(/\.ts$/, '');
}
/** The module a repository path sits in, or null outside the six. */
function moduleOfPath(path) {
	if (!path.startsWith(LIB)) return null;
	const name = path.slice(LIB.length).split('/')[0];
	return name in MODULES ? name : null;
}

/** Every check, on the tree at `root` with the settings of scripts/ratchets.json. */
export function check(root, config) {
	const files = ['apps/web/src', ...readdirSync(join(root, 'packages')).map((p) => `packages/${p}/src`)].flatMap((d) => walk(root, d, IS_SOURCE));
	const sized = [...files, ...['tools', 'scripts', 'tests'].flatMap((d) => walk(root, d, IS_TOOL))];
	const breaches = [];
	const canLower = [];

	// 1. File size.
	for (const file of sized) {
		if (IS_TEST.test(file) || file in config.exempt) continue;
		const text = readFileSync(join(root, file), 'utf8');
		const lines = text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
		const ceiling = config.ceilings[file];
		if (ceiling === undefined) {
			if (lines > config.newFileMaxLines) breaches.push(`SIZE  ${file} is ${lines} lines, over the ${config.newFileMaxLines}-line limit for a file without a ceiling.`);
		} else if (lines > ceiling) {
			breaches.push(`SIZE  ${file} is ${lines} lines, over its ceiling of ${ceiling}. Move the new work into a new module, or raise the ceiling on purpose in scripts/ratchets.json.`);
		} else if (ceiling - lines > MAX_SLACK) {
			breaches.push(`SLACK ${file} is ${lines} lines, ${ceiling - lines} under its ceiling of ${ceiling}. Write ${lines} in scripts/ratchets.json.`);
		} else if (lines < ceiling) canLower.push(`${file}: ${ceiling} -> ${lines}`);
	}
	for (const file of Object.keys(config.ceilings)) {
		if (!sized.includes(file)) breaches.push(`SIZE  ${file} has a ceiling in scripts/ratchets.json but no longer exists. Move the key with the file.`);
	}

	const rules = config.importRules ?? [];
	for (const { file } of rules) {
		if (!files.includes(file)) breaches.push(`RULE  ${file} has an import rule in scripts/ratchets.json but no longer exists. Move the rule with the file.`);
	}

	// 2 to 5. Imports.
	for (const file of files) {
		// Slice D.2.6 (2026-09-27) emptied lib/shane/ into lib/score/: any file there is a breach.
		if (file.startsWith(`${LIB}shane/`)) breaches.push(`MODULE ${file} is under lib/shane/, which no longer exists.`);
		const isTest = IS_TEST.test(file);
		const own = moduleOfPath(file);
		for (const spec of importsOf(file, readFileSync(join(root, file), 'utf8'))) {
			const path = pathOfSpec(file, spec);
			const target = moduleOfPath(path);
			if (own && target && target !== own && !MODULES[own].includes(target)) {
				breaches.push(`MODULE ${file} imports "${spec}". ${own}/ may not import ${target}/.`);
			}
			// The other checks skip tests and their helpers, which may load a package's fixtures directly.
			if (isTest || IS_TEST_SUPPORT.test(file)) continue;
			if (file.startsWith('packages/')) {
				if (spec.startsWith('$lib') || spec.startsWith('$app') || /(^|\/)apps\//.test(spec)) {
					breaches.push(`LAYER ${file} imports "${spec}". A package must not depend on the application.`);
				}
			} else if (/(^|\/)packages\//.test(spec) && spec.startsWith('.')) {
				breaches.push(`SURFACE ${file} imports "${spec}" by path. Import it through its @ilya/ package name.`);
			}
			for (const rule of rules) {
				const names = (list) => list.map((p) => p.replace(/\.ts$/, '')).includes(path);
				const broken = rule.file === file ? (rule.only && !names(rule.only)) || (rule.never && names(rule.never)) : rule.importedOnlyBy && rule.file.replace(/\.ts$/, '') === path && !rule.importedOnlyBy.includes(file);
				if (broken) breaches.push(`RULE  ${file} imports "${spec}". ${rule.why}`);
			}
		}
	}
	return { files, breaches, canLower };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const root = process.cwd();
	const { files, breaches, canLower } = check(root, JSON.parse(readFileSync(join(root, 'scripts/ratchets.json'), 'utf8')));
	console.log(`ratchets: ${files.length} source files checked.`);
	if (canLower.length) console.log(`ratchets: these ceilings can be lowered in scripts/ratchets.json:\n  ${canLower.join('\n  ')}`);
	if (breaches.length) {
		console.error(`ratchets: ${breaches.length} breach(es):\n  ${breaches.join('\n  ')}`);
		process.exit(1);
	}
	console.log('ratchets: OK.');
}
