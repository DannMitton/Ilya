/**
 * N.199 Step 4b: the capture screen, rendered on the server. What a singer would see at rest for a few profiles. The taps, the
 * take, and Escape are exercised in the browser in Step 6; nothing here mounts or clicks.
 * This is the earlier screen, behind `?recording=earlier` (`circle/circle-on.ts`); the breathing circle has its own tests.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { render } from 'svelte/server';
import type { CalibratedFormant, Vowel } from './engine/types';
import { VOWELS } from './engine/types';
import { StubCaptureSession } from './engine/stub';
import VowelCapture from './VowelCapture.svelte';
import { capturedReading } from './captured-reading.support';

const BASS: Record<Vowel, CalibratedFormant> = {
	i: capturedReading(296, 1705), e: capturedReading(381, 1532), ɪ: capturedReading(393, 1600), ɨ: capturedReading(404, 1100), ɛ: capturedReading(577, 1311),
	a: capturedReading(711, 1113), ɑ: capturedReading(617, 1013), ʌ: capturedReading(616, 1167), o: capturedReading(489, 826), u: capturedReading(346, 804)
};
const pick = (...vs: Vowel[]) => Object.fromEntries(vs.map((v) => [v, BASS[v]])) as Partial<Record<Vowel, CalibratedFormant>>;
const html = (props: Record<string, unknown> = {}) =>
	render(VowelCapture, {
		props: {
			session: new StubCaptureSession(), language: 'en', voiceType: 'bass', profile: {}, startVowel: 'i',
			visit: { open: false, sync() {}, resume() {}, destroy() {} }, onCaptured: () => {}, onReturn: () => {}, onClearAll: () => {}, ...props
		} as never
	}).body.replace(/&#39;/g, "'");
const text = (h: string) => h.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
const buttons = (h: string) => [...h.matchAll(/<button[^>]*class="vowel-btn[^"]*"[^>]*aria-label="([^"]*)"/g)].map((m) => m[1]);

beforeAll(() => void vi.stubGlobal('location', { search: '?recording=earlier' }));
afterAll(() => void vi.unstubAllGlobals());

describe('the screen at rest', () => {
	it('opens on the vowel it is told, with the header, the count, and the symbol in its circle', () => {
		const h = html({ startVowel: 'ɑ', profile: pick('i', 'e') });
		expect(h).toContain('Your resonances');
		expect(h).toContain('2 of 7 core vowels');
		expect(html({ profile: pick('i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u') })).toContain('7 of 10');
		expect(h).toMatch(/class="glyph[^"]*"[^>]*>ɑ</);
		expect(h).toContain('dark-a');
	});

	it('has ten real buttons in Grayson’s order, named by their spoken name and state, the selected one saying so', () => {
		const labels = buttons(html({ profile: pick('i', 'e'), startVowel: 'ɛ' }));
		expect(labels).toEqual([
			'cardinal-i, recorded', 'close-e, recorded', 'smallcaps-i, not yet recorded', 'velar-i, not yet recorded', 'open-e, not yet recorded, selected',
			'bright-a, not yet recorded', 'dark-a, not yet recorded', 'turned-v, not yet recorded', 'Russian-o, not yet recorded', 'cardinal-u, not yet recorded'
		]);
		// Once personal, a hollow dot is a synthetic value.
		expect(buttons(html({ profile: pick('i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u'), startVowel: 'i' })).filter((l) => l.includes('synthetic value'))).toEqual(['smallcaps-i, synthetic value', 'velar-i, synthetic value', 'turned-v, synthetic value']);
		expect(VOWELS).toHaveLength(10);
	});

	it('draws the ten buttons in two rows of five', () => {
		const css = html();
		expect(css).toContain('class="buttons');
		// The grid is five columns (the stylesheet is scoped; the structure is what is asserted: ten buttons in one group).
		expect(buttons(css)).toHaveLength(10);
		expect(css).toContain('aria-label="The ten vowels"');
	});

	it('says what to do first, with nothing sung, and shows the tree’s explanation of sing, stop, and fry once', () => {
		const h = html();
		expect(text(h)).toContain('Ready for [i].');
		expect(h).toContain('Start [i]');
		expect(text(h)).toContain('Tap a vowel to focus on it. Tap Start to record it.');
		expect(text(h)).toContain('Start gives you a breath, then sing [i] as you usually do, comfortably on a low or middle note'); // lane 106, RULED 2026-12-04 19:23
		expect(text(html({ profile: pick('i') }))).not.toContain('First sing it as you usually do');
	});

	it('offers a re-take for a sung selection, and the finish control only from the seventh core vowel (lane 162)', () => {
		const none = html();
		expect(none).not.toContain('Use what I’ve recorded');
		expect(none).not.toContain('Let Ilya synthesize');
		const one = html({ profile: pick('i') });
		// Below seven core vowels recording unlocks nothing personal, so no finish control is shown.
		expect(one).not.toContain('Use what I’ve recorded');
		expect(one).not.toContain('Let Ilya synthesize');
		expect(html({ profile: pick('i', 'e', 'ɛ', 'ɑ', 'o', 'u') })).not.toContain('Let Ilya synthesize');
		expect(one).not.toContain('See your vowel space');
		expect(one).toContain('Re-take [i]');
		expect(text(one)).toContain('is captured.');
		expect(text(one)).toContain('Re-take [i] anytime. A clear new take replaces the earlier one.');
	});

	it('shows the stored reading of the selected vowel in black, as Hz through the resonance symbol, and “Try again” for a missing fR2', () => {
		const h = html({ profile: pick('i') });
		expect(text(h)).toContain('296 Hz');
		expect(text(h)).toContain('1705 Hz');
		expect(h).toContain('aria-label="f R 1"');
		expect(html({ profile: { e: capturedReading(381) }, startVowel: 'e' })).toContain('Try again');
		// An unsung selection shows no numbers.
		expect(text(html({ profile: pick('i'), startVowel: 'e' }))).not.toContain('381 Hz');
	});

	it('is in the order Dann ruled (2026-11-16 00:32): the vowel\'s row, the take line, the cue, the buttons, Start, the chart, then the hint', () => {
		const h = html({ profile: pick('i') });
		const at = (needle: string) => {
			const k = h.search(new RegExp(needle.replace(/"$/, '[" ]')));
			expect(k, needle).toBeGreaterThan(-1);
			return k;
		};
		const order = [at('class="glyph-row"'), at('class="take-line"'), at('class="cue"'), at('class="buttons"'), at('class="actions"'), at('class="chart-box"'), at('class="hint"'), at('class="readings"')];
		expect(order).toEqual([...order].sort((a, b) => a - b));
		expect(h).not.toContain('class="stage');
	});

	it('puts the two resonances in the vowel\'s row, not in the cue\'s', () => {
		const h = html({ profile: pick('i') });
		const row = h.slice(h.indexOf('class="glyph-row'), h.indexOf('class="take-line'));
		expect(row).toMatch(/class="readout[" ]/);
		expect(h.slice(h.search(/class="cue[" ]/))).not.toMatch(/class="readout[" ]/);
	});

	it('after the seven core vowels offers to synthesize the other three, and says which, in both languages (A10)', () => {
		const seven = pick('i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u');
		const en = html({ profile: seven });
		expect(en).toContain('Let Ilya synthesize the other three');
		expect(text(en)).toContain('You have recorded the seven core vowels, so Ilya now works from your own voice. Record [ɪ], [ɨ], and [ʌ] to complete your profile. If these vowels are still new to you, let Ilya synthesize them until you do.');
		expect(en).not.toContain('Use what I’ve recorded');
		const fr = text(html({ language: 'fr', profile: seven }));
		expect(fr).toContain('Laisser Ilya synthétiser les trois autres');
		expect(fr.replace(/\u00a0/g, ' ')).toContain('Captez [ɪ], [ɨ] et [ʌ] pour compléter votre profil. Si ces voyelles vous sont encore nouvelles, laissez Ilya les synthétiser d’ici là.');
	});

	it('with all ten sung, says so, offers Re-take for the focused vowel and See your vowel space under the buttons, and invites any vowel again', () => {
		const h = html({ profile: BASS, startVowel: 'u' });
		expect(text(h)).toContain('All ten captured. This is your vowel space.');
		expect(h).toMatch(/class="main[^"]*"[^>]*>Re-take \[u\]</);
		expect(h).toMatch(/class="see-space[^"]*"[^>]*>See your vowel space</);
		expect(h).not.toContain('Use what I’ve recorded');
		expect(h).not.toContain('Let Ilya synthesize');
		expect(h).not.toContain('>Done<');
		expect(text(h)).toContain('Tap any vowel to focus on it. Re-take records it again.');
		expect(text(h)).toContain('10 of 10');
	});

	it('has the toggle, the progress bar, Start over, and the one plain sentence about the dot and the axes', () => {
		const h = html({ profile: pick('i') });
		expect(h).toContain('type="checkbox"');
		expect(text(h)).toContain('Hide the chart and the readout during a take');
		expect(h).toContain('role="progressbar"');
		expect(text(h)).toContain('Start over');
		expect(text(h)).toContain('Each dot is one of your vowels: the higher your tongue, the higher the dot; the further forward, the nearer the front edge.');
	});

	it('keeps Start over disabled when there is nothing to clear', () => {
		expect(html()).toMatch(/<button[^>]*class="stop[^"]*"[^>]*disabled/);
		expect(html({ profile: pick('i') })).not.toMatch(/<button[^>]*class="stop[^"]*"[^>]*disabled/);
	});

	it('speaks the vowel by its name in the live region and shows the bracketed symbol to the eye', () => {
		const h = html({ profile: pick('i') , startVowel: 'e' });
		expect(h).toMatch(/class="sr-only[^"]*"[^>]*role="status"[^>]*>Ready for the close-e vowel\./);
		expect(h).toMatch(/class="cue[^"]*"[^>]*aria-hidden="true"[^>]*>(?:<!--.*?-->)*Ready for \[e\]\./);
	});

	it('says nothing that reads as a goal, a target, or a fault', () => {
		for (const profile of [{}, pick('i', 'e', 'u'), BASS]) expect(text(html({ profile })).toLowerCase()).not.toMatch(/\bgoals?\b|\btargets?\b|\bwrong\b|\bfault|\bimplausible\b/);
	});

	it('renders for every voice type and none, and in French, every string French and none missing', () => {
		for (const voiceType of [undefined, 'soprano', 'contralto', 'countertenor', 'bass-baritone', 'not-sure']) expect(buttons(html({ voiceType }))).toHaveLength(10);
		// With no zone drawn, an unsung vowel's button names the vowel only, never "placeholder"; a declared type's still says it.
		for (const voiceType of [undefined, 'not-sure', 'castrato']) {
			const labels = buttons(html({ voiceType, profile: pick('i') }));
			expect(labels[0], String(voiceType)).toBe('cardinal-i, recorded, selected');
			expect(labels.slice(1).some((l) => l.includes('placeholder')), String(voiceType)).toBe(false);
			expect(labels[1]).toBe('close-e');
		}
		expect(buttons(html({ voiceType: 'bass', profile: pick('i') }))[1]).toBe('close-e, not yet recorded');
		const fr = html({ language: 'fr', profile: pick('i') });
		expect(text(html({ language: 'fr', profile: pick('i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u') }))).toContain('Laisser Ilya synthétiser les trois autres');
		expect(text(fr)).toContain('Tout recommencer');
		expect(text(fr)).toContain('Vos résonances');
		expect(text(fr)).toContain('1 des 7 voyelles de base');
		expect(text(fr)).toContain('Reprendre [i]');
		expect(text(fr)).toContain('Masquer le graphique et l’affichage pendant une prise');
		expect(buttons(fr)[0]).toBe('i cardinal, captée, sélectionnée');
		expect(text(fr)).toContain('Il reste 6 voyelles de base, dans l’ordre de votre choix.');
		expect(fr).toContain('aria-label="Graphique des zones des voyelles.');
		expect(text(fr)).not.toMatch(/MISSING|\{[a-z]+\}/);
		// And with nothing sung, the first-time explanation and the first-move hint in French.
		const none = html({ language: 'fr' });
		expect(text(none)).toContain('Appuyez sur une voyelle pour l’afficher. Appuyez sur « Commencer » pour la capter.');
		expect(text(none)).not.toMatch(/MISSING|\{[a-z]+\}/);
	});
});

describe('the readings list (readings brief, Step 1)', () => {
	const count = (h: string, re: RegExp) => (h.match(re) ?? []).length;
	const details = (h: string) => h.match(/<details[^>]*class="readings[^"]*"[^>]*>/)![0];
	const rowsOf = (h: string) => [...h.matchAll(/<tr[^>]*data-row="([^"]+)"[^>]*data-kind="([^"]+)"/g)].map((m) => [m[1], m[2]]);

	it('is one folded disclosure titled “Your readings”, closed by default, below the hint and the explanation and above the toggle', () => {
		const h = html({ profile: pick('i') });
		expect(details(h)).not.toMatch(/\sopen[\s=>]/);
		expect(text(h)).toContain('Your readings');
		expect(h.indexOf('class="explain')).toBeLessThan(h.indexOf('<details'));
		expect(h.indexOf('<details')).toBeLessThan(h.indexOf('class="hide-toggle'));
		expect(count(h, /<details/g)).toBe(1);
		expect(details(h)).not.toContain('inert');
	});

	it('fills item by item during intake, lists all ten once personal, in the buttons’ order, in a table named by the summary, with no caption, headed by the resonance symbols', () => {
		expect(rowsOf(html({ profile: pick('i', 'e') })).map((r) => r[0])).toEqual(['i', 'e']);
		const h = html({ profile: pick('i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u') });
		expect(rowsOf(h).map((r) => r[0])).toEqual([...VOWELS]);
		expect(h).toContain('aria-labelledby="capture-readings-summary"');
		expect(h).toContain('id="capture-readings-summary"');
		expect(h).not.toContain('<caption');
		const head = h.match(/<thead[^>]*>[\s\S]*?<\/thead>/)![0];
		expect(head).toContain('aria-label="f R 1"');
		expect(head).toContain('aria-label="f R 2"');
		expect(text(head)).toContain('Vowel');
		expect(text(head)).toContain('Hz and note');
	});

	it('marks a sung row and a synthetic row differently, in words for assistive technology and by the legend’s two dots', () => {
		const h = html({ profile: pick('i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u') });
		expect(rowsOf(h).slice(0, 3)).toEqual([['i', 'sung'], ['e', 'sung'], ['ɪ', 'placed']]);
		expect(h).toContain('cardinal-i, recorded');
		expect(h).toContain('smallcaps-i, synthetic value');
		expect(count(h, /class="mark-sung[ "]/g)).toBe(7);
		expect(count(h, /class="mark-placed[ "]/g)).toBe(3);
		expect(h).toMatch(/<tr[^>]*data-row="ɪ"[^>]*class="[^"]*placed-row/);
	});

	it('prints Hz with the nearest note and signed cents, for both resonances', () => {
		const t = text(html({ profile: pick('i') }));
		expect(t).toContain('296 Hz D4 +14');
		expect(t).toContain('1705 Hz G♯6 +45');
	});

	it('says “Try again” for a sung reading with no usable fR2, and never for a placeholder; a stored 0 never prints “0 Hz”', () => {
		const h = html({ profile: { e: capturedReading(381), u: capturedReading(346, 0) } });
		const row = (v: string) => h.match(new RegExp(`<tr[^>]*data-row="${v}"[\\s\\S]*?</tr>`))![0];
		expect(row('e')).toContain('Try again');
		expect(row('u')).toContain('Try again');
		expect(text(row('u'))).not.toContain('0 Hz Try');
		// During intake an unrecorded vowel has no row; once personal, a synthetic row never says "Try again".
		expect(h).not.toContain('data-row="i"');
		const seven = html({ profile: pick('i', 'e', 'ɛ', 'a', 'ɑ', 'o', 'u') });
		expect(seven.match(/<tr[^>]*data-row="ɨ"[\s\S]*?<\/tr>/)![0]).not.toContain('Try again');
		expect(text(h)).not.toMatch(/(^|\s)0 Hz/);
	});

	it('does the same with no declared type, and in French', () => {
		// No type draws no placeholder, so the list holds the recorded vowels only.
		const none = html({ voiceType: undefined, profile: pick('i') });
		expect(rowsOf(none)).toEqual([['i', 'sung']]);
		const fr = html({ language: 'fr', profile: pick('i') });
		expect(text(fr)).toContain('Vos lectures');
		expect(text(fr)).toContain('Voyelle');
		expect(fr).toContain('i cardinal, captée');
	});
});

describe('lane 106: a voice with no zone (no type, "Not sure", an unknown id)', () => {
	it('opens without a throw, with nothing sung and with four core vowels sung, and draws its sung dots and no zone or placeholder', () => {
		for (const voiceType of [undefined, 'not-sure', 'castrato']) {
			for (const profile of [{}, pick('i', 'e', 'ɛ', 'u')]) {
				const h = html({ voiceType, profile, startVowel: 'ɑ' });
				expect(h, String(voiceType)).not.toContain('data-zone=');
				expect(h, String(voiceType)).not.toContain('data-placeholder=');
				expect((h.match(/data-sung=/g) ?? []).length, String(voiceType)).toBe(Object.keys(profile).length);
			}
		}
	});

	it('says capture.hint.noZones in place of the placeholder sentence and the count of what is left', () => {
		const h = text(html({ voiceType: undefined, profile: pick('i', 'e'), startVowel: 'ɑ' }));
		expect(h).toContain('Your vowels appear as you record them. Coloured ovals appear when you choose a voice type.');
		expect(h).not.toContain('to go, in any order');
		expect(h).not.toContain('from typical voices');
		const fr = text(html({ language: 'fr', voiceType: undefined, profile: pick('i', 'e'), startVowel: 'ɑ' }));
		expect(fr).toContain('Vos voyelles apparaissent à mesure que vous les captez.');
	});

	it('a sung reading with no fR2 and no zone draws as a short bar on the frame, never at fR2 = 1 Hz', () => {
		const h = html({ voiceType: undefined, profile: { i: capturedReading(296) }, startVowel: 'i' });
		const bar = h.match(/<line class="bar[^"]*" x1="([\d.-]+)" y1="([\d.-]+)" x2="([\d.-]+)"/);
		expect(bar).not.toBeNull();
		const [x1, x2] = [Number(bar![1]), Number(bar![3])];
		expect(x2 - x1).toBeCloseTo(24, 0);
		expect(x1).toBeGreaterThan(0);
		expect(x2).toBeLessThan(484);
	});
});
