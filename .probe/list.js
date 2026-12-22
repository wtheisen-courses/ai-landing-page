const {chromium}=require('playwright');const OUT=process.env.OUT||'/tmp/list',REAL=process.env.REAL;require('fs').mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch();
await Promise.all([['light',1200,'light'],['dark',1200,'dark'],['phone',390,'light'],['tablet',800,'light']].map(async([n,w,t])=>{
const p=await b.newPage({viewport:{width:w,height:760},deviceScaleFactor:1.5});p.on('pageerror',e=>console.log(n,'ERR',e.message));
if(!REAL)await p.route(/^https?:\/\/(?!localhost)/,r=>r.request().url().includes('widgets.js')?r.fulfill({contentType:'text/javascript',body:`window.twttr={ready:f=>f(window.twttr),widgets:{createTweet:(id,el)=>new Promise(d=>{const x=document.createElement('div');x.className='twitter-tweet';x.innerHTML='<div style="height:'+(250+5* +id.slice(-2))+'px;border:1px solid">'+id+'</div>';el.appendChild(x);setTimeout(()=>d(x),300)})}}`}):r.abort());
await p.goto('http://localhost:8099/index.html?theme='+t);await p.waitForTimeout(800);
const a=p.locator('#learning-archive .panel').first();
const snap=async k=>{await a.scrollIntoViewIfNeeded();await p.waitForTimeout(REAL?5000:700);await a.screenshot({path:`${OUT}/${n}-${k}.png`});
 console.log(n,k,await p.evaluate(()=>{const c=[...document.querySelectorAll('.learning-card-container .learning-card')].filter(x=>x.offsetHeight),q=[...document.querySelectorAll('.learning-card-container .twitter-tweet')].filter(x=>x.offsetHeight);
 const top=c[0].getBoundingClientRect().top;return JSON.stringify({cards:c.length,heights:[...new Set(c.map(x=>x.offsetHeight))],perRow:c.filter(x=>Math.abs(x.getBoundingClientRect().top-top)<3).length,width:c[0].offsetWidth,panel:document.querySelector('.learning-card-container').offsetHeight,posts:q.length,overflowing:c.filter(x=>x.scrollHeight>x.clientHeight+1).length,squashed:c.filter(x=>{const f=x.querySelector('.learning-card-footer');return f.getBoundingClientRect().bottom>x.getBoundingClientRect().bottom+1}).length,side:document.documentElement.scrollWidth-innerWidth})}))};
await snap('all');
await p.evaluate(()=>{const c=document.querySelector('.learning-card-container'),m=c.querySelector('.learning-card-media');c.scrollTop+=m.closest('.learning-card').getBoundingClientRect().top-c.getBoundingClientRect().top-12});await snap('media');
await p.click('#learning-kinds [data-kind=video]');await p.evaluate(()=>document.querySelector('.learning-card-container').scrollTop=0);await p.locator('#learning-archive .panel:visible').first().scrollIntoViewIfNeeded();
if(await p.locator('.learning-card-wrapper[data-kind=video]').count()){await p.waitForTimeout(600);await p.locator('#learning-archive').screenshot({path:`${OUT}/${n}-video.png`})}
await p.close()}));await b.close()})()
