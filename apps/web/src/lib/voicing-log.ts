/**
 * WHAT THE CROSS-WORD PASS DID TO A WORD'S FINAL, WRITTEN INTO THE WORD THE PAGE READS (QUEUE row 157).
 *
 * `GraysonEngine.applyCrossWordAssimilation` works on `ipaSurface`. The syllables the page draws and the
 * transcription log the Inspector reads are separate, so a change to the surface has to be carried into both,
 * once, after the pass. `finishLine` (`pipeline.ts`, at its line ceiling) calls `writeSurfaceToWord` for each word;
 * the block that used to sit there inline is this function, moved verbatim and then extended:
 *
 *  - the surface's last syllable replaces the syllable's own, and the last consonant's log entry is marked as
 *    devoiced where the surface devoiced it (`GraysonEngine.voicedToVoiceless`, which has no ɣ, so a surface
 *    ending in ɣ is never marked);
 *  - «бог» (Dann 2026-10-26 21:35): the entry `transcribe` marked with `bogException` takes the surface's final,
 *    [x] or [ɣ], so the ribbon says what the IPA line says;
 *  - a final that KEPT its voicing at boundary #4 (Grayson pp. 251-252; the engine sets `retainedVoicing` on the word,
 *    `engine.ts` `applyCrossWordAssimilation`) marks its last consonant entry, so the Inspector's blurb can say why a
 *    preposition or a particle did not devoice. Such a word's surface equals its underlying one, so the block above
 *    skips it and nothing else marks it.
 */
import { GraysonEngine } from '@ilya/phonology';
import type { SyllableData, TranscriptionLogEntry } from '@ilya/phonology';

/** The fields of a transcribed word this reads and writes. */
export interface SurfaceWord {
	ipaSurface: string;
	ipaUnderlying: string;
	syllables: SyllableData[];
	transcriptionLog: TranscriptionLogEntry[];
	/** Set by the cross-word pass where a final consonant kept its voicing at boundary #4, not through в. */
	retainedVoicing?: boolean;
	/** Set by the cross-word pass where a preposition's final takes the next word's softness (Grayson pp. 249-250). */
	softenedFinal?: boolean;
	/** The next word's soft initial that softened it. */
	softenedBy?: string;
	/** Set by the cross-word pass where the next word's voiced initial voiced this word's final (любят гуся, Grayson pp. 251-252, 255). */
	voicedBy?: string;
	/** Set by the cross-word pass where с/з merged into this word's first ш/ж (`sibilant-merger.ts`, Grayson pp. 235-236). */
	mergedInitial?: { from: string; to: string };
	/** Set by the cross-word pass where this word's final с/з merged into the next word's ш/ж: the letter it merged into (the same). */
	mergedFinal?: { before: string };
	/** Set by the cross-word pass where this preposition's final т/д became the affricate before ш/ж (`sibilant-merger.ts`, Grayson p. 237). */
	affricatedFinal?: { ipa: string; before: string };
}

/**
 * с шумом: the merger lengthened the word's FIRST consonant, [ʃ] to [ʃː]. Carry that into the first syllable and its log entry
 * BEFORE the last-syllable step below, which lines the surface up against the syllables by length (lane 161: without this,
 * с шумом printed [ˈʃu umʌm]).
 */
function writeMergedInitial(tw: SurfaceWord): void {
	const m = tw.mergedInitial, first = tw.syllables[0];
	if (!m || !first?.ipa.startsWith(m.from)) return;
	first.ipa = m.to + first.ipa.slice(m.from.length);
	const entry = tw.transcriptionLog?.find((e) => e.features?.type === 'consonant');
	if (entry?.ipa === m.from) entry.ipa = m.to;
}

/**
 * с шумом, образ желанный: the final с/з has gone into the next word's long [ʃː] or [ʒː], so its card shows no sound of its own and
 * the note of the cluster the two letters make (сш, зш, сж, зж; Grayson 2012, p. 236), as ⟨с⟩ does inside бесшумно (lane 202).
 */
function writeMergedFinal(tw: SurfaceWord): void {
	const entry = tw.mergedFinal && tw.transcriptionLog.findLast((e) => e.features?.type === 'consonant' && e.ipa);
	if (!entry) return;
	entry.ipa = '';
	entry.features.crossWordCluster = (entry.char ?? '').toLowerCase() + tw.mergedFinal!.before;
}

export function writeSurfaceToWord(tw: SurfaceWord): void {
	writeMergedInitial(tw);
	if (tw.ipaSurface !== tw.ipaUnderlying && tw.syllables.length > 0) {
		const lastSyl = tw.syllables[tw.syllables.length - 1];
		const underlyingConcat = tw.syllables.map((s: SyllableData) => s.ipa).join('');
		const surfaceClean = (tw.ipaSurface ?? '').replace(/[ˈ\s]+/g, '');
		const prefixLen = underlyingConcat.length - lastSyl.ipa.length;

		if (surfaceClean.length >= prefixLen) {
			const newLastSylIpa = surfaceClean.slice(prefixLen);
			lastSyl.ipa = newLastSylIpa;

			// Update transcription log: mark final consonant as devoiced
			if (tw.transcriptionLog && tw.transcriptionLog.length > 0) {
				for (let i = tw.transcriptionLog.length - 1; i >= 0; i--) {
					const entry = tw.transcriptionLog[i];
					if (entry.features && entry.features.type === 'consonant') {
						const devoicingMap = GraysonEngine.voicedToVoiceless;
						if (tw.mergedFinal) {
							writeMergedFinal(tw);
						} else if (tw.affricatedFinal) {
							// под шапкой [pɑtʃ ˈʃɑp kʌj]: the card shows the note of the cluster the two letters make (дш, p. 237)
							entry.ipa = tw.affricatedFinal.ipa;
							entry.features.crossWordCluster = (entry.char ?? '').toLowerCase() + tw.affricatedFinal.before;
						} else if (tw.softenedFinal) {
							// A preposition's final softened by the next word (Grayson pp. 249-250, cross-word-palatalization.ts)
							const final = GraysonEngine.getFinalConsonant(tw.ipaSurface);
							if (final && devoicingMap[entry.ipa] === final.replace('ʲ', '')) entry.features.voicingAssimilation = entry.features.devoiced = true;
							if (final) entry.ipa = final;
							entry.features.soft = true;
							entry.features.palReason = 'cross-word-preposition';
							entry.features.trigger = tw.softenedBy ?? '';
						} else if (tw.voicedBy && VOICED_ACROSS_WORDS[entry.ipa]) {
							// любят гуся [ˈlʲu bʲɪd ˈɡu sʲɪ]: the final takes the voicing of the next word's first consonant (Grayson pp. 251-252, 255)
							markCrossWordVoicing(tw.transcriptionLog, i, tw.voicedBy);
						} else if (devoicingMap[entry.ipa] && GraysonEngine.getFinalConsonant(tw.ipaSurface) === devoicingMap[entry.ipa]) {
							// Only where the word ENDS in that consonant: in нас ждёт the change is at the front, and ⟨д⟩ stays [d]
							entry.ipa = devoicingMap[entry.ipa];
							entry.features.finalDevoicing = true;
							markClusterDevoicing(tw.transcriptionLog, i, newLastSylIpa);
						}
						break;
					}
				}
			}
		}
	}
	followBogFinal(tw);
	markRetainedVoicing(tw);
}

/**
 * A final cluster devoiced through (въезд, съезд /st/, Grayson pp. 194, 201; `applyFinalDevoicing`): the voiced
 * obstruents before the final take the surface's voiceless form, marked as regressive devoicing. A vowel or a sonorant stops it.
 */
function markClusterDevoicing(log: TranscriptionLogEntry[], from: number, lastSylIpa: string): void {
	const devoicingMap = GraysonEngine.voicedToVoiceless;
	for (let k = from - 1; k >= 0; k--) {
		const e = log[k];
		if (e.features?.type !== 'consonant') {
			if (e.features?.type === 'sign') continue;
			return;
		}
		if (e.features.silent) continue;
		const voiceless = devoicingMap[e.ipa];
		if (!voiceless || !lastSylIpa.includes(voiceless)) return;
		e.ipa = voiceless;
		e.features.voicingAssimilation = true;
		e.features.devoiced = true;
	}
}

/** What a final can voice to before the next word: the engine's pairs, and ⟨х⟩ to [ɣ], which happens only here (слух был /sɫuɣ bɨɫ/, Grayson 2012, p. 257). */
const VOICED_ACROSS_WORDS: Readonly<Record<string, string>> = { ...GraysonEngine.voicelessToVoiced, 'x': 'ɣ', 'xʲ': 'ɣʲ' };

/** The final, and the voiceless consonants before it that the voicing passes through, take their voiced form and name the agent. */
function markCrossWordVoicing(log: TranscriptionLogEntry[], from: number, agent: string): void {
	const voiced = VOICED_ACROSS_WORDS;
	for (let k = from; k >= 0; k--) {
		const e = log[k];
		if (e.features?.type === 'sign' || e.features?.silent) continue;
		if (e.features?.type !== 'consonant' || !voiced[e.ipa]) return;
		e.ipa = voiced[e.ipa];
		e.features.voicingAssimilation = e.features.voiced = e.features.crossWordVoicing = true;
		e.features.voicingTrigger = k === from ? agent : log[k + 1]?.ipa ?? agent;
		if (k !== from) e.features.crossWordChain = true; // гость бы: с is voiced by the т, which the next word's б voiced (p. 252)
	}
}

/** «бог»: the log entry `transcribe` marked takes the surface's final consonant, [x] or [ɣ]. */
function followBogFinal(tw: SurfaceWord): void {
	const final = tw.ipaSurface.slice(-1);
	if (final !== 'x' && final !== 'ɣ') return;
	const entry = tw.transcriptionLog.find((e) => e.features?.bogException);
	if (entry) entry.ipa = final;
}

/** A kept voicing: the word's last consonant entry says so, for `deriveRule` (`@ilya/blurb`) to read as `retained-voicing`. */
function markRetainedVoicing(tw: SurfaceWord): void {
	if (!tw.retainedVoicing) return;
	for (let i = tw.transcriptionLog.length - 1; i >= 0; i--) {
		const entry = tw.transcriptionLog[i];
		if (entry.features?.type === 'consonant') {
			entry.features.retainedVoicing = true;
			return;
		}
	}
}
