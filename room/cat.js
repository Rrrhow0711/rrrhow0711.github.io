// Draw the tabby on a fine pixel grid, with independent paw, ear, eye and tail motion.
const kitty=(()=>{
 const button=document.querySelector('#pet'), c=document.querySelector('#cat').getContext('2d')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const ink='#291e29',dark='#443033',brown='#795344',gold='#bd8956',tan='#eab877',white='#fff0cf'
 let mood='',until=0,look=0,wandering=false
 c.lineJoin=c.lineCap='round'
 function paint(fill,stroke,width){
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
 }
 function oval(x,y,w,h,color,stroke=null,width=1.6,angle=0){
  c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);paint(color,stroke,width)
 }
 function path(d,fill,stroke=null,width=1.6){
  const p=new Path2D(d)
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
 }
 function mirror(fn){
  for(const side of [1,-1]){
   c.save();c.scale(side,1);fn(side);c.restore()
  }
 }
 function toneMap(...colors){
  const g=c.createLinearGradient(-5,-24,8,23)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  return g
 }
 function face(blink,twitch){
  mirror(()=>{
   c.save();c.translate(23,-12);c.rotate(twitch)
   path('M-11 -4 Q-3 -14 11 -22 Q15 -22 10 -5 L6 9Z',brown,ink,2)
   path('M-6 -4 L10 -19 Q10 -6 5 3Z','#db9073')
   path('M-4 -5 L6 -14 4 -8 8 -11 5 -2Z','#ffcca0')
   path('M-4 -11 L11 -21 8 -18Z',tan)
   c.restore()
  })
  path('M-31 -6 Q-29 -24 0 -24 Q28 -24 31 -6 L34 4 31 4 33 9 Q25 21 6 24 Q0 26 -6 24 Q-25 21 -33 9 L-31 4 -34 4Z',toneMap('#553e37','#a97848','#f4c582'),ink,2)
  mirror(side=>{
   path('M0 -23 L5 -23 3 -16 7 -11 13 -21 17 -20 9 -5 5 -7 0 -14Z',dark)
   path('M16 -13 L21 -18 25 -15 18 -10 13 -8Z M21 -5 L30 -10 31 -5 24 -3Z M21 3 L32 0 32 4 24 6Z M17 9 L31 8 27 12Z',dark)
   path('M3 -1 Q8 -12 21 -8 Q10 -7 6 2Z',tan)
   path('M4 5 Q16 10 22 4 Q18 12 6 11Z',tan)
   c.save();c.translate(13,1);c.rotate(-.21)
   if(blink)path('M-7 2 Q0 -5 7 2',null,ink,2.6)
   else{
    oval(0,0,8,7.3,ink)
    oval(0,.6,6.4,5.9,'#c8c777')
    path('M-6 0 Q-4 -10 6 -2 L6 0 Q0 -3 -6 1Z','#8b9148')
    oval(look*side-1,0,3.7,5.7,'#211d2b')
    oval(-1-2*side,-2.3,1.6,1.6,'#fffdf0')
    oval(3,3,.9,.9,white)
   }
   c.restore()
   path('M1 -19 L3 -15 2 -11Z M11 -18 L9 -14 8 -17Z M20 -12 L25 -14 23 -12Z',gold)
  })
  oval(0,18,10,6,white)
  mirror(()=>{
   oval(5,14,7.8,5.2,'#ffe1a6')
   path('M0 13 Q3 19 7 16',null,dark,1.3)
   for(let n=0;n<3;n++){
    oval(8+n%2*2,12+n*1.6,.65,.55,brown)
    path('M13 '+(12+n*2)+' Q22 '+(10+n*4)+' 37 '+(9+n*6),null,white,.8)
   }
  })
  path('M-4 10 Q0 8 4 10 L0 14Z','#ce8066',dark,1.3)
 }
 function draw(t){
  if(t>until){mood='';button.classList.remove('happy')}
  const moving=!motion.matches,doze=mood==='sleep',belly=mood==='belly'
  const blink=doze||mood==='happy'||(moving&&t%4300<150)
  const step=wandering&&moving?Math.sin(t/87)*3:0
  const bob=moving?Math.sin(t/500):0
  c.clearRect(0,0,124,114);c.save();c.translate(57,0)
  oval(4,103,51,8,'#75392c50')
  const lift=moving?Math.sin(t/490)*8:0
  for(let j=0;j<2;j++)for(let i=0;i<=32;i++){
   const a=i/32
   oval(25+32*Math.sin(a*1.84),96-(25+lift)*a*a,7-j*1.8,7-j*1.8,!j||i>27?ink:i%8<4?brown:dark)
  }
  c.translate(0,75-Math.abs(step))
  oval(0,0,35,30,toneMap(dark,brown,gold),ink,2)
  oval(0,6,22,22,toneMap(gold,tan,white))
  mirror(side=>{
   oval(26,11,12,16,brown,ink,1.5,.36)
   path('M25 4 L37 7 37 10 26 7Z M26 11 L36 14 34 17 26 14Z',dark)
   c.save();c.translate(belly?24:13,belly?2:17+step*side);c.rotate(belly?.9:0)
   oval(0,-8,9,19,toneMap(brown,gold,tan),dark)
   path('M-8 -14 L6 -11 9 -14 9 -9 5 -7 -8 -10Z M-8 -5 L7 -2 9 -5 8 0 5 1 -8 -2Z',dark)
   oval(0,8,10,6,tan,ink)
   path('M-3 10 L-3 13 M3 10 L3 13',null,brown)
   c.restore()
   if(belly){
    oval(23,19,10,12,gold,ink,2,.45)
    oval(22,22,5,4,ink)
    for(let i=0;i<3;i++)oval(20+i*4,13+Math.abs(i-1)*2,1.7,2,ink)
   }
  })
  c.translate(0,doze?-7:belly?-36:-32+bob+(mood==='happy'?3:0))
  c.rotate(doze?-.16:mood==='happy'?.1:0)
  face(blink,moving&&t%5700<260?.22:0)
  c.restore()
 }
 const act=(v,ms=2000)=>{mood=v;until=performance.now()+ms;button.classList.toggle('happy',v==='happy'||v==='belly');draw(performance.now())}
 window.addEventListener('pointermove',e=>{look=e.clientX<innerWidth*.4?-1:e.clientX>innerWidth*.6?1:0})
 let prev=0
 function tick(t){if(t-prev>80&&!document.querySelector('#home').inert){draw(t);prev=t}requestAnimationFrame(tick)}
 draw(performance.now());requestAnimationFrame(tick)
 let left=false
 setInterval(()=>{
  if(motion.matches||mood||button.matches(':hover,:focus-visible')||document.hidden||document.querySelector('#home').inert)return
  left=!left;wandering=true;button.style.left=left?'49%':'52.4%';button.style.bottom=left?'8.8%':'12.8%'
  setTimeout(()=>{wandering=false;if(left&&!mood)act('sleep',5600)},1800)
 },23500)
 return act
})()
