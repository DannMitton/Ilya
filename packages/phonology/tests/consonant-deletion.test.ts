/**
 * Lane 156: consonant deletion by Grayson's cluster rule and his exceptions (consonant-deletion.ts), replacing the word list that
 * engine.ts carried (стн, здн, рдц, лнц, вств families, and русский's сс). Every example word Grayson prints on pp. 243 to 246, and
 * русский from p. 233, is pinned here: the whole IPA the engine prints (stage profile, stress given), Grayson's transcription in
 * the comment column, and the cluster reading he gives, which the engine's IPA must contain.
 *
 * Where the whole IPA differs from Grayson's outside the cluster, the difference is the engine's own convention, not this rule:
 * syllable breaks (the engine closes a syllable with all but the last consonant of a cluster, so /ˈpoz nʌ/ where Grayson prints
 * /ˈpo znʌ/), ч written /tʃʲ/, the stage profile's hard к in -ский (Grayson's examples use the modern /sʲkʲij/), and a geminate
 * written as two letters (/ss/ for his /sʲː/). The stress is given, not looked up, so these pins do not depend on the dictionary.
 */
import { describe, expect, it } from 'vitest';
import { GraysonEngine } from '../src/index';
import { silentLetters } from '../src/consonant-deletion';

const ipaOf = (word: string, stress: number) => GraysonEngine.transcribe(word, stress).ipa;
const silentOf = (word: string) => [...silentLetters(word).keys()].map((i) => word[i]).join('');

describe('deletion clusters: the letter Grayson marks is not read (pp. 243, 246)', () => {
  // word, stress, engine IPA, Grayson's transcription, page, the cluster reading he gives, the silent letter
  const CASES: [string, number, string, string, string, string, string][] = [

    ['страстный', 0, 'ˈstrɑsnɨj', '/ˈstrɑ snɨj/', 'p. 243', 'sn', 'т'],
    ['честнее', 1, 'tʃʲisʲˈɲejɪ', '/tʃʲɪ ˈsʲɲe jɪ/', 'p. 243', 'sʲˈɲ', 'т'],
    ['поздно', 0, 'ˈpoznʌ', '/ˈpo znʌ/', 'p. 243', 'zn', 'д'],
    ['поздний', 0, 'ˈpozʲɲij', '/ˈpo zʲɲij/', 'p. 243', 'zʲɲ', 'д'],
    ['счастливо', 1, 'ʃʲʃʲɑsʲˈlʲivʌ', '/ʃʲʃʲɑ ˈsʲlʲi vʌ/', 'p. 243', 'sʲˈlʲ', 'т'],
    ['истца', 1, 'isˈtsɑ', '/is ˈtsɑ/', 'p. 243', 'sˈts', 'т'],
    ['уздцы', 1, 'usˈtsɨ', '/us ˈtsɨ/ (под уздцы)', 'p. 243', 'usˈts', 'д'],
    ['голландцы', 1, 'ɡɑˈɫɑntsɨ', '/ɡɑ ˈɫɑn tsɨ/', 'p. 243', 'ɑnts', 'дл'], // лл read as one /ɫ/ too (geminates.ts, p. 229)
    ['сердце', 0, 'ˈsʲɛrtsɨ', '/ˈsʲɛr tsɨ/', 'p. 243', 'rts', 'д'],
    ['марксистский', 1, 'mɑrkˈsʲisskɨj', '/mʌrk ˈsʲi sʲːkʲij/', 'p. 243', 'ssk', 'т'],
    ['голландский', 1, 'ɡɑˈɫɑnskɨj', '/ɡɑ ˈɫɑɲ sʲkʲij/', 'p. 243', 'nsk', 'дл'], // лл as one /ɫ/ (p. 229)
    ['гигантский', 1, 'ɡʲiˈɡɑnskɨj', '/ɡʲi ˈɡɑɲ sʲkʲij/', 'pp. 243, 245', 'nsk', 'т'],
    ['парламентский', 1, 'pɑrˈɫɑmʲɪnskɨj', '/pɑr ˈɫɑ mʲiɲ sʲkʲij/', 'pp. 243, 245', 'nsk', 'т'],
    ['солнце', 0, 'ˈsontsɨ', '/ˈson tsɨ/', 'p. 246', 'nts', 'л'],
    ['чувство', 0, 'ˈtʃʲustvʌ', '/ˈtʃu stvʌ/', 'p. 246', 'ustv', 'в'],
    ['здравствуйте', 0, 'ˈzdrɑstvujtʲɪ', '/ˈzdrɑ stvuj tʲɪ/', 'p. 246', 'ɑstv', 'в'],
    ['безмолвствовать', 1, 'bʲɪzˈmoɫstvʌvʌtʲ', '/bʲɪz ˈmoɫ stvʌ vɑtʲ/', 'p. 246', 'ɫstv', 'в'],
    ['чувственный', 0, 'ˈtʃʲusʲtʲvʲɪnnɨj', '/ˈtʃu sʲtʲvʲɪ nːɨj/', 'p. 246', 'usʲtʲvʲ', 'в'],
  ];
  it.each(CASES)('%s', (word, stress, ipa, _grayson, _page, reading, silentLetter) => {
    expect(silentOf(word)).toBe(silentLetter);
    expect(ipaOf(word, stress)).toBe(ipa);
    expect(ipaOf(word, stress)).toContain(reading);
  });
});

describe('the exceptions Grayson names keep every letter (pp. 244 to 246)', () => {
  // word, stress, engine IPA, Grayson's transcription, page, the reading he gives
  const CASES: [string, number, string, string, string, string][] = [

    ['бездна', 0, 'ˈbʲɛzdnɑ', '/ˈbʲɛz dnɑ/', 'p. 244', 'zdn'],
    ['безмездный', 1, 'bʲizʲˈmʲɛzdnɨj', '/bʲɪz ˈmʲɛz dnɨj/', 'p. 244', 'zdn'],
    ['безвозмездный', 2, 'bʲɪzvɑzʲˈmʲɛzdnɨj', '/bʲɪz vɑz ˈmʲɛz dnɨj/', 'p. 244', 'zdn'],
    ['бездне', 0, 'ˈbʲezʲdʲɲɪ', '/prʲi ˈbʲɛzʲ dʲɲɪ/ (при бездне)', 'p. 244', 'zʲdʲɲ'],
    ['стлать', 0, 'ˈstɫɑtʲ', '/stɫɑtʲ/', 'p. 245', 'stɫ'],
    ['стлаться', 0, 'ˈstɫɑtːsʌ', '/ˈstɫɑ tːsʌ/', 'p. 245', 'stɫ'],
    ['постлать', 1, 'pɑstˈɫɑtʲ', '/pɑ ˈstɫɑtʲ/', 'p. 245', 'stˈɫ'],
    ['костлявый', 1, 'kɑsʲtʲˈlʲɑvɨj', '/kɑ ˈsʲtʲlʲɑ vɨj/', 'p. 245', 'sʲtʲˈlʲ'],
    ['комендантский', 2, 'kʌmʲɪnˈdɑntskɨj', '/kʌ mʲɪn ˈdɑɲ tʲsʲkʲij/', 'p. 245', 'ntsk'],
    ['комендантская', 2, 'kʌmʲɪnˈdɑntskɑjɑ', '/kʌ mʲɪn ˈdɑn tskɑ jɑ/', 'p. 245', 'ntsk'],
    ['хвастовство', 2, 'xvʌstɑfstˈvo', '/xvʌ stɑ ˈfstvo/', 'p. 246', 'fstˈv'],
    ['девственный', 0, 'ˈdʲefʲsʲtʲvʲɪnnɨj', '/ˈdʲe fʲsʲtʲvʲɪ nːɨj/', 'p. 246', 'fʲsʲtʲvʲ'],
  ];
  it.each(CASES)('%s', (word, stress, ipa, _grayson, _page, reading) => {
    expect(silentOf(word)).toBe('');
    expect(ipaOf(word, stress)).toBe(ipa);
    expect(ipaOf(word, stress)).toContain(reading);
  });
});

describe('русский: one soft /s/ in every form (p. 233, p. 288)', () => {
  it('reads русский as /ˈru sʲkʲij/', () => {
    expect(silentOf('русский')).toBe('с');
    expect(ipaOf('русский', 0)).toBe('ˈrusʲkʲij');
  });
  it('reads one /s/ in the other forms, soft only before a soft к', () => {
    expect(ipaOf('русская', 0)).toBe('ˈruskɑjɑ');
    expect(ipaOf('русские', 0)).toContain('rusʲkʲ');
    expect(ipaOf('русского', 0)).not.toContain('ss');
  });
  it('leaves этрусский its doubled /s/ (p. 233)', () => {
    expect(silentOf('этрусский')).toBe('');
  });
});

describe('the rule is by cluster, so words outside the old list delete too', () => {
  it.each([
    ['радостный', 'т'], ['ненавистный', 'т'], ['счастливый', 'т'], ['чувств', 'в'], ['праздник', 'д'], ['звёздный', 'д'],
    ['сердцем', 'д'], ['солнцем', 'л'], ['здравствуй', 'в'], ['предчувствие', 'в'], ['шотландский', 'д'], ['туристский', 'т'],
  ])('%s loses its %s', (word, letter) => {
    expect(silentOf(word)).toBe(letter);
  });
  it.each(['весна', 'детский', 'комендант', 'вдовство', 'бездной', 'стлал', 'костлявая', 'пустой', 'выстлать', 'застланный'])('%s keeps every letter', (word) => {
    expect(silentOf(word)).toBe('');
  });
});

describe('the silent letter in the log and the syllables', () => {
  it('logs the silent letter with no sound, for the word card', () => {
    const entry = GraysonEngine.transcribe('поздно', 0).transcriptionLog.find((e) => e.position === 3)!;
    expect(entry.char).toBe('д');
    expect(entry.ipa).toBe('');
    expect(entry.features).toMatchObject({ type: 'consonant', silent: true, deletionCluster: true, clusterSource: 'здн', palReason: 'cluster' });
  });
  it("marks русский's second с as a simplified geminate, not a deletion cluster", () => {
    const entry = GraysonEngine.transcribe('русский', 0).transcriptionLog.find((e) => e.position === 3)!;
    expect(entry.features).toMatchObject({ silent: true, geminateSimplified: true, clusterSource: 'сс' });
    expect(entry.features.deletionCluster).toBeUndefined();
  });
  it('divides the IPA by the letters read, and keeps the Cyrillic division the score hyphenates by', () => {
    const r = GraysonEngine.transcribe('поздно', 0);
    expect(r.syllables.map((s) => s.cyrillic)).toEqual(['позд', 'но']);
    expect(GraysonEngine.transcribe('сердце', 0).syllables.map((s) => s.cyrillic)).toEqual(GraysonEngine.syllabify('сердце'));
    expect(r.syllables.map((s) => s.ipa)).toEqual(['poz', 'nʌ']);
  });
  it('names the next letter read as the softening trigger, not the silent one (честнее)', () => {
    const s = GraysonEngine.transcribe('честнее', 1).transcriptionLog.find((e) => e.position === 2)!;
    expect(s.ipa).toBe('sʲ');
    expect(s.features.trigger).toBe('ɲ');
  });
  it('leaves the public syllabify (used for hyphens under notes) as it was', () => {
    expect(GraysonEngine.syllabify('поздно')).toEqual(['позд', 'но']);
  });
});

describe('стл across the prefix ис- or рас- keeps its т (inference from p. 244, desk ruling 2026-12-14)', () => {
  it.each(['истлевать', 'истлеть', 'истлевший', 'неистлевший', 'растление', 'растлить', 'растлённый'])('%s keeps every letter', (word) => {
    expect(silentOf(word)).toBe('');
  });
  it('reads the т in истлевать', () => {
    expect(ipaOf('истлевать', 2)).toContain('tʲ');
    expect(ipaOf('истлевать', 2).replace(/ˈ/g, '')).toMatch(/^is.?t/);
  });
  it.each([['завистливый', 'т'], ['счастливый', 'т'], ['завистлив', 'т']])('%s, where ис is not a prefix, still loses its %s', (word, letter) => {
    expect(silentOf(word)).toBe(letter);
  });
});
