'use strict'
const $=q=>document.querySelector(q)
const paths={
 learn:'M2 19h20v2H2zM3 12h4v5H3zM10 8h4v9h-4zM17 3h4v14h-4z',
 plane:'M18 2h4v4l-7 7v8l-2 2-3-8-4 3v3l-2 1-2-4 1-2h3l3-4-8-3 2-2h8z',
 chip:'M6 1v3H4v2H1v2h3v3H1v2h3v3H1v2h3v2h2v3h2v-3h3v3h2v-3h3v3h2v-3h2v-2h3v-2h-3v-3h3v-2h-3V8h3V6h-3V4h-2V1h-2v3h-3V1h-2v3H8V1zM6 6h12v12H6zM9 9h6v6H9z',
 folder:'M1 4h9v2h12v14H1zM3 9v9h17V9z',
 search:'M6 1h8v2h3v3h2v8h-2v2h2v2h2v2h2v3h-3v-2h-2v-2h-2v-2h-2v2H6v-2H3v-3H1V6h2V3h3zM7 4v2H4v8h3v2h6v-2h3V6h-3V4z',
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
const vaultLink='<a href="/vault/">'+icon('folder')+'AI Vault</a>'
const tabs={desktop:['pc','Hao OS'],learning:['learn','學習進度'],about:['id','關於我'],photo:['photo','拍張明信片'],terminal:['terminal','終端機'],badges:['star','成就紀錄']}
const pageURL=k=>'/#'+k
const tab=k=>'<a href="'+pageURL(k)+'">'+icon(tabs[k][0])+tabs[k][1]+'</a>'
$('#prices').innerHTML=prices
$('#menu').innerHTML=prices+vaultLink+['learning','desktop','about','photo','terminal','badges'].map(tab).join('')+'<button data-do="hints">'+icon('eye')+'物件提示</button><button data-do="auto">'+icon('clock')+'跟隨台北時間</button>'
$('#quick').innerHTML='<a href="#desktop">'+icon('pc')+'Hao OS</a>'+tab('about')+tab('learning')+vaultLink+'<button data-do="pet">'+icon('cat')+'摸摸貓</button>'
const spots=[
 ['#desktop','Hao OS',24.6,37,20.5,13],['#about','關於我',27.9,30.7,3.5,7.5],['vault','AI Vault',56.5,50.2,9,14.5],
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
state.visited=state.visited.map(x=>x==='#notes'?'#learning':x)
if(!state.days.includes(today)&&state.days.length<7)state.days.push(today)
const addVisit=name=>{if(!state.visited.includes(name))state.visited.push(name);save()}
if(state.visited.includes('#learning')&&!state.visited.includes('vault'))addVisit('vault')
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
 if(a==='vault'){location.assign('/vault/');return}
 if(a.startsWith('#')){navigate(pageURL(a.slice(1)));return}
 if(a==='pet'){
  qBuddy(3);state.count++;save();kitty('belly',4400);tone(740);tone(980,.1)
  $('#petword').textContent=state.count%3===0?'翻肚肚～':['喵～','呼嚕呼嚕','再摸一下！','₊ ♡ ₊'][(state.count-1)%4]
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
const bio='我是冠豪，在室內設計公司做 IT／MIS。平常處理 Windows、Office 和設計軟體的問題，也喜歡把反覆出現的工作寫成小工具。'
const github='<a class="action" href="https://github.com/Rrrhow0711" target="_blank" rel="noopener">'+icon('terminal')+'GitHub · Rrrhow0711</a>'
const closeButton='<button data-do="close" class="exit" aria-label="回到房間">×</button>'
function about(){return '<h2>嗨，我是冠豪。</h2><p>'+bio+'</p><h3>工作桌上</h3><p>電腦部署與資產管理、AD 帳號與權限、CAD 和 SketchUp 使用支援。遇到重複問題，我會先留下排查筆記，再試著自動化。</p><h3>離開電腦後</h3><p>研究相機、規劃下一趟日本旅行，還有陪貓。偶爾也會為了替牠畫一條尾巴，又坐回電腦前。</p>'+github}
function deskContent(id){
 switch(id){
 case 'desktop':return '<h2>常用工具</h2><div class="launcher">'+vaultLink+tab('learning')+prices+tab('terminal')+tab('photo')+tab('badges')+'</div>'
 case 'learning':return '<div id="study"></div>'
 case 'about':return about()
 case 'terminal':return '<h2>Terminal</h2><div class="term"><pre id="log">Hao OS  /  Local Terminal\n輸入 help 查看指令。</pre><form id="cli"><label for="cmd">hao ~ $</label><input id="cmd" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="80" aria-label="輸入指令"><button>執行</button></form></div><div class="links">'+['help','whoami','skills','learn','cat','clear'].map(x=>'<button data-cmd="'+x+'">'+x+'</button>').join('')+'</div>'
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
  const answers={help:'whoami · skills · learn · contact · cat · clear',whoami:'冠豪 / IT & MIS / Taipei',skills:'Windows · Active Directory · Office · VBA · JavaScript',contact:'github.com/Rrrhow0711',cat:'  /ᐠ｡ꞈ｡ᐟ\\　喵～'}
  if(cmd==='learn'){navigate(pageURL('learning'));return}
  if(cmd==='clear')log.textContent=''
  else log.textContent+='\n$ '+val+'\n'+(Object.hasOwn(answers,cmd)?answers[cmd]:'找不到這個指令，試試 help。')
  if(cmd==='cat')tone(830)
  $('#cmd').value='';log.scrollTop=log.scrollHeight
 }
 $('#cli').onsubmit=e=>{e.preventDefault();run($('#cmd').value)}
 document.querySelectorAll('[data-cmd]').forEach(b=>b.onclick=()=>run(b.dataset.cmd))
}
async function postcard(){
 const c=$('#snap'),ctx=c.getContext('2d');await Promise.all([$('#art').decode(),qBuddy.ready,kitty.ready])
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
  ctx.imageSmoothingEnabled=true
  ctx.drawImage(sprite,20+(b.left-a.left)*1040/a.width,20+(b.top-a.top)*585/a.height,b.width*1040/a.width,b.height*585/a.height)
 }
 ctx.fillStyle='#1b1934';ctx.font='700 45px Pixel, monospace';ctx.fillText("Rhow妙妙屋",47,666);ctx.font='700 26px Pixel, monospace';ctx.fillText('Taipei  /  '+today,730,662)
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
 if(a.pathname==='/'){
  e.preventDefault()
  navigate(a.href)
 }
})
function route(){
 toggleMenu(false)
 let id=location.hash.slice(1).split('/')[0]
 if(location.pathname!=='/' || id==='work' || id==='notes'){
  id='learning'
  history.replaceState(null,'',pageURL(id))
 }
 if(!Object.hasOwn(tabs,id)){
  overlay.hidden=true;$('#home').inert=false;overlay.innerHTML='';document.title="Rhow妙妙屋"
  if(previous&&previous.isConnected)previous.focus({preventScroll:true});return
 }
 if(overlay.hidden)previous=document.activeElement?.closest('#menu')?$('#menubtn'):document.activeElement
 $('#home').inert=true;overlay.hidden=false
 addVisit(id);document.title=tabs[id][1]+"｜Rhow妙妙屋"
 const content=deskContent(id)
 overlay.innerHTML='<article role="dialog" aria-modal="true" aria-label="Hao OS" class="window"><div class="bar">'+icon('pc')+'Hao OS '+closeButton+'</div><div class="desk"><nav>'+Object.keys(tabs).map(k=>tab(k).replace('<a ',k===id?'<a aria-current="page" ':'<a ')).join('')+'</nav><section>'+content+'</section></div></article>'
 overlay.scrollTop=0;overlay.querySelector('button').focus({preventScroll:true})
 if(id==='learning')mountStudy($('#study'),location.hash==='#learning/papers')
 overlay.querySelector('[aria-current]').scrollIntoView({block:'nearest',inline:'nearest'})
 if(id==='photo')postcard()
 if(id==='terminal')terminal()
}
const studyPlan = [
  ["第一次模考", [["113-1 規劃模考", 90, "限時 90 分鐘完成 40 題。記下不確定的題號，交卷後填入分數。"], ["113-1 防護模考", 90, "限時 90 分鐘完成 40 題。記下不確定的題號，交卷後填入分數。"], ["兩科分開訂正", 60, "兩科分別整理錯題和猜對題，寫下判斷依據。下次複習先重做錯題。"]]],
  ["資產與帳號權限", [["查 116 年度考期", 15, "到考試資訊頁確認中級場次、報名期限與考區。"], ["資產與風險", 45, "用設計圖檔、檔案伺服器與 AD 帳號做一張表。逐一列出資料負責人、威脅、弱點、衝擊與既有控制。"], ["權限與帳號", 45, "以新人、調職、離職各舉一例，列出申請、核准、執行與複核的人。解釋最小權限、職務區隔與定期審查。"], ["檔案權限案例", 120, "用虛構專案寫出共用資料夾權限清單，標明存取者、核准者與撤權時間。練習 113-2 兩科各 10 題，針對錯題寫出正確理由。"]]],
  ["資安管理與稽核", [["ISMS 與稽核", 45, "用一項公司資安政策整理適用範圍、風險、控制措施、稽核證據及改善方式。複習 ISO 27001 管理制度。"], ["端點防護與紀錄", 45, "用電腦防毒告警練習，列出要核對的時間、使用者、主機、影響範圍與處理紀錄。比較防毒、EDR 與集中日誌的用途。"], ["法規與管理題", 120, "將法規、公司政策與技術控制分欄記錄。做 113-2 兩科各 10 題新題，重做前週錯題。檢查 116 年度報名進度。"]]],
  ["風險與網路防護", [["風險處理", 45, "比較規避、降低、移轉、接受。用檔案伺服器停機案例說明剩餘風險應由誰決定。"], ["網路防護", 45, "畫出辦公室、訪客網路、遠端連線與伺服器的區隔。標明防火牆、VPN、MFA 與日誌的作用。"], ["網路安全情境題", 120, "針對遠端工作連回公司的情境，整理身分驗證、授權與稽核措施。做 113-2 兩科各 10 題新題，訂正並記下容易混淆的詞。"]]],
  ["備份與災難復原", [["營運持續與災難復原", 45, "用圖檔服務中斷情境區分 RTO、RPO、備份頻率和還原耗時。各出一個例題測試自己。"], ["備份與還原驗證", 45, "設計紙上演練。列出要還原的資料、復原順序、驗證完整性的方法及負責人。"], ["復原優先順序", 120, "寫一頁檔案伺服器復原流程並檢查能否達到預定時間。完成 113-2 兩科剩餘題目，重做上週錯題。"]]],
  ["事件通報與應變", [["通報與責任分工", 45, "比較資安事件、一般故障與個資事件。整理內部通報、責任人、應保存的紀錄，法規題查現行條文。"], ["事件應變", 45, "用可疑郵件與端點告警寫演練紀錄，說明確認、控制影響、保存證據、復原和事後改善的目的。"], ["演練與訂正", 120, "完成一份去識別化事件報告，包含時間軸、影響、處置、驗證結果。練 114-1 兩科各 10 題。"]]],
  ["錯題複習", [["春節前複習", 45, "每科挑 5 題錯題，遮住答案重做。若仍答錯，各留一句提醒。確認 116 年度的報名、繳費與考試日期。"]]],
  ["委外與弱點管理", [["供應商與委外風險", 45, "回顧先前 10 題。整理委外人員帳號期限、保密責任、第三方監督與合約終止後資料處理。"], ["弱點與更新管理", 45, "區分弱點掃描、滲透測試、原始碼檢測與資安健診的用途。從資產重要性、暴露範圍、修補可行性安排改善順序。"], ["弱點管理情境題", 120, "以虛構的系統更新案例，整理修補前測試、核准、回復方案及複查。做 114-1 兩科各 15 題新題並訂正。"]]],
  ["安全開發與維運", [["管理題加強", 45, "比較常錯的兩個規劃主題。整理哪些情境問首要行動、哪些問最適控制。練習 114-1 規劃剩餘 15 題。"], ["安全開發與維運", 45, "整理需求、開發、測試、上線與維護階段的安全檢查。練習 114-1 防護剩餘 15 題。"], ["模考前整理", 120, "兩科各選 10 題舊錯題重做，標記看錯題、觀念不熟、複選漏選。安排最後三週未做過的完整試卷。再確認實際考試日。"]]],
  ["114-2 模考", [["114-2 規劃模考", 90, "限時 90 分鐘完成 40 題。記下不確定的題號，交卷後填入分數。"], ["114-2 防護模考", 90, "限時 90 分鐘完成 40 題。記下不確定的題號，交卷後填入分數。"], ["兩科分開訂正", 60, "兩科分別整理錯題和猜對題，寫下判斷依據。下次複習先重做錯題。"]]],
  ["115-1 模考", [["115-1 規劃模考", 90, "限時 90 分鐘完成 40 題。記下不確定的題號，交卷後填入分數。"], ["115-1 防護模考", 90, "限時 90 分鐘完成 40 題。記下不確定的題號，交卷後填入分數。"], ["兩科分開訂正", 60, "兩科分別整理錯題和猜對題，寫下判斷依據。下次複習先重做錯題。"]]],
  ["115-2 模考", [["115-2 規劃模考", 90, "限時 90 分鐘完成 40 題。記下不確定的題號，交卷後填入分數。"], ["115-2 防護模考", 90, "限時 90 分鐘完成 40 題。記下不確定的題號，交卷後填入分數。"], ["兩科分開訂正", 60, "兩科分別整理錯題和猜對題，寫下判斷依據。下次複習先重做錯題。"]]]
]
// Study records stay on this device. IDs are stable within this edition.
const studyKey = 'haoroom.ipas.2027.v1'
let studyRecord
const examPapers = [
  ["115-2", "https://yamol.tw/exam-115%E5%B9%B4++1152+%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E5%B7%A5%E7%A8%8B%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E4%B8%AD%E7%B4%9A%EF%BC%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E8%A6%8F%E5%8A%83%E5%AF%A6%E5%8B%99144574-144574.htm", "https://yamol.tw/exam-115%E5%B9%B4++1152+%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E5%B7%A5%E7%A8%8B%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E4%B8%AD%E7%B4%9A%E8%A9%A6%E9%A1%8C%EF%BC%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E9%98%B2%E8%AD%B7%E5%AF%A6%E5%8B%9914457-144572.htm"],
  ["115-1", "https://yamol.tw/exam-115%E5%B9%B4++1151+%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E5%B7%A5%E7%A8%8B%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E4%B8%AD%E7%B4%9A%E8%A9%A6%E9%A1%8C%EF%BC%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E8%A6%8F%E5%8A%83%E5%AF%A6%E5%8B%9913917-139173.htm", "https://yamol.tw/exam-115%E5%B9%B4++1151+%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E5%B7%A5%E7%A8%8B%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E4%B8%AD%E7%B4%9A%E8%A9%A6%E9%A1%8C%EF%BC%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E9%98%B2%E8%AD%B7%E5%AF%A6%E5%8B%9913917-139174.htm"],
  ["114-2", "https://yamol.tw/exam-114%E5%B9%B4++1142+%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E5%B7%A5%E7%A8%8B%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E4%B8%AD%E7%B4%9A%E8%A9%A6%E9%A1%8C%EF%BC%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E8%A6%8F%E5%8A%83%E5%AF%A6%E5%8B%9913041-130419.htm", "https://yamol.tw/exam-114%E5%B9%B4++1142+%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E5%B7%A5%E7%A8%8B%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E4%B8%AD%E7%B4%9A%E8%A9%A6%E9%A1%8C%EF%BC%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E9%98%B2%E8%AD%B7%E5%AF%A6%E5%8B%9913041-130418.htm"],
  ["114-1", "https://yamol.tw/exam-114%E5%B9%B4++1141+%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E5%B7%A5%E7%A8%8B%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E4%B8%AD%E7%B4%9A%E8%A9%A6%E9%A1%8C%EF%BC%9AI21+%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E8%A6%8F%E5%8A%83%E5%AF%A6%E5%8B%991-126080.htm", "https://yamol.tw/exam-114%E5%B9%B4++1141+%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E5%B7%A5%E7%A8%8B%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E4%B8%AD%E7%B4%9A%E8%A9%A6%E9%A1%8C%EF%BC%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E9%98%B2%E8%AD%B7%E5%AF%A6%E5%8B%9912610-126101.htm"],
  ["113-2", "https://yamol.tw/exam-113%E5%B9%B4++1132+%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E5%B7%A5%E7%A8%8B%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E4%B8%AD%E7%B4%9A%E8%A9%A6%E9%A1%8C%EF%BC%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E8%A6%8F%E5%8A%83%E5%AF%A6%E5%8B%9912212-122124.htm", "https://yamol.tw/exam-113%E5%B9%B4++1132+%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E5%B7%A5%E7%A8%8B%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E4%B8%AD%E7%B4%9A%E8%A9%A6%E9%A1%8C%EF%BC%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E9%98%B2%E8%AD%B7%E5%AF%A6%E5%8B%9912198-121982.htm"],
  ["113-1", "https://yamol.tw/exam-113%E5%B9%B4++1131+%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E5%B7%A5%E7%A8%8B%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E4%B8%AD%E7%B4%9A%E8%A9%A6%E9%A1%8C%EF%BC%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E8%A6%8F%E5%8A%83%E5%AF%A6%E5%8B%9911930-119307.htm", "https://yamol.tw/exam-113%E5%B9%B4++1131+%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E5%B7%A5%E7%A8%8B%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E4%B8%AD%E7%B4%9A%E8%A9%A6%E9%A1%8C%EF%BC%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E9%98%B2%E8%AD%B7%E5%AF%A6%E5%8B%9911930-119309.htm"],
  ["112-2", "https://yamol.tw/exam-112%E5%B9%B4++1122+%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E5%B7%A5%E7%A8%8B%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E4%B8%AD%E7%B4%9A%E8%A9%A6%E9%A1%8C%EF%BC%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E8%A6%8F%E5%8A%83%E5%AF%A6%E5%8B%9911608-116084.htm", "https://yamol.tw/exam-112%E5%B9%B4++1122+%E4%B8%AD%E7%B4%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E5%B7%A5%E7%A8%8B%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E8%A9%A6%E9%A1%8C_%E7%A7%91%E7%9B%AE1%EF%BC%9AI22%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E9%98%B2%E8%AD%B7-116083.htm"],
  ["112-1", "https://yamol.tw/exam-112%E5%B9%B4++1121+%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E5%B7%A5%E7%A8%8B%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E4%B8%AD%E7%B4%9A%E8%A9%A6%E9%A1%8C%EF%BC%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E8%A6%8F%E5%8A%83%E5%AF%A6%E5%8B%9911423-114234.htm", "https://yamol.tw/exam-112%E5%B9%B4++1121+%E4%B8%AD%E7%B4%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E5%B7%A5%E7%A8%8B%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E8%A9%A6%E9%A1%8C%EF%BC%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E9%98%B2%E8%AD%B7%E5%AF%A6%E5%8B%9911423-114235.htm"],
  ["111", "https://yamol.tw/exam-111%E5%B9%B4++111+%E4%B8%AD%E7%B4%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E5%B7%A5%E7%A8%8B%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E8%A9%A6%E9%A1%8C%EF%BC%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E8%A6%8F%E5%8A%83%E5%AF%A6%E5%8B%99113002-113002.htm", "https://yamol.tw/exam-111%E5%B9%B4++111+ipas%E4%B8%AD%E7%B4%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E5%B7%A5%E7%A8%8B%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E8%A9%A6%E9%A1%8C_%E7%A7%91%E7%9B%AE+2%EF%BC%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E9%98%B2-112999.htm"],
  ["110", "https://yamol.tw/exam-110%E5%B9%B4++110+%E4%B8%AD%E7%B4%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E5%B7%A5%E7%A8%8B%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E8%A9%A6%E9%A1%8C%EF%BC%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E8%A6%8F%E5%8A%83%E5%AF%A6%E5%8B%99103271-103271.htm", "https://yamol.tw/exam-110%E5%B9%B4++110+%E4%B8%AD%E7%B4%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E5%B7%A5%E7%A8%8B%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E8%A9%A6%E9%A1%8C%EF%BC%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E9%98%B2%E8%AD%B7%E5%AF%A6%E5%8B%99104035-104035.htm"],
  ["109", "https://yamol.tw/exam-109%E5%B9%B4++109+%E4%B8%AD%E7%B4%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E5%B7%A5%E7%A8%8B%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%EF%BC%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E8%A6%8F%E5%8A%83%E5%AF%A6%E5%8B%9990119-90119.htm", "https://yamol.tw/exam-109%E5%B9%B4++109+%E4%B8%AD%E7%B4%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E5%B7%A5%E7%A8%8B%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%EF%BC%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E9%98%B2%E8%AD%B7%E5%AF%A6%E5%8B%9990128-90128.htm"],
  ["108", "https://yamol.tw/exam-108%E5%B9%B4++2019++%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E5%B7%A5%E7%A8%8B%E5%B8%AB_%E4%B8%AD%E7%B4%9A%EF%BC%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E8%A6%8F%E5%8A%83%E5%AF%A6%E5%8B%9986370-86370.htm", "https://yamol.tw/exam-108%E5%B9%B4++2019+%E4%B8%AD%E7%B4%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E5%B7%A5%E7%A8%8B%E5%B8%AB%E8%83%BD%E5%8A%9B%E9%91%91%E5%AE%9A%E8%B3%87%E8%A8%8A%E5%AE%89%E5%85%A8%E9%98%B2%E8%AD%B7%E5%AF%A6%E5%8B%9989907-89907.htm"]
]
const examTopics=['資訊安全規劃實務','資訊安全防護實務']
function examLink(year,subject,compact=false) {
  const source=examPapers.find(row=>row[0]===year)
  if(!source)return ''
  const topic=examTopics[subject-1]
  const label=year+' '+topic
  const online=source[subject]
  const pdf=year==='115-2'?'/room/ipas/'+year+'-'+subject+'.pdf':''
  const target='target="_blank" rel="noopener noreferrer"'
  if(compact) return `<a class="to-exam" href="${pdf||online}" ${target} aria-label="開啟 ${label}">${year} ${topic.slice(4,6)} · ${pdf?'原卷 PDF':'線上卷'} ↗</a>`
  return `<div class="paper">
    ${pdf?`<a href="${pdf}" ${target} aria-label="閱讀 ${label} PDF">原卷 PDF ↗</a>
    <a href="${pdf}" download="${year}-${topic}.pdf" aria-label="下載 ${label} PDF">下載 ↓</a>`:''}
    <a href="${online}" ${target} aria-label="阿摩 ${label}">阿摩 ↗</a>
  </div>`
}
function paperShelf(){
  return `<div class="papers" aria-label="中級考古題">
    <div class="paper-heading"><strong>歷屆試題</strong><span>12 場 · 24 份</span></div>
    <a class="paper-pack" href="/room/ipas/iPAS-ISE-papers.zip" download>下載 115-2 兩科 PDF ＋ 歷屆索引 ↓</a>
    <div class="paper-info">115-2 可離線閱讀。其餘 22 份為阿摩線上卷，部分功能需登入。答案以 <a href="https://ipd.nat.gov.tw/ipas/certification/ISE/learning-resources" target="_blank" rel="noopener noreferrer">iPAS 官方公告</a>為準。</div>
    <table aria-label="各場次考卷"><thead><tr><th scope="col">場次</th>${examTopics.map(topic=>`<th scope="col">${topic.slice(4)}</th>`).join('')}</tr></thead>
    <tbody>${examPapers.map(([y])=>`<tr><th scope="row">${y}</th><td>${examLink(y,1)}</td><td>${examLink(y,2)}</td></tr>`).join('')}</tbody></table>
  </div>`
}

function mountStudy(root,showPapers=false) {
  let temporary = false
  try {
    const stored = JSON.parse(localStorage.getItem(studyKey))
    if (stored && typeof stored === 'object' && !Array.isArray(stored)) studyRecord = stored
  } catch { temporary = true }
  studyRecord ??= {}
  const total = studyPlan.reduce((n,[,tasks])=>n+tasks.length,0)
  const pad = n=>String(n).padStart(2,'0')
  const next = studyPlan.findIndex(([,tasks],i)=>tasks.some((_,j)=>!studyRecord[i+'-'+j]))
  function lesson([name,mins,description], i, j) {
    const key = i+'-'+j
    const score = studyRecord['score-'+key]
    const mock = name.endsWith('模考')
    const session=(name+' '+description).match(/11[2-5]-[12]/)?.[0]
    const exams=session?(mock?examLink(session,name.includes('規劃')?1:2,true):
      (name==='管理題加強'?examLink(session,1,true):name==='安全開發與維運'?examLink(session,2,true):
       examLink(session,1,true)+examLink(session,2,true))):''
    return `<li>
      <label class="lesson"><input type="checkbox" data-task="${key}" ${studyRecord[key]?'checked':''}>
        <span>${name}</span><small>${mins} 分</small>
      </label>
      <div class="lesson-info">${description}</div>${exams}
      ${mock?`<label class="marks">模考分數 <input type="number" inputmode="numeric" min="0" max="100" step="1" aria-label="${name}分數" data-score="score-${key}" value="${Number.isInteger(score)?score:''}" placeholder="—"> / 100 <b></b></label>`:''}
    </li>`
  }
  root.innerHTML = `<div class="study-title"><h2>學習進度</h2><span id="storage-note"></span></div>
    <div class="study-meter">
      <div><strong>iPAS 資訊安全工程師中級</strong><output aria-live="polite"></output></div>
      <div class="track" aria-hidden="true"><i></i></div>
      <div class="meter-caption"><span></span><span>模考目標　兩科各 80 分</span></div>
    </div>
    <div class="study-links">
      <a href="/#learning" ${!showPapers?'aria-current="page" class="selected"':''}>讀書計畫</a>
      <a href="/#learning/papers" ${showPapers?'aria-current="page" class="selected"':''}>考古題庫</a>
      <a href="https://ipd.nat.gov.tw/ipas/certification/ISE/exam-info" target="_blank" rel="noopener noreferrer">考試資訊 ↗</a>
    </div>
    ${showPapers?paperShelf():''}
    <div ${showPapers?'hidden':''}>
    ${studyPlan.map(([title,tasks],i)=>`<details ${i===next?'open':''}>
      <summary><span>${pad(i+1)}</span>${title}<small></small></summary>
      <ul>${tasks.map((task,j)=>lesson(task,i,j)).join('')}</ul>
    </details>`).join('')}</div>`
  function update() {
    let count=0
    root.querySelectorAll('details').forEach(row=>{
      const n=row.querySelectorAll('[data-task]:checked').length
      const max=row.querySelectorAll('[data-task]').length
      count+=n
      row.classList.toggle('complete',n===max)
      row.querySelector('summary small').textContent=n===max?'✓ 完成':n+' / '+max
    })
    root.querySelector('output').textContent=Math.round(count*100/total)+'%'
    root.querySelector('.track i').style.width=count*100/total+'%'
    root.querySelector('.meter-caption span').textContent=count===total?'全部完成！':count+' / '+total+' 項完成'
    root.querySelector('#storage-note').textContent=temporary?'無法儲存，僅本次有效':'進度只存在此瀏覽器'
    root.querySelectorAll('[data-score]').forEach(el=>{
      const n=el.valueAsNumber
      el.nextElementSibling.textContent=!el.validity.valid?'請填 0–100 整數':!Number.isFinite(n)?'':n>=80?'達標':n>=70?'再練習':'加強複習'
    })
  }
  root.addEventListener('input',({target:el})=>{
    const {task,score}=el.dataset
    if(task) studyRecord[task]=el.checked
    else if(score){
      if(!el.validity.valid){update();return}
      if(el.value==='')delete studyRecord[score]
      else studyRecord[score]=el.valueAsNumber
    } else return
    try {localStorage.setItem(studyKey,JSON.stringify(studyRecord));temporary=false}
    catch {temporary=true}
    update()
  })
  update()
}

window.addEventListener('popstate',route)
route()
