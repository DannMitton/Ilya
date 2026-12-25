/** Every stress source the pipeline writes is on the one list (N.204, entry 6). */
import { describe, expect, it } from 'vitest';
import { processText } from './pipeline';
import { hasProvenanceIcon } from './components/Paper/provenance-icon';
import { showProvenance } from './provenance';
import { MARKED_STRESS_SOURCES, STRESS_SOURCES, USER_STRESS_SOURCES } from './stress-source';

describe('stress sources', () => {
	it('the pipeline writes only listed names, with a singer\u2019s own choice kept as given', () => {
		const words = processText('Ещё я вас любил ли, в саду', { userStressOverrides: new Map([['0-3', { stressIndex: 0, stressSource: 'user-composer' as const }]]) }).flatMap((l) => l.words);
		expect(words[3].stressSource).toBe('user-composer');
		for (const w of words) expect(STRESS_SOURCES, w.cyrillic).toContain(w.stressSource);
	});

	it('a marked source has an icon, and a word list has none', () => {
		for (const s of MARKED_STRESS_SOURCES) expect(hasProvenanceIcon(s) && showProvenance(s), s).toBe(true);
		for (const s of ['dictionary', 'supplement']) expect(hasProvenanceIcon(s) || showProvenance(s), s).toBe(false);
	});

	it('a saved song\u2019s names stay as they are', () => {
		expect(USER_STRESS_SOURCES).toEqual(['user-dictionary', 'user-composer', 'user-override']);
	});
});
