/**
 * LEARN's outline: the one place its table of contents is written, as `guide-outline.ts` is the GUIDE's. `ReadingToc.svelte` draws the list from
 * this tree. A section added to LearnContent.svelte is added here once, in its place; `learn-outline.test.ts` holds the two together.
 *
 * Every label is an i18n key, because LEARN's labels are shorter than their headings.
 */
import type { OutlineNode } from './reading-outline';

export const LEARN_OUTLINE: readonly OutlineNode[] = [
	{ id: 'learn-title', key: 'toc.learn.title', title: true },
	{ id: 'learn-about', key: 'toc.learn.about' },
	{ id: 'learn-arc', key: 'toc.learn.arc' },
	{ id: 'learn-unit-1', key: 'toc.learn.unit-1', children: [
		{ id: 'learn-u1-song', key: 'toc.learn.u1-song' },
		{ id: 'learn-u1-alphabet', key: 'toc.learn.u1-alphabet' },
		{ id: 'learn-u1-familiar', key: 'toc.learn.u1-familiar' },
		{ id: 'learn-u1-signs', key: 'toc.learn.u1-signs' },
		{ id: 'learn-u1-yo', key: 'toc.learn.u1-yo' },
		{ id: 'learn-u1-glyphs', key: 'toc.learn.u1-glyphs' },
		{ id: 'learn-u1-try', key: 'toc.learn.u1-try' },
	] },
	{ id: 'learn-unit-2', key: 'toc.learn.unit-2', children: [
		{ id: 'learn-u2-meaning', key: 'toc.learn.u2-meaning' },
		{ id: 'learn-u2-moves', key: 'toc.learn.u2-moves' },
		{ id: 'learn-u2-dictionary', key: 'toc.learn.u2-dictionary' },
		{ id: 'learn-u2-sounds', key: 'toc.learn.u2-sounds' },
		{ id: 'learn-u2-try', key: 'toc.learn.u2-try' },
	] },
	{ id: 'learn-unit-3', key: 'toc.learn.unit-3', children: [
		{ id: 'learn-u3-inventory', key: 'toc.learn.u3-inventory' },
		{ id: 'learn-u3-note-o', key: 'toc.learn.u3-note-o' },
		{ id: 'learn-u3-interpalatal', key: 'toc.learn.u3-interpalatal' },
		{ id: 'learn-u3-iotated', key: 'toc.learn.u3-iotated' },
		{ id: 'learn-u3-yo', key: 'toc.learn.u3-yo' },
		{ id: 'learn-u3-try', key: 'toc.learn.u3-try' },
	] },
	{ id: 'learn-unit-4', key: 'toc.learn.unit-4', children: [
		{ id: 'learn-u4-akanye', key: 'toc.learn.u4-akanye' },
		{ id: 'learn-u4-ikanye', key: 'toc.learn.u4-ikanye' },
		{ id: 'learn-u4-reconstitution', key: 'toc.learn.u4-reconstitution' },
		{ id: 'learn-u4-try', key: 'toc.learn.u4-try' },
	] },
	{ id: 'learn-unit-5', key: 'toc.learn.unit-5', children: [
		{ id: 'learn-u5-familiar', key: 'toc.learn.u5-familiar' },
		{ id: 'learn-u5-pairs', key: 'toc.learn.u5-pairs' },
		{ id: 'learn-u5-attention', key: 'toc.learn.u5-attention' },
		{ id: 'learn-u5-fixed', key: 'toc.learn.u5-fixed' },
		{ id: 'learn-u5-signs', key: 'toc.learn.u5-signs' },
		{ id: 'learn-u5-devoicing', key: 'toc.learn.u5-devoicing' },
		{ id: 'learn-u5-try', key: 'toc.learn.u5-try' },
	] },
	{ id: 'learn-unit-6', key: 'toc.learn.unit-6', children: [
		{ id: 'learn-u6-what', key: 'toc.learn.u6-what' },
		{ id: 'learn-u6-signals', key: 'toc.learn.u6-signals' },
		{ id: 'learn-u6-stops', key: 'toc.learn.u6-stops' },
		{ id: 'learn-u6-paired', key: 'toc.learn.u6-paired' },
		{ id: 'learn-u6-clusters', key: 'toc.learn.u6-clusters' },
		{ id: 'learn-u6-practice', key: 'toc.learn.u6-practice' },
		{ id: 'learn-u6-velari', key: 'toc.learn.u6-velari' },
	] },
	{ id: 'learn-unit-7', key: 'toc.learn.unit-7', children: [
		{ id: 'learn-u7-two', key: 'toc.learn.u7-two' },
		{ id: 'learn-u7-voiced', key: 'toc.learn.u7-voiced' },
		{ id: 'learn-u7-stops', key: 'toc.learn.u7-stops' },
		{ id: 'learn-u7-boundary', key: 'toc.learn.u7-boundary' },
		{ id: 'learn-u7-deletion', key: 'toc.learn.u7-deletion' },
		{ id: 'learn-u7-mergers', key: 'toc.learn.u7-mergers' },
		{ id: 'learn-u7-unusual', key: 'toc.learn.u7-unusual' },
		{ id: 'learn-u7-geminates', key: 'toc.learn.u7-geminates' },
		{ id: 'learn-u7-tryit', key: 'toc.learn.u7-tryit' },
	] },
	{ id: 'learn-coda', key: 'toc.learn.coda', indented: true },
	{ id: 'learn-try', key: 'toc.learn.try' },
	{ id: 'learn-notation', key: 'toc.learn.notation' },
];
