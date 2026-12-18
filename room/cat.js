// Draw the tabby on a fine pixel grid, with independent paw, ear, eye and tail motion.
const kitty=(()=>{
 const button=document.querySelector('#pet'), c=document.querySelector('#cat').getContext('2d')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const ink='#211c20',dark='#392d29',brown='#72513a',gold='#bd8956',tan='#eab877',white='#fff0cf'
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
 // Keep the short ticked coat fixed to the animal as it breathes.
 const textures=new Map()
 function coat(shape,x,y,w,h,count){
  if(textures.has(shape)){c.drawImage(textures.get(shape),x,y);return}
  const tile=document.createElement('canvas')
  tile.width=w;tile.height=h
  const brush=tile.getContext('2d')
  brush.translate(-x,-y);brush.clip(new Path2D(shape))
  let s=593
  const rand=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<count;i++){
   const px=x+w*rand(),py=y+h*rand()
   brush.fillStyle=i%3?'#f6cd8028':'#150f1980'
   brush.fillRect(px,py,1+rand(),.6+rand())
  }
  textures.set(shape,tile);c.drawImage(tile,x,y)
 }
 function face(blink,twitch){
  mirror(side=>{
   c.save();c.translate(24,-12);c.rotate(twitch*(side===1?1:-.45))
   path('M-14 -6 Q-6 -16 17 -24 Q13 -19 9 -3 Q8 3 2 6Z','#564032',ink,2)
   path('M-9 -4 Q-3 -12 13 -21 Q10 -16 6 -2 L0 3Z','#a76f58')
   path('M-8 -3 L5 -14 1 -8 8 -13 3 -4 7 -7 2 2Z','#e2ad81')
   path('M-6 -12 Q4 -19 16 -23',null,'#c89357',1)
   c.restore()
  })
  const head='M-30 -8 Q-24 -24 -4 -23 Q21 -25 29 -10 Q37 1 32 12 L34 13 Q26 21 12 24 L6 28 L-7 28 Q-15 24 -23 20 L-33 12  -31 11 Q-35 3 -30 -8Z'
  path(head,toneMap('#342c27','#80603d','#ba8046','#e1ae71'),ink,2)
  mirror(side=>{
   path('M0 -22 L6 -22 4 -14 8 -10 12 -21 16 -20 10 -6 7 -5 1 -14 0 -10Z M15 -11 L19 -18 24 -15 20 -12Z',ink)
   path('M1 -20 L3 -14 2 -9Z M10 -19 L7 -13 8 -19Z M17 -14 L22 -17 19 -14Z',gold)
   path('M3 -1 Q10 -12 23 -8 L14 -6 6 3Z M18 3 L31 -2 24 5 16 6Z','#e6bf81')
   path('M20 -4 L30 -9 24 -3Z M18 6 Q27 3 33 0 L31 6 27 5Z M14 11 Q27 10 33 7 L31 11 25 13Z M16 17 L29 15 20 20Z','#3e2a20')
   path('M4 2 Q6 8 4 14 L8 10 10 5Z',dark)
  })
  coat(head,-34,-23,68,51,550)
  oval(0,23,10,5.5,white)
  mirror(side=>{
   c.save();c.translate(14,-.3);c.rotate(-.07)
   if(blink)path('M-8 2 Q-1 6 8 -1',null,ink,2.3)
   else{
    const eye='M-8 1 Q-6 -6 8 -4 Q9 3 3 5 Q-4 7 -8 1Z'
    path('M-9 2 Q-3 11 7 5 L4 8 Q-4 10 -9 2Z','#ffe0ab')
    path(eye,'#d6ce8c',ink,2)
    c.clip(new Path2D(eye))
    path('M-9 1 Q2 -2 9 -1 L9 -6 -9 -6Z','#93875b')
    oval((look*1.7-.7)*side,-.6,2.9,5.5,'#161419')
    oval((look*1.7-2)*side,-2,1,1.1,white)
   }
   c.restore()
   path('M0 10 Q7 13 16 12 Q21 19 7 23 L0 21Z','#f9dfac')
   path('M0 18 Q4 22 10 20',null,dark,1.4)
   for(let i=0;i<3;i++){
    oval(9+i%2*3,14+i*1.8,.85,.65,brown)
    path('M14 '+(14+i*2)+' Q28 '+(10+i*4)+' 44 '+(13+i*8),null,'#fff0d5cb',.8)
   }
  })
  path('M-5 14 Q0 12 5 14 L1 18 0 20 -1 18Z','#b96f4d',ink,1.4)
 }
 function loaf(t,blink,doze,step,bob,twitch){
  oval(93,121,78,10,'#6c322f55')
  c.save();c.translate(0,bob*.8)
  const back='M26 106 Q25 78 54 66 C93 53 97 39 132 49 Q164 58 166 91 Q169 120 135 122 L58 124 Q29 123 26 106Z'
  const fur=c.createLinearGradient(95,46,124,126)
  ;['#927050','#534134','#45352d','#785333','#aa713c'].forEach((v,i)=>fur.addColorStop(i/4,v))
  path(back,fur,ink,2)
  path('M77 64 Q100 63 109 91 Q113 106 94 117 L65 118Z','#765438')
  path('M87 59 Q105 53 120 51 M103 55 Q126 57 132 75 M119 50 Q139 52 148 76 M117 102 Q139 86 156 96 M119 109 Q134 100 151 103',null,'#3026229c',3)
  path('M34 86 Q70 116 94 81 Q92 119 55 122 L35 115Z','#af7948')
  path('M31 88 Q59 113 94 79 M35 96 Q60 118 92 91 M39 106 Q60 121 87 103',null,dark,3.5)
  coat(back,25,45,143,80,4000)
  c.restore()
  // A ringed tail folded around the rump, ending in a solid dark tip.
  for(let j=0;j<2;j++)for(let i=0;i<=60;i++){
   const u=i/60,a=2*u
   oval(150+17*Math.sin(a*2)-45*u*u,87+34*Math.sin(a*.86)+bob*3*u**4,8-2*j,8-2*j,
    !j||i>49?ink:i%10<4?'#362b28':'#876342')
  }
  for(const [x,y] of [[45,118+step],[77,120-step]]){
   c.save();c.translate(x,y)
   const leg='M-13 -1 Q-9 -12 8 -13 Q18 -14 19 -5 Q20 4 11 5 L-9 6 Q-15 5 -13 -1Z'
   path(leg,toneMap(brown,gold,tan),dark,1.6)
   path('M1 -11 Q6 -8 6 0 L10 -4 6 -12Z M11 -12 L16 -4 16 -10Z',dark)
   path('M-9 5 L-8 1 M-4 5 L-3 2',null,brown)
   coat(leg,-14,-13,34,19,85);c.restore()
  }
  c.save();c.translate(53,doze?91:77+bob+Math.abs(step)+(mood==='happy'?4:0))
  c.rotate(doze?-.16:mood==='happy'?.1:-.065)
  face(blink,twitch);c.restore()
 }
 function draw(t){
  if(t>until){mood='';button.classList.remove('happy')}
  const moving=!motion.matches,doze=mood==='sleep',belly=mood==='belly'
  const blink=doze||mood==='happy'||(moving&&t%4300<150)
  const step=wandering&&moving?Math.sin(t/87)*3:0
  const bob=moving?Math.sin(t/500):0
  c.clearRect(0,0,180,138)
  if(!belly)return loaf(t,blink,doze,step,bob,moving&&t%5700<260?.2:0)
  c.save();c.translate(88,20)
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
  left=!left;wandering=true;button.style.left=left?'48.8%':'50.5%';button.style.bottom=left?'8.8%':'12.8%'
  setTimeout(()=>{wandering=false;if(left&&!mood)act('sleep',5600)},1800)
 },23500)
 return act
})()
