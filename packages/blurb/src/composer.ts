/**
 * @ilya/blurb – Blurb Composer
 *
 * IPI (Identity-Process-Implication) assembly engine for composing
 * context-aware educational blurbs from modular layers.
 *
 * The composer takes transcription log entries from the phonology engine
 * and produces bilingual educational text explaining each phonological
 * process (e.g., "The letter о appears in the pretonic position...").
 *
 * Architecture:
 * - deriveRule() maps engine features to process keys
 * - composeBlurb() assembles Identity + Process + Implication layers
 * - buildDisplayLog() expands clusters and merges j-glide pairs
 *
 * Data: The IPI data (identities, processes, implications) is loaded
 * from blurb-composer.json and injected via setBlurbData(). This keeps
 * the module independent of any loading mechanism.
 *
 * In the prototype, BlurbComposer and RuleRegistry were separate globals
 * with circular references. Here they are merged into one module with
 * clean function exports.
 */

import type {
  BlurbData,
  BlurbResult,
  BilingualBlurb,
  TranscriptionFeatures,
  TranscriptionLogEntry,
  DisplayLogEntry,
} from './types';
import {
  CLUSTER_BREAKDOWNS,
  isMergedCluster,
} from './cluster-breakdowns';
import type { ClusterCharEntry } from './cluster-breakdowns';

// ---------------------------------------------------------------------------
// Module-level data (injected via setBlurbData)
// ---------------------------------------------------------------------------

let _data: BlurbData = { identities: {}, processes: {} };

/**
 * Set the IPI data used by composeBlurb().
 * Call this after loading blurb-composer.json.
 */
export function setBlurbData(data: BlurbData): void {
  _data = data;
}

/**
 * Get the current IPI data (for testing or inspection).
 */
export function getBlurbData(): BlurbData {
  return _data;
}

// ---------------------------------------------------------------------------
// Rules whose comment has no process of its own (row 175 step 3)
// ---------------------------------------------------------------------------

/**
 * Reasons with no causal sentence to give: the comment is the letter's identity alone, which
 * is neutral. A consonant softened by lemma, kept hard by the reflexive or the stage profile,
 * or part of a special cluster says nothing about cause here.
 */
const IDENTITY_ONLY_RULES: ReadonlySet<string> = new Set([
  'lexical-soft', 'reflexive-hard', 'lexical-hard', 'adjectival-stage-hard', 'cluster', 'unexplained',
]);

// ---------------------------------------------------------------------------
// substituteVars — Template variable replacement
// ---------------------------------------------------------------------------

/**
 * Replace {var} placeholders in template strings.
 * Available variables: char, ipa, base_ipa, trigger, cluster, and for
 * the look-alike-root and lexical-exception comments word, look, root.
 */
export function substituteVars(
  template: string,
  vars: Record<string, string>
): string {
  if (!template) return '';
  return template.replace(
    /\{(\w+)\}/g,
    (match, key) => (vars[key] !== undefined ? vars[key] : match)
  );
}

// ---------------------------------------------------------------------------
// formatCitations — Deduplicate and format page citations
// ---------------------------------------------------------------------------

/**
 * Deduplicate and format page citations into a single parenthetical.
 * Uses citation_style from blurb-composer.json for formatting.
 *
 * @param citations - Array of citation strings (e.g., ["p. 104", "pp. 106-107"])
 * @returns Formatted citation string or null
 */
export function formatCitations(citations: string[]): string | null {
  if (!citations || citations.length === 0) return null;

  const style = _data.citation_style?.en;
  if (!style) return citations.join(', ');

  // A citation may name a second source after ' + ' ("pp. 209–210 + D&P 1980, p. 79"): the other
  // sources are printed as given, after Grayson's pages, in the same parenthesis (row 175 step 3).
  const others: string[] = [];
  citations = citations.flatMap((c) => {
    const [grayson, ...rest] = c.split(' + ');
    others.push(...rest);
    return [grayson];
  });

  // Split all citations into individual page references, deduplicate
  const allPages: string[] = [];
  const seen = new Set<string>();
  citations.forEach((c) => {
    c.split(/,\s*/).forEach((page) => {
      const trimmed = page.replace(/^pp?\.\s*/, '').trim();
      if (trimmed && !seen.has(trimmed)) {
        seen.add(trimmed);
        allPages.push(trimmed);
      }
    });
  });

  // Lane 166: a page or range inside another range is dropped ("pp. 84–85, 84–86" reads "pp. 84–86").
  const span = (p: string): [number, number] | null => { const m = /^(\d+)(?:[–-](\d+))?$/.exec(p); return m ? [+m[1], +(m[2] ?? m[1])] : null; };
  const kept = allPages.filter((p, i) => { const a = span(p); return !a || !allPages.some((q, j) => { const b = span(q); return j !== i && b !== null && b[0] <= a[0] && a[1] <= b[1] && (b[0] !== a[0] || b[1] !== a[1]); }); });
  allPages.splice(0, allPages.length, ...kept);
  if (allPages.length === 0) return null;

  const joined = allPages.join(style.separator);
  const prefix =
    allPages.length > 1 ||
    allPages.some((p) => p.includes('–') || p.includes('-'))
      ? style.plural
      : style.singular;

  return style.template.replace('{pages}', `${prefix} ${joined}${others.map((o) => `; ${o}`).join('')}`);
}

// ---------------------------------------------------------------------------
// deriveRuleStandard — Standard rule derivation (vowel/consonant/sign)
// ---------------------------------------------------------------------------

/**
 * Derive rule name from transcription log features for standard
 * vowel, consonant, and sign types. Called by deriveRule() after
 * checking for assimilation and j-glide special cases.
 *
 * This was RuleRegistry.deriveRule() in the prototype.
 */
export function deriveRuleStandard(
  features: TranscriptionFeatures,
  char: string
): string {
  if (features.type === 'vowel') {
    // Exception rules first
    if (features.exception) return features.exception;

    // Stressed vowels
    if (features.position === 'stressed') {
      // Lane 166 (Dann, 2026-12-18): name the cause. A stressed е or э closed to [e] by a following soft sound, and a stressed
      // и made [ɨ] by ж, ш, or ц, are not the letter's default value.
      if (features.closedBySoft) return 'stressed-interpalatal';
      if (features.afterHard && char?.toLowerCase() === 'и') return 'after-hard';
      // Lane 169: between soft sounds only а, я, и, е, э change or have a note of their own; ю, ё, у, о keep their default (любят, берёте).
      return features.interpalatal && 'аяиеэ'.includes(char?.toLowerCase() ?? '') ? 'stressed-interpalatal' : 'stressed';
    }

    // Unstressed vowels
    const lowerChar = char?.toLowerCase();
    // afterHard only applies to и and е (which become ɨ after ж/ш/ц)
    if (
      features.afterHard &&
      (lowerChar === 'и' || lowerChar === 'е')
    ) {
      return 'after-hard';
    }
    // Non-reducing vowels (у, ю, ы, ё) use a single 'unstressed' key
    if (['у', 'ю', 'ы', 'ё'].includes(lowerChar)) return 'unstressed';
    // и is non-reducing except in pretonic position (ikanye)
    if (lowerChar === 'и' && features.position !== 'pretonic') {
      return 'unstressed';
    }
    if (features.position === 'pretonic') {
      // Lane 169: и, о, а before the stress do as they do anywhere there (лисица [i], йогический [ɑ]); е, я, э front to [i].
      return features.interpalatal && 'еяэ'.includes(lowerChar ?? '') ? 'pretonic-interpalatal' : 'pretonic';
    }
    if (features.position === 'initial') return 'initial';
    if (features.position === 'posttonic-immediate') {
      return 'post-stress-immediate';
    }
    if (features.position === 'remote') return 'remote';
    return 'unstressed';
  }

  if (features.type === 'consonant') {
    const lowerChar = char?.toLowerCase();

    // Final devoicing takes precedence (v5.5.1)
    if (features.finalDevoicing) return 'final-devoicing';

    // A ц, ш, or р that a lemma softens (lexical-palatalization.ts, lexical-r.ts) is not "always hard"
    if (features.palReason === 'lexical-soft') return 'lexical-soft';
    // Always-soft consonants (ч, щ)
    if (['ч', 'щ'].includes(lowerChar)) return 'always-soft';
    // Always-hard consonants (ж, ш, ц)
    if (['ж', 'ш', 'ц'].includes(lowerChar)) return 'always-hard';
    // Glide й
    if (lowerChar === 'й') return 'glide';
    // The reason the engine recorded for this consonant (palatalization.ts) is the rule. Row 175 step 3:
    // there is no fallback to a 'soft' or 'hard' key, because a comment inferred from the output gave the
    // wrong reason (the ⟨д⟩ of «неподвижный», "no palatalizing agent nearby"). An entry without a reason is
    // 'unexplained' and gets its identity alone.
    // blocked-labial names the case at hand first (Dann 2026-12-18): [rʲ] or [lʲ], else the general limit.
    if (features.palReason === 'blocked-labial') return features.trigger === 'rʲ' ? 'blocked-labial' : features.trigger === 'lʲ' ? 'blocked-labial-l' : 'blocked-labial-other';
    return features.palReason ?? 'unexplained';
  }

  if (features.type === 'sign') {
    if (features.signType === 'soft') return features.clusterSource ? 'soft-sign-ts' : 'soft-sign'; // lane 169: the ь of -ться, -дься (p. 198)
    return features.prefixFinal ? 'hard-sign-prefix' : 'hard-sign'; // lane 166 (Dann, 2026-12-18)
  }

  if (features.type === 'cluster') {
    return 'cluster';
  }

  return 'unknown';
}

// ---------------------------------------------------------------------------
// deriveRule — Full rule derivation (assimilation + j-glide + standard)
// ---------------------------------------------------------------------------

/**
 * Derive the composer rule key from a transcription log entry.
 * Maps engine features to process keys for blurb-composer.json lookup.
 *
 * Checks assimilation processes and j-glide variants first, then
 * delegates to deriveRuleStandard() for vowel/consonant/sign rules.
 *
 * @param entry - A transcription log entry from the phonology engine
 * @returns The rule key (e.g., "pretonic", "soft", "final-devoicing")
 */
export function deriveRule(entry: TranscriptionLogEntry): string {
  const { features, char } = entry;

  // Assimilation processes (checked before generic derivation)
  if (features?.silent && features?.deletionCluster) return 'silent';
  // сейчас's ⟨й⟩, unread by tradition (Grayson p. 288; common-exceptions.ts), not by a cluster rule.
  if (features?.silent && features?.silentByTradition) return 'silent-tradition';
  // Чайковский's ⟨й⟩, not read after the /i/ that ⟨а⟩ reduces to (Grayson p. 32; engine.ts, jAfterI).
  if (features?.silent && features?.jAfterI) return 'silent-j-after-i';
  if (features?.mergedDz) return 'merged-dz'; // Лао Цзы: the silent з voices the ц it merges into (Grayson p. 223)
  // Step 10: the г of мягк-, лёгк-, легк- is [x] by the root, not by devoicing or by softening ([x] before a hard к, [xʲ] before a soft one).
  if (features?.lexicalGk) return 'lexical-gk';
  // The г of легч-, мягч- before ч is a hard [x] by the root (Grayson p. 241), not by devoicing.
  if (features?.lexicalGch) return 'lexical-gch';
  // A preposition's final both voiced or devoiced and softened by the next word's first consonant (Grayson pp. 249-250): из села.
  // под сенью, над землёй: т or д before a different soft dental is his p. 238 print, not a p. 249 exception (Dann 2026-12-18).
  const dentalPair = features?.palReason === 'cross-word-preposition' && 'тд'.includes(char?.toLowerCase() ?? '-') && /^[sz]ʲ/.test(String(features?.trigger ?? ''));
  if (features?.palReason === 'cross-word-preposition' && (features?.devoiced || features?.voiced)) return dentalPair ? 'cross-word-dental-voicing' : 'cross-word-preposition-voicing';
  if (dentalPair) return 'cross-word-dental';
  if (features?.voicingAssimilation && features?.devoiced) return 'regressive-devoicing';
  if (features?.crossWordVoicing && features?.voiced) return features.crossWordChain ? 'cross-word-voicing-chain' : 'cross-word-voicing'; // любят гуся (Grayson pp. 251-252, 255)
  if (features?.voicingAssimilation && features?.voiced) return 'regressive-voicing';
  // Row 157: a kept voicing (boundary #4) is its own rule; a word cannot carry it and `finalDevoicing`.
  if (features?.retainedVoicing) return 'retained-voicing';
  if (features?.finalDevoicing) return 'final-devoicing';
  // Lane 159: a word-initial ⟨и⟩ read [ɨ] after a hard final across the word boundary (Grayson pp. 38, 102-103, 131).
  if (features?.crossWordHard) return 'cross-word-hard';
  if (features?.genitiveEnding) return 'genitive';
  if (features?.bogException) return 'bog-exception';
  if (features?.agaAspirate) return 'aga-aspirate';

  // J-glide variants
  if (features?.type === 'glide' && features?.source) {
    if (features.source === 'ii-suffix') return 'j-ii-suffix';
    if (features.source === 'after-vowel') return 'j-after-vowel';
    if (features.source === 'after-sign') return 'j-after-sign';
    return 'j-glide';
  }

  // Delegate to standard vowel/consonant/sign rules
  return deriveRuleStandard(features, char);
}

// ---------------------------------------------------------------------------
// composeBlurb — IPI assembly
// ---------------------------------------------------------------------------

/**
 * Compose a blurb from IPI (Identity-Process-Implication) layers.
 *
 * Pipeline:
 * 1. Determine the effective character (handles j-glide special case)
 * 2. Look up identity for the character
 * 3. Look up process for rule:char
 * 4. Optionally look up implication
 * 5. Assemble bilingual text from templates
 *
 * @param entry - A transcription log entry from the phonology engine
 * @returns BlurbResult with bilingual blurb, citation, and notable flag, or null
 */
export function composeBlurb(entry: TranscriptionLogEntry): BlurbResult | null {
  if (!_data.identities || !_data.processes) return null;

  const { char, ipa, features } = entry;
  // J-glides log char as '' with the vowel in features.triggeredBy
  const effectiveChar =
    features?.type === 'glide' && features?.triggeredBy
      ? features.triggeredBy
      : char;
  const lowerChar = effectiveChar?.toLowerCase();
  if (!lowerChar) return null;

  const rule = deriveRule(entry);
  const processKey = `${rule}:${lowerChar}`;

  // Identity lookup (required)
  const identity = _data.identities[lowerChar];
  if (!identity) {
    console.warn(`[BlurbComposer] Missing identity: "${lowerChar}"`);
    return null;
  }

  // Process lookup (required unless Identity is self-sufficient)
  // A process is keyed by rule and letter; the palatalization comments are one string per reason,
  // so a rule-wide key serves every letter.
  const process = _data.processes[processKey] ?? _data.processes[rule];
  if (!process) {
    if (identity.selfSufficient || IDENTITY_ONLY_RULES.has(rule)) {
      // Identity tells the whole story — return it alone
      const vars = {
        char: lowerChar,
        ipa: ipa || '',
        base_ipa: '',
        trigger: '',
        cluster: features?.clusterSource || '',
      };
      const blurb: BilingualBlurb = {};
      const allCitations: string[] = [];
      for (const lang of ['en', 'fr'] as const) {
        const idEntry = identity[lang] || identity.en;
        if (!idEntry) {
          if (lang === 'en') return null;
          continue;
        }
        blurb[lang] = substituteVars(idEntry.template, vars);
        if (lang === 'en' && idEntry.citation) {
          allCitations.push(idEntry.citation);
        }
      }
      if (!blurb.fr) blurb.fr = blurb.en;
      return {
        blurb,
        citation: formatCitations(allCitations),
        notable: false,
      };
    }
    console.warn(`[BlurbComposer] Missing process: "${processKey}"`);
    return null;
  }

  // Implication lookup (optional; absence is valid for some processes). The articulatory sentences keyed
  // soft:* and hard:л (pp. 204-205) are no longer reached: a palatalization comment is exactly its ratified
  // string (row 175 step 3), and the desk rules whether those sentences return or retire.
  // Lane 166: "the most reduced vowel in Russian" describes [ʌ] alone (Grayson p. 108); a remote or post-stress [ɪ] or [i] gets no such sentence.
  const reducedOnly = (rule === 'remote' || rule === 'post-stress-immediate') && ipa !== 'ʌ';
  // Lane 169: a consonant that changes voicing AND softens (сделать [zʲdʲ], сделка p. 220) does not keep "only the voicing changes".
  const voicingSoft = (rule === 'regressive-voicing' || rule === 'regressive-devoicing') && features?.soft === true;
  const softBy = features?.palReason === 'agent-soft-sign' ? 'voicing-soft-sign' : String(features?.palReason ?? '').startsWith('regressive') ? 'voicing-soft-regressive' : '';
  const implication = reducedOnly ? null : voicingSoft ? (softBy ? _data.implications?.[softBy] ?? null : null) : _data.implications?.[processKey] || null;

  // Template variables available for substitution
  const vars = {
    char: lowerChar,
    ipa: ipa || '',
    base_ipa: features?.baseIpa || '',
    trigger: (rule === 'regressive-voicing' || rule.startsWith('cross-word-voicing') ? features?.voicingTrigger : features?.trigger) || '',
    prefix: features?.prefixFinal || '',
    cluster: features?.clusterSource || '',
    word: features?.word || '',
    look: features?.look || '',
    root: features?.root || '',
  };

  // Assemble for each language
  const blurb: BilingualBlurb = {};
  const allCitations: string[] = [];

  for (const lang of ['en', 'fr'] as const) {
    const idEntry = identity[lang] || identity.en;
    const procEntry = process[lang] || process.en;
    const implEntry = implication
      ? implication[lang] || implication.en
      : null;

    if (!idEntry || !procEntry) {
      if (lang === 'en') return null;
      if (lang === 'fr') {
        console.warn(
          `[BlurbComposer] French missing for "${processKey}"; falling back to English`
        );
      }
      continue;
    }

    // Assemble: Identity + Process + Implication (if present)
    // Standalone processes skip the Identity sentence
    // Lane 166: an agent whose sound merged into a cluster is named by its letters; a note never prints an empty [].
    const agentLetter = rule === 'regressive-voicing' ? features?.voicingTriggerLetter : features?.triggerLetter;
    const procTemplate = !vars.trigger && agentLetter
      ? procEntry.template.split('[{trigger}]').join(`⟨${agentLetter}⟩`)
      : procEntry.template;
    const procText = substituteVars(procTemplate, vars);
    if (procText.includes('[]')) return null;
    let text = process.standalone
      ? procText
      : substituteVars(idEntry.template, vars) + ' ' + procText;
    if (implEntry?.template) {
      const implText = substituteVars(!vars.trigger && agentLetter ? implEntry.template.split('[{trigger}]').join(`⟨${agentLetter}⟩`) : implEntry.template, vars);
      if (!implText.includes('[]')) text += ' ' + implText;
    }

    blurb[lang] = text;

    // Collect citations once (from English pass)
    if (lang === 'en') {
      if (!process.standalone && idEntry.citation) {
        allCitations.push(idEntry.citation);
      }
      if (procEntry.citation) allCitations.push(procEntry.citation);
      if (implEntry?.citation) allCitations.push(implEntry.citation);
    }
  }

  // French fallback to English
  if (!blurb.fr) blurb.fr = blurb.en;

  return {
    blurb,
    citation: formatCitations(allCitations),
    notable: false,
  };
}

/**
 * The note for a cluster read as one sound, keyed `cluster:<letters>` in blurb-composer.json, or null. A key with `:soft` is
 * the soft reading (отцветать's тц /tʲːsʲ/, Grayson p. 238). Every letter of the cluster shows the same note.
 */
function clusterProcessNote(letters: string, ipa: string, kind = 'cluster'): BlurbResult | null {
  const key = `${kind}:${letters.toLowerCase()}`;
  const note = (ipa.includes('ʲ') ? _data.processes?.[`${key}:soft`] : undefined) ?? _data.processes?.[key];
  if (!note?.en || !note.fr) return null;
  return { blurb: { en: note.en.template, fr: note.fr.template }, citation: note.en.citation ? formatCitations([note.en.citation]) : null, notable: true };
}

// ---------------------------------------------------------------------------
// lookupBlurb — Blurb lookup with fallback
// ---------------------------------------------------------------------------

/**
 * Look up blurb data for a transcription log entry.
 * Falls back to a simple bilingual "char → ipa" if composition fails.
 * Always returns BilingualBlurb (never bare string) for consumer consistency.
 */
export function lookupBlurb(entry: TranscriptionLogEntry): BlurbResult {
  // русский's second ⟨с⟩, not read (Grayson p. 233): the engine logs it as its own silent entry, with the сс note.
  if (entry.features?.silent && entry.features?.geminateSimplified) {
    return lookupClusterCharBlurb({ char: entry.char, ipa: entry.ipa, features: entry.features }, entry.features.clusterSource ?? 'сс');
  }
  // Lane 169: a cluster read as one sound (-ться [tːs], сч [ʃʲʃʲ], тш [tʃː], тц [tːs]; Grayson pp. 198, 235-238, 284)
  const clusterNote = entry.features?.type === 'cluster' ? clusterProcessNote(entry.char ?? '', entry.ipa ?? '') : null;
  if (clusterNote) return clusterNote;
  // под шапкой: the preposition's final and the next word's ш or ж make the cluster (Grayson p. 237); the same note as inside a word
  const acrossWords = entry.features?.crossWordCluster ? clusterProcessNote(entry.features.crossWordCluster, entry.ipa ?? '') : null;
  if (acrossWords) return acrossWords;
  // ль, the shortened ли (Grayson p. 294): a vowelless clitic logged whole
  if (entry.features?.source === 'isolated-clitic' && (entry.char ?? '').length > 1) { const c = clusterProcessNote(entry.char ?? '', '', 'clitic'); if (c) return c; }
  const composed = composeBlurb(entry);
  if (composed) return composed;

  const { char, ipa } = entry;
  const fallback = `${char} → ${ipa}`;
  return {
    blurb: { en: fallback, fr: fallback },
    citation: null,
    notable: false,
  };
}

// ---------------------------------------------------------------------------
// lookupClusterCharBlurb — Blurb for a character within an expanded cluster
// ---------------------------------------------------------------------------

/**
 * Look up blurb for a character within an expanded cluster.
 * Handles special cases: silent letters, geminate simplification,
 * cluster assimilation, sibilant mergers.
 */
export function lookupClusterCharBlurb(
  charEntry: ClusterCharEntry,
  clusterSource: string
): BlurbResult {
  const { char, ipa, features } = charEntry;

  // Silent letters in deletion clusters — route through BlurbComposer
  if (features.silent && features.deletionCluster) {
    return lookupBlurb({ char, ipa, features });
  }

  // A doubled letter read as one consonant: русский's ⟨сс⟩ (p. 233) and рр, вв, бб, кк, лл, мм, пп, фф (pp. 228-231): bilingual notes in blurb-composer.json
  if (features.silent && features.geminateSimplified) {
    const note = (features.rootSingle ? _data.processes[`geminate-single:${clusterSource}-root`] : undefined) ?? _data.processes[`geminate-single:${clusterSource}`]; // класс, ссора: not русский's note (lane 169)
    if (note?.en && note.fr) return { blurb: { en: note.en.template, fr: note.fr.template }, citation: note.en.citation ? formatCitations([note.en.citation]) : null, notable: true };
    return { blurb: { en: `⟨${clusterSource}⟩`, fr: `⟨${clusterSource}⟩` }, citation: null, notable: false }; // no note loaded: never back to lookupBlurb, which routes here
  }

  // Lane 169: the cluster's own bilingual note (сш, зш, сж, зж, and the rest), for each of its letters
  const ownNote = clusterProcessNote(clusterSource, ipa ?? '');
  if (ownNote) return ownNote;

  // Cluster assimilation (сч, зч → щ sound)
  if (features.clusterAssimilation && clusterSource === 'сч') {
    return {
      blurb: `The cluster ⟨сч⟩ is pronounced like ⟨щ⟩: a long soft hushing sound /ʃʲʃʲ/. The ⟨с⟩ fully assimilates to match the following ⟨ч⟩.`,
      citation: 'pp. 230–231',
      notable: true,
    };
  }

  if (features.clusterAssimilation && clusterSource === 'зч') {
    return {
      blurb: `The cluster ⟨зч⟩ is pronounced like ⟨щ⟩: a long soft hushing sound /ʃʲʃʲ/. The ⟨з⟩ fully assimilates to match the following ⟨ч⟩.`,
      citation: 'pp. 230–231',
      notable: true,
    };
  }

  // Sibilant mergers (Grayson pp. 235-236)
  if (features.sibilantMerger) {
    const mergeTarget = features.mergesInto;
    const voiceChange = features.voices
      ? ' (voicing)'
      : features.devoices
        ? ' (devoicing)'
        : '';
    return {
      blurb: `The ⟨${char}⟩ merges completely into the following ⟨${mergeTarget}⟩${voiceChange}, lengthening it to /ʒː/ or /ʃː/.`,
      citation: 'pp. 235–236',
      notable: true,
    };
  }

  if (features.receivesLength) {
    return {
      blurb: `This ⟨${char}⟩ receives length from the preceding sibilant, producing a geminate /ʒː/ or /ʃː/.`,
      citation: 'pp. 235–236',
      notable: true,
    };
  }

  // чн as [ʃn] in a few words (p. 239) and чт as [ʃt] in что and its derivatives (p. 240): bilingual notes in blurb-composer.json
  if (features.clusterAssimilation && (clusterSource === 'чн' || clusterSource === 'чт')) {
    const note = _data.processes[`cluster-assimilation:${clusterSource}`];
    if (note?.en && note.fr) return { blurb: { en: note.en.template, fr: note.fr.template }, citation: note.en.citation ? formatCitations([note.en.citation]) : null, notable: true };
  }

  // Default: look up regular blurb
  return lookupBlurb({ char, ipa, features });
}

// ---------------------------------------------------------------------------
// mergeJGlidePairs — Merge j-glide + vowel pairs in display log
// ---------------------------------------------------------------------------

/**
 * Merge j-glide + vowel pairs into single ribbon entries.
 *
 * Iotated vowels (е, ё, ю, я) at word-initial, after vowel, or after sign
 * produce a j-glide log entry followed by a vowel entry. This merges them
 * into one row showing the iotated letter and combined IPA (e.g., я → jɪ).
 */
export function mergeJGlidePairs(
  expandedLog: DisplayLogEntry[]
): DisplayLogEntry[] {
  const mergedLog: DisplayLogEntry[] = [];
  let idx = 0;
  while (idx < expandedLog.length) {
    const entry = expandedLog[idx];
    const next = expandedLog[idx + 1];

    // Detect j-glide followed by its triggered vowel
    if (
      entry.features?.type === 'glide' &&
      entry.ipa === 'j' &&
      next &&
      next.features?.type === 'vowel' &&
      entry.features.triggeredBy?.toLowerCase() === next.char?.toLowerCase()
    ) {
      const combinedIpa = 'j' + next.ipa;

      // Recompose j-glide blurb with combined IPA
      const mergedBlurb = lookupBlurb({
        char: '',
        ipa: combinedIpa,
        features: entry.features,
      });

      mergedLog.push({
        char: next.char,
        ipa: combinedIpa,
        features: { ...next.features, jGlideMerged: true },
        syllableIndex: next.syllableIndex,
        position: next.position,
        blurbData: mergedBlurb,
      });

      idx += 2; // Skip both entries
    } else {
      mergedLog.push(entry);
      idx++;
    }
  }
  return mergedLog;
}

// ---------------------------------------------------------------------------
// buildDisplayLog — Expand clusters and enrich with blurb data
// ---------------------------------------------------------------------------

/**
 * Build a display log with blurb data from a raw transcription log.
 *
 * - Expands cluster entries into per-character rows for educational clarity
 * - Enriches each entry with blurb data
 * - Merges j-glide + vowel pairs into single entries
 *
 * @param transcriptionLog - Raw transcription log from the phonology engine
 * @returns Display log entries ready for the inspector ribbon
 */
export function buildDisplayLog(
  transcriptionLog: TranscriptionLogEntry[]
): DisplayLogEntry[] {
  const expandedLog: DisplayLogEntry[] = [];

  transcriptionLog.forEach((entry, at) => {
    // Check if this is a cluster that should be expanded
    if (
      entry.features?.type === 'cluster' &&
      CLUSTER_BREAKDOWNS[entry.char]
    ) {
      const breakdown = CLUSTER_BREAKDOWNS[entry.char];

      if (isMergedCluster(breakdown)) {
        // Merged cluster: both letters → one sound
        const clusterBlurb = lookupBlurb({
          char: entry.char,
          ipa: breakdown.mergedIpa,
          features: { type: 'cluster' },
        });

        breakdown.members.forEach((charEntry, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === breakdown.members.length - 1;

          expandedLog.push({
            char: charEntry.char,
            ipa: isFirst ? breakdown.mergedIpa : '',
            features: charEntry.features,
            syllableIndex: entry.syllableIndex,
            position: (entry.position || 0) + idx,
            clusterSource: entry.char,
            clusterMerged: true,
            clusterStart: isFirst,
            clusterEnd: isLast,
            clusterContinuation: !isFirst,
            blurbData: clusterBlurb, // lane 169: every letter of мужчина's жч shows the note (it showed none on ч)
          });
        });
      } else {
        // Standard array format (silent letter clusters, etc.)
        breakdown.forEach((member, idx) => {
          // яичница [ʃɲ]: the ⟨н⟩ is soft before its vowel, as anywhere else, and says so
          const softN = member.char === 'н' && entry.ipa.endsWith('ɲ');
          const charEntry: ClusterCharEntry = softN ? { char: 'н', ipa: 'ɲ', features: { type: 'consonant', soft: true, palReason: 'agent-vowel', baseIpa: 'n', trigger: transcriptionLog[at + 1]?.char ?? '' } } : member;
          expandedLog.push({
            char: charEntry.char,
            ipa: charEntry.ipa,
            features: charEntry.features,
            syllableIndex: entry.syllableIndex,
            position: (entry.position || 0) + idx,
            clusterSource: entry.char,
            blurbData: lookupClusterCharBlurb(charEntry, entry.char),
          });
        });
      }
    } else {
      // Regular entry, add blurb data
      expandedLog.push({
        ...entry,
        blurbData: lookupBlurb(entry),
      });
    }
  });

  return mergeJGlidePairs(expandedLog);
}
