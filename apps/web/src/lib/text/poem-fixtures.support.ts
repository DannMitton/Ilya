/** The committed poem library, and the Lyrics the readers made of twelve public-domain songs, for the poem tests. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { LoadedPoemLibrary } from './poem-library';

const ROOT = join(__dirname, '../../../../..');
const read = (path: string): string => readFileSync(join(ROOT, path), 'utf8');
const manifest = JSON.parse(read('data/dictionary-manifest.json'));

export const library: LoadedPoemLibrary = { ...JSON.parse(read(`data/${manifest.poemFiles[0]}`)), hash: manifest.poemHash };

/** A file of `tools/poems/fixtures`. */
export const fixtureFile = (name: string): string => read(`tools/poems/fixtures/${name}`);

/** The read Lyrics of one fixture song. */
export const fixture = (name: string): string => fixtureFile(`${name}.lyrics.txt`);
