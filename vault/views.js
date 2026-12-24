// Feature pages of the Vault. All note text is shown with textContent (see md.js).
import * as C from './core.js?v=vault3'
import {el} from './md.js?v=vault3'
export const NAV=[['dashboard','每日總覽'],['notes','全部筆記'],['journal','每日日誌'],['memory','長期記憶'],['persona','Q 寶設定'],
  ['mis','MIS 知識庫'],['projects','專案管理'],['inbox','待整理'],['check','知識庫檢查'],['settings','設定與備份']]
const state={}
const btn=(text,fn,cls='')=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b}
const card=(title,cls='')=>{const s=el('section','','card'+(cls?' '+cls:''));if(title)s.append(el('h2',title));return s}
const row=(...kids)=>{const d=el('div','','line');d.append(...kids.filter(Boolean));return d}
function input(type='text',props={}){
  const i=el(type==='textarea'?'textarea':'input')
  if(type!=='textarea')i.type=type
  Object.assign(i,props)
  return i
}
function select(options,value=''){
  const s=el('select')
  for(const o of options){const [v,l]=Array.isArray(o)?o:[o,o];s.append(new Option(l,v))}
  s.value=value
  return s
}
const field=(label,control,wide)=>{const w=el('label','','field'+(wide?' wide':''));w.append(el('span',label),control);return w}
const plain=s=>s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,(m,a,b)=>b||a).replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\*\*([^*]+)\*\*/g,'$1')
const badge=(text,cls='')=>el('span',text,'badge'+(cls?' '+cls:''))
const fmtTime=iso=>new Date(iso).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})
const weekday=ymd=>new Date(ymd+'T12:00:00+08:00').toLocaleDateString('zh-TW',{timeZone:'Asia/Taipei',weekday:'short'})
const dateLabel=ymd=>ymd+'（'+weekday(ymd)+'）'
const kb=n=>n<1024*1024?(n/1024).toFixed(1)+' KB':(n/1024/1024).toFixed(2)+' MiB'
function head(root,title,sub,...actions){
  const h=el('div','','viewhead'),t=el('div')
  t.append(el('h1',title))
  if(sub)t.append(el('p',sub,'sub'))
  const a=el('div','','actions');a.append(...actions.filter(Boolean))
  h.append(t,a);root.append(h)
}
const filterBox=(...kids)=>{const d=el('div','','line filters');d.dataset.filter='1';d.append(...kids);return d}
async function commit(app,op,opts){
  if(!await app.save(op,opts))app.notify('沒有需要儲存的變更。')
}
const value=i=>i.value.trim()
function itemList(items){
  const ul=el('ul')
  for(const t of items)ul.append(el('li',plain(t)))
  return ul
}

// ---------- A. daily dashboard ----------
const GROUPS=[['highlight','今日重點'],['done','完成事項'],['todo','待辦'],['hard','困難'],['decision','重要決策'],['digest','對話整理']]
function journalCard(app,ymd,open){
  const today=C.taipeiDate(),p=C.journalPath(ymd),text=app.notes[p]
  const d=el('details','','day');d.open=open
  const s=el('summary')
  s.append(el('b',(ymd===today?'今天 · ':'')+dateLabel(ymd)))
  d.append(s)
  if(text==null){
    s.append(el('span','沒有日誌','muted'))
    d.append(el('p','這天沒有日誌，不會顯示任何活動或完成數。','muted'),
      row(btn(ymd===today?'建立今日日誌':'補寫這天',()=>app.create(p,C.journalSkeleton(ymd)))))
    return d
  }
  const j=C.parseJournal(text)
  s.append(el('span','完成 '+j.done.length+' · 待辦 '+j.todo.length+' · '+(j.mood?'心情 '+j.mood+'/5':'心情未填'),'muted'))
  const extra=[['focus','focus'],['morale','morale'],['challenge','challenge']].filter(([k])=>j[k])
  if(extra.length)d.append(el('p',extra.map(([k,l])=>l+'：'+j[k]).join('　'),'muted'))
  let any=false
  for(const [k,label] of GROUPS)if(j[k].length){
    any=true
    const g=el('div','','group')
    g.append(el('h3',label+(k==='done'||k==='todo'?' · '+j[k].length:'')),itemList(j[k]))
    d.append(g)
  }
  if(!any)d.append(el('p',j.other.length?'這份日誌沒有可辨識的段落，請開啟全文查看。':'日誌是空的。','muted'))
  d.append(row(btn('開啟全文',()=>app.open(p)),btn('編輯',()=>app.edit(p))))
  return d
}
export const VIEWS={}
VIEWS.dashboard=(root,app)=>{
  const today=C.taipeiDate(),p=C.journalPath(today),has=app.notes[p]!=null,j=C.parseJournal(app.notes[p]||'')
  head(root,'每日總覽',dateLabel(today)+' · 台灣時間',btn('全部筆記',()=>app.show('notes')),
    btn(has?'編輯今日日誌':'建立今日日誌',()=>has?app.edit(p):app.create(p,C.journalSkeleton(today)),'primary'))
  if(!app.lastBackup()){
    const b=card('','warn')
    b.append(el('p','升級後還沒在這台裝置下載過備份。修改筆記前，建議先下載一份放在私人位置。'),
      row(btn('下載備份',()=>app.run(async()=>{if(app.backup())app.show('dashboard',true)}))))
    root.append(b)
  }
  const tiles=el('div','','tiles')
  const recent=C.recentNotes(app.notes,5)
  for(const [label,v] of [['筆記總數',Object.keys(app.notes).filter(x=>x!==C.META).length],
    ['今日完成',has?j.done.length:'—'],['今日待辦',has?j.todo.length:'—'],['心情',j.mood?j.mood+'/5':'未填']]){
    const t=el('div','','tile');t.append(el('small',label),el('b',String(v)));tiles.append(t)
  }
  root.append(tiles)
  const grid=el('div','','grid2')
  const add=card('快速新增到今日日誌')
  const kind=select(['highlight','done','todo','hard','decision'].map(k=>[k,C.JOURNAL_LABEL[k]]),'todo')
  const text=input('text',{placeholder:'輸入一句話，按 Enter 新增',maxLength:500})
  const go=()=>app.run(async()=>{
    const v=value(text)
    if(!v)throw Error('請輸入內容。')
    await commit(app,n=>({...n,[p]:C.addJournalItem(n[p],today,kind.value,v)}),{reason:'快速新增',message:'已加到今日日誌「'+C.JOURNAL_LABEL[kind.value]+'」。'})
  })
  text.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();go()}}
  add.append(row(field('段落',kind),field('內容',text,true)),row(btn('新增',go,'primary')),
    el('p','已有今日日誌時只會追加，不會重建原文。','muted'))
  const mood=card('今日心情')
  const m=select([['','未填'],...[1,2,3,4,5].map(n=>[String(n),n+' 分'])],j.mood?String(j.mood):'')
  mood.append(el('p','1 到 5 分由你自己填，可以留白。系統不會推測心情。','muted'),row(field('分數',m),
    btn('儲存心情',()=>app.run(()=>commit(app,n=>{
      const v=m.value?Number(m.value):null
      if(n[p]==null&&v==null)return n
      return {...n,[p]:C.setMood(n[p],today,v)}
    },{reason:'心情',message:m.value?'已記錄心情。':'已清除心情。'})))))
  grid.append(add,mood)
  root.append(grid)
  const days=card('今天與最近七天')
  for(let i=0;i<=7;i++)days.append(journalCard(app,C.addDays(today,-i),i===0))
  root.append(days)
  const rc=card('最近更新的筆記')
  if(recent.items.length){
    const ul=el('ul','','links')
    for(const it of recent.items){const li=el('li');li.append(btn(C.titleOf(it.path,app.notes[it.path]),()=>app.open(it.path),'link'),el('span',fmtTime(it.at),'muted'));ul.append(li)}
    rc.append(ul)
  }
  if(recent.unknown)rc.append(el('p',recent.unknown+' 份筆記的單篇更新時間未知（升級前沒有記錄），之後修改就會開始記錄。','muted'))
  root.append(rc)
}

VIEWS.journal=(root,app)=>{
  const today=C.taipeiDate()
  state.journalDate??=today
  head(root,'每日日誌','一天一份，路徑是 04-Journal/年-月-日.md，日期用台灣時間。',btn('今天',()=>{state.journalDate=today;app.show('journal',true)}))
  const date=input('date',{value:state.journalDate,max:'9999-12-31'})
  date.onchange=()=>{if(/^\d{4}-\d{2}-\d{2}$/.test(date.value)){state.journalDate=date.value;app.show('journal',true)}}
  root.append(filterBox(field('查看日期',date)))
  const c=card('')
  c.append(journalCard(app,state.journalDate,true))
  const text=app.notes[C.journalPath(state.journalDate)]
  if(text!=null){const full=el('details','','full');full.append(el('summary','全文'));const r=el('div','','reader');app.render(r,text,C.journalPath(state.journalDate));full.append(r);c.append(full)}
  root.append(c)
  const all=Object.keys(app.notes).filter(C.isJournal).sort().reverse()
  const l=card('全部日誌 · '+all.length)
  const ul=el('ul','','links')
  for(const p of all.slice(0,120)){
    const ymd=p.slice(11,21),j=C.parseJournal(app.notes[p])
    const li=el('li');li.append(btn(dateLabel(ymd),()=>{state.journalDate=ymd;app.show('journal',true)},'link'),el('span','完成 '+j.done.length+' · 待辦 '+j.todo.length,'muted'))
    ul.append(li)
  }
  l.append(all.length?ul:el('p','還沒有日誌。','muted'))
  const other=Object.keys(app.notes).filter(p=>p.startsWith('04-Journal/')&&!C.isJournal(p))
  if(other.length){l.append(el('p','另有 '+other.length+' 份不是「年-月-日.md」命名的日誌，可在全部筆記查看。','muted'))}
  root.append(l)
}

// ---------- B. persona ----------
VIEWS.persona=(root,app)=>{
  head(root,'Q 寶設定','Q 寶的人格與決策風格。個人偏好沿用 Preferences，這裡不重複。')
  const missing=[[C.PERSONA,C.PERSONA_TEMPLATE],[C.DECISION,C.DECISION_TEMPLATE]].filter(([p])=>app.notes[p]==null)
  if(missing.length){
    const c=card('還沒建立','warn')
    c.append(el('p','將建立：'+missing.map(([p])=>p).join('、')+'。已存在的檔案不會被覆蓋，建立後都可以編輯。'),
      row(btn('建立預設內容',()=>app.run(()=>commit(app,n=>{const x={...n};for(const [p,t] of missing)if(x[p]==null)x[p]=t;return x},{reason:'建立 Q 寶設定',message:'已建立 Q 寶設定。'})),'primary')))
    root.append(c)
  }
  for(const [p,label] of [[C.PERSONA,'人格設定'],[C.DECISION,'決策風格'],[C.PREFERENCES,'個人偏好（既有）']]){
    if(app.notes[p]==null)continue
    const c=card(label)
    c.append(el('p',p,'muted'))
    const r=el('div','','reader');app.render(r,app.notes[p],p);c.append(r)
    c.append(row(btn('編輯',()=>app.edit(p))))
    root.append(c)
  }
}

// ---------- C. memory ----------
VIEWS.memory=(root,app)=>{
  const today=C.taipeiDate(),s=app.notes[C.SUMMARY]
  head(root,'長期記憶','摘要放焦點、提醒、決策和教訓；詳細紀錄依主題與日期存在 06-Memory/。')
  if(s==null){
    const c=card('還沒建立記憶摘要','warn')
    c.append(el('p','將建立 '+C.SUMMARY+' 與 '+C.MEMORY_INDEX+'。新增第一則記憶時也會自動建立。'),
      row(btn('建立摘要與索引',()=>app.run(()=>commit(app,n=>({...n,[C.SUMMARY]:n[C.SUMMARY]??C.SUMMARY_TEMPLATE,[C.MEMORY_INDEX]:n[C.MEMORY_INDEX]??C.INDEX_TEMPLATE}),{reason:'建立記憶',message:'已建立記憶摘要與索引。'})),'primary')))
    root.append(c)
  }
  const reminders=C.summaryItems(s,'重要提醒')
  if(reminders.length){
    const c=card('重要提醒 · '+reminders.length)
    for(const line of reminders)c.append(row(el('span',plain(line.replace(/^\s*[-*]\s+/,'')),'grow'),
      btn('完成',()=>app.run(()=>commit(app,n=>C.completeReminder(n,line,today),{reason:'完成提醒',message:'已移到「已完成提醒」。'})))))
    root.append(c)
  }
  const f=card('新增記憶')
  const type=select(Object.entries(C.MEMORY_TYPES),'decision'),title=input('text',{maxLength:80,placeholder:'一句話標題'})
  const topic=input('text',{value:'一般',maxLength:20}),content=input('textarea',{rows:4,placeholder:'內容'})
  const source=input('text',{placeholder:'例如：對話、會議、實測'}),reason=input('text',{placeholder:'為什麼要記住'}),link=input('text',{placeholder:'相關筆記路徑（.md）或網址'})
  f.append(row(field('類型',type),field('主題',topic),field('標題',title,true)),field('內容',content,true),
    row(field('來源',source,true),field('理由',reason,true)),field('回查連結',link,true),
    row(btn('新增記憶',()=>app.run(()=>commit(app,n=>C.addMemory(n,{type:type.value,title:title.value,topic:value(topic),content:content.value,source:source.value,reason:reason.value,link:link.value,date:today}).notes,{reason:'新增記憶',message:'已新增記憶，並更新摘要與索引。'})),'primary')))
  root.append(f)
  if(s!=null){
    const c=card('摘要')
    const r=el('div','','reader');app.render(r,s,C.SUMMARY);c.append(r,row(btn('編輯摘要',()=>app.edit(C.SUMMARY))))
    root.append(c)
  }
  const files=Object.keys(app.notes).filter(p=>p.startsWith('06-Memory/')).sort().reverse()
  if(files.length){
    const c=card('06-Memory · '+files.length),ul=el('ul','','links')
    for(const p of files.slice(0,150)){const li=el('li');li.append(btn(C.titleOf(p,app.notes[p]),()=>app.open(p),'link'),el('span',p.slice(10),'muted'));ul.append(li)}
    c.append(ul);root.append(c)
  }
}

// ---------- D. MIS ----------
VIEWS.mis=(root,app)=>{
  const today=C.taipeiDate(),entries=C.misEntries(app.notes).sort((a,b)=>(b.date||'').localeCompare(a.date||'')||a.title.localeCompare(b.title,'zh-TW'))
  head(root,'MIS 故障知識庫','案例存放在 03-Knowledge/MIS/。暫時恢復請標「已緩解」，找到根因才標「已解決」。')
  const q=input('search',{placeholder:'全文搜尋：錯誤代碼、軟體、現象…',value:state.misQ||''})
  const cat=select([['','全部分類'],...C.MIS_CATEGORIES],state.misCat||''),st=select([['','全部狀態'],...C.MIS_STATUS],state.misSt||'')
  root.append(filterBox(field('搜尋',q,true),field('分類',cat),field('狀態',st)))
  const listBox=el('div')
  const draw=()=>{
    state.misQ=q.value;state.misCat=cat.value;state.misSt=st.value
    listBox.replaceChildren()
    if(app.notes[C.MIS_MANUAL]!=null&&!cat.value&&!st.value&&C.searchText(q.value,app.notes[C.MIS_MANUAL])){
      const m=card('');m.append(row(btn('既有 MIS 手冊',()=>app.open(C.MIS_MANUAL),'link'),badge('手冊')),el('p',C.MIS_MANUAL,'muted'));listBox.append(m)
    }
    const shown=entries.filter(e=>(!cat.value||e.category===cat.value)&&(!st.value||e.status===st.value)&&C.searchText(q.value,app.notes[e.path]))
    listBox.append(el('p','共 '+shown.length+' 筆案例','muted'))
    for(const e of shown){
      const c=card('','case')
      c.append(row(btn(e.title,()=>app.open(e.path),'link grow'),badge(e.category||'未分類'),badge(e.status||'未標狀態',e.status==='已解決'?'ok':e.status==='已緩解'?'mid':'todo')),
        el('p',[e.date,e.software,e.code].filter(Boolean).join(' · '),'muted'))
      if(e.symptom)c.append(el('p',e.symptom.split('\n')[0].slice(0,160)))
      const more=el('details');more.append(el('summary','追加進度'))
      const t=input('text',{placeholder:'這次做了什麼、結果如何'}),ns=select([['','維持 '+(e.status||'')],...C.MIS_STATUS.filter(x=>x!==e.status)],'')
      more.append(row(field('進度',t,true),field('狀態',ns),btn('追加',()=>app.run(()=>commit(app,n=>C.misProgress(n,e.path,today,t.value,ns.value),{reason:'MIS 進度',message:'已追加進度。'})))))
      c.append(more)
      listBox.append(c)
    }
  }
  q.oninput=cat.onchange=st.onchange=draw
  const f=el('details','','card');f.open=!entries.length
  f.append(el('summary','＋ 新增故障案例'))
  const F={}
  const mk=(k,label,ctl,wide)=>{F[k]=ctl;return field(label,ctl,wide)}
  f.append(
    row(mk('date','日期',input('date',{value:today})),mk('category','分類',select([['','請選擇'],...C.MIS_CATEGORIES])),mk('status','狀態',select(C.MIS_STATUS,'待排查'))),
    mk('title','問題標題',input('text',{maxLength:100}),true),
    row(mk('software','軟體及版本',input('text'),true),mk('code','錯誤代碼',input('text'),true)),
    mk('impact','影響範圍',input('text',{placeholder:'例如：1 台、單一部門'}),true),
    mk('symptom','故障現象',input('textarea',{rows:3}),true),
    mk('process','排查過程',input('textarea',{rows:3}),true),
    mk('commands','使用指令',input('textarea',{rows:2,className:'mono'}),true),
    mk('cause','根因（已解決必填）',input('textarea',{rows:2}),true),
    mk('fix','處置',input('textarea',{rows:2}),true),
    mk('result','實測結果',input('textarea',{rows:2}),true),
    mk('notes','注意事項',input('textarea',{rows:2}),true),
    mk('source','來源',input('text',{placeholder:'例如：使用者回報、工單、對話'}),true),
    el('p','請先去識別化：不要填姓名名單、序號、密碼或內網位置。','muted'),
    row(btn('建立案例',()=>app.run(async()=>{
      const e=Object.fromEntries(Object.entries(F).map(([k,v])=>[k,v.value]))
      const w=C.misWarnings(e);if(w.length)throw Error(w.join(' '))
      const sim=C.findSimilarMis(app.notes,e)
      if(sim.length&&confirm('找到相似案例「'+sim[0].title+'」（'+(sim[0].status||'未標狀態')+'）。\n要把這次內容追加到該案例的進度嗎？\n按「取消」則建立新案例。')){
        const note=[e.title,e.symptom&&'現象：'+e.symptom,e.fix&&'處置：'+e.fix,e.result&&'結果：'+e.result].filter(Boolean).join('；')
        await commit(app,n=>C.misProgress(n,sim[0].path,e.date||today,note,''),{reason:'MIS 進度',open:sim[0].path,message:'已追加到相似案例。'})
        return
      }
      await commit(app,n=>C.addMis(n,e).notes,{reason:'MIS 新增',message:'已建立案例。'})
    }),'primary')))
  root.append(f,listBox)
  draw()
}

// ---------- projects ----------
VIEWS.projects=(root,app)=>{
  const today=C.taipeiDate(),r=app.meta(),times=r.ok?r.meta.times:{}
  const ps=Object.keys(app.notes).filter(p=>p.startsWith(C.PROJECT_DIR)&&/\.md$/i.test(p)).sort((a,b)=>a.localeCompare(b,'zh-TW'))
  head(root,'專案管理','02-Projects/ 的專案。已停止的專案保留歷史，只更新狀態。',
    btn('新增專案',()=>app.create(C.PROJECT_DIR+'新專案.md','# 新專案\n\n- 狀態：進行中\n\n## 目標\n\n## 進度更新\n')))
  if(ps.length){
    const f=card('追加專案進度')
    const which=select(ps.map(p=>[p,C.titleOf(p,app.notes[p])])),t=input('text',{placeholder:'今天的進度'})
    f.append(row(field('專案',which),field('進度',t,true),btn('追加',()=>app.run(()=>commit(app,n=>C.addProjectProgress(n,which.value,today,t.value),{reason:'專案進度',message:'已追加進度。'})),'primary')))
    root.append(f)
  }
  const c=card('全部專案 · '+ps.length)
  for(const p of ps){
    const s=C.projectStatus(app.notes[p])
    c.append(row(btn(C.titleOf(p,app.notes[p]),()=>app.open(p),'link grow'),badge(s||'未標狀態',/停止|結束|完成/.test(s)?'mid':''),el('span',times[p]?fmtTime(times[p]):'更新時間未知','muted')))
  }
  if(!ps.length)c.append(el('p','02-Projects/ 目前沒有筆記。','muted'))
  root.append(c)
}

// ---------- E. conversation digest ----------
VIEWS.inbox=(root,app)=>{
  const today=C.taipeiDate()
  head(root,'待整理','貼上對話摘要或匯入文字檔，預覽分類後再保存。')
  const auto=card('每晚 22:00 自動整理','warn')
  auto.append(el('p','尚未啟用。目前沒有能讀取對話來源的授權連線，所以請先用這頁手動貼上或匯入。'),
    el('p','只會保存你勾選的句子，不寫入整段原始對話；同一句重跑不會重複新增，也不會動到你寫的原文和心情。','muted'))
  root.append(auto)
  const f=card('貼上或匯入')
  const date=input('date',{value:state.dgDate||today}),source=input('text',{value:state.dgSrc||'',placeholder:'例如：ChatGPT · 印表機排查',maxLength:80})
  const box=input('textarea',{rows:9,value:state.dgText||'',placeholder:'貼上對話內容或摘要，一行一件事。'})
  date.onchange=()=>{state.dgDate=date.value};source.oninput=()=>{state.dgSrc=source.value};box.oninput=()=>{state.dgText=box.value}
  f.append(row(field('歸檔日期',date),field('來源',source,true)),el('p','22:00 後的對話，請選實際發生的日期。','muted'),field('內容',box,true),
    row(btn('匯入文字檔',async()=>{const t=await app.readText();if(t!=null){box.value=t;state.dgText=t;app.notify('已載入文字檔，請按「預覽分類」。')}}),
      btn('預覽分類',()=>{
        if(!box.value.trim())return app.notify('請先貼上內容。')
        state.dgItems=C.parseDigest(box.value,app.notes)
        if(!state.dgItems.length)app.notify('沒有可整理的內容。')
        drawPreview()
      },'primary')))
  root.append(f)
  const preview=card('預覽')
  preview.hidden=true
  root.append(preview)
  const ps=Object.keys(app.notes).filter(p=>p.startsWith(C.PROJECT_DIR)&&/\.md$/i.test(p))
  function drawPreview(){
    const items=state.dgItems||[]
    preview.hidden=!items.length
    preview.replaceChildren(el('h2','預覽 · '+items.length+' 句'))
    preview.append(el('p','勾選要保存的句子並確認分類。可能含私密資訊、閒聊和已收錄的句子預設不勾。','muted'))
    for(const it of items){
      const r=el('div','','line item')
      const cb=input('checkbox',{checked:it.include,disabled:it.done});cb.onchange=()=>{it.include=cb.checked}
      const k=select(Object.entries(C.DIGEST_KINDS),it.kind);k.disabled=it.done;k.onchange=()=>{it.kind=k.value}
      r.append(cb,k,el('span',it.text,'grow'))
      if(it.done)r.append(badge('已收錄','ok'))
      if(it.sensitive)r.append(badge('可能含私密資訊','todo'))
      if(it.truncated)r.append(badge('已截斷'))
      preview.append(r)
    }
    const proj=select([['','（專案進度改記在日誌）'],...ps.map(p=>[p,C.titleOf(p,app.notes[p])])])
    if(ps.length)preview.append(field('專案進度要記到',proj))
    preview.append(row(btn('確認保存',()=>app.run(async()=>{
      if(!/^\d{4}-\d{2}-\d{2}$/.test(date.value))throw Error('請選擇日期。')
      let added=0
      const ok=await app.save(n=>{const r=C.applyDigest(n,{date:date.value,source:source.value,items,project:proj.value});added=r.added;return r.notes},
        {reason:'對話整理',message:'已整理到 '+date.value+' 的日誌與相關筆記。'})
      if(!ok)return app.notify('沒有新的內容要保存（可能都已收錄或未勾選）。')
      app.notify('已保存 '+added+' 句到 '+date.value+'。')
      state.dgItems=null;state.dgText=''
      app.show('inbox',true)
    }),'primary'),btn('清除預覽',()=>{state.dgItems=null;drawPreview()})))
  }
  drawPreview()
  const inbox=Object.keys(app.notes).filter(p=>p.startsWith('99-Inbox/')).sort()
  const c=card('99-Inbox · '+inbox.length)
  const ul=el('ul','','links')
  for(const p of inbox){const li=el('li');li.append(btn(C.titleOf(p,app.notes[p]),()=>app.open(p),'link'));ul.append(li)}
  c.append(inbox.length?ul:el('p','沒有待整理的筆記。','muted'))
  root.append(c)
}

// ---------- F. maintenance and restore ----------
VIEWS.check=(root,app)=>{
  head(root,'知識庫檢查','列出可能需要整理的地方與理由，由你決定怎麼處理，不會自動修改或刪除。')
  const r=C.checkVault(app.notes)
  for(const [k,label] of [['duplicates','可能重複的筆記'],['broken','失效的內部連結'],['stale','疑似過期的內容'],['orphans','未列入索引的筆記']]){
    const list=r[k],d=el('details','','card');d.open=list.length>0&&list.length<=8
    d.append(el('summary',label+' · '+list.length))
    if(!list.length)d.append(el('p','沒有發現。','muted'))
    for(const it of list.slice(0,100)){
      const line=el('div','','line item')
      const paths=it.paths||[it.path]
      for(const p of paths)line.append(btn(C.titleOf(p,app.notes[p]),()=>app.open(p),'link'))
      line.append(el('span',it.reason+(it.target?'：'+it.target:'')+'。'+it.advice,'muted grow'))
      d.append(line)
    }
    if(list.length>100)d.append(el('p','只顯示前 100 筆。','muted'))
    root.append(d)
  }
  const meta=app.meta(),h=card('修改歷史與還原')
  root.append(h)
  if(!meta.ok){h.append(el('p','系統紀錄無法讀取，暫時無法顯示歷史。請先下載備份。','muted'));return}
  const hist=meta.meta.history.map((e,i)=>({...e,i})).reverse()
  h.append(el('p','每次修改前的版本會存在這裡（同一份筆記 10 分鐘內的連續修改只保留最早的一版）。還原時，目前內容會先存進歷史。','muted'))
  const q=input('search',{placeholder:'篩選筆記路徑',value:state.hq||''})
  h.append(filterBox(field('篩選',q,true)))
  const box=el('div');h.append(box)
  const draw=()=>{
    state.hq=q.value
    box.replaceChildren()
    const shown=hist.filter(e=>!q.value||e.path.toLowerCase().includes(q.value.toLowerCase()))
    if(!shown.length)box.append(el('p',hist.length?'沒有符合的紀錄。':'升級後還沒有修改紀錄。','muted'))
    for(const e of shown.slice(0,80)){
      const line=el('div','','line item')
      line.append(el('span',fmtTime(e.at),'muted'),btn(e.path,()=>{state.hsel=e.i;draw()},'link grow'),badge(e.reason||'編輯'))
      box.append(line)
      if(state.hsel===e.i){
        const now=app.notes[e.path]
        const diff=el('div','','diff')
        diff.append(el('p','紅色是這個舊版本有、目前沒有的內容；綠色是目前新增的內容。'+(now==null?'目前已沒有這份筆記。':''),'muted'))
        const lines=C.diffLines(e.text,now??'')
        // Keep two unchanged lines around each change; fold the rest into "…".
        const keep=lines.map((d,k)=>lines.slice(Math.max(0,k-2),k+3).some(x=>x.op!==' '))
        lines.forEach((d,k)=>{
          if(keep[k])diff.append(el('div',(d.op===' '?'  ':d.op+' ')+d.t,d.op==='-'?'del':d.op==='+'?'add':'same'))
          else if(k===0||keep[k-1])diff.append(el('div','…','same'))
        })
        if(!lines.some(x=>x.op!==' '))diff.append(el('p','這個版本和目前內容相同。','muted'))
        diff.append(row(btn('還原成這個版本',()=>{
          if(!confirm('把「'+e.path+'」還原成 '+fmtTime(e.at)+' 修改前的版本？\n目前的內容會先存進修改歷史。'))return
          app.run(()=>commit(app,n=>({...n,[e.path]:e.text}),{reason:'還原',open:e.path,message:'已還原；還原前的版本保留在修改歷史。'}))
        },'primary'),btn('收合',()=>{state.hsel=null;draw()})))
        box.append(diff)
      }
    }
  }
  q.oninput=draw
  draw()
}

// ---------- settings and backup ----------
VIEWS.settings=(root,app)=>{
  const u=app.usage(),last=app.lastBackup()
  head(root,'設定與備份')
  const m=card(app.cloud?'私人雲端':'本機模式')
  m.append(el('p',app.cloud?'只有綁定的 Google 擁有者能讀寫。此瀏覽器記住登入 30 天，共用電腦用完請登出。':'筆記只在這個分頁，不會上傳。離開前請下載備份。'),
    el('p','這台裝置上次下載備份：'+(last?fmtTime(last):'尚未下載'),'muted'),
    row(app.cloud&&btn('同步',()=>app.sync()),btn('下載備份',()=>app.run(async()=>{if(app.backup())app.show('settings',true)}),'primary'),btn('匯入 ZIP',()=>app.importZip()),btn(app.cloud?'登出':'關閉',()=>app.leave())),
    el('p','匯入只會新增不存在的路徑，同名筆記不會被覆蓋。要還原舊備份的內容，請先在「知識庫檢查」比較差異。','muted'))
  root.append(m)
  const cap=card('容量')
  const meter=(label,v,max,text)=>{const w=el('div','','meter');const p=el('progress');p.max=max;p.value=Math.min(v,max);w.append(el('span',label+'：'+text),p);if(v/max>0.8)w.append(el('b','接近上限','alert'));return w}
  cap.append(meter('筆記數',u.count,C.LIMITS.count,u.count+' / '+C.LIMITS.count),
    meter('資料量',u.bytes,C.LIMITS.bytes,kb(u.bytes)+' / 4 MiB'),
    el('p','其中修改歷史 '+u.historyCount+' 筆，約 '+kb(u.history)+'。歷史不會自動刪除；快滿時可以先封存到 ZIP 再移除。','muted'))
  if(u.historyCount)cap.append(row(btn('封存最舊的修改歷史',()=>app.run(async()=>{
    const r=app.meta();if(!r.ok)throw Error('系統紀錄無法讀取。')
    const take=r.meta.history.slice(0,500)
    const docs={}
    for(const h of take){
      const p='History/'+h.at.replace(/[:.]/g,'-')+'/'+h.path
      docs[p.length<=240?p:'History/'+h.at.replace(/[:.]/g,'-')+'/'+C.hash(h.path)+'.md']=h.text
    }
    if(!confirm('將下載 '+take.length+' 筆最舊的修改歷史（未加密 ZIP），確認可開啟後再從 Vault 移除。繼續？'))return
    app.download('Rhow-Vault-history-'+C.taipeiDate()+'.zip',app.writeZip(docs))
    if(!confirm('ZIP 已下載並確認可以開啟了嗎？\n按「確定」才會從 Vault 移除這 '+take.length+' 筆歷史。'))return app.notify('沒有移除任何歷史。')
    const keys=new Set(take.map(h=>h.path+'\u0000'+h.at))
    await commit(app,n=>{const x=C.readMeta(n);if(!x.ok)return n;x.meta.history=x.meta.history.filter(h=>!keys.has(h.path+'\u0000'+h.at));return {...n,[C.META]:C.writeMeta(x.meta)}},{reason:'封存歷史',message:'已移除已封存的歷史。'})
  }))))
  root.append(cap)
  const init=card('升級用的檔案')
  const need=[[C.PERSONA,C.PERSONA_TEMPLATE],[C.DECISION,C.DECISION_TEMPLATE],[C.SUMMARY,C.SUMMARY_TEMPLATE],[C.MEMORY_INDEX,C.INDEX_TEMPLATE]].filter(([p])=>app.notes[p]==null)
  init.append(el('p',need.length?'還沒建立：'+need.map(([p])=>p).join('、')+'。只會建立缺少的檔案，不覆蓋既有筆記。':'Q 寶設定、決策風格、記憶摘要與索引都已建立。','muted'))
  if(need.length)init.append(row(btn('建立缺少的檔案',()=>app.run(()=>commit(app,n=>{const x={...n};for(const [p,t] of need)if(x[p]==null)x[p]=t;return x},{reason:'建立升級檔案',message:'已建立缺少的檔案。'})))))
  root.append(init)
  const info=card('資料存放方式')
  info.append(el('p','筆記、單篇修改時間和修改歷史都存在同一份私人資料裡（系統紀錄是 '+C.META+'）。這次升級沒有更動資料庫結構。','muted'),
    el('p','一次涉及日誌、記憶和索引的變更會一起保存；其他裝置先存檔時，會讀取最新版再套用一次，不會把舊資料整包寫回。','muted'))
  root.append(info)
}
