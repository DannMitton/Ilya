/**
 * The little words that lean on a neighbour and carry no stress of their own, with their sound and their short meaning (N.204, entry 33;
 * out of `engine.ts`).
 */

/** Clitic registry entry */
export interface CliticEntry {
  type: 'proclitic' | 'enclitic';
  canonicalIpa: string;
  gloss: { en: string; fr: string };
}

// Clitic data with canonical IPA for isolated forms (Grayson p. 248-257)
// Canonical forms use pretonic reduction for proclitics, posttonic for enclitics
export const CLITIC_DATA: ReadonlyMap<string, CliticEntry> = new Map<string, CliticEntry>([
  // Proclitics - canonical form assumes pretonic position
  // Short glosses curated for PDF display (v5.11.10)
  ['в', { type: 'proclitic', canonicalIpa: 'v', gloss: { en: 'in/into', fr: 'dans/en' } }],
  ['во', { type: 'proclitic', canonicalIpa: 'vɑ', gloss: { en: 'in/into', fr: 'dans/en' } }],
  ['к', { type: 'proclitic', canonicalIpa: 'k', gloss: { en: 'to/toward', fr: 'vers/à' } }],
  ['ко', { type: 'proclitic', canonicalIpa: 'kɑ', gloss: { en: 'to/toward', fr: 'vers/à' } }],
  ['с', { type: 'proclitic', canonicalIpa: 's', gloss: { en: 'with/from', fr: 'avec/de' } }],
  ['со', { type: 'proclitic', canonicalIpa: 'sɑ', gloss: { en: 'with/from', fr: 'avec/de' } }],
  ['о', { type: 'proclitic', canonicalIpa: 'ɑ', gloss: { en: 'about', fr: 'de/sur' } }],
  ['об', { type: 'proclitic', canonicalIpa: 'ɑb', gloss: { en: 'about', fr: 'de/sur' } }],
  ['обо', { type: 'proclitic', canonicalIpa: 'ɑbɑ', gloss: { en: 'about', fr: 'de/sur' } }],
  ['у', { type: 'proclitic', canonicalIpa: 'u', gloss: { en: 'at/by', fr: 'chez/près de' } }],
  ['на', { type: 'proclitic', canonicalIpa: 'nɑ', gloss: { en: 'on/onto', fr: 'sur' } }],
  ['за', { type: 'proclitic', canonicalIpa: 'zɑ', gloss: { en: 'behind/for', fr: 'derrière/pour' } }],
  ['по', { type: 'proclitic', canonicalIpa: 'pɑ', gloss: { en: 'along/by', fr: 'le long de/par' } }],
  ['до', { type: 'proclitic', canonicalIpa: 'dɑ', gloss: { en: 'until/to', fr: "jusqu'à" } }],
  ['из', { type: 'proclitic', canonicalIpa: 'iz', gloss: { en: 'from/out of', fr: 'de/hors de' } }],
  ['изо', { type: 'proclitic', canonicalIpa: 'izɑ', gloss: { en: 'from/out of', fr: 'de/hors de' } }],
  ['изза', { type: 'proclitic', canonicalIpa: 'izzɑ', gloss: { en: 'from', fr: 'de derrière' } }], ['изпод', { type: 'proclitic', canonicalIpa: 'ispɑt', gloss: { en: 'from under', fr: 'de dessous' } }], // из-за, из-под as `cleanWord` spells them (no hyphen): unstressed (Grayson p. 334)
  ['от', { type: 'proclitic', canonicalIpa: 'ɑt', gloss: { en: 'from', fr: 'de' } }],
  ['ото', { type: 'proclitic', canonicalIpa: 'ɑtɑ', gloss: { en: 'from', fr: 'de' } }],
  ['без', { type: 'proclitic', canonicalIpa: 'bʲɪz', gloss: { en: 'without', fr: 'sans' } }],
  ['меж', { type: 'proclitic', canonicalIpa: 'mʲɪʒ', gloss: { en: 'between/amongst', fr: 'entre/parmi' } }],
  ['не', { type: 'proclitic', canonicalIpa: 'ɲɪ', gloss: { en: 'not', fr: 'ne… pas' } }],
  ['ни', { type: 'proclitic', canonicalIpa: 'ɲi', gloss: { en: 'nor/not', fr: 'ni' } }],
  ['над', { type: 'proclitic', canonicalIpa: 'nɑt', gloss: { en: 'above', fr: 'au-dessus de' } }],
  ['надо', { type: 'proclitic', canonicalIpa: 'nɑdɑ', gloss: { en: 'above', fr: 'au-dessus de' } }],
  ['под', { type: 'proclitic', canonicalIpa: 'pɑt', gloss: { en: 'under', fr: 'sous' } }],
  ['подо', { type: 'proclitic', canonicalIpa: 'pɑdɑ', gloss: { en: 'under', fr: 'sous' } }],
  ['при', { type: 'proclitic', canonicalIpa: 'prʲi', gloss: { en: 'at/near', fr: 'près de/en présence de' } }],
  ['про', { type: 'proclitic', canonicalIpa: 'prɑ', gloss: { en: 'about', fr: 'au sujet de' } }],
  ['для', { type: 'proclitic', canonicalIpa: 'dʲlʲɑ', gloss: { en: 'for', fr: 'pour' } }],
  ['через', { type: 'proclitic', canonicalIpa: 'tʃʲɪrʲɪz', gloss: { en: 'through', fr: 'à travers' } }],
  ['перед', { type: 'proclitic', canonicalIpa: 'pʲɪrʲɪt', gloss: { en: 'before', fr: 'devant' } }],
  ['передо', { type: 'proclitic', canonicalIpa: 'pʲɪrʲɪdɑ', gloss: { en: 'before', fr: 'devant' } }],
  // Enclitics - canonical form assumes posttonic position
  ['ли', { type: 'enclitic', canonicalIpa: 'lʲi', gloss: { en: '(question)', fr: '(question)' } }],
  ['ль', { type: 'enclitic', canonicalIpa: 'lʲ', gloss: { en: '(question)', fr: '(question)' } }],
  ['же', { type: 'enclitic', canonicalIpa: 'ʒɨ', gloss: { en: '(emphasis)', fr: '(emphase)' } }],
  ['ж', { type: 'enclitic', canonicalIpa: 'ʒ', gloss: { en: '(emphasis)', fr: '(emphase)' } }],
  ['бы', { type: 'enclitic', canonicalIpa: 'bɨ', gloss: { en: 'would', fr: '(conditionnel)' } }],
  ['б', { type: 'enclitic', canonicalIpa: 'b', gloss: { en: 'would', fr: '(conditionnel)' } }],
  ['то', { type: 'enclitic', canonicalIpa: 'tɑ', gloss: { en: '(then)', fr: '(alors)' } }],
  ['ка', { type: 'enclitic', canonicalIpa: 'kɑ', gloss: { en: '(urging)', fr: '(exhortation)' } }],
  ['таки', { type: 'enclitic', canonicalIpa: 'tɑkʲi', gloss: { en: 'after all', fr: 'tout de même' } }],
]);

const ofType = (type: CliticEntry['type']): Set<string> => new Set([...CLITIC_DATA].filter(([, d]) => d.type === type).map(([word]) => word));

/** The clitics that lean on the word after them: «в», «на», «не». */
export const PROCLITICS = ofType('proclitic');
/** The clitics that lean on the word before them: «ли», «же», «бы». */
export const ENCLITICS = ofType('enclitic');
