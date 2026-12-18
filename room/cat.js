// Original three-pose tabby sheet: sitting, napping and showing paw pads.
const kitty=(()=>{
 const button=document.querySelector('#pet')
 const ctx=document.querySelector('#cat').getContext('2d')
 const img=new Image()
 let pose='sit', reset
 function draw(){
  if(!img.naturalWidth)return
  const frame={sit:0,sleep:1,belly:2}[pose]
  ctx.clearRect(0,0,400,400)
  ctx.fillStyle='#78371f47'
  ctx.beginPath()
  ctx.ellipse(200,374,frame===0?153:175,20,0,0,2*Math.PI)
  ctx.fill()
  ctx.drawImage(img,400*frame,0,400,400,0,0,400,400)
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
  img.onload=()=>{draw();resolve()}
  img.onerror=()=>{button.hidden=true;resolve()}
 })
 img.src='/room/tabby.webp'
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 setInterval(()=>{
  if(pose==='sit'&&!motion.matches&&!document.hidden&&!document.querySelector('#home').inert&&!button.matches(':hover,:focus-visible'))act('sleep',6500)
 },23500)
 return Object.assign(act,{ready})
})()
