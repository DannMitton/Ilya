/**
 * Lane 166 (Dann, 2026-12-18): a card note names the real cause. A stressed е or э closed to [e] by the soft sound after it
 * (Grayson pp. 106-107, 207) is not its "default value"; a stressed и made [ɨ] by ж, ш, or ц (p. 102) is not either.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { GraysonEngine } from '@ilya/phonology';
import { composeBlurb, deriveRule, setBlurbData } from '@ilya/blurb';

const DATA = JSON.parse(readFileSync(fileURLToPath(new URL('../data/blurb-composer.json', import.meta.url)), 'utf8'));
beforeAll(() => setBlurbData(DATA));

const stressedVowel = (word: string, stress: number) =>
  GraysonEngine.transcribe(word, stress).transcriptionLog.find((e) => e.features.type === 'vowel' && e.features.position === 'stressed')!;

describe('the stressed [e] names the soft sound after it', () => {
  for (const w of ['эти', 'шесть', 'цель', 'дверь']) {
    it(w, () => {
      const e = stressedVowel(w, 0);
      expect(e.ipa).toBe('e');
      expect(deriveRule(e as never)).toBe('stressed-interpalatal');
      const b = composeBlurb(e as never)!.blurb as { en: string; fr: string };
      expect(b.en).toContain(`⟨${e.char}⟩ is [ɛ] by default, but before the soft sound that follows it here, the tongue fronts in anticipation, closing it to [e].`);
      expect(b.fr).toContain(`⟨${e.char}⟩ se prononce [ɛ] par défaut, mais devant le son palatalisé qui le suit ici, la langue s’avance par anticipation et le ferme en [e].`);
    });
  }
  for (const w of ['шест', 'целый', 'это', 'лес']) {
    it(`${w} keeps the default note`, () => {
      const e = stressedVowel(w, 0);
      expect(e.ipa).toBe('ɛ');
      expect(deriveRule(e as never)).toBe('stressed');
    });
  }
});

describe('a stressed и after ж, ш, or ц names the hard consonant', () => {
  for (const w of ['жить', 'цирк']) {
    it(w, () => {
      const e = stressedVowel(w, 0);
      expect(e.ipa).toBe('ɨ');
      expect(deriveRule(e as never)).toBe('after-hard');
    });
  }
  it('мир keeps the default note', () => expect(deriveRule(stressedVowel('мир', 0) as never)).toBe('stressed'));
});

it('after-hard е says unstressed, as ruled', () => {
  expect(DATA.processes['after-hard:е'].en.template).toBe('When ⟨{char}⟩ is unstressed and follows ⟨ж⟩, ⟨ш⟩, or ⟨ц⟩, it shifts to [{ipa}].');
  expect(DATA.processes['after-hard:е'].fr.template).toBe('Lorsque ⟨{char}⟩, inaccentué, suit ⟨ж⟩, ⟨ш⟩ ou ⟨ц⟩, il passe à [{ipa}].');
});
