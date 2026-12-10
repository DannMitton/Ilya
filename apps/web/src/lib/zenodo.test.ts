/**
 * Zenodo archives each GitHub release of Ilya and gives it a DOI. When the repository holds `.zenodo.json`, Zenodo reads
 * that file alone and ignores `CITATION.cff`, so the two must agree: the same version, the same licence, the same
 * author. A file Zenodo cannot parse fails the whole archive with nothing published, so its shape is checked here.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { ILYA_VERSION } from './version';

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), '../../../..');
const zenodo = JSON.parse(readFileSync(resolve(ROOT, '.zenodo.json'), 'utf8'));
const cff = readFileSync(resolve(ROOT, 'CITATION.cff'), 'utf8');
const pkg = JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf8'));

describe('.zenodo.json', () => {
	it('names the version the app names', () => {
		expect(zenodo.version).toBe(ILYA_VERSION);
	});
	it('names the licence of the root package.json, as an SPDX id', () => {
		// The SPDX form passes the zenodraft upload-metadata schema; Zenodo's own list holds it as agpl-3.0-only (read 2026-12-10).
		expect(zenodo.license).toBe(pkg.license);
	});
	it('names the title and the author that CITATION.cff names', () => {
		expect(zenodo.title).toBe('Ilya');
		expect(zenodo.creators).toEqual([{ name: 'Mitton, Dann' }]);
		expect(cff).toMatch(/family-names: "Mitton"\n\s+given-names: "Dann"/);
	});
	it('carries the fields Zenodo requires for open software', () => {
		expect(zenodo.upload_type).toBe('software');
		expect(zenodo.access_right).toBe('open');
		expect(typeof zenodo.description).toBe('string');
		expect(zenodo.description.length).toBeGreaterThan(0);
	});
	it('gives a DOI to nothing itself, because Zenodo ignores one written here', () => {
		expect(zenodo).not.toHaveProperty('doi');
	});
});
