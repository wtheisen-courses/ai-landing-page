const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('https://example.com');await p.setContent('<div id=a style="width:260px"></div><div id=b></div>');await p.addScriptTag({url:'https://platform.twitter.com/widgets.js'});
for(const [el,id] of [['a','2036783457003774072'],['b','2028550668215091259']]){
const ok=await p.evaluate(async([el,id])=>{await new Promise(r=>twttr.ready(r));const x=await Promise.race([twttr.widgets.createTweet(id,document.getElementById(el),{dnt:true,conversation:'none'}),new Promise(r=>setTimeout(()=>r('timeout'),20000))]);return x&&(x.offsetHeight||x)},[el,id]);
await p.waitForTimeout(3000);const im=[];for(const f of p.frames().slice(1))im.push(...await f.evaluate(()=>[...document.images].filter(i=>i.naturalWidth>100).map(i=>new URL(i.src).host+new URL(i.src).pathname.slice(0,7)+' '+i.naturalWidth)).catch(()=>[]));
console.log('PROBE embed',id,'height',ok,'pictures',JSON.stringify(im))}await b.close()})()
