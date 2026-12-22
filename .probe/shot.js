const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
for(const [n,w,t] of [['light',1200,'light'],['dark',1200,'dark'],['phone',390,'light']]){
 const p=await b.newPage({viewport:{width:w,height:n=='phone'?900:560},deviceScaleFactor:2});p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://localhost:8099/index.html?theme='+t);
 for(let i=0;i<5;i++){await p.click(`[data-to="${i}"]`);await p.mouse.move(5,5);await p.waitForTimeout(3500);
  console.log(n,i,await p.evaluate(i=>{const s=document.querySelectorAll('.recent-saves-slide')[i],c=s.firstElementChild,t=s.querySelector('.twitter-tweet');return JSON.stringify([c.className,c.offsetHeight,t&&t.offsetHeight,t&&t.style.transform,document.documentElement.scrollWidth-innerWidth,s.getBoundingClientRect().left-s.parentNode.getBoundingClientRect().left,s.offsetWidth-s.parentNode.clientWidth])},i));
  await p.screenshot({path:`.probe/out/${n}-${i}.png`})}}
await b.close()})()
