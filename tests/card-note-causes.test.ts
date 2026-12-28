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

const vowels = (word: string, stress: number) => GraysonEngine.transcribe(word, stress).transcriptionLog.filter((e) => e.features.type === 'vowel');
const en = (e: unknown) => (composeBlurb(e as never)!.blurb as { en: string }).en;

describe('⟨а⟩ keeps its full [ɑ] next to the stress and at the start of a word (Grayson p. 97; Dann, 2026-12-18)', () => {
  it('какой: just before the stress', () => {
    const a = vowels('какой', 1)[0];
    expect(en(a)).toBe('In the syllable just before the stress, ⟨а⟩ keeps its full sound, [ɑ].');
  });
  it('мама: right after the stress', () => {
    const a = vowels('мама', 0)[1];
    expect(en(a)).toBe('Right after the stressed syllable, ⟨а⟩ keeps its full sound, [ɑ].');
  });
  it('апельсин: at the start of a word, away from the stress', () => {
    const a = vowels('апельсин', 2)[0];
    expect(en(a)).toBe('At the start of a word, ⟨а⟩ keeps its full sound, [ɑ], even away from the stress.');
  });
});

describe('how to sing [ʌ] is said of [ʌ] alone (RULED by Dann 2026-12-28 06:49 UTC)', () => {
  it('комната: the remote [ʌ] keeps it', () => expect(en(vowels('комната', 0)[2])).toContain('Sing [ʌ] like the vowel in “but”, with your lips, jaw, and tongue relaxed and your throat open.'));
  it('поле: the post-stress [ɪ] does not', () => expect(en(vowels('поле', 0)[1])).not.toContain('like the vowel in “but”'));
});

const cons = (word: string, stress: number, ch: string) => GraysonEngine.transcribe(word, stress).transcriptionLog.find((e) => e.char === ch)!;
const both = (e: unknown) => composeBlurb(e as never)!;

describe('voicing names its agent (A5, Grayson p. 213)', () => {
  it('сделать: ⟨с⟩ before the voiced [dʲ]', () => {
    const b = both(cons('сделать', 0, 'с'));
    expect((b.blurb as { en: string }).en).toContain('⟨с⟩ voices to [zʲ] before the voiced [dʲ]. Voiced consonants that block the air, such as [b], [d], [ɡ], and [z], pass their voicing back, but [v], м, н, л, and р do not.');
    // Lane 169: ⟨с⟩ also softens before the soft [dʲ] (сделка /ˈzʲdʲɛɫ kɑ/, p. 220), so the note says so instead of "only the voicing changes".
    expect((b.blurb as { en: string }).en).toContain('It also softens, because the [dʲ] after it is soft.');
    expect(b.citation).toBe('(Grayson 2012, pp. 159, 213–224, 209–210)');
  });
  it('вокзал: ⟨к⟩ before the voiced [z]', () => expect((both(cons('вокзал', 1, 'к')).blurb as { en: string }).en).toContain('before the voiced [z].'));
  it('отвзять: the agent sits past ⟨в⟩', () => expect(cons('отвзять', 0, 'т').features.voicingTrigger).toBe('zʲ'));
});

describe('the hard sign (A6, Grayson pp. 193, 206)', () => {
  it('объект: it blocks regressive palatalization', () => {
    const e = cons('объект', 1, 'ъ');
    expect((both(e).blurb as { en: string }).en).toBe('The hard sign makes no sound of its own. It blocks regressive palatalization, so the consonant before it stays hard, and the next vowel expresses its initial [j].');
  });
  it('съел: the prefix ends in ⟨с⟩, and palatalization crosses', () => {
    const b = both(cons('съел', 0, 'ъ')).blurb as { en: string; fr: string };
    expect(b.en).toBe('The hard sign makes no sound of its own, and the next vowel expresses its initial [j]. Here the prefix ends in ⟨с⟩, and regressive palatalization crosses the sign.');
    expect(b.fr).toBe('Le signe dur n’a aucun son propre, et la voyelle suivante fait entendre son [j] initial. Ici, le préfixe se termine par ⟨с⟩, et la palatalisation régressive franchit le signe.');
  });
});

describe('stressed [a] (A7, Grayson pp. 104, 207)', () => {
  it('чай: ⟨а⟩ after ч takes the same note', () => {
    const e = vowels('чай', 0)[0];
    expect(e.ipa).toBe('a');
    expect(en(e)).toBe('⟨а⟩ is [ɑ] by default, but here it is sandwiched interpalatally (between soft sounds on either side), so the fronted tongue brings the dark default forward to a bright [a].');
  });
  it('пять', () => {
    const e = vowels('пять', 0)[0];
    expect(e.ipa).toBe('a');
    expect(en(e)).toBe('⟨я⟩ is [ɑ] by default, but here it is sandwiched interpalatally (between soft sounds on either side), so the fronted tongue brings the dark default forward to a bright [a].');
  });
});

it('overlapping citations merge (кровь ⟨о⟩)', () => {
  expect(both(vowels('кровь', 0)[0]).citation).toBe('(Grayson 2012, pp. 84–86)');
});

// Desk find (2026-12-18): a note never prints an empty [] when the agent is missing or merged into a cluster.
describe('no card note prints an empty []', () => {
  const words: [string, number][] = [['подсознание', 2], ['сексдециллион', 4], ['виндсёрфов', 1], ['красться', 0], ['попасться', 1], ['порться', 0]];
  for (const [w, s] of words) {
    it(w, () => {
      for (const e of GraysonEngine.transcribe(w, s).transcriptionLog) {
        const b = composeBlurb(e as never)?.blurb as { en: string; fr: string } | undefined;
        if (!b) continue;
        expect(b.en).not.toContain('[]');
        expect(b.fr).not.toContain('[]');
      }
    });
  }
  const cons = (w: string, s: number, pos: number) => GraysonEngine.transcribe(w, s).transcriptionLog.find((e) => e.position === pos && e.features.type === 'consonant')!;
  it('подсознание: ⟨с⟩ before a vowel stays [s], with no voicing note', () => {
    const c = cons('подсознание', 2, 3);
    expect(c.ipa).toBe('s');
    expect(deriveRule(c as never)).not.toBe('regressive-voicing');
  });
  it('сексдециллион: ⟨к⟩ voices before [zʲ], and ⟨с⟩ voices before [dʲ]', () => {
    expect(en(cons('сексдециллион', 4, 2))).toContain('⟨к⟩ voices to [ɡ] before the voiced [zʲ].');
    const c = cons('сексдециллион', 4, 3);
    expect(c.ipa).toBe('zʲ');
    expect(en(c)).toContain('⟨с⟩ voices to [zʲ] before the voiced [dʲ].');
  });
  it('виндсёрфов: ⟨ф⟩ before a vowel stays [f]', () => {
    const c = cons('виндсёрфов', 1, 7);
    expect(c.ipa).toBe('f');
    expect(deriveRule(c as never)).not.toBe('regressive-voicing');
  });
  // Lane 169: -ться is read like ц, not palatalized (Grayson pp. 198, 284), so nothing before it takes softness from it.
  it('красться: ⟨с⟩ stays hard before the [tːs] of -ться', () => {
    const b = composeBlurb(cons('красться', 0, 3) as never)!.blurb as { en: string; fr: string };
    expect(b.en).toBe('⟨с⟩ stays [s]: the sound right after it is not soft.');
    expect(b.en + b.fr).not.toContain('[]');
  });
  it('порться: ⟨р⟩ stays hard before the [tːs] of -ться', () => {
    expect(en(cons('порться', 0, 2))).toBe('⟨р⟩ stays [r]: the sound right after it is not soft.');
  });
  it('хот-дог: voicing crosses the hyphen', () => {
    const c = cons('хот-дог', 1, 2);
    expect(c.ipa).toBe('d');
    expect(en(c)).toContain('before the voiced [d].');
  });
});
