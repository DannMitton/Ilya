/**
 * The Stage reading box (rhyme lane 49, ruled 2026-11-11 23:05): its two labels, pinned, and where the Inspector hands
 * the slot its boxes. The rendered capture is `e2e/rhyme-set-aside.test.ts`.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { t } from '$lib/i18n';

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), 'utf8');

describe('the Stage reading box', () => {
	it('is labelled "Stage reading" and « Prononciation scénique »', () => {
		expect(t('inspector.rhyme.stage', 'en')).toBe('Stage reading');
		expect(t('inspector.rhyme.stage', 'fr')).toBe('Prononciation scénique');
	});

	it('is drawn on the match, not on the reading in force: the Inspector tests `word.rhymePartner`, and spot comes first', () => {
		const src = read('./InspectorPanel.svelte');
		expect(src).toContain("word.rhymePartner !== undefined ? [{ id: 'rhyme'");
		expect(src.indexOf("id: 'spot'")).toBeLessThan(src.indexOf("id: 'rhyme'"));
		expect(src).toContain('<ReadingBoxes boxes={readingBoxes} {word} {language} />');
	});

	it('keeps the spot box\'s own class, so the saved-marks test still finds it, and gives the rhyme box another', () => {
		const slot = read('./ReadingBoxes.svelte');
		expect(slot).toContain('{box.id}-checkbox');
		expect(read('../../../../e2e/word-marks-saved.test.ts')).toContain(".spot-checkbox");
	});

	it('carries a line under it naming the rhyming word, in force or set aside (lane 135, ruled 2026-12-11)', () => {
		expect(t('inspector.rhyme.inForce', 'en')).toBe('Sung to rhyme with «{word}» (Grayson 2012, p. 302).');
		expect(t('inspector.rhyme.setAside', 'en')).toBe('Stage reading, in place of the rhyme with «{word}».');
		expect(t('inspector.rhyme.inForce', 'fr')).toBe('Se chante de façon à rimer avec «\u00a0{word}\u00a0» (Grayson 2012, p. 302).');
		expect(t('inspector.rhyme.setAside', 'fr')).toBe('Prononciation scénique, plutôt que la rime avec «\u00a0{word}\u00a0».');
		const src = read('./InspectorPanel.svelte');
		expect(src).toContain("note: t(rhymeSetAside ? 'inspector.rhyme.setAside' : 'inspector.rhyme.inForce', language).replace('{word}', word.rhymePartner)");
		expect(read('./ReadingBoxes.svelte')).toContain('{#if box.note}<p class="reading-box-note {box.id}-note">{box.note}</p>{/if}');
	});

	it('says, under the boxes, that a loanword is sung as Grayson gives it (lane 157 part 5, wording owed)', () => {
		const slot = read('./ReadingBoxes.svelte');
		expect(slot).toContain("f.palReason === 'loanword-hard' || f.exception === 'loanword' || f.clusterSource === 'loanword'");
		expect(slot).toContain("{#if loanword}<p class=\"reading-box-note loanword-note\">{t('inspector.loanword', language)}</p>{/if}");
		expect(t('inspector.loanword', 'en')).toContain('(Grayson 2012, p. 344)');
		expect(t('inspector.loanword', 'fr')).toContain('(Grayson 2012, p. 344)');
	});
});
