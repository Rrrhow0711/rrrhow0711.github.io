'use strict'
const $=q=>document.querySelector(q)
const paths={
 plane:'M18 2h4v4l-7 7v8l-2 2-3-8-4 3v3l-2 1-2-4 1-2h3l3-4-8-3 2-2h8z',
 chip:'M6 1v3H4v2H1v2h3v3H1v2h3v3H1v2h3v2h2v3h2v-3h3v3h2v-3h3v3h2v-3h2v-2h3v-2h-3v-3h3v-2h-3V8h3V6h-3V4h-2V1h-2v3h-3V1h-2v3H8V1zM6 6h12v12H6zM9 9h6v6H9z',
 folder:'M1 4h9v2h12v14H1zM3 9v9h17V9z',
 menu:'M2 4h20v3H2zM2 11h20v3H2zM2 18h20v3H2z',
 clock:'M7 1h10v2h3v2h2v3h1v9h-2v3h-3v2H6v-2H3v-3H1V7h2V5h2V3h2zM7 4v2H5v2H3v8h2v2h2v2h10v-2h2v-2h2V8h-2V6h-2V4zM11 6h2v6h5v2h-7z',
 sun:'M11 0h2v4h-2zM11 20h2v4h-2zM0 11h4v2H0zM20 11h4v2h-4zM3 3h3v3H3zM18 3h3v3h-3zM3 18h3v3H3zM18 18h3v3h-3zM9 6h6v2h2v2h1v5h-2v2H8v-2H6V9h2V7h1z',
 moon:'M10 1h4v2h-2v6h2v3h3v2h6v3h-2v2h-2v2h-3v2H8v-2H5v-2H3v-3H1V8h2V5h3V3h4z',
 eye:'M1 10h2V8h3V6h3V5h6v1h3v2h3v2h2v4h-2v2h-3v2h-3v1H9v-1H6v-2H3v-2H1zM3 11v2h2v2h3v2h8v-2h3v-2h2v-2h-2V9h-3V7H8v2H5v2zM9 9h6v6H9z',
 mute:'M1 8h5V6h2V4h2V2h2v20h-2v-2H8v-2H6v-2H1zM15 8h2v2h-2zM21 8h2v2h-2zM17 10h4v4h-4zM15 14h2v2h-2zM21 14h2v2h-2z',
 sound:'M1 8h5V6h2V4h2V2h2v20h-2v-2H8v-2H6v-2H1zM15 8h2v2h1v4h-1v2h-2zM18 4h2v2h2v3h1v6h-1v3h-2v2h-2v-3h2V7h-2z',
 pc:'M1 2h22v16h-9v2h4v2H6v-2h4v-2H1zM3 4v11h18V4z',
 note:'M4 2h16v20H4zM6 4v16h12V4zM8 7h8v2H8zM8 11h8v2H8zM8 15h5v2H8z',
 id:'M2 5h8V2h4v3h8v16H2zM4 7v12h16V7zM7 9h4v4H7zM6 14h6v3H6zM14 10h4v2h-4zM14 14h4v2h-4z',
 terminal:'M1 3h22v18H1zM3 5v14h18V5zM6 8h2v2H6zM8 10h2v3H8zM6 13h2v2H6zM12 14h6v2h-6z',
 photo:'M1 6h6V3h9v3h7v15H1zM3 8v11h18V8zM9 9h6v2h2v5h-2v2H9v-2H7v-5h2zM10 11v5h4v-5z',
 star:'M10 1h4v6h8v4h-3v3h-2v4h2v4h-4v-2H9v2H5v-4h2v-4H5v-3H2V7h8z'
}
const icon=k=>k==='cat'?'<img width="24" src="/room/cat.svg?v=tabby1" alt="">':'<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon))
const prices='<a href="/flights/">'+icon('plane')+'機票比價</a><a href="/parts/">'+icon('chip')+'電腦比價</a>'
const tabs={desktop:['pc','我的作品'],about:['id','關於我'],notes:['note','技術筆記'],photo:['photo','拍張明信片'],terminal:['terminal','終端機'],badges:['star','成就紀錄']}
const pageURL=k=>k==='work'?'/portfolio/':k==='notes'?'/notes/':'/#'+k
const tab=k=>'<a href="'+pageURL(k)+'">'+icon(tabs[k][0])+tabs[k][1]+'</a>'
$('#prices').innerHTML=prices
$('#menu').innerHTML=prices+'<a href="/portfolio/">'+icon('folder')+'作品集</a>'+Object.keys(tabs).map(tab).join('').replace('我的作品','Hao OS')+'<button data-do="hints">'+icon('eye')+'物件提示</button><button data-do="auto">'+icon('clock')+'跟隨台北時間</button>'
$('#quick').innerHTML='<a href="#desktop">'+icon('pc')+'Hao OS</a>'+tab('about')+tab('notes')+'<button data-do="pet">'+icon('cat')+'摸摸貓</button>'
const spots=[
 ['#desktop','Hao OS',24.6,37,20.5,13],['#about','關於我',27.9,30.7,3.5,7.5],['#notes','技術筆記',56.3,52.7,9.5,15],
 ['time','切換窗景',64,22,19,19],['#photo','拍張明信片',65.6,46.2,5.8,6.8],['audio','耳機音效',20.5,27.5,6.5,10.5],
 ['light','開關檯燈',17.5,38.6,6.8,10.5],['coffee','喝杯咖啡',26.4,54.6,3.6,6.2],['rest','午睡一下',70.8,56,14.8,17]
]
$('#spots').innerHTML=spots.map(([act,name,x,y,w,h],i)=>'<button aria-label="'+name+'" class="spot" data-do="'+act+'" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%"><em>'+name+'</em>'+(i&&i<6?'<i class="spark" style="animation-delay:-'+i*.67+'s"></i>':'')+'</button>').join('')
for(let i=0;i<58;i++){
 const star=document.createElement('i'),x=(i*37.23+4)%100,y=(i*22.71+19)%100
 if(Math.abs(x-50)<Math.min(52,14+Math.min(y,100-y)*1.45))continue
 star.style='left:'+x+'%;top:'+y+'%;scale:'+(i%3===1?1.1:.6)+';animation-delay:-'+i*.52+'s';$('#stars').append(star)
}
let state={count:0,days:[],visited:[],time:'dusk',...read()}
function read(){try{return JSON.parse(localStorage.getItem('haoroom.v1'))||{}}catch{return {}}}
function save(){try{localStorage.setItem('haoroom.v1',JSON.stringify(state))}catch{}}
const taipei=()=>new Date(Date.now()+8*36e5).toISOString()
const today=taipei().slice(0,10)
if(!state.days.includes(today)&&state.days.length<7)state.days.push(today)
const addVisit=name=>{if(!state.visited.includes(name))state.visited.push(name);save()}
if(+taipei().slice(11,13)<6)addVisit('midnight')
save()
let timer,sound=false,audio
function notify(str){clearTimeout(timer);$('#notice').textContent=str;$('#notice').classList.add('on');timer=setTimeout(()=>$('#notice').classList.remove('on'),2200)}
function tone(hz=520,delay=0,length=.09){
 if(!sound||!audio)return
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay
 o.type='triangle';o.frequency.value=hz;g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.0001,t+length);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+length)
}
function ctl(id,image,label){const b=$(id);b.innerHTML=icon(image);b.title=label;b.setAttribute('aria-label',label)}
const skyNames={dusk:'黃昏',night:'夜晚',day:'白天',auto:'跟隨台北時間'}
function updateTime(){
 const t=taipei().slice(11,16),hour=+t.slice(0,2)
 $('time').textContent=t
 const sky=state.time==='auto'?(hour<6||hour>=18?'night':hour>=16?'dusk':'day'):state.time
 document.body.dataset.sky=sky
 ctl('#time',sky==='night'?'moon':'sun','窗景為'+skyNames[sky]+'，點按切換')
}
updateTime();setInterval(updateTime,15000)
ctl('#audio','mute','開啟音效')
function toggleMenu(open){
 $('#menu').hidden=!open;$('#menubtn').setAttribute('aria-expanded',open);$('#menubtn').setAttribute('aria-label',open?'關閉選單':'開啟選單')
}
// Separate frame sequences for idle, hello, jump and cheering.
const qBuddy=(()=>{
 const img=new Image(), ctx=$('#dot').getContext('2d')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const frames=[[0,1,2,3,4,5,4,2,1,0],[0,1,2,3,2,1,2,3],[0,1,2,3,4],[0,1,2,3,4,5]]
 let row=0, frame=-1, start=0, timer
 function animate(){
  if(!img.naturalWidth)return
  const elapsed=performance.now()-start
  if(row && elapsed>=frames[row].length*155){row=0;start=performance.now();frame=-1}
  const n=reduce.matches?(row?2:0):Math.floor((performance.now()-start)/(row?155:350))%frames[row].length
  if(n!==frame){
   ctx.clearRect(0,0,192,208)
   ctx.drawImage(img,frames[row][n]*192,row*208,192,208,0,0,192,208)
   frame=n
  }
  if(!reduce.matches||row)timer=setTimeout(animate,row?75:170)
 }
 function play(which=0){
  clearTimeout(timer);row=which;frame=-1;start=performance.now();animate()
 }
 const ready=new Promise(resolve=>{img.onload=()=>{play();resolve()};img.onerror=()=>{$('#qbao').hidden=true;resolve()}})
 img.src='/room/qbao.webp'
 reduce.addEventListener('change',()=>play())
 return Object.assign(play,{ready})
})()
let greeting=0
function action(a){
 if(a==='qbao'){
  const i=greeting++%3
  qBuddy(i+1);tone(660);tone(880,.12)
  notify(['Q 寶：嗨，歡迎回家！','Q 寶：今天也辛苦啦！','Q 寶：一起摸摸小胖貓吧！'][i])
  return
 }
 addVisit(a)
 if(a.startsWith('#')){navigate(pageURL(a.slice(1)));return}
 if(a==='pet'){
  qBuddy(3);state.count++;save();const belly=state.count%3===0;kitty(belly?'belly':'happy',belly?4400:1750);tone(740);tone(980,.1)
  $('#petword').textContent=belly?'翻肚肚～':['喵～','呼嚕呼嚕','再摸一下！','₊ ♡ ₊'][(state.count-1)%4]
  if(state.count===10)notify('解鎖成就　專業鏟屎官')
 }
 if(a==='hints'){let on=$('#home').classList.toggle('show');$('#hints').setAttribute('aria-pressed',on);$('#hints').setAttribute('aria-label',on?'隱藏物件名稱':'顯示物件名稱')}
 if(a==='auto'){state.time='auto';save();updateTime();notify('窗景跟隨台北時間')}
 if(a==='time'){
  const cycle=['dusk','night','day']
  state.time=state.time==='auto'?cycle[(cycle.indexOf(document.body.dataset.sky)+1)%3]:cycle[(cycle.indexOf(state.time)+1)%3]
  save();updateTime();notify('窗景　'+skyNames[state.time])
 }
 if(a==='light'){const dim=$('#scene').classList.toggle('dim');notify(dim?'關燈了，休息一下':'開燈了')}
 if(a==='audio'){
  try{audio??=new AudioContext();audio.resume();sound=!sound;ctl('#audio',sound?'sound':'mute',sound?'關閉音效':'開啟音效');tone(523);tone(784,.13);notify('互動音效已'+(sound?'開啟':'關閉'))}catch{notify('這台裝置無法播放音效')}
 }
 if(a==='coffee'){notify('咖啡已補充，今天少一個 Bug！');tone(420);tone(640,.1)}
 if(a==='rest'){kitty('sleep',9000);notify('噓，小胖貓在打盹。')}
 if(a==='close')home()
 if(a==='download')download()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('a,button')
 if(e.target.closest('#menubtn')){toggleMenu($('#menu').hidden);tone();return}
 toggleMenu(false)
 if(e.target===$('#overlay')){home();return}
 if(!b)return
 if(b.dataset.do!=='audio')tone(480)
 if(b.dataset.do)action(b.dataset.do)
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(!$('#menu').hidden){toggleMenu(false);$('#menubtn').focus()}else if(!$('#overlay').hidden)home();else if($('#home').classList.contains('show'))action('hints')}
})
$('#menu').addEventListener('focusout',e=>{if(e.relatedTarget&&!$('#menu').contains(e.relatedTarget)&&e.relatedTarget!==$('#menubtn'))toggleMenu(false)})
const projects=[
 ['prices','電腦與機票比價','查看每日價格與歷史走勢。','GitHub Pages　·　資料視覺化','plane','購買電腦零件時，我想知道這週的報價算不算便宜。規劃旅行時，則想看兩人都帶行李的完整票價。這兩種比較，用的基準很不同。','電腦頁先整理各品牌的低價，再看每日平均走勢。機票頁依出發日期和航空公司分類，把兩人的來回托運行李納入總價，並列出與上次的價差。'],
 ['assets','IT 資產管理系統','一台電腦換了人，過去的紀錄還找得到嗎？','Next.js　·　Supabase　·　開發中','chip','將 Excel 的資產清冊整理成可查詢的設備、使用者和軟體資料。遇到同事換機或歸還設備時，還需要保留當時的領用關係。','把使用者與電腦之間的關係獨立記錄，再用安裝紀錄追蹤軟體。下方範例可以切換時間，觀察同一台設備的領用歷史。'],
 ['excel','Excel 圖片相容工具','讓使用舊版 Office 的同事也看得到圖片。','Excel　·　VBA　·　工具原型','note','不同版本的 Excel 對「放置於儲存格」的圖片支援不同。遇到需要交換有圖片的清冊時，收到檔案的人可能只能看見錯誤值。','在能讀取原圖的版本批次轉成浮動圖片，按原來的儲存格排列。驗證時要檢查列高、縮放、排序和跨版本重新開啟後的位置。'],
 ['room','Hao’s Room','把作品集做成一間可以逛的像素工作室。','JavaScript　·　Canvas　·　像素動畫','cat','我想把日常的 IT 工作、專案和貓放在同一個空間。喜歡探索的人可以點開書架或電腦，想快速瀏覽的人也可以直接進作品集。','房間物件用相對座標定位。我家的虎斑貓用獨立的像素圖層畫出來，讓牠眨眼、打盹和甩尾。卡片和桌面讀取同一份專案資料。']
]
const bio='我是冠豪，在室內設計公司做 IT／MIS。平常處理 Windows、Office 和設計軟體的問題，也喜歡把反覆出現的工作寫成小工具。'
const github='<a class="action" href="https://github.com/Rrrhow0711" target="_blank" rel="noopener">'+icon('terminal')+'GitHub · Rrrhow0711</a>'
const closeButton='<button data-do="close" class="exit" aria-label="回到房間">×</button>'
function card(p,from){return '<a class="project" href="'+pageURL(from)+(from==='work'?'#work/':'/')+p[0]+'"><span class="projectIcon">'+icon(p[4])+'</span><span><strong>'+p[1]+'</strong><span>'+p[2]+'</span><small>'+p[3]+'</small></span></a>'}
function about(){return '<h2>嗨，我是冠豪。</h2><p>'+bio+'</p><h3>工作桌上</h3><p>電腦部署與資產管理、AD 帳號與權限、CAD 和 SketchUp 使用支援。遇到重複問題，我會先留下排查筆記，再試著自動化。</p><h3>離開電腦後</h3><p>研究相機、規劃下一趟日本旅行，還有陪貓。偶爾也會為了替牠畫一條尾巴，又坐回電腦前。</p>'+github}
function detail(p,from){
 const more={
  prices:'<div class="links">'+prices+'</div>',
  assets:'<div class="demo"><b>DEMO-017　／　模擬資產紀錄</b><div class="links">'+['03/01 領用','06/10 歸還','06/12 轉交'].map((t,i)=>'<button data-step="'+i+'" aria-pressed="'+(i===0)+'">'+t+'</button>').join('')+'</div><p id="assign">使用者　同事甲　·　繪圖軟體已安裝</p></div>',
  excel:'<p class="callout">測試重點　保留原始檔，用副本核對轉換前後的圖片數量與列印結果。</p>',
  room:'<button class="action" data-do="close">'+icon('cat')+'回房間找小胖貓</button>'
 }
 return '<a class="back" href="'+pageURL(from)+'">'+icon('folder')+' 所有作品</a><h2>'+p[1]+'</h2><small>'+p[3]+'</small><p>'+p[5]+'</p><h3>我的做法</h3><p>'+p[6]+'</p>'+more[p[0]]
}
$('#overlay').addEventListener('click',e=>{const b=e.target.closest('[data-step]');if(b){document.querySelectorAll('[data-step]').forEach(c=>c.setAttribute('aria-pressed',c===b));$('#assign').textContent='使用者　'+['同事甲','未指派','同事乙'][+b.dataset.step]+'　·　繪圖軟體已安裝'}})
function deskContent(id){
 switch(id){
 case 'desktop':return '<h2>我的作品</h2>'+projects.map(p=>card(p,'desktop')).join('')
 case 'about':return about()
 case 'notes':return '<h2>維運筆記</h2><details open><summary>Outlook 有聯絡人，寄信時卻選不到？</summary><p>先分辨是哪一本通訊錄。建立郵件後點「收件者」，查看清單內有沒有個人聯絡人資料夾。</p><p>在傳統版 Outlook 切到「人員」，開啟該資料夾的內容，檢查「Outlook 通訊錄」頁籤中的顯示選項。若整個選項無法操作，記下帳戶種類、Office 版本與套用的組織原則，再交叉測試其他設定檔。</p></details><details><summary>SketchUp 啟動閃退，如何縮小排查範圍？</summary><p>先記下時間與版本，分別測試空白模型和原始檔副本。如果只有雙擊檔案時出錯，再比對程式內開啟的結果與副檔名關聯。</p><p>接著從 Windows 事件檢視器找同一時間的應用程式錯誤，記錄模組、例外代碼，再逐項測試外掛。故障模組只是排查線索，還需要用相同操作驗證。</p></details>'
 case 'terminal':return '<h2>Terminal</h2><div class="term"><pre id="log">Hao OS  /  Local Terminal\n輸入 help 查看指令。</pre><form id="cli"><label for="cmd">hao ~ $</label><input id="cmd" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="80" aria-label="輸入指令"><button>執行</button></form></div><div class="links">'+['help','whoami','skills','projects','cat','clear'].map(x=>'<button data-cmd="'+x+'">'+x+'</button>').join('')+'</div>'
 case 'photo':return '<h2>來自台北的明信片</h2><canvas id="snap" width="1080" height="700"></canvas><p>把今天的窗景、Q 寶和小胖貓一起帶走。</p><button class="action" data-do="download">'+icon('photo')+'儲存明信片 PNG</button>'
 case 'badges':{
  const badges=[['初次見面','第一次進入房間',true],['專業鏟屎官','摸摸小胖貓 '+state.count+' / 10 次',state.count>=10],['夜貓子','凌晨 0 至 6 點造訪',state.visited.includes('midnight')],['好奇寶寶','探索全部 9 個物件 · '+spots.filter(([a])=>state.visited.includes(a)).length+'/9',spots.every(([a])=>state.visited.includes(a))],['電腦工程師','開啟終端機',state.visited.includes('terminal')],['老朋友','累積造訪 '+state.days.length+' / 7 天',state.days.length>=7]]
  return '<h2>成就紀錄</h2><p>已解鎖 '+badges.filter(b=>b[2]).length+' / 6　·　保存在這台裝置的瀏覽器</p>'+badges.map(([name,desc,on])=>'<div class="badge '+(on?'earned':'')+'">'+icon('star')+'<b>'+name+'</b><span>'+desc+'</span></div>').join('')
 }
 }
}
function terminal(){
 const run=val=>{
  const cmd=val.trim().toLowerCase(),log=$('#log')
  const answers={help:'whoami · skills · projects · contact · cat · clear',whoami:'冠豪 / IT & MIS / Taipei',skills:'Windows · Active Directory · Office · VBA · JavaScript',contact:'github.com/Rrrhow0711',cat:'  /ᐠ｡ꞈ｡ᐟ\\　喵～'}
  if(cmd==='projects'){navigate(pageURL('desktop'));return}
  if(cmd==='clear')log.textContent=''
  else log.textContent+='\n$ '+val+'\n'+(Object.hasOwn(answers,cmd)?answers[cmd]:'找不到這個指令，試試 help。')
  if(cmd==='cat')tone(830)
  $('#cmd').value='';log.scrollTop=log.scrollHeight
 }
 $('#cli').onsubmit=e=>{e.preventDefault();run($('#cmd').value)}
 document.querySelectorAll('[data-cmd]').forEach(b=>b.onclick=()=>run(b.dataset.cmd))
}
async function postcard(){
 const c=$('#snap'),ctx=c.getContext('2d');await Promise.all([$('#art').decode(),qBuddy.ready])
 ctx.fillStyle='#fff1d2';ctx.fillRect(0,0,1080,700);ctx.imageSmoothingEnabled=false
 ctx.filter=getComputedStyle($('#art')).filter;ctx.drawImage($('#art'),20,20,1040,585);ctx.filter='none'
 const color=getComputedStyle($('#sky'))
 if(document.body.dataset.sky!=='dusk'){
  const points=Array.from(color.clipPath.matchAll(/([.0-9]+)% ([.0-9]+)%/g))
  if(points.length){
   ctx.save();ctx.beginPath();points.forEach(([,x,y])=>ctx.lineTo(20+10.4*x,20+5.85*y));ctx.closePath();ctx.globalCompositeOperation='color';ctx.fillStyle=color.backgroundColor;ctx.fill();ctx.restore()
  }
 }
 const a=$('#scene').getBoundingClientRect()
 for(const sprite of [$('#dot'),$('#cat')]){
  const b=sprite.getBoundingClientRect()
  ctx.imageSmoothingEnabled=sprite.id==='dot'
  ctx.drawImage(sprite,20+(b.left-a.left)*1040/a.width,20+(b.top-a.top)*585/a.height,b.width*1040/a.width,b.height*585/a.height)
 }
 ctx.fillStyle='#1b1934';ctx.font='700 45px Pixel, monospace';ctx.fillText("Hao’s Room",47,666);ctx.font='700 26px Pixel, monospace';ctx.fillText('Taipei  /  '+today,730,662)
}
function download(){const a=document.createElement('a');a.download='Hao-Taipei-'+today+'.png';a.href=$('#snap').toDataURL();a.click()}
const overlay=$('#overlay')
let previous
function navigate(url){
 const dest=new URL(url,location.href)
 if(dest.href!==location.href)history.pushState(null,'',dest)
 route()
}
function home(){navigate('/')}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]')
 if(!a || a.origin!==location.origin || e.defaultPrevented || e.button!==0 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || a.target || a.hasAttribute('download'))return
 if(['/','/portfolio/','/notes/'].includes(a.pathname)){
  e.preventDefault()
  navigate(a.href)
 }
})
function route(){
 toggleMenu(false)
 const section=location.pathname.split('/')[1]
 const initial=section==='portfolio'?'work':section==='notes'?'notes':''
 const [id,slug]=(location.hash.slice(1)||initial).split('/'),pro=id==='work',p=projects.find(p=>p[0]===slug)
 if(!pro&&!Object.hasOwn(tabs,id)){
  overlay.hidden=true;$('#home').inert=false;overlay.innerHTML='';document.title="Hao's Room｜冠豪的像素工作室"
  if(previous&&previous.isConnected)previous.focus({preventScroll:true});return
 }
 if(overlay.hidden)previous=document.activeElement?.closest('#menu')?$('#menubtn'):document.activeElement
 $('#home').inert=true;overlay.hidden=false
 addVisit(id);document.title=(p?p[1]:pro?'作品集':tabs[id][1])+"｜Hao's Room"
 const content=p?detail(p,id):pro?'<div class="intro"><span>林冠豪　/　IT · MIS</span><h2>把重複的工作，做成工具。</h2><p>'+bio+'</p></div><div class="collection">'+projects.map(p=>card(p,'work')).join('')+'</div><div class="links">'+github+tab('notes')+'</div>':deskContent(id)
 overlay.innerHTML=pro?'<article class="work" aria-label="作品集"><div class="top"><button data-do="close"><img src="/room/cat.svg?v=tabby1" alt="">Hao&#39;s Room</button><a href="/#about">關於我</a><button data-do="close">回房間</button></div>'+content+'</article>':'<article role="dialog" aria-modal="true" aria-label="Hao OS" class="window"><div class="bar">'+icon('pc')+'Hao OS '+closeButton+'</div><div class="desk"><nav>'+Object.keys(tabs).map(k=>tab(k).replace('<a ',k===id?'<a aria-current="page" ':'<a ')).join('')+'</nav><section>'+content+'</section></div></article>'
 overlay.scrollTop=0;overlay.querySelector('button').focus({preventScroll:true})
 if(!pro)overlay.querySelector('[aria-current]').scrollIntoView({block:'nearest',inline:'nearest'})
 if(id==='photo')postcard()
 if(id==='terminal')terminal()
}
window.addEventListener('popstate',route)
route()
