/** For the tests that read the app's own source: its files, and a file's code with the comments out. */
import { readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

/** `apps/web/src`. */
export const SRC = resolve(__dirname, '..');

/** Every file under a folder, as a full path. */
export const filesUnder = (dir: string): string[] =>
	readdirSync(dir, { recursive: true, withFileTypes: true })
		.filter((entry) => entry.isFile())
		.map((entry) => join(entry.parentPath, entry.name));

/** The TypeScript and Svelte files under a folder that ship: no test, and no test's helper. */
export const sourceFiles = (dir: string = SRC): string[] => filesUnder(dir).filter((file) => /\.(ts|svelte)$/.test(file) && !/\.(test|spec|support)\.ts$/.test(file));

/** A TypeScript or Svelte file without its comments. A URL's `//` is kept. */
export const withoutComments = (source: string): string =>
	source
		.replace(/\/\*[\s\S]*?\*\//g, '')
		.replace(/<!--[\s\S]*?-->/g, '')
		.replace(/(^|[^:])\/\/.*$/gm, '$1');
