import {readZip,writeZip,valid,validate} from './archive.js'
import {callbackLogin,login,logout,sync,googleReady,loginExpiry} from './cloud.js?v=remember30'
const $=id=>document.getElementById(id)
const el=(tag,text='')=>{const node=document.createElement(tag);node.textContent=text;return node}
let cloud=false,dirty=false,busy=false,modified=false,notes={},revision=0,current='',timer,editing=false
const name=(path,source=notes[path])=>source?.match(/^#\s+(.+)$/m)?.[1]||path.split('/').at(-1).replace(/\.md$/i,'')
const directory=path=>path.split('/').slice(0,-1).join('/')||'首頁'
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
function inline(node,text){
  const pattern=/(\x60[^\x60]+\x60|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g
  for(const part of text.split(pattern)){
    if(part.startsWith('**') && part.endsWith('**'))node.append(el('strong',part.slice(2,-2)))
    else if(part.startsWith('\x60') && part.endsWith('\x60'))node.append(el('code',part.slice(1,-1)))
    else {
      const m=part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
      if(!m){node.append(part);continue}
      const [,label,target]=m
      if(/^https?:\/\//i.test(target)){
        const a=el('a',label+' ↗')
        a.href=target;a.target='_blank';a.rel='noopener noreferrer';node.append(a)
      }else if(/\.md(#.*)?$/i.test(target)){
        const path=current.split('/').slice(0,-1)
        for(const s of target.split('#')[0].split('/')){
          if(s==='..')path.pop()
          else if(s!=='.')path.push(s)
        }
        let dest=path.join('/')
        try{dest=decodeURIComponent(dest)}catch{}
        const b=el('button',label);b.className='internal'
        b.onclick=()=>Object.hasOwn(notes,dest)?openNote(dest):notify('找不到這份筆記。')
        node.append(b)
      }else node.append(label)
    }
  }
}
function render(body){
  const root=$('reader')
  root.replaceChildren()
  let pre=null
  for(const line of body.split(/\r?\n/)){
    if(line.startsWith('\x60\x60\x60')){
      if(pre)pre=null
      else{pre=el('pre');root.append(pre)}
      continue
    }
    if(pre){pre.append(line+'\n');continue}
    if(!line.trim())continue
    const marker=line.match(/^(#{1,3}|>|[-*])\s+/)?.[1]
    const tag=marker?.startsWith('#')?'h'+marker.length:marker==='>'?'blockquote':'p'
    const node=el(tag)
    inline(node,line.replace(/^(#{1,3}|>|[-*])\s+/,marker==='-'||marker==='*'?'• ':''))
    root.append(node)
  }
  root.scrollTop=0
}
function list(){
  const q=$('search').value.toLowerCase().trim().split(/\s+/)
  const folder=$('folder').value
  const paths=Object.keys(notes).filter(p=>(!folder||directory(p)===folder)&&q.every(t=>(p+'\n'+notes[p]).toLowerCase().includes(t)))
  paths.sort((a,b)=>Number(b==='HOME.md')-Number(a==='HOME.md')||a.localeCompare(b,'zh-TW'))
  const root=$('list');root.replaceChildren()
  for(const p of paths){
    const b=el('button',name(p))
    b.setAttribute('aria-current',String(p===current))
    b.append(el('small',p));b.onclick=()=>openNote(p);root.append(b)
  }
  if(!paths.length)root.append(el('p',Object.keys(notes).length?'沒有符合的筆記。':'尚無筆記，請新增或匯入 ZIP。'))
}
function folders(){
  const old=$('folder').value, paths=Object.keys(notes)
  const options=[...new Set(paths.map(directory))].sort()
  $('folder').replaceChildren(new Option('全部筆記 · '+paths.length,''),...options.map(f=>new Option(f,f)))
  if(options.includes(old))$('folder').value=old
}
function editor(on){
  editing=on;modified=false
  for(const id of ['editor','save','cancel'])$(id).hidden=!on
  $('reader').hidden=on;$('edit').hidden=on||!current
  for(const id of ['create','import','reload'])$(id).disabled=on
  $('back').disabled=on
  if(!on){$('filename').value='';$('body').value=''}
}
function discard(){return !modified||confirm('放棄尚未儲存的編輯？')}
function openNote(p,reading=true){
  if(!discard())return
  current=p;editor(false);list()
  $('path').textContent=p||'私人書櫃'
  render(p?notes[p]:'# 歡迎回家\n用「匯入」開啟 Markdown ZIP，或新增第一份筆記。')
  $('desk').classList.toggle('reading',reading)
}
function edit(create){
  editor(true);$('desk').classList.add('reading')
  $('filename').readOnly=!create
  $('filename').value=create?'':current
  $('path').textContent=create?'新增筆記':current
  $('body').value=create?'':notes[current]
  $(create?'filename':'body').focus()
}
function stamp(row){
  $('stamp').textContent=cloud?'更新於 '+new Date(row.updated_at).toLocaleString('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):dirty?'尚未下載備份':'限此分頁使用'
}
function mount(row,remote){
  notes=validate(row.notes);revision=row.revision;cloud=remote;dirty=false;modified=false
  $('mode').textContent=cloud?'私人雲端':'本機模式'
  const end=cloud&&loginExpiry()
  $('mode').title=end?'登入有效至 '+new Date(end).toLocaleString('zh-TW'):''
  if(cloud&&!end)notify('此瀏覽器無法保留登入，關閉分頁後需要重新登入。')
  $('reload').hidden=!cloud;$('leave').textContent=cloud?'登出':'關閉'
  $('gate').hidden=true;$('library').hidden=false
  stamp(row);folders()
  openNote(Object.hasOwn(notes,current)?current:Object.hasOwn(notes,'HOME.md')?'HOME.md':Object.keys(notes)[0]||'',false)
}
async function persist(next,p){
  validate(next)
  if(cloud){
    const row=await sync(next,revision)
    notes=validate(row.notes);revision=row.revision;stamp(row)
  }else{notes=next;dirty=true;stamp()}
  modified=false;folders();$('search').value='';$('folder').value=''
  openNote(p)
  notify(cloud?'已儲存到私人雲端。':'已暫存於本分頁，關閉前請下載備份。')
}
function draft(){
  let p=$('filename').value.trim()
  if(!p)throw Error('請輸入檔名。')
  if(!/\.md$/i.test(p))p+='.md'
  if(!valid(p))throw Error('請用「資料夾/檔名.md」格式，避免特殊符號。')
  if(!$('filename').readOnly&&Object.hasOwn(notes,p))throw Error('同位置已有這份筆記，請換個檔名。')
  return [{...notes,[p]:$('body').value},p]
}
$('search').oninput=list;$('folder').onchange=list
$('create').onclick=()=>edit(true);$('edit').onclick=()=>edit(false)
$('body').oninput=$('filename').oninput=()=>modified=true
$('back').onclick=()=>{$('desk').classList.remove('reading')}
$('cancel').onclick=()=>openNote(current)
$('save').onclick=()=>task(async()=>persist(...draft()))
$('reload').onclick=()=>task(async()=>{mount(await sync(),true);notify('已載入最新版本。')})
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
    await persist({...imported,...notes},keys.includes('HOME.md')?'HOME.md':keys[0])
  })
}
$('backup').onclick=()=>task(async()=>{
  const docs=editing&&modified?draft()[0]:notes
  if(!Object.keys(docs).length)throw Error('目前沒有可下載的筆記。')
  if(!confirm('備份是未加密的 ZIP，請存放在私人裝置。確定下載？'))return
  const link=el('a');link.href=URL.createObjectURL(writeZip(docs));link.download='Rhow-Vault.zip'
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  if(!cloud){dirty=false;stamp()}
  notify('請確認 ZIP 已下載完成。')
})
function lock(){
  cloud=false;notes={};current='';dirty=false;modified=false
  editor(false);$('reader').replaceChildren();$('list').replaceChildren();$('folder').replaceChildren()
  $('search').value='';$('path').textContent='';$('notice').hidden=true
  $('library').hidden=true;$('gate').hidden=false
}
$('leave').onclick=()=>{
  if(!discard()||(dirty&&!confirm('離開會丟失尚未備份的筆記，仍要關閉？')))return
  if(cloud)logout()
  else lock()
}
window.addEventListener('vault-locked',()=>{
  if(cloud){lock();notify('已登出，請重新登入以開啟私人筆記。')}
})
window.addEventListener('beforeunload',e=>{if(modified||dirty||busy){e.preventDefault();e.returnValue=true}})
window.addEventListener('pagehide',lock)
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
document.addEventListener('keydown',e=>{
  if(editing&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();$('save').click()}
})
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&cloud&&!editing&&!busy)task(async()=>{
    const latest=await sync()
    if(latest.revision!==revision){mount(latest,true);notify('已載入其他裝置更新的內容。')}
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
