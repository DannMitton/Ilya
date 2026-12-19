/**
 * Lane 166 (Dann, 2026-12-18): the card names the voicing agent. The engine's log sync guesses by syllable text and can mark
 * a consonant voiced with no agent after it (подсознание с) or leave a voiced link of a chain stale (сексдециллион кс before д).
 * Walk the letters: a voiced obstruent other than [v] passes voicing back (Grayson p. 213); a vowel, sonorant, or word end
 * does not. Only the log changes; the surface IPA is already right.
 */
interface Entry { position?: number; char: string; ipa: string; features: Record<string, any> }

export function settleVoicingAgents(log: Entry[], word: string, toVoiced: Record<string, string>, toVoiceless: Record<string, string>): void {
  const letters = [...word];
  const consAt = (j: number) => log.find((x) => x.position === j && x.features?.type === 'consonant');
  for (const e of log) {
    if (!e.features?.voiced || !e.features.voicingAssimilation) continue;
    const chain: Entry[] = [];
    let agent: Entry | undefined;
    let letter = '';
    for (let j = (e.position as number) + 1; j < letters.length; j++) {
      if (letters[j] === 'ь' || letters[j] === 'ъ' || letters[j] === '-') continue;
      const n = consAt(j);
      if (!n) {
        const merged = log.find((x) => x.position === j && x.features?.type === 'cluster');
        if (merged && /^[бдгзж]/.test(letters[j])) letter = letters[j];
        break;
      }
      if (n.ipa === '' || n.char === 'в') continue;
      if (/^[bdɡzʒ]/.test(n.ipa)) { agent = n; break; }
      if (toVoiced[n.ipa]) { chain.push(n); continue; }
      break;
    }
    if (agent || letter) {
      for (const c of chain) { c.ipa = toVoiced[c.ipa]; c.features.voiced = true; c.features.voicingAssimilation = true; }
      const first = chain[0] ?? agent;
      if (first) e.features.voicingTrigger = first.ipa;
      else e.features.voicingTriggerLetter = letter;
      chain.forEach((c, k) => {
        c.features.voicingTrigger = (chain[k + 1] ?? agent)?.ipa ?? '';
        if (!c.features.voicingTrigger) c.features.voicingTriggerLetter = letter;
      });
    } else {
      e.ipa = toVoiceless[e.ipa] ?? e.ipa;
      delete e.features.voiced;
      delete e.features.voicingAssimilation;
    }
  }
}
