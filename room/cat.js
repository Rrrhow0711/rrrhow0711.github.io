// Joint positions in the three 400 px frames of the tabby sheet.
const kitty=(()=>{
 const button=document.querySelector('#pet'), home=document.querySelector('#home')
 const ctx=document.querySelector('#cat').getContext('2d')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const img=new Image()
 const poses={
  sit:{
   index:0, eyes:[[163,192],[230,213]],
   head:'M70 30 H345 V285 H264 L257 262 Q229 284 166 267 Q131 256 124 240 H70Z',
   tail:'M221 392 L219 365 Q220 345 241 342 Q279 339 277 312 L325 300 V392Z',
   joint:[281,330]
  },
  sleep:{
   index:1,
   head:'M30 120 H252 V234 L243 263 Q270 348 179 348 L150 354 Q135 344 94 343 L30 356Z',
   tail:'M231 394 L231 358 Q232 335 262 335 Q303 336 310 312 L350 300 V394Z',
   joint:[308,334]
  },
  belly:{
   index:2,eyes:[[173,196],[241,222]],
   head:'M90 50 H340 V299 H265 L255 281 Q226 265 181 268 L144 257 L90 246Z',
   tail:'M247 385 Q285 363 275 319 L300 277 H350 V395Z',
   joint:[282,346]
  }
 }
 // Keep the paws planted while the head settles and the tail pivots.
 const bounds=new Path2D()
 bounds.rect(0,0,400,400)
 for(const p of Object.values(poses)){
  p.head=new Path2D(p.head)
  p.tail=new Path2D(p.tail)
  p.body=new Path2D(bounds)
  p.body.addPath(p.head)
  p.body.addPath(p.tail)
 }
 let pose='sit',reset,frameId,last=0
 function layer(p,mask){
  ctx.save()
  ctx.clip(mask,'evenodd')
  ctx.drawImage(img,p.index*400,0,400,400,0,0,400,400)
  ctx.restore()
 }
 function blink(p){
  for(const [x,y] of p.eyes){
   ctx.save();ctx.translate(x,y);ctx.rotate(.31)
   const fur=ctx.createLinearGradient(0,-21,0,21)
   fur.addColorStop(0,'#db9057');fur.addColorStop(1,'#f4af71')
   ctx.fillStyle=fur
   ctx.beginPath();ctx.ellipse(0,0,22.5,22,0,0,Math.PI*2);ctx.fill()
   ctx.beginPath();ctx.moveTo(-16,3);ctx.quadraticCurveTo(0,-10,16,3)
   ctx.lineCap='round';ctx.lineWidth=6;ctx.strokeStyle='#39190d';ctx.stroke()
   ctx.restore()
  }
 }
 function draw(t=performance.now()){
  if(!img.naturalWidth)return
  const p=poses[pose], moving=!motion.matches
  const breath=moving?2+2*Math.sin(t/(pose==='sleep'?740:515)):0
  const swing=moving?(1+Math.sin(t/386))*(pose==='sleep'?.024:pose==='sit'?.085:-.095):0
  ctx.clearRect(0,0,400,400)
  ctx.fillStyle='#78371f47'
  ctx.beginPath();ctx.ellipse(200,374,p.index===0?110:134,16,0,0,2*Math.PI);ctx.fill()
  const [x,y]=p.joint
  ctx.fillStyle='#71381e'
  ctx.beginPath();ctx.ellipse(x-12,y+12,21,20,0,0,Math.PI*2);ctx.fill()
  layer(p,p.body)
  ctx.save()
  ctx.translate(x,y);ctx.rotate(swing);ctx.translate(-x,-y)
  layer(p,p.tail)
  ctx.restore()
  ctx.save();ctx.translate(0,breath)
  layer(p,p.head)
  if(moving&&p.eyes&&t%4350<145)blink(p)
  ctx.restore()
 }
 function tick(t){
  if(!home.inert&&t-last>50){draw(t);last=t}
  frameId=requestAnimationFrame(tick)
 }
 function start(){
  cancelAnimationFrame(frameId)
  draw()
  if(!motion.matches)frameId=requestAnimationFrame(tick)
 }
 function act(next,ms){
  clearTimeout(reset)
  pose=next
  button.classList.toggle('happy',pose==='belly')
  button.classList.toggle('sleep',pose==='sleep')
  draw()
  if(ms)reset=setTimeout(()=>act('sit'),ms)
 }
 const ready=new Promise(resolve=>{
  img.onload=()=>{start();motion.addEventListener('change',start);resolve()}
  img.onerror=()=>{button.hidden=true;resolve()}
 })
 img.src='/room/tabby.webp?v=paws6'
 setInterval(()=>{
  if(pose==='sit'&&!motion.matches&&!document.hidden&&!home.inert&&!button.matches(':hover,:focus-visible'))act('sleep',6500)
 },23500)
 return Object.assign(act,{ready})
})()
