// stage 2: the app's own underlay reader over the stored homr reads. node words.cjs <variant> [ids...]
const {chromium}=require('playwright');const fs=require('fs');
const [,,variant,...ids0]=process.argv;const port=process.env.PORT||5173;
(async()=>{
 const ids=ids0.length?ids0:fs.readdirSync('xml').map(f=>f.slice(0,-5));
 fs.mkdirSync(`out/${variant}`,{recursive:true});
 const b=await chromium.launch();let q=[...ids];
 await Promise.all([0,1].slice(0,Math.min(2,ids.length)).map(async()=>{
  const page=await b.newPage(); page.on('pageerror',e=>console.log('ERR',String(e).slice(0,200)));
  const logs=[];page.on('console',m=>{if(m.text().includes('[omr]'))logs.push(m.text())});
  await page.goto(`http://localhost:${port}/`,{waitUntil:'domcontentloaded'});
  while(q.length){const id=q.shift();const rec=JSON.parse(fs.readFileSync(`xml/${id}.json`));const g=rec.got[0];if(!g){console.log(id,'no xml');continue}
   logs.length=0;const ink=fs.readFileSync(`ink/${id}.png`).toString('base64');
   try{const r=await page.evaluate(async({ink,xml,staves,dbg,cache})=>{
    const blob=await (await fetch('data:image/png;base64,'+ink)).blob();
    const c=await import('/src/lib/omr/underlay-client.ts');const {loadSeams}=await import('/src/lib/underlay-seams.ts');
    const {setTap,setCache,getCache}=await import('/src/lib/omr/zz188tap.ts');const rows=[];setTap(async(row,words)=>{const u=new Uint8Array(await row.arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));rows.push({text:words.map(w=>w.text).join(' '),png:dbg?btoa(s):null,w:words.map(w=>[w.text,w.x0,w.x1])})});
    setCache(cache);const t=performance.now();const p=await c.readUnderlayInWorker(blob,xml,staves);
    return {p,rows,cache:getCache(),ms:performance.now()-t};
   },{ink,xml:g.xml,staves:g.staves,dbg:!!process.env.DBG,cache:fs.existsSync(`cache/${id}.json`)?JSON.parse(fs.readFileSync(`cache/${id}.json`)):{}});
   if(process.env.DBG){fs.mkdirSync(`rows/${variant}`,{recursive:true});r.rows.forEach((x,i)=>{fs.writeFileSync(`rows/${variant}/${id}-${i}.png`,Buffer.from(x.png,'base64'));delete x.png})}
   r.logs=[...logs];fs.writeFileSync(`cache/${id}.json`,JSON.stringify(r.cache));delete r.cache;fs.writeFileSync(`out/${variant}/${id}.json`,JSON.stringify(r));
   }catch(e){console.log(id,'FAIL',String(e).slice(0,300))}
  }
 }));await b.close();
})();
