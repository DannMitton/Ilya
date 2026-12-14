import fs from 'node:fs';
import { rng } from '/home/user/Ilya/scripts/mt-gloss/load.mjs';
const W='/home/user/Ilya/scripts/mt-gloss/work/';
const inp=new Map(fs.readFileSync(W+'translate-b2.ndjson','utf8').trim().split('\n').map(l=>{const r=JSON.parse(l);return [r.w,r]}));
const c=fs.readFileSync(W+'mt-candidates.ndjson','utf8').trim().split('\n').map(JSON.parse);
const R=rng(2026);for(let i=c.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[c[i],c[j]]=[c[j],c[i]]}
const pick=c.slice(0,1000).map((o,i)=>({id:i+1,w:o.w,p:inp.get(o.w).p,ref:inp.get(o.w).E,cand:o.F}));
for(let b=0;b<4;b++)fs.writeFileSync(W+`second-pass/judge-in-${b+1}.ndjson`,pick.slice(b*250,(b+1)*250).map(r=>JSON.stringify(r)).join('\n')+'\n');
