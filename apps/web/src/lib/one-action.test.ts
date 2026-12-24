/**
 * Tests for N.108-5's text join.
 *
 * WHY THESE EXIST AS A GATE RATHER THAN AS A WALK. A walk shows the happy
 * paths: reload and the page is drawn, paste and it follows, type and it
 * follows after the pause. What a walk cannot show in one pass is the boot
 * case where the dictionary is still loading, and it cannot show the two
 * cases this rule must never cause, which are a pipeline that re-runs over
 * text it has already read and a timer held open by an empty field. Both are
 * invisible, and the first one resets the singer's own stress overrides every
 * time it happens.
 *
 * NO DOM HERE. `apps/web` runs vitest with no DOM environment, so these pass a
 * plain object and read a verdict. The timer and the effects are
 * `+page.svelte`'s.
 */

import { describe, expect, it } from 'vitest';
import { t } from './i18n';
import { QUIET_MS, emptyTextNotice, notCyrillic, poemWaitsForPause, rebuildSource, transcribeVerdict, type TranscribeState } from './one-action';

const POEM = 'Ночь была темна';

/** Ready, with nothing transcribed yet. Each test overrides what it is about. */
function state(over: Partial<TranscribeState> = {}): TranscribeState {
	return { poem: POEM, transcribedText: null, dictionaryReady: true, ...over };
}

describe('transcribeVerdict', () => {
	it('transcribes a restored poem at boot, with no score anywhere in sight', () => {
		// N.67 step 4b's asymmetry, and the defect Dann walked into on
		// 2026-09-07: the drawer held the poem and the page said to enter one.
		expect(transcribeVerdict(state(), 'boot')).toBe('now');
	});

	it('transcribes a paste at once', () => {
		expect(transcribeVerdict(state(), 'paste')).toBe('now');
	});

	it('holds typing for the quiet pause rather than running per keystroke', () => {
		expect(transcribeVerdict(state(), 'typing')).toBe('soon');
	});

	it('leaves a transcription that is already this text alone', () => {
		// The destructive case. Re-running the pipeline resets the singer's
		// stress overrides, their ë toggles and their syllable divisions,
		// because those key on word POSITION and a changed poem moves them.
		const s = state({ transcribedText: POEM });
		expect(transcribeVerdict(s, 'boot')).toBe('nothing');
		expect(transcribeVerdict(s, 'paste')).toBe('nothing');
		expect(transcribeVerdict(s, 'typing')).toBe('nothing');
	});

	it('runs again once the text has actually changed', () => {
		const s = state({ poem: POEM + ' и', transcribedText: POEM });
		expect(transcribeVerdict(s, 'typing')).toBe('soon');
		expect(transcribeVerdict(s, 'paste')).toBe('now');
	});

	it('has nothing to do when the field is empty', () => {
		const s = state({ poem: '' });
		expect(transcribeVerdict(s, 'boot')).toBe('nothing');
		expect(transcribeVerdict(s, 'typing')).toBe('nothing');
	});

	it('treats whitespace as an empty field, so clearing holds no timer open', () => {
		expect(transcribeVerdict(state({ poem: '  \n\t ' }), 'typing')).toBe('nothing');
	});

	it('waits for the dictionary rather than giving up, which is the boot case', () => {
		// The poem is restored before `loadDictionary` finishes, so "not ready"
		// at this instant is not "no poem".
		expect(transcribeVerdict(state({ dictionaryReady: false }), 'boot')).toBe('wait');
	});

	it('waits rather than scheduling, so typing before the dictionary lands is not lost', () => {
		expect(transcribeVerdict(state({ dictionaryReady: false }), 'typing')).toBe('wait');
	});

	it('does not wait for a dictionary it has no poem for', () => {
		expect(transcribeVerdict(state({ poem: '', dictionaryReady: false }), 'boot')).toBe(
			'nothing',
		);
	});

	it('does not wait for a dictionary when the text is already transcribed', () => {
		expect(
			transcribeVerdict(state({ transcribedText: POEM, dictionaryReady: false }), 'boot'),
		).toBe('nothing');
	});

	it('keeps the quiet pause under a second and over a fast typist’s word gap', () => {
		// The DESK DEFAULT's own reasoning, pinned so a later change is
		// deliberate rather than a drift.
		expect(QUIET_MS).toBeGreaterThan(300);
		expect(QUIET_MS).toBeLessThan(1000);
	});
});

/* ── N.112 walk finding 2, Dann 2026-09-07 ────────────────────────────
   "Make the rebuild use the poem whenever text is present." After Start
   placement over the last note came back bare, because the rebuild ran from
   the score's own words and this alias's engraving lost its final `я`. */
describe('rebuildSource', () => {
	it('reads the poem whenever text is present and the transcription has run', () => {
		expect(rebuildSource('Комнатка тесная', 6)).toBe('poem');
	});

	it('reads the score only when the singer has typed nothing', () => {
		expect(rebuildSource('', 0)).toBe('score');
		expect(rebuildSource('   \n  ', 0)).toBe('score');
	});

	it('reads NEITHER while text is present and the queue is not built yet', () => {
		// At boot the poem is restored before the dictionary lands. Rebuilding
		// from the score's words here is the defect; rebuilding from an empty
		// queue would erase every placement.
		expect(rebuildSource('Комнатка тесная', 0)).toBe('none');
	});

	it('never reads the score while text is present, at any queue length', () => {
		for (const n of [0, 1, 95, 96]) {
			expect(rebuildSource('Комнатка', n)).not.toBe('score');
		}
	});
});

/**
 * QUEUE row 2j, 2026-09-30: Dann's restored Sunless no. 1 showed "Enter your
 * Cyrillic text" while its 8-line poem sat in the box, because the dictionary
 * was still loading in a background tab. The instruction is for an empty box
 * only.
 */
describe('what the Text page says with no lines to draw', () => {
	const POEM = 'Комнатка тесная, тихая, милая; \nтень непроглядная, тень безответная;';
	const loading = { isLoading: true, error: null, entryCount: 0 };
	const ready = { isLoading: false, error: null, entryCount: 512_000 };
	const failed = { isLoading: false, error: 'Could not load dictionary manifest.', entryCount: 0 };

	it('asks for text only when the box is empty, whatever the dictionary is doing', () => {
		expect(emptyTextNotice('', loading)).toBe('enter');
		expect(emptyTextNotice('  \n ', ready)).toBe('enter');
		expect(emptyTextNotice('', failed)).toBe('enter');
	});

	it('says the dictionary is loading when a restored poem waits on it', () => {
		expect(emptyTextNotice(POEM, loading)).toBe('loading');
		// Before the first state change the loader reports nothing loaded yet.
		expect(emptyTextNotice(POEM, { isLoading: false, error: null, entryCount: 0 })).toBe('loading');
	});

	it('says nothing, rather than something false, in any other wait', () => {
		expect(emptyTextNotice(POEM, ready)).toBe('quiet');
		expect(emptyTextNotice(POEM, failed)).toBe('quiet');
	});
	it('names the letters it reads when the text has none of them, dictionary or not', () => {
		for (const loader of [loading, ready, failed]) expect(emptyTextNotice('Ya pomnyu chudnoye mgnovenye', loader)).toBe('notCyrillic');
	});
	it('says it in the words Dann ruled 2026-12-24', () => {
		expect(t('paper.notCyrillic', 'en')).toBe('*Ilya* reads Russian in Cyrillic letters, not in transliteration. Can you paste the original text?');
		expect(t('paper.notCyrillic', 'fr')).toBe('*Ilya* lit le russe en caractères cyrilliques, et non en translittération. Pouvez-vous coller le texte original?');
	});
	it('one Cyrillic letter is enough to transcribe, and an empty field is not "not Cyrillic"', () => {
		expect(notCyrillic('Romance, Op. 4: Не пой')).toBe(false);
		expect(notCyrillic('Не пой, красавица')).toBe(false);
		expect(notCyrillic('  ')).toBe(false);
	});

});

/**
 * ROW 172, STEP 1. Checks which arrivals of a Poem wait for the quiet pause before TEXT transcribes it. It pins the
 * rule so that the page's `settlePoem` cannot drift from the Lyrics rule above; if a paste began to wait, a pasted poem
 * would show 600 ms late, and if a key stopped waiting, TEXT would rebuild per key.
 */
describe('which arrivals of a Poem wait for the pause', () => {
	it('holds a typed key back, as Lyrics typing is held back', () => {
		expect(poemWaitsForPause('typing')).toBe(true);
		expect(transcribeVerdict({ poem: 'а', transcribedText: null, dictionaryReady: true }, 'typing')).toBe('soon');
	});
	it('shows a paste, a boot restore, or any other whole arrival at once', () => {
		expect(poemWaitsForPause('paste')).toBe(false);
		expect(poemWaitsForPause('boot')).toBe(false);
	});
});
