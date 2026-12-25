// stage 1: each photo through the app's own decode and homr (WASM), saving ink, page XML, staves
const {chromium}=require('playwright');const fs=require('fs');
const files=process.argv.slice(2);
(async()=>{
 const b=await chromium.launch();
 for(const f of files){
  const id=f.match(/(song\d)/)[1];
  const page=await b.newPage(); 
  await page.goto('http://localhost:5174/omr/ort/none.html').catch(()=>{});
  await page.goto('http://localhost:5174/',{waitUntil:'domcontentloaded'}); await page.waitForTimeout(1500);
  const t=Date.now();
  await page.setContent?.call; 
  const input=await page.evaluateHandle(()=>{const i=document.createElement('input');i.type='file';i.id='zz';document.body.append(i);return i;});
  await input.asElement().setInputFiles(f);
  try{
  const n=await page.evaluate(async()=>{const file=document.getElementById('zz').files[0];const {rasterizePdf}=await import('/src/lib/reader/page-pdf.ts');window.pp=await rasterizePdf(file);return window.pp.length});
  for(let k=0;k<n;k++){const t=Date.now();const r=await page.evaluate(async(k)=>{
    const {makeReader}=await import('/src/lib/omr/homr-reader.ts');const {createRecognizer}=await import('/src/lib/omr/zz188.ts');const ink=window.pp[k];const got=[];
    const rd=makeReader({choose:async()=>({prefer:'wasm-threads',reason:'x'}),create:(prefer)=>createRecognizer({baseUrl:'/omr/models/',model:'465',prefer,wasmPaths:'/omr/ort/'}),underlay:async(im,xml,staves)=>{got.push({xml,staves});return null;}});
    const res=await rd.read([new Blob([ink],{type:'image/png'})]);
    const u=new Uint8Array(ink);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));
    return {ink:btoa(s),got,ok:res.ok,err:res.ok?null:res.error};},k);
   fs.writeFileSync(`scan/ink/${id}p${k+1}.png`,Buffer.from(r.ink,'base64'));delete r.ink;fs.writeFileSync(`scan/xml/${id}p${k+1}.json`,JSON.stringify(r));console.log(id,k+1,r.ok,r.err,((Date.now()-t)/1000).toFixed(0)+'s',r.got.length)}
  }catch(e){console.log(id,'FAIL',String(e).slice(0,400))}
  await page.close();
 }
 await b.close();
})();
