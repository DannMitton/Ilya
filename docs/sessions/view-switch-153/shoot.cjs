const { chromium } = require('playwright');
const FIX='/home/user/ilya/apps/web/src/lib/score/ingestion/fixtures/sunless-01-engraved.musicxml';
const OUT=process.env.OUT||'/mnt/project-files/view-switch/shots'; const BASE=process.env.BASE||'http://localhost:5173/';
const STATES = {
 today: ``,
 band: `.desk-head{background:var(--desk-fill)!important;box-shadow:0 0 0 100vmax var(--desk-fill);clip-path:inset(0 -100vmax 0 -100vmax)}.desk-head::after{content:'';position:absolute;left:-100vmax;right:-100vmax;bottom:0;height:1px;background:rgba(26,22,18,.24)}@media (max-width:767px){.desk-head{padding-bottom:.6rem!important;margin-bottom:calc(var(--portrait-gutter,24px) - .6rem)}}`,
 tier: `.desk-head{background:var(--hdr)!important;box-shadow:0 0 0 100vmax var(--hdr);clip-path:inset(0 -100vmax 0 -100vmax);padding-bottom:.45rem!important;margin-bottom:var(--tier-gap,1.25rem)}`,
 dock: `.desk-head{position:fixed!important;top:auto!important;bottom:var(--dock-bottom,0px);left:var(--dl);width:var(--dw)!important;max-width:none!important;padding:.55rem var(--dpad) .65rem!important;background:var(--desk-fill)!important;box-shadow:0 -1px 0 rgba(26,22,18,.14);z-index:65}.main-content{padding-bottom:5rem!important}`,
};
async function prep(p, state, phone){
  await p.evaluate(({css,phone})=>{
    let s=document.getElementById('mock-css'); if(!s){s=document.createElement('style');s.id='mock-css';document.head.appendChild(s);} s.textContent=css;
    const hb=document.querySelector('header')||document.querySelector('.header-bar');
    const r=document.documentElement.style;
    if(hb) r.setProperty('--hdr', getComputedStyle(hb).backgroundColor);
    const mc=document.querySelector('.main-content').getBoundingClientRect();
    const sheet=Math.min(816, mc.width - (phone?32:64));
    r.setProperty('--dl', mc.left+'px'); r.setProperty('--dw', mc.width+'px');
    r.setProperty('--dpad', ((mc.width-sheet)/2)+'px');
    // phone: dock sits above the CONTROLS pull
    const pull=[...document.querySelectorAll('button')].find(b=>/CONTROLS|COMMANDES|RÉGLAGES/i.test(b.textContent)&&b.getBoundingClientRect().top>innerHeight-120);
    r.setProperty('--dock-bottom', pull? (innerHeight-pull.getBoundingClientRect().top)+'px':'0px');
  },{css:STATES[state],phone});
}
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
 for (const [w,h,dev] of (process.env.DEVS==='phone'?[[390,844,'phone']]:process.env.DEVS==='desktop'?[[1440,900,'desktop']]:[[1440,900,'desktop'],[390,844,'phone']])) for (const lang of ['en','fr']) {
  const ctx=await b.newContext(dev==='phone'?{viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:2}:{viewport:{width:w,height:h},deviceScaleFactor:1});
  await ctx.addInitScript((l)=>{localStorage.setItem('ilya:welcomeSeen','1');localStorage.setItem('ilya:language',l);},lang);
  const p=await ctx.newPage(); await p.goto(BASE);
  await p.locator('textarea.text-input').waitFor({state:'attached',timeout:60000}); await p.waitForTimeout(3000);
  await p.locator('input[type="file"].hidden-input').setInputFiles(FIX); await p.waitForTimeout(5000);
  for (const [tab,scroll] of [['markup',dev==='phone'?190:420],['learn',dev==='phone'?2300:1180]]) {
    await p.evaluate(t=>document.getElementById('tab-'+t)?.click(),tab); await p.waitForTimeout(3000);
    if(tab==='learn'){ await p.evaluate(()=>{const c=document.querySelector('.main-content .reading-inner a'); c&&c.click();}); await p.waitForTimeout(1500);}
    for (const st of (process.env.ONLY?process.env.ONLY.split(','):Object.keys(STATES))) {
      await prep(p,st,dev==='phone'); await p.waitForTimeout(200);
      await p.evaluate(s=>{document.querySelector('.main-content').scrollTop=s;},scroll); await p.waitForTimeout(500);
      await p.screenshot({path:`${OUT}/${dev}-${lang}-${tab}-${st}.jpg`,type:'jpeg',quality:82});
    }
    await prep(p,'today',dev==='phone');
  }
  await ctx.close();
 }
 await b.close(); console.log('ok');})();
