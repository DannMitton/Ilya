import fs from 'node:fs';
import { dict, show } from './load.ts';
const out: string[] = ['poem\tword\tlemma\tpos\tenPage\tfrPage\tfrT\te\tf\tl\tt\tindict'];
for (const w of Object.keys(dict)) {
  const s = show(w); if (!s) continue;
  out.push(['all', w, s.one.l ?? '', s.one.p ?? '', s.en, s.fr, s.frT ? 'T' : '', s.one.e ?? '', s.one.f ?? '', s.one.l ?? '', s.one.t ? 't' : '', 'dict'].map((x) => String(x).replace(/[\t\n]/g, ' ')).join('\t'));
}
fs.writeFileSync('/tmp/whole-dump.tsv', out.join('\n'));
console.log(out.length - 1);
