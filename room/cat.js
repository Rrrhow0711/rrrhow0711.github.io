// Animated brown tabby. Coordinates are whole pixels on the 62 × 57 canvas.
const kitty = (() => {
 const ctx=document.querySelector('#cat').getContext('2d'),button=document.querySelector('#pet')
 const ink='#281e29', stripe='#423036', shade='#6e5044', fur='#9b7355',
       honey='#cc965d', sand='#ebba7b', cream='#ffe8ba', chin='#fff2d8'
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let mood='',until=0,look=0,wandering=false
 function rect(c,x,y,w=1,h=1){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function oval(c,x,y,w,h){
  for(let i=-h;i<=h;i++){
   const d=Math.round(w*Math.sqrt(1-i*i/(h*h)))
   rect(c,x-d,y+i,2*d+1)
  }
 }
 function both(draw){
  draw()
  ctx.save();ctx.translate(57,0);ctx.scale(-1,1);draw();ctx.restore()
 }
 function face(blink,doze,twitch){
  both(()=>{
   // Tall, outward-pointing ears with a dark rim and tufts.
   for(let i=0;i<15;i++){
    let x=10+Math.floor(i/6)-twitch,w=3+i
    rect(ink,x,3+i,w)
    if(i)rect(shade,x+1,3+i,w-2)
    if(i>2)rect('#c77869',x+2,3+i,w-4)
    if(i>6)rect('#f3aa87',x+3,3+i,w-7)
   }
   rect(cream,14,12,1,3);rect(sand,15,14,2)
  })
  oval(ink,28,21,19,13);oval(shade,28,21,18,12)
  oval(fur,28,20,17,11);oval(honey,28,23,16,8)
  both(()=>{
   rect(fur,11,14,4,4);rect(shade,12,14,3)
   // M-shaped crown, light brows and cheek stripes.
   rect(stripe,20,10,2,2);rect(stripe,21,12,2,3)
   rect(stripe,22,14,2,4);rect(stripe,24,13,2,3)
   rect(stripe,25,11,2,3);rect(stripe,26,9,3,4);rect(stripe,28,8,1)
   rect(shade,27,13,2,3);rect(sand,24,10,1,3)
   rect(shade,15,14,4);rect(shade,17,15,4)
   rect(sand,16,17,5);rect(sand,20,18,3)
   rect(stripe,11,19,4);rect(stripe,12,20,4)
   rect(stripe,10,23,4);rect(stripe,13,24,3)
   rect(stripe,12,27,4);rect(stripe,15,28,3)
   oval(sand,20,24,5,3)
   if(blink){
    rect(ink,17,22,6,2);rect(ink,16,doze?21:23,2);rect(ink,22,doze?21:23,2)
   }else{
    oval(ink,20,22,4,4);rect(ink,15,19,3)
    oval('#a7bf72',20,22,3,3);rect('#dfeb98',18,24,5)
    rect('#dfeb98',19,25,3)
   }
   rect(stripe,24,24,1,2);rect(shade,25,26,1,2)
   rect('#e49776',17,27,4)
   rect(cream,6,26,7);rect(cream,13,27,2)
   rect(cream,7,30,6);rect(cream,13,29,3)
  })
  if(!blink)for(let x of [20+look,36+look]){
   oval('#211b27',x,22,2,3);rect('#fffef0',x-1,20,2,2);rect('#fffef0',x+1,23)
  }
  oval(cream,28,30,7,3);oval(chin,28,31,4,2)
  rect(ink,26,26,5,2);rect('#d47e66',27,26,3,2)
  rect(ink,28,28,1,2)
  both(()=>{rect(ink,26,30,2);rect(ink,25,29);rect(fur,23,28)})
  if(mood==='happy')rect('#f5898e',27,31,3,2)
 }
 function body(belly,step){
  oval(ink,28,39,20,14);oval(shade,28,39,19,13);oval(fur,28,38,18,12)
  oval(honey,28,42,14,10);oval(sand,28,43,11,9)
  oval(cream,28,44,belly?8:5,7)
  both(()=>{
   rect(stripe,10,36,5,2);rect(stripe,12,38,5)
   rect(stripe,10,41,6,2);rect(stripe,13,43,3)
   rect(shade,17,34,7,2);rect(shade,22,36,6)
  })
  if(belly){
   both(()=>{
    oval(ink,20,36,4,5);oval(fur,20,36,3,4)
    rect(stripe,17,36,6,2);rect(honey,19,39,4)
    oval(ink,15,47,6,6);oval(fur,15,47,5,5)
    oval(ink,15,48,3,2);rect('#62454a',14,47,3)
    for(let x=12;x<=18;x+=3)rect(ink,x,44,1,2)
   })
   rect(honey,27,46,2)
  }else{
   for(const side of [-1,1]){
    const x=28+side*8,y=50+step*side
    rect(shade,x-5,37,11,13);rect(honey,x-4,37,9,12)
    for(const h of [38,42])rect(stripe,x-3+side,h,7,2)
    oval(ink,x,y,5,3);oval(fur,x,y,4,2);rect(sand,x-3,y-2,7,2)
    rect(shade,x-2,y+1,1,2);rect(shade,x+2,y+1,1,2)
   }
  }
 }
 function draw(t){
  if(t>until){mood='';button.classList.remove('happy')}
  const moving=!motion.matches,doze=mood==='sleep',belly=mood==='belly'
  const blink=doze||mood==='happy'||(moving&&t%4300<150)
  const step=wandering&&moving?Math.round(Math.sin(t/54)*2):0
  const bob=moving&&Math.sin(t/460)>.3?1:0
  ctx.clearRect(0,0,62,57)
  oval('#75392c48',30,51,28,4)
  const lift=10+(moving?5*Math.sin(t/420):0)
  for(let j=0;j<2;j++)for(let i=0;i<=18;i++){
   const y=Math.round(48-Math.pow(i/18,3)*lift)
   oval(!j||i>=16?ink:i%7<4?fur:stripe,38+i,y,4-j,4-j)
  }
  ctx.save();ctx.translate(0,-Math.abs(step))
  body(belly,step)
  ctx.translate(0,doze?9:belly?-1:bob+(mood==='happy'?2:0))
  face(blink,doze,moving&&t%5800<220?1:0)
  ctx.restore()
 }
 const act=(v,ms=2000)=>{mood=v;until=performance.now()+ms;button.classList.toggle('happy',v==='happy'||v==='belly');draw(performance.now())}
 window.addEventListener('pointermove',e=>{look=e.clientX<innerWidth*.4?-1:e.clientX>innerWidth*.6?1:0})
 let prev=0
 function tick(t){if(t-prev>80&&!document.querySelector('#home').inert){draw(t);prev=t}requestAnimationFrame(tick)}
 draw(performance.now());requestAnimationFrame(tick)
 let left=false
 setInterval(()=>{
  if(motion.matches||mood||button.matches(':hover,:focus-visible')||document.hidden||document.querySelector('#home').inert)return
  left=!left;wandering=true;button.style.left=left?'37.6%':'46.5%';button.style.bottom=left?'11.6%':'13.2%'
  setTimeout(()=>{wandering=false;if(left&&!mood)act('sleep',5600)},1800)
 },23500)
 return act
})()
