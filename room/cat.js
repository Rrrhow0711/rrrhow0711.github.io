// Hand-drawn pixel layers in a 62 × 57 grid.
const kitty = (() => {
 const ctx=document.querySelector('#cat').getContext('2d'),button=document.querySelector('#pet')
 const dark='#382539',cream='#fff3d7',peach='#edbd96',orange='#ee8b38',gold='#ffad46',coal='#484054',pink='#f89691'
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let mood='',until=0,look=0,wandering=false
 function rect(c,x,y,w,h){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function oval(c,x,y,w,h){
  for(let i=-h;i<=h;i++){const d=Math.round(w*Math.sqrt(1-i*i/(h*h)));rect(c,x-d,y+i,2*d+1,1)}
 }
 function draw(t){
  if(t>until){mood='';button.classList.remove('happy')}
  const moving=!motion.matches,doze=mood==='sleep',blink=doze||mood==='happy'||(moving&&t%4300<150)
  const step=wandering&&moving?Math.round(Math.sin(t/54)*2):0
  const bob=moving&&Math.sin(t/460)>.3?1:0
  ctx.clearRect(0,0,62,57)
  oval('#75392c48',31,51,27,4)
  for(let j=0;j<2;j++)for(let i=0;i<17;i++){
   const y=Math.round(48-Math.pow(i/16,3)*(9+(moving?6*Math.sin(t/430):0)))
   oval(j===0?dark:i<5?orange:i<12?coal:cream,39+i,y,4-j,4-j)
  }
  ctx.save();ctx.translate(0,-Math.abs(step))
  oval(dark,28,39,18,14);oval(peach,28,39,17,13);oval(cream,28,38,16,12)
  oval(orange,15,41,4,7);oval(coal,40,38,5,7);oval(orange,40,45,5,4)
  for(const side of [-1,1]){
   let x=28+side*7,y=49+step*side
   rect(peach,x-4,41,1,8);rect(peach,x+4,41,1,8)
   oval(dark,x,y,5,4);oval(peach,x,y,4,3);oval(cream,x,y-1,4,3)
   rect(peach,x-2,y+1,1,2);rect(peach,x+1,y+1,1,2)
  }
  ctx.translate(0,doze?8:bob+(mood==='happy'?2:0))
  const ear=(flip,c)=>{
   ctx.save();if(flip){ctx.translate(57,0);ctx.scale(-1,1)}
   for(let i=0;i<15;i++){
    const x=13-Math.floor(i/5),w=3+Math.floor(i*1.05)
    rect(dark,x,6+i,w,1)
    if(i>0)rect(c,x+1,6+i,w-2,1)
    if(i>3)rect(pink,x+2,6+i,Math.floor((i-2)*.76),1)
   }ctx.restore()
  }
  ear(false,coal);ear(true,orange)
  oval(dark,28,24,20,14);oval(peach,28,24,19,13);oval(cream,28,23,19,12)
  for(let i=0;i<13;i++){
   let d=Math.round(19*Math.sqrt(1-(i-12)**2/144)),w=Math.max(0,d-Math.floor((i+1)*.84))
   rect(coal,28-d,11+i,w,1);rect(i<8?gold:orange,29+d-w,11+i,w,1)
  }
  rect(coal,12,14,6,3);rect(gold,39,14,6,3)
  for(let side of [-1,1]){
   const x=28+9*side
   if(blink){rect(dark,x-2,24,5,1);rect(dark,x-3,doze?23:25,1,1);rect(dark,x+3,doze?23:25,1,1)}
   else{oval(dark,x,24,2,3);rect('#ffce6e',x-1,26,3,1);rect('#ffffff',x-1+look,22,2,2)}
   rect(pink,x-2,29,5,1)
   rect(dark,side===-1?6:44,26,7,1);rect(dark,side===-1?7:44,30,6,1)
  }
  rect('#ce6e65',27,26,3,1);rect(dark,28,27,1,2);rect(dark,26,29,2,1);rect(dark,29,29,2,1);rect(dark,25,28,1,1);rect(dark,31,28,1,1)
  if(mood==='happy'){rect(pink,27,30,3,2)}
  ctx.restore()
 }
 const act=(v,ms=2000)=>{mood=v;until=performance.now()+ms;button.classList.toggle('happy',v==='happy');draw(performance.now())}
 window.addEventListener('pointermove',e=>{look=e.clientX<innerWidth*.4?-1:e.clientX>innerWidth*.6?1:0})
 let prev=0
 function tick(t){if(t-prev>80&&!document.querySelector('#home').inert){draw(t);prev=t}requestAnimationFrame(tick)}
 requestAnimationFrame(tick)
 let left=false
 setInterval(()=>{
  if(motion.matches||mood||button.matches(':hover,:focus-visible')||document.hidden||document.querySelector('#home').inert)return
  left=!left;wandering=true;button.style.left=left?'37.6%':'46.5%';button.style.bottom=left?'11.6%':'13.2%'
  setTimeout(()=>{wandering=false;if(left&&!mood)act('sleep',5600)},1800)
 },23500)
 return act
})()
