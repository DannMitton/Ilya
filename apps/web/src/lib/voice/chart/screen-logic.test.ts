import { describe, expect, it } from 'vitest';
import type { Vowel } from '../engine/types';
import { VOWELS } from '../engine/types';
import { stringKeys, t } from '$lib/i18n';
import {
	GLYPH_NUDGE, bracket, buttonLabel, buttonStates, cueText, firstTimeExplanation, hintText, hintsFor, idleCue, mainButton, staysAfterTake, stopLabel, clearTapEffect
} from './screen-logic';

const S = (...vs: Vowel[]) => new Set<Vowel>(vs);
const ALL = S(...VOWELS);

describe('the ten buttons', () => {
	it('are sung or placed, and are named by the spoken name, the state, and selected', () => {
		const states = buttonStates(S('i'));
		expect(states.i).toBe('sung');
		expect(states.e).toBe('placed');
		expect(buttonLabel('i', 'sung', true, 'en')).toBe('cardinal-i, recorded, selected');
		// Lane 162 (A14): once personal a hollow dot is a synthetic value; before seven, a vowel not yet recorded.
		expect(buttonLabel('ɨ', 'placed', false, 'en')).toBe('velar-i, synthetic value');
		expect(buttonLabel('ɨ', 'placed', false, 'fr')).toBe('i vélaire, valeur de synthèse');
		expect(buttonLabel('ɨ', 'placed', false, 'en', false)).toBe('velar-i, not yet recorded');
		expect(buttonLabel('ɨ', 'placed', false, 'fr', false)).toBe('i vélaire, pas encore captée');
	});
	it('carry a nudge for every vowel', () => {
		for (const v of VOWELS) expect(GLYPH_NUDGE[v]).toHaveLength(2);
	});
});

describe('the hint', () => {
	const base = { active: false, confirmingClear: false, selected: 'i' as Vowel, sung: S(), voiceType: 'bass' };
	it('names the first move when nothing is sung', () => {
		expect(hintText(hintsFor(base), 'en')).toBe('Tap a vowel to focus on it. Tap Start to record it.');
	});
	it('says what ends a take while one runs, and only that', () => {
		expect(hintsFor({ ...base, active: true, sung: S('i') })).toEqual([{ key: 'capture.hint.active', vars: {} }]);
		expect(hintText(hintsFor({ ...base, active: true }), 'en')).toBe('Stop ends this take and sets it aside.');
	});
	it('asks for the second tap on Clear all, and only that', () => {
		expect(hintText(hintsFor({ ...base, confirmingClear: true, sung: S('i') }), 'en')).toBe('Tap Clear all to clear every reading for this voice.');
		expect(hintsFor({ ...base, confirmingClear: true, active: true })).toHaveLength(1);
	});
	it('invites a re-take of a sung vowel, then counts the core vowels left (A12, A16)', () => {
		const t = hintText(hintsFor({ ...base, sung: S('i', 'e'), selected: 'i' }), 'en');
		expect(t).toBe('Re-take [i] anytime. A clear new take replaces the earlier one. 5 core vowels to go, in any order.');
	});
	it('an unrecorded selection: only the count, no value named (A13 retired); one left; none once the seven are in', () => {
		expect(hintText(hintsFor({ ...base, sung: S('i'), selected: 'ɑ' }), 'en')).toBe('6 core vowels to go, in any order.');
		expect(hintText(hintsFor({ ...base, sung: S('i', 'e', 'ɛ', 'a', 'ɑ', 'o'), selected: 'u' }), 'en')).toBe('1 core vowel to go.');
		expect(hintText(hintsFor({ ...base, sung: S('i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u'), selected: 'ɨ' }), 'en')).toBe('');
	});
	it('invites any vowel again once all ten are sung', () => {
		expect(hintText(hintsFor({ ...base, sung: ALL }), 'en')).toBe('Tap any vowel to focus on it. Re-take records it again.');
	});
	it('counts to go in digits in both languages (Dann 2026-11-13 11:52)', () => {
		const some = { ...base, sung: S('i', 'e', 'u') };
		expect(hintText(hintsFor(some), 'en')).toContain('4 core vowels to go, in any order.');
		expect(hintText(hintsFor(some), 'fr')).toContain('Il reste 4 voyelles de base, dans l’ordre de votre choix.');
		expect(hintText(hintsFor({ ...base, sung: S('i', 'e', 'u', 'o', 'a', 'ɑ') }), 'en')).toContain('1 core vowel to go');
	});
	it('every hint reads in French too, with its vowel filled and no [MISSING]', () => {
		for (const selected of ['i', 'ɨ'] as Vowel[]) {
			for (const sung of [S(), S('i'), S('e', 'u'), ALL]) {
				for (const flags of [{}, { active: true }, { confirmingClear: true }]) {
					for (const voiceType of ['bass', undefined]) {
						const fr = hintText(hintsFor({ ...base, selected, sung, voiceType, ...flags }), 'fr');
						expect(fr).not.toMatch(/MISSING|\{/);
					}
				}
			}
		}
	});
});

describe('the main button', () => {
	it('is Start for an unsung vowel, Re-take for a sung one (the focused vowel’s, at ten too), and in progress and disabled mid-take', () => {
		expect(mainButton(false, S('i'), 'e', 'en')).toEqual({ kind: 'start', label: 'Start [e]', disabled: false });
		expect(mainButton(false, S('i', 'e'), 'e', 'en')).toEqual({ kind: 'retake', label: 'Re-take [e]', disabled: false });
		expect(mainButton(true, S('i'), 'e', 'en')).toEqual({ kind: 'inProgress', label: '[e] in progress', disabled: true });
		expect(mainButton(false, ALL, 'e', 'en')).toEqual({ kind: 'retake', label: 'Re-take [e]', disabled: false });
	});
	it('the secondary button is Stop mid-take, Clear all once Start over is tapped, and the tree’s Start over otherwise', () => {
		expect(stopLabel(true, false, 'en')).toBe('Stop');
		expect(stopLabel(false, true, 'en')).toBe('Clear all');
		expect(stopLabel(false, false, 'en')).toBe('Start over');
		expect(stopLabel(false, false, 'fr')).toBe('Tout recommencer');
	});
});

describe('the cue', () => {
	it('shows the bracketed symbol to the eye and the spoken name to the ear', () => {
		expect(cueText({ key: 'pacifier.singFirst', vowel: 'ɨ' }, 'en')).toEqual({
			// Lane 106: the cue at every take, English RULED by Dann 2026-12-04 19:23.
			eye: 'Sing [ɨ] as you usually do, comfortably on a low or middle note.',
			ear: 'Sing the velar-i vowel as you usually do, comfortably on a low or middle note.'
		});
		expect(cueText({ key: 'capture.cue.ready', vowel: 'i' }, 'en').eye).toBe('Ready for [i].');
		expect(cueText({ key: 'capture.cue.ready', vowel: 'i' }, 'en').ear).toBe('Ready for the cardinal-i vowel.');
		expect(cueText({ key: 'capture.cue.breathe', vowel: 'i' }, 'en')).toEqual({ eye: 'Breathe.', ear: 'Breathe.' });
		expect(cueText({ key: 'pacifier.pause', vowel: 'i' }, 'en').eye).toBe('Stop. Maintain that shape, silently.');
		expect(cueText({ key: 'pacifier.nowSustain', vowel: 'i' }, 'en').eye).toBe('Now sustain. Ilya is measuring.');
		expect(cueText({ key: '', vowel: null }, 'en')).toEqual({ eye: '', ear: '' });
	});
	it('reads a tree key in the language and a draft key in English', () => {
		expect(cueText({ key: 'pacifier.pause', vowel: 'i' }, 'fr').eye).toBe('Arrêtez. Gardez cette forme, en silence.');
		expect(cueText({ key: 'capture.unclear', vowel: 'e' }, 'fr').eye).toBe('Ilya n’a pas obtenu de lecture nette cette fois-ci. Essayez de nouveau.');
	});
	it('every key the ritual can emit has words in both the draft and the tree: no [MISSING]', () => {
		const keys = [
			'capture.cue.breathe', 'pacifier.singFirst', 'pacifier.pause', 'pacifier.beginPhonating', 'pacifier.nowSustain',
			'pacifier.captured', 'capture.unclear', 'capture.outsideAdult', 'pacifier.cancelled', 'pacifier.error.micPermission', 'pacifier.error.micNotFound',
			'pacifier.error.noAudio', 'pacifier.error.tooShort', 'pacifier.error.default'
		];
		for (const language of ['en', 'fr'] as const) {
			for (const key of keys) expect(cueText({ key, vowel: 'i' }, language).eye, `${language} ${key}`).not.toMatch(/MISSING|^$/);
		}
	});
	it('the idle cue invites the selection, says it is captured, or says all ten', () => {
		expect(idleCue('i', S())).toEqual({ key: 'capture.cue.ready', vowel: 'i' });
		expect(idleCue('i', S('i'))).toEqual({ key: 'capture.cue.isCaptured', vowel: 'i' });
		expect(idleCue('i', ALL)).toEqual({ key: 'capture.cue.allTen', vowel: null });
	});
	it('a plain capture gives way to the invitation; everything else stays until the singer acts', () => {
		expect(staysAfterTake('pacifier.captured')).toBe(false);
		for (const k of ['capture.unclear', 'capture.outsideAdult', 'pacifier.cancelled', 'pacifier.error.default']) expect(staysAfterTake(k)).toBe(true);
	});
});

describe('the first-time explanation', () => {
	it('is sheet line 17, for the vowel in the selection (the bracketed symbol)', () => {
		const en = firstTimeExplanation('i', 'en');
		// Lane 106: English RULED by Dann 2026-12-04 19:23; the French is the desk's draft, not ruled.
		expect(en).toBe('Start gives you a breath, then sing [i] as you usually do, comfortably on a low or middle note, to coordinate the shape of your vocal tract. Then stop singing, but maintain that shape without sound. Now begin again: this time phonate through that vowel shape using easy vocal fry. Ilya measures the fry to find your resonances. Your fry changes a little each time, so Ilya asks for it three times and keeps the reading that falls between the other two. To keep the vowel the same each time, breathe between frys and maintain that shape.');
		expect(firstTimeExplanation('i', 'fr')).toContain('chantez ensuite [i] comme d’habitude');
	});
});

describe('the words', () => {
	it('say nothing of a goal, a target, or a fault', () => {
		for (const k of stringKeys().filter((k) => k.startsWith('capture.') || k.startsWith('sheet.'))) {
			expect(t(k, 'en').toLowerCase(), k).not.toMatch(/\bgoals?\b|\btargets?\b|\bheld\b|\bwrong\b|\bfault\b|\bimplausible\b/);
			for (const lang of ['en', 'fr'] as const) expect(t(k, lang), `${k} ${lang}`).not.toContain('\u2014');
		}
	});
	it('brackets a symbol', () => {
		expect(bracket('ɪ')).toBe('[ɪ]');
	});
});

describe('what a tap clear of every dot does', () => {
	it('widens the view at rest', () => {
		expect(clearTapEffect('idle')).toBe('widen');
	});
	it.each(['landing', 'breathe', 'sing', 'shape', 'listening', 'sweep'] as const)('does nothing in the landing and during a take (%s)', (phase) => {
		expect(clearTapEffect(phase)).toBe('ignore');
	});
});

describe('lane 106, item 1b: where no zone or placeholder is drawn', () => {
	it('an unsung vowel with no placeholder is open, and its name says nothing of a placeholder', () => {
		const states = buttonStates(S('i'), S());
		expect(states.i).toBe('sung');
		expect(states.e).toBe('open');
		expect(buttonStates(S('i'), S('e')).e).toBe('placed');
		expect(buttonLabel('e', 'open', false, 'en')).toBe('close-e');
		expect(buttonLabel('e', 'open', true, 'fr')).not.toContain('valeur par défaut');
		expect(buttonLabel('e', 'open', true, 'en')).toBe('close-e, selected');
	});

	it('the hint for a vowel with no zone is capture.hint.noZones, after the re-take sentence when it is sung; with a zone it is as before', () => {
		const base = { active: false, confirmingClear: false, sung: S('i', 'e'), voiceType: undefined, zoned: S() };
		expect(hintsFor({ ...base, selected: 'ɑ' }).map((h) => h.key)).toEqual(['capture.hint.noZones']);
		expect(hintsFor({ ...base, selected: 'i' }).map((h) => h.key)).toEqual(['capture.hint.retake', 'capture.hint.noZones']);
		expect(hintText(hintsFor({ ...base, selected: 'ɑ' }), 'en')).toBe('Your vowels appear as you record them. Coloured ovals appear when you choose a voice type.');
		// Nothing sung and all ten sung keep their own sentences.
		expect(hintsFor({ ...base, sung: S(), selected: 'ɑ' }).map((h) => h.key)).toEqual(['capture.hint.first']);
		expect(hintsFor({ ...base, sung: ALL, selected: 'ɑ' }).map((h) => h.key)).toEqual(['capture.hint.finished']);
		// Per vowel: a zoned selection keeps today's hints.
		expect(hintsFor({ ...base, voiceType: 'bass', selected: 'ɑ', zoned: S('ɑ') }).map((h) => h.key)).toEqual(['capture.hint.toGo']);
	});
});
