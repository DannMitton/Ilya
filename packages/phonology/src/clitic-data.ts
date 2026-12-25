/**
 * The little words that lean on a neighbour and carry no stress of their own, with their sound (N.204, entry 33;
 * out of `engine.ts`). Their short meanings are `clitic-glosses.ts` of the dictionary.
 */

/** Clitic registry entry */
export interface CliticEntry {
  type: 'proclitic' | 'enclitic';
  canonicalIpa: string;
}

// Clitic data with canonical IPA for isolated forms (Grayson p. 248-257)
// Canonical forms use pretonic reduction for proclitics, posttonic for enclitics
export const CLITIC_DATA: ReadonlyMap<string, CliticEntry> = new Map<string, CliticEntry>([
  // Proclitics - canonical form assumes pretonic position
  ['в', { type: 'proclitic', canonicalIpa: 'v' }],
  ['во', { type: 'proclitic', canonicalIpa: 'vɑ' }],
  ['к', { type: 'proclitic', canonicalIpa: 'k' }],
  ['ко', { type: 'proclitic', canonicalIpa: 'kɑ' }],
  ['с', { type: 'proclitic', canonicalIpa: 's' }],
  ['со', { type: 'proclitic', canonicalIpa: 'sɑ' }],
  ['о', { type: 'proclitic', canonicalIpa: 'ɑ' }],
  ['об', { type: 'proclitic', canonicalIpa: 'ɑb' }],
  ['обо', { type: 'proclitic', canonicalIpa: 'ɑbɑ' }],
  ['у', { type: 'proclitic', canonicalIpa: 'u' }],
  ['на', { type: 'proclitic', canonicalIpa: 'nɑ' }],
  ['за', { type: 'proclitic', canonicalIpa: 'zɑ' }],
  ['по', { type: 'proclitic', canonicalIpa: 'pɑ' }],
  ['до', { type: 'proclitic', canonicalIpa: 'dɑ' }],
  ['из', { type: 'proclitic', canonicalIpa: 'iz' }],
  ['изо', { type: 'proclitic', canonicalIpa: 'izɑ' }],
  ['изза', { type: 'proclitic', canonicalIpa: 'izzɑ' }], ['изпод', { type: 'proclitic', canonicalIpa: 'ispɑt' }], // из-за, из-под as `cleanWord` spells them (no hyphen): unstressed (Grayson p. 334)
  ['от', { type: 'proclitic', canonicalIpa: 'ɑt' }],
  ['ото', { type: 'proclitic', canonicalIpa: 'ɑtɑ' }],
  ['без', { type: 'proclitic', canonicalIpa: 'bʲɪz' }],
  ['меж', { type: 'proclitic', canonicalIpa: 'mʲɪʒ' }],
  ['не', { type: 'proclitic', canonicalIpa: 'ɲɪ' }],
  ['ни', { type: 'proclitic', canonicalIpa: 'ɲi' }],
  ['над', { type: 'proclitic', canonicalIpa: 'nɑt' }],
  ['надо', { type: 'proclitic', canonicalIpa: 'nɑdɑ' }],
  ['под', { type: 'proclitic', canonicalIpa: 'pɑt' }],
  ['подо', { type: 'proclitic', canonicalIpa: 'pɑdɑ' }],
  ['при', { type: 'proclitic', canonicalIpa: 'prʲi' }],
  ['про', { type: 'proclitic', canonicalIpa: 'prɑ' }],
  ['для', { type: 'proclitic', canonicalIpa: 'dʲlʲɑ' }],
  ['через', { type: 'proclitic', canonicalIpa: 'tʃʲɪrʲɪz' }],
  ['перед', { type: 'proclitic', canonicalIpa: 'pʲɪrʲɪt' }],
  ['передо', { type: 'proclitic', canonicalIpa: 'pʲɪrʲɪdɑ' }],
  // Enclitics - canonical form assumes posttonic position
  ['ли', { type: 'enclitic', canonicalIpa: 'lʲi' }],
  ['ль', { type: 'enclitic', canonicalIpa: 'lʲ' }],
  ['же', { type: 'enclitic', canonicalIpa: 'ʒɨ' }],
  ['ж', { type: 'enclitic', canonicalIpa: 'ʒ' }],
  ['бы', { type: 'enclitic', canonicalIpa: 'bɨ' }],
  ['б', { type: 'enclitic', canonicalIpa: 'b' }],
  ['то', { type: 'enclitic', canonicalIpa: 'tɑ' }],
  ['ка', { type: 'enclitic', canonicalIpa: 'kɑ' }],
  ['таки', { type: 'enclitic', canonicalIpa: 'tɑkʲi' }],
]);

const ofType = (type: CliticEntry['type']): Set<string> => new Set([...CLITIC_DATA].filter(([, d]) => d.type === type).map(([word]) => word));

/** The clitics that lean on the word after them: «в», «на», «не». */
export const PROCLITICS = ofType('proclitic');
/** The clitics that lean on the word before them: «ли», «же», «бы». */
export const ENCLITICS = ofType('enclitic');
