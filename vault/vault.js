import {readZip,writeZip,valid,validate} from './archive.js'
import {callbackLogin,login,logout,sync,googleReady,loginExpiry} from './cloud.js?v=vault3'
import {META,stamp,titleOf,taipeiDate,readMeta,writeMeta,usage} from './core.js?v=vault3'
import {render,el} from './md.js?v=vault3'
import {VIEWS,NAV} from './views.js?v=vault6'
import {qhubView} from './qhub.js?v=1'
VIEWS.qhub=qhubView
const $=id=>document.getElementById(id)
let cloud=false,dirty=false,busy=false,modified=false,notes={},revision=0,current='',timer,editing=false
let editBase,view='dashboard',formDirty=false,metaWarned=false
const directory=path=>path.split('/').slice(0,-1).join('/')||'首頁'
const visible=()=>Object.keys(notes).filter(p=>p!==META)
const BACKUP_KEY='rhow.vault.backup.v2'
function notify(msg){
  clearTimeout(timer)
  $('notice').textContent=msg
  $('notice').hidden=false
  timer=setTimeout(()=>$('notice').hidden=true,7500)
}
async function task(fn){
  if(busy)return
  busy=true
  $('library').inert=true
  $('gate').inert=true
  try{await fn()}
  catch(err){notify(err.name==='Error'?err.message:'無法完成操作，請確認網路、檔案格式與瀏覽器版本。')}
  finally{busy=false;$('library').inert=false;$('gate').inert=false}
}
const ctx={get notes(){return notes},get current(){return current},open:p=>{show('notes');openNote(p)},notify}
function list(){
  const q=$('search').value.toLowerCase().trim().split(/\s+/)
  const folder=$('folder').value
  const paths=visible().filter(p=>(!folder||directory(p)===folder)&&q.every(t=>(p+'\n'+notes[p]).toLowerCase().includes(t)))
  paths.sort((a,b)=>Number(b==='HOME.md')-Number(a==='HOME.md')||a.localeCompare(b,'zh-TW'))
  const root=$('list');root.replaceChildren()
  for(const p of paths){
    const b=el('button',titleOf(p,notes[p]))
    b.setAttribute('aria-current',String(p===current))
    b.append(el('small',p));b.onclick=()=>openNote(p);root.append(b)
  }
  if(!paths.length)root.append(el('p',visible().length?'沒有符合的筆記。':'尚無筆記，請新增或匯入 ZIP。'))
}
function folders(){
  const old=$('folder').value, paths=visible()
  const options=[...new Set(paths.map(directory))].sort()
  $('folder').replaceChildren(new Option('全部筆記 · '+paths.length,''),...options.map(f=>new Option(f,f)))
  if(options.includes(old))$('folder').value=old
}
function editor(on){
  editing=on;modified=false
  for(const id of ['editor','save','cancel'])$(id).hidden=!on
  $('reader').hidden=on;$('edit').hidden=on||!current||current===META
  for(const id of ['create','import','reload'])$(id).disabled=on
  $('back').disabled=on
  $('nav').inert=on
  if(!on){$('filename').value='';$('body').value=''}
}
function discard(){return !modified||confirm('放棄尚未儲存的編輯？')}
function openNote(p,reading=true){
  if(!discard())return
  current=p;editor(false);list()
  $('path').textContent=p||'私人書櫃'
  if(p===META)render($('reader'),'# Vault 系統紀錄\n這份檔案保存每篇筆記的修改時間、修改歷史與對話整理紀錄，由系統維護。\n請到「知識庫檢查」查看修改歷史與還原，或到「設定與備份」查看容量。',ctx)
  else render($('reader'),p?notes[p]:'# 歡迎回家\n用「匯入」開啟 Markdown ZIP，或新增第一份筆記。',ctx)
  $('desk').classList.toggle('reading',reading)
}
function edit(create,preset){
  if(!create&&current===META)return
  editor(true);$('desk').classList.add('reading')
  $('filename').readOnly=!create
  $('filename').value=create?preset?.path||'':current
  $('path').textContent=create?'新增筆記':current
  $('body').value=create?preset?.body||'':notes[current]
  editBase=create?undefined:notes[current]
  if(preset)modified=true
  $(create&&!preset?.path?'filename':'body').focus()
}
function stampLine(row){
  $('stamp').textContent=cloud?'更新於 '+new Date(row.updated_at).toLocaleString('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):dirty?'尚未下載備份':'限此分頁使用'
}
function mount(row,remote,keepView=false){
  notes=validate(row.notes);revision=row.revision;cloud=remote;dirty=false;modified=false;formDirty=false
  $('mode').textContent=cloud?'私人雲端':'本機模式'
  const end=cloud&&loginExpiry()
  $('mode').title=end?'登入有效至 '+new Date(end).toLocaleString('zh-TW'):''
  if(cloud&&!end)notify('此瀏覽器無法保留登入，關閉分頁後需要重新登入。')
  $('reload').hidden=!cloud;$('leave').textContent=cloud?'登出':'關閉'
  $('gate').hidden=true;$('library').hidden=false
  if(!readMeta(notes).ok&&!metaWarned){metaWarned=true;notify('系統紀錄無法讀取，這次不會記錄修改歷史。請先下載備份。')}
  stampLine(row);folders()
  openNote(Object.hasOwn(notes,current)?current:Object.hasOwn(notes,'HOME.md')?'HOME.md':visible()[0]||'',false)
  show(keepView?view:'dashboard',true)
}
// Every write goes through here: one change set, stamped, size-checked, revision-conditional.
// On a revision conflict the change is re-applied to the latest cloud version, never to the old copy.
async function save(op,{reason='編輯',message,open,expect}={}){
  for(let attempt=0;;attempt++){
    const base=notes
    for(const [p,t] of Object.entries(expect||{}))if(base[p]!==t){
      const e=Error('這份筆記已在其他分頁或裝置修改。你的草稿還在。');e.code='stale';throw e
    }
    const next=op(base)
    if(!next||next===base)return false
    const res=stamp(base,next,reason)
    let out=res.notes
    if(!res.ok&&!metaWarned){metaWarned=true;notify('系統紀錄無法讀取，這次不記錄修改歷史。')}
    try{validate(out)}catch(err){
      if(out===next)throw err
      validate(next)
      if(!confirm('容量快滿，這次的舊版本放不進修改歷史。仍要儲存嗎？\n建議先到「設定與備份」封存歷史。'))return false
      out=next
    }
    if(!cloud){notes=out;dirty=true;stampLine();break}
    try{
      const row=await sync(out,revision)
      notes=validate(row.notes);revision=row.revision;stampLine(row);break
    }catch(err){
      if(err.code!=='conflict'||attempt>=2)throw err
      const latest=await sync()
      notes=validate(latest.notes);revision=latest.revision;stampLine(latest)
    }
  }
  modified=false;formDirty=false;folders()
  if(open!==undefined){show('notes',true);$('search').value='';$('folder').value='';openNote(open)}
  else if(view==='notes')openNote(current)
  else show(view,true)
  notify(message||(cloud?'已儲存到私人雲端。':'已暫存於本分頁，關閉前請下載備份。'))
  return true
}
function draft(){
  let p=$('filename').value.trim()
  if(!p)throw Error('請輸入檔名。')
  if(!/\.md$/i.test(p))p+='.md'
  if(!valid(p))throw Error('請用「資料夾/檔名.md」格式，避免特殊符號。')
  if(p===META)throw Error('這是系統檔名，請換一個。')
  if(!$('filename').readOnly&&Object.hasOwn(notes,p))throw Error('同位置已有這份筆記，請換個檔名。')
  return [p,$('body').value]
}
async function saveEditor(){
  const [p,body]=draft()
  try{await save(n=>({...n,[p]:body}),{open:p,expect:{[p]:editBase}})}
  catch(err){
    if(err.code!=='stale')throw err
    if(cloud){const latest=await sync();notes=validate(latest.notes);revision=latest.revision;stampLine(latest);folders()}
    if(confirm('這份筆記已在其他地方修改，你的草稿仍在編輯器。\n要用草稿覆蓋最新版嗎？覆蓋前的版本會留在修改歷史，可以還原。\n按「取消」則保留草稿，你可以先複製內容再比較。')){
      editBase=notes[p]
      await save(n=>({...n,[p]:body}),{open:p,expect:{[p]:editBase}})
    }else notify('草稿保留在編輯器中，尚未儲存。')
  }
}
function downloadFile(name,blob){
  const link=el('a');link.href=URL.createObjectURL(blob);link.download=name
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
function downloadBackup(docs){
  if(!Object.keys(docs).length)throw Error('目前沒有可下載的筆記。')
  if(!confirm('備份是未加密的 ZIP，請存放在私人裝置。確定下載？'))return false
  downloadFile('Rhow-Vault-'+taipeiDate()+'.zip',writeZip(docs))
  if(!cloud){dirty=false;stampLine()}
  try{localStorage.setItem(BACKUP_KEY,new Date().toISOString())}catch{}
  notify('請確認 ZIP 已下載完成。')
  return true
}
function show(name,force=false){
  if(!VIEWS[name]&&name!=='notes')name='dashboard'
  if(!force&&name!==view&&formDirty&&!confirm('這頁有尚未送出的內容，確定離開？'))return
  if(name!==view)formDirty=false
  view=name
  for(const b of $('nav').children)b.setAttribute('aria-current',String(b.dataset.view===name))
  const notesView=name==='notes'
  $('desk').hidden=!notesView;$('view').hidden=notesView
  if(!notesView){
    $('view').replaceChildren()
    VIEWS[name]($('view'),app)
    $('view').scrollTop=0
  }
}
const app={
  get notes(){return notes},get cloud(){return cloud},
  el,render:(root,text,path)=>render(root,text,{...ctx,current:path||''}),
  notify,save,show,
  run:fn=>task(fn),
  open:p=>{show('notes');openNote(p)},
  edit:p=>{show('notes');openNote(p);edit(false)},
  create:(path,body)=>{show('notes');edit(true,{path,body})},
  backup:()=>downloadBackup(editing&&modified?Object.fromEntries([...Object.entries(notes),draft()]):notes),
  lastBackup:()=>{try{return localStorage.getItem(BACKUP_KEY)}catch{return null}},
  download:downloadFile,writeZip,
  importZip:()=>$('file').click(),
  readText:()=>new Promise(resolve=>{
    const f=$('textfile');f.value=''
    f.onchange=async()=>{
      const file=f.files[0];f.value=''
      if(!file)return resolve(null)
      if(file.size>512*1024){notify('請選擇 512 KB 以內的文字檔。');return resolve(null)}
      try{resolve(new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer()))}
      catch{notify('檔案需為 UTF-8 文字。');resolve(null)}
    }
    f.click()
  }),
  sync:()=>task(async()=>{mount(await sync(),true,true);notify('已載入最新版本。')}),
  leave:()=>$('leave').click(),
  usage:()=>usage(notes),
  meta:()=>readMeta(notes),writeMeta,
}
$('nav').replaceChildren(...[...NAV,['qhub','AI 關係圖']].map(([id,label])=>{const b=el('button',label);b.type='button';b.dataset.view=id;b.onclick=()=>show(id);return b}))
$('view').addEventListener('input',e=>{if(!e.target.closest('[data-filter]'))formDirty=true})
$('search').oninput=list;$('folder').onchange=list
$('create').onclick=()=>edit(true);$('edit').onclick=()=>edit(false)
$('body').oninput=$('filename').oninput=()=>modified=true
$('back').onclick=()=>{$('desk').classList.remove('reading')}
$('cancel').onclick=()=>openNote(current)
$('save').onclick=()=>task(saveEditor)
$('reload').onclick=()=>app.sync()
$('local').onclick=$('import').onclick=()=>$('file').click()
$('file').onchange=async()=>{
  const file=$('file').files[0];$('file').value=''
  if(!file)return
  await task(async()=>{
    const imported=await readZip(file)
    if($('library').hidden){mount({notes:imported},false);return}
    const keys=Object.keys(imported).filter(p=>!Object.hasOwn(notes,p))
    if(!keys.length)return notify('所有檔案都已存在，未覆蓋任何筆記。')
    if(!confirm('將新增 '+keys.length+' 份到'+(cloud?'私人雲端':'本機分頁')+'，略過 '+(Object.keys(imported).length-keys.length)+' 份同名檔案。確定匯入？'))return
    await save(n=>({...imported,...n}),{reason:'匯入',open:keys.includes('HOME.md')?'HOME.md':keys[0]})
  })
}
$('backup').onclick=()=>task(async()=>{app.backup()})
function lock(){
  cloud=false;notes={};current='';dirty=false;modified=false;formDirty=false;metaWarned=false
  editor(false);$('reader').replaceChildren();$('list').replaceChildren();$('folder').replaceChildren()
  $('view').replaceChildren()
  $('search').value='';$('path').textContent='';$('notice').hidden=true
  $('library').hidden=true;$('gate').hidden=false
}
$('leave').onclick=()=>{
  if(!discard()||(formDirty&&!confirm('這頁有尚未送出的內容，仍要離開？'))||(dirty&&!confirm('離開會丟失尚未備份的筆記，仍要關閉？')))return
  if(cloud)logout()
  else lock()
}
window.addEventListener('vault-locked',()=>{
  if(cloud){lock();notify('已登出，請重新登入以開啟私人筆記。')}
})
window.addEventListener('beforeunload',e=>{if(modified||dirty||busy||formDirty){e.preventDefault();e.returnValue=true}})
window.addEventListener('pagehide',lock)
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
document.addEventListener('keydown',e=>{
  if(editing&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();$('save').click()}
})
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&cloud&&!editing&&!busy)task(async()=>{
    const latest=await sync()
    if(latest.revision===revision)return
    if(formDirty)return notify('雲端有新版本。送出這頁內容時會自動合併，或按「同步」載入。')
    mount(latest,true,true);notify('已載入其他裝置更新的內容。')
  })
})
$('signin').onclick=()=>task(login)
await task(async()=>{
  if(await callbackLogin())mount(await sync(),true)
})

googleReady().then(ready=>{
  $('signin').disabled=!ready
  if(!ready)$('access').textContent='Google 登入尚未啟用。你可以先在本機開啟 ZIP。'
}).catch(()=>{$('access').textContent='登入服務暫時無法連線，請重新整理。'})
