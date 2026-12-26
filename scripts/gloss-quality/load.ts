import fs from 'node:fs';
import { formatGlossWithSource } from './src/gloss.ts';
import { setDictionary } from './src/dictionary-store.ts';
export const D = '/home/user/ilya/data/';
export const dict: any = {};
export const full: Map<string, any> = new Map();
for (const f of ['dictionary.83709634-a.json','dictionary.83709634-b.json']) {
  for (const line of fs.readFileSync(D+f,'utf8').split('\n')) {
    const t = line.trim().replace(/,$/,''); if (!t.startsWith('[')) continue;
    const [w, e] = JSON.parse(t);
    const map = (x: any) => { if (x.e !== undefined || x.f !== undefined) { x.g = { en: x.e||'', fr: x.f||'' }; if (x.t) x.g.t = 1; } return x; };
    dict[w] = Array.isArray(e) ? e.map(map) : map(e);
  }
}
for (const f of ['dictionary.83709634-gloss-a.json','dictionary.83709634-gloss-b.json']) {
  for (const line of fs.readFileSync(D+f,'utf8').split('\n')) {
    const t = line.trim().replace(/,$/,''); if (!t.startsWith('[')) continue;
    const [w, e] = JSON.parse(t); full.set(w, e);
  }
}
setDictionary(dict);
export function show(w: string) {
  let e = dict[w] ?? dict[w.replace(/ё/g,'е')];
  if (!e) return null;
  const one = Array.isArray(e) ? e[0] : e;
  const en = formatGlossWithSource(one.g, one.l, w, 'en');
  const fr = formatGlossWithSource(one.g, one.l, w, 'fr');
  return { one, en: en.text, fr: fr.text, frT: fr.machine, n: Array.isArray(e) ? e.length : 1 };
}
export const poems = JSON.parse(fs.readFileSync(D+'dictionary.poems.6313076b.json','utf8')).entries;
