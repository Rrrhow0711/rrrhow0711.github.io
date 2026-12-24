// Pure Vault logic: no DOM, no network, no private data. Unit-tested in tests/vault.
export const LIMITS={count:600,bytes:4*1024*1024}
export const META='99-System/vault-meta.md'
const enc=new TextEncoder()
export const size=s=>enc.encode(typeof s==='string'?s:JSON.stringify(s)).length
export const hash=s=>{let h=0x811c9dc5;for(const c of s){h^=c.codePointAt(0);h=Math.imul(h,0x01000193)>>>0}return h.toString(16).padStart(8,'0')}
const norm=s=>s.toLowerCase().replace(/[\s\p{P}\p{S}]+/gu,'')

// ---------- dates (Taiwan) ----------
export function taipeiDate(d=new Date()){
  return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'}).format(d)
}
export function addDays(ymd,n){
  const [y,m,d]=ymd.split('-').map(Number)
  return new Date(Date.UTC(y,m-1,d+n)).toISOString().slice(0,10)
}
export const journalPath=ymd=>'04-Journal/'+ymd+'.md'
export const isJournal=p=>/^04-Journal\/\d{4}-\d{2}-\d{2}\.md$/.test(p)

// ---------- generic markdown helpers ----------
export function titleOf(path,text){
  const body=splitFront(text||'').body
  return body.match(/^#\s+(.+)$/m)?.[1].trim()||path.split('/').at(-1).replace(/\.md$/i,'')
}
export function splitFront(text){
  const m=text.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/)
  if(!m)return {data:{},body:text,front:''}
  const data={}
  for(const line of m[1].split(/\r?\n/)){
    const kv=line.match(/^([\p{L}_][\p{L}\p{N}_-]*)\s*:\s*(.*)$/u)
    if(kv)data[kv[1].toLowerCase()]=kv[2].trim().replace(/^(["'])(.*)\1$/,'$2')
  }
  return {data,body:text.slice(m[0].length),front:m[0]}
}
const eolOf=t=>t.includes('\r\n')?'\r\n':'\n'
export function safeName(s,max=40){
  const out=s.replace(/[\u0000-\u001f\\/:*?"<>|#[\]]+/g,'-').replace(/\s+/g,' ').trim().slice(0,max).replace(/^[.\-\s]+|[.\-\s]+$/g,'')
  return out||'未命名'
}
export function uniquePath(notes,path){
  if(!Object.hasOwn(notes,path))return path
  for(let i=2;;i++){const p=path.replace(/\.md$/i,'-'+i+'.md');if(!Object.hasOwn(notes,p))return p}
}
// Relative link from one note to another, e.g. ../06-Memory/a.md
export function relLink(from,to){
  const a=from.split('/').slice(0,-1),b=to.split('/')
  let i=0;while(i<a.length&&i<b.length-1&&a[i]===b[i])i++
  return [...a.slice(i).map(()=>'..'),...b.slice(i)].map(s=>encodeURI(s).replace(/[()]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase())).join('/')
}
export function resolveLink(from,target,notes){
  if(/^[a-z]+:/i.test(target))return null
  const path=from.split('/').slice(0,-1)
  for(const s of target.split('#')[0].split('/')){
    if(s==='..')path.pop()
    else if(s&&s!=='.')path.push(s)
  }
  let dest=path.join('/')
  try{dest=decodeURIComponent(dest)}catch{}
  return dest
}
export function resolveWiki(name,notes){
  const n=name.split('|')[0].split('#')[0].trim()
  if(!n)return null
  const want=/\.md$/i.test(n)?n:n+'.md'
  if(Object.hasOwn(notes,want))return want
  const stem=want.split('/').at(-1).toLowerCase()
  return Object.keys(notes).find(p=>p.split('/').at(-1).toLowerCase()===stem)||null
}
export function linksOf(path,text){
  const out=[]
  for(const m of text.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g))
    if(/\.md(#.*)?$/i.test(m[2])&&!/^[a-z]+:/i.test(m[2]))out.push({kind:'md',target:m[2],label:m[1]})
  for(const m of text.matchAll(/\[\[([^\]]+)\]\]/g))out.push({kind:'wiki',target:m[1],label:m[1]})
  return out
}
export function linkTarget(from,link,notes){
  return link.kind==='wiki'?resolveWiki(link.target,notes):resolveLink(from,link.target,notes)
}

// Insert lines at the end of a section (found by test on its heading text), or add the section.
export function appendUnder(text,test,heading,lines){
  if(!lines.length)return text
  const eol=eolOf(text||'\n'),rows=(text||'').split(eol)
  let start=-1,level=0
  for(let i=0;i<rows.length;i++){
    const h=rows[i].match(/^(#{2,6})\s+(.*)$/)
    if(h&&test(h[2].trim())){start=i;level=h[1].length;break}
  }
  if(start<0){
    while(rows.length&&!rows.at(-1).trim())rows.pop()
    if(rows.length)rows.push('')
    rows.push('## '+heading,...lines,'')
    return rows.join(eol)
  }
  let end=rows.length
  for(let i=start+1;i<rows.length;i++){
    const h=rows[i].match(/^(#{1,6})\s/)
    if(h&&h[1].length<=level){end=i;break}
  }
  let at=start+1
  for(let i=start+1;i<end;i++)if(rows[i].trim())at=i+1
  rows.splice(at,0,...lines)
  return rows.join(eol)
}

// ---------- A. daily journal ----------
const SECTIONS=[
  ['todo',/待辦|未完成|todo|明天|明日|下一步|next/i],
  ['done',/完成|done|已做/i],
  ['highlight',/重點|摘要|今日|focus|highlight/i],
  ['hard',/困難|問題|卡關|阻礙|challenge|blocker/i],
  ['decision',/決策|決定|decision/i],
  ['mood',/心情|mood|morale/i],
  ['digest',/對話整理/],
]
export const JOURNAL_LABEL={highlight:'今日重點',done:'完成事項',todo:'待辦',hard:'困難',decision:'重要決策',mood:'心情',digest:'對話整理'}
export function sectionOf(heading){
  for(const [k,re] of SECTIONS)if(re.test(heading))return k
  return 'other'
}
const MOOD_LINE=/^\s*(?:[-*+]\s+)?(?:心情|mood)\s*[:：]\s*(.*)$/i
const moodValue=v=>{const m=String(v??'').trim().match(/^([1-5])(?:\s*\/\s*5)?(?:\s*分)?$/);return m?Number(m[1]):null}
export function parseJournal(text=''){
  const {data,body}=splitFront(text)
  const out={title:'',highlight:[],done:[],todo:[],hard:[],decision:[],digest:[],other:[],
    mood:moodValue(data.mood),focus:data.focus||'',morale:data.morale||'',challenge:data.challenge||''}
  let sec='other',fence=false
  for(const raw of body.split(/\r?\n/)){
    if(raw.trim().startsWith('```')){fence=!fence;continue}
    if(fence)continue
    const h=raw.match(/^(#{1,6})\s+(.*)$/)
    if(h){
      if(h[1].length===1&&!out.title)out.title=h[2].trim()
      else sec=sectionOf(h[2])
      continue
    }
    const line=raw.trim()
    if(!line||line.startsWith('<!--')||line==='---'||/^(?:[-*+]|\d+[.)])$/.test(line))continue
    const mood=raw.match(MOOD_LINE)
    if(mood){if(out.mood==null)out.mood=moodValue(mood[1]);continue}
    if(sec==='mood')continue
    const item=raw.match(/^\s*(?:[-*+]|\d+[.)])\s+(?:\[([ xX])\]\s+)?(.*\S)\s*$/)
    if(item){
      const text=item[2]
      if(/^\[[ xX]\]$/.test(text))continue
      if(item[1])out[item[1]===' '?'todo':'done'].push(text)
      else out[sec].push(text)
    }else if(!/^\[[ xX]\]$/.test(line.replace(/^[-*+]\s*/,'')))out[sec].push(line)
  }
  return out
}
export function journalSkeleton(ymd){return '# '+ymd+' 每日日誌\n'}
export function addJournalItem(text,ymd,key,value){
  const v=value.replace(/\s+/g,' ').trim()
  if(!v)return text
  const line=key==='todo'?'- [ ] '+v:key==='done'?'- [x] '+v:'- '+v
  return appendUnder(text||journalSkeleton(ymd),h=>sectionOf(h)===key,JOURNAL_LABEL[key],[line])
}
// Mood is only ever set by the user. null clears it; nothing is guessed.
export function setMood(text,ymd,mood){
  if(mood!=null&&!(Number.isInteger(mood)&&mood>=1&&mood<=5))throw Error('心情請填 1 到 5 分。')
  const val=mood==null?'':mood+'/5'
  const {data,front}=splitFront(text||'')
  if(front&&'mood' in data){
    return front.replace(/^(mood\s*:).*$/mi,'$1 '+(mood??''))+(text.slice(front.length))
  }
  const eol=eolOf(text||'\n'),rows=(text||'').split(eol)
  const i=rows.findIndex(r=>MOOD_LINE.test(r))
  if(i>=0){
    const prefix=rows[i].match(/^(\s*(?:[-*+]\s+)?)/)[1]
    rows[i]=prefix+'心情：'+val
    return rows.join(eol)
  }
  if(mood==null)return text
  return appendUnder(text||journalSkeleton(ymd),h=>sectionOf(h)==='mood','心情',['- 心情：'+val])
}

// ---------- metadata: per-note times, history, digest log ----------
export function emptyMeta(){return {version:1,times:{},history:[],digest:{}}}
export function readMeta(notes){
  const t=notes[META]
  if(t==null)return {ok:true,meta:emptyMeta()}
  try{
    const v=JSON.parse(t.match(/```json\r?\n([\s\S]*?)\r?\n```/)[1])
    if(!v||typeof v!=='object')throw 0
    return {ok:true,meta:{version:1,
      times:v.times&&typeof v.times==='object'?v.times:{},
      history:Array.isArray(v.history)?v.history.filter(h=>h&&typeof h.path==='string'&&typeof h.text==='string'):[],
      digest:v.digest&&typeof v.digest==='object'?v.digest:{}}}
  }catch{return {ok:false,meta:null}}
}
export function writeMeta(meta){
  return '# Vault 系統紀錄\n\n此檔由 AI Vault 自動維護，記錄每篇筆記最後修改時間、修改歷史與對話整理紀錄。請勿手動修改下方內容；要查看請到「知識庫檢查」或「設定與備份」。\n\n```json\n'+JSON.stringify(meta)+'\n```\n'
}
export const COALESCE_MS=10*60*1000
// Stamp changed notes with a time and keep the version they replaced.
export function stamp(prev,next,reason='編輯',now=new Date()){
  const changed=[...new Set([...Object.keys(prev),...Object.keys(next)])].filter(p=>p!==META&&prev[p]!==next[p])
  if(!changed.length)return {notes:next,changed,ok:true}
  const r=readMeta(next)
  if(!r.ok)return {notes:next,changed,ok:false}
  const meta=r.meta,iso=now.toISOString()
  for(const p of changed){
    if(Object.hasOwn(next,p))meta.times[p]=iso;else delete meta.times[p]
    if(prev[p]==null)continue
    const last=meta.history.findLast(h=>h.path===p)
    if(last&&last.text===prev[p])continue
    if(reason!=='還原'&&last&&now-new Date(last.at)<COALESCE_MS)continue
    meta.history.push({path:p,at:iso,reason,text:prev[p]})
  }
  return {notes:{...next,[META]:writeMeta(meta)},changed,ok:true}
}
export function usage(notes){
  const r=readMeta(notes)
  return {count:Object.keys(notes).length,bytes:size(notes),
    history:r.ok?size(r.meta.history):0,historyCount:r.ok?r.meta.history.length:0,metaOk:r.ok}
}
export function recentNotes(notes,n=6){
  const r=readMeta(notes),times=r.ok?r.meta.times:{}
  const known=Object.keys(notes).filter(p=>p!==META&&times[p]).sort((a,b)=>times[b].localeCompare(times[a]))
  return {items:known.slice(0,n).map(p=>({path:p,at:times[p]})),unknown:Object.keys(notes).filter(p=>p!==META&&!times[p]).length}
}

// ---------- conflict merge ----------
export function merge3(base,mine,theirs){
  const out={},conflicts=[]
  for(const p of new Set([...Object.keys(base),...Object.keys(mine),...Object.keys(theirs)])){
    if(p===META)continue
    const b=base[p],m=mine[p],t=theirs[p]
    const v=m===t?m:m===b?t:t===b?m:(conflicts.push(p),t)
    if(v!=null)out[p]=v
  }
  const rm=readMeta(mine),rt=readMeta(theirs)
  if(rm.ok&&rt.ok){
    const meta=rt.meta
    for(const [p,at] of Object.entries(rm.meta.times))if(!meta.times[p]||meta.times[p]<at)meta.times[p]=at
    const seen=new Set(meta.history.map(h=>h.path+'\u0000'+h.at))
    for(const h of rm.meta.history)if(!seen.has(h.path+'\u0000'+h.at))meta.history.push(h)
    meta.history.sort((a,b)=>a.at.localeCompare(b.at))
    Object.assign(meta.digest,rm.meta.digest,rt.meta.digest)
    if(mine[META]!=null||theirs[META]!=null)out[META]=writeMeta(meta)
  }else if(theirs[META]!=null)out[META]=theirs[META]
  return {merged:out,conflicts}
}

// ---------- line diff (for history preview) ----------
export function diffLines(a,b){
  const x=a.split(/\r?\n/),y=b.split(/\r?\n/)
  if(x.length*y.length>4e6)return [...x.map(t=>({op:'-',t})),...y.map(t=>({op:'+',t}))]
  const n=x.length,m=y.length,L=Array.from({length:n+1},()=>new Uint32Array(m+1))
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=x[i]===y[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1])
  const out=[];let i=0,j=0
  while(i<n&&j<m){
    if(x[i]===y[j]){out.push({op:' ',t:x[i]});i++;j++}
    else if(L[i+1][j]>=L[i][j+1])out.push({op:'-',t:x[i++]})
    else out.push({op:'+',t:y[j++]})
  }
  while(i<n)out.push({op:'-',t:x[i++]})
  while(j<m)out.push({op:'+',t:y[j++]})
  return out
}

// ---------- B. persona ----------
export const PERSONA='01-Context/agent-persona.md'
export const DECISION='01-Context/decision-style.md'
export const PREFERENCES='01-Context/Preferences.md'
export const PERSONA_TEMPLATE=`# Q 寶設定

Q 寶是我的個人 AI 助理。這份是人格與工作方式；個人偏好放在 [Preferences](Preferences.md)，這裡不重複。

## 語言與語氣
- 使用繁體中文與台灣用語。
- 回答直接、自然、務實，不刻意迎合。

## 查證原則
- 重要資訊交叉查證。
- 清楚標示「實測」「建議」「待確認」。

## 工作情境
- 熟悉 IT／MIS 工作情境。
- 排查時先問影響範圍與錯誤訊息，再給步驟。

## 讀取順序
1. [HOME](../HOME.md)
2. 本檔與 [決策風格](decision-style.md)
3. [長期記憶摘要](memory-summary.md)
4. 依任務再讀 [記憶索引](../06-Memory/index.md) 與相關筆記，不一次載入整個 Vault。
`
export const DECISION_TEMPLATE=`# 決策風格

尚待本人確認。以下先留白，確認後再填寫，Q 寶不自行推測。

## 價值觀
- 

## 決策習慣
- 

## 風險取捨
- 

## 不確定時的做法
- 
`

// ---------- C. long-term memory ----------
export const SUMMARY='01-Context/memory-summary.md'
export const MEMORY_INDEX='06-Memory/index.md'
export const MEMORY_TYPES={focus:'當前焦點',reminder:'重要提醒',decision:'重要決策',lesson:'教訓'}
export const SUMMARY_TEMPLATE=`# 長期記憶摘要

AI 讀取順序：先看 [HOME](../HOME.md)、[Q 寶設定](agent-persona.md)、[決策風格](decision-style.md)、本摘要，再依任務讀 [記憶索引](../06-Memory/index.md) 列出的文件。

## 當前焦點

## 重要提醒

## 重要決策

## 教訓

## 已完成提醒

## 已停止專案（保留歷史）
`
export const INDEX_TEMPLATE=`# 記憶索引

詳細紀錄依主題與日期分檔。摘要見 [長期記憶摘要](../01-Context/memory-summary.md)。
`
export function addMemory(notes,{type,title,content='',topic='一般',source='',reason='',status='',link='',date}){
  if(!MEMORY_TYPES[type])throw Error('請選擇記憶類型。')
  const t=title.replace(/\s+/g,' ').trim()
  if(!t)throw Error('請輸入標題。')
  const tp=safeName(topic||'一般',20)
  const path=uniquePath(notes,'06-Memory/'+tp+'/'+date+'-'+safeName(t)+'.md')
  const st=status||(type==='reminder'?'進行中':'有效')
  const body=['# '+t,'','- 類型：'+MEMORY_TYPES[type],'- 日期：'+date,'- 主題：'+tp,'- 狀態：'+st,
    '- 來源：'+(source.trim()||'未填'),'- 理由：'+(reason.trim()||'未填'),
    '- 回查：'+(link.trim()?(/\.md$/i.test(link.trim())?'['+link.trim()+']('+relLink(path,link.trim())+')':link.trim()):'未填'),
    '','## 內容',content.trim()||'（無）',''].join('\n')
  const next={...notes,[path]:body}
  next[SUMMARY]=appendUnder(next[SUMMARY]??SUMMARY_TEMPLATE,h=>h.startsWith(MEMORY_TYPES[type]),MEMORY_TYPES[type],
    ['- ['+t+']('+relLink(SUMMARY,path)+')（'+date+'）'])
  next[MEMORY_INDEX]=appendUnder(next[MEMORY_INDEX]??INDEX_TEMPLATE,h=>h===tp,tp,
    ['- '+date+' · '+MEMORY_TYPES[type]+' · ['+t+']('+relLink(MEMORY_INDEX,path)+')'])
  return {notes:next,path}
}
export function summaryItems(text,type){
  const rows=(text||'').split(/\r?\n/),out=[]
  let on=false
  for(const r of rows){
    const h=r.match(/^#{2,6}\s+(.*)$/)
    if(h){on=h[1].trim().startsWith(type);continue}
    if(on&&/^\s*[-*]\s+\S/.test(r))out.push(r)
  }
  return out
}
// Move a finished reminder out of 重要提醒 and mark its detail note done.
export function completeReminder(notes,line,date){
  const text=notes[SUMMARY]
  if(!text||!text.split(/\r?\n/).includes(line))throw Error('找不到這則提醒，請先同步。')
  const eol=eolOf(text),rows=text.split(eol)
  rows.splice(rows.indexOf(line),1)
  const next={...notes,[SUMMARY]:appendUnder(rows.join(eol),h=>h.startsWith('已完成提醒'),'已完成提醒',[line.replace(/^(\s*[-*]\s+)/,'$1✓ ')+'　完成於 '+date])}
  const target=line.match(/\]\(([^)]+)\)/)?.[1]
  const p=target&&resolveLink(SUMMARY,target,notes)
  if(p&&Object.hasOwn(notes,p))next[p]=notes[p].replace(/^(\s*-\s*狀態：).*$/m,'$1已完成（'+date+'）')
  return next
}

// ---------- D. MIS knowledge base ----------
export const MIS_DIR='03-Knowledge/MIS/'
export const MIS_MANUAL='03-Knowledge/MIS-Troubleshooting.md'
export const MIS_CATEGORIES=['Windows','AD／Server','網路','Outlook','Excel','AutoCAD','BricsCAD','SketchUp','Enscape','硬體','印表機','其他']
export const MIS_STATUS=['待排查','已緩解','已解決']
export const MIS_SHORT=[['date','日期'],['category','分類'],['status','狀態'],['software','軟體及版本'],['impact','影響範圍'],['code','錯誤代碼'],['source','來源']]
export const MIS_LONG=[['symptom','故障現象'],['process','排查過程'],['commands','使用指令'],['cause','根因'],['fix','處置'],['result','實測結果'],['notes','注意事項']]
export function misWarnings(e){
  const w=[]
  if(!e.title?.trim())w.push('請輸入問題標題。')
  if(!MIS_CATEGORIES.includes(e.category))w.push('請選擇分類。')
  if(!MIS_STATUS.includes(e.status))w.push('請選擇狀態。')
  if(e.status==='已解決'&&!e.cause?.trim())w.push('標為「已解決」需要填寫根因；暫時恢復請選「已緩解」。')
  return w
}
export function buildMis(e){
  const rows=['# '+e.title.trim(),'']
  for(const [k,l] of MIS_SHORT)rows.push('- '+l+'：'+(String(e[k]??'').replace(/\s+/g,' ').trim()||'未填'))
  for(const [k,l] of MIS_LONG){
    const v=String(e[k]??'').trim()
    rows.push('','## '+l)
    rows.push(k==='commands'&&v?'```text\n'+v.replace(/```/g,'ʼʼʼ')+'\n```':v||'未填')
  }
  rows.push('','## 進度紀錄','- '+e.date+'：建立紀錄（'+e.status+'）','')
  return rows.join('\n')
}
export function parseMis(path,text){
  const e={path,title:titleOf(path,text)}
  for(const [k,l] of MIS_SHORT){
    const m=text.match(new RegExp('^\\s*[-*]\\s*'+l+'\\s*[:：]\\s*(.*)$','m'))
    e[k]=m&&m[1].trim()!=='未填'?m[1].trim():''
  }
  for(const [k,l] of [...MIS_LONG,['progress','進度紀錄']]){
    const m=text.match(new RegExp('^#{2,6}\\s*'+l+'\\s*\\r?\\n([\\s\\S]*?)(?=^#{1,6}\\s|(?![\\s\\S]))','m'))
    let v=m?m[1].trim():''
    if(k==='commands')v=v.replace(/^```\w*\r?\n?|\r?\n?```$/g,'')
    e[k]=v==='未填'?'':v
  }
  return e
}
export function misEntries(notes){
  return Object.keys(notes).filter(p=>p.startsWith(MIS_DIR)&&/\.md$/i.test(p)).map(p=>parseMis(p,notes[p]))
}
const grams=s=>{const t=norm(s),g=new Set();for(let i=0;i<t.length-1;i++)g.add(t.slice(i,i+2));return g}
export function similarity(a,b){
  const x=grams(a),y=grams(b);if(!x.size||!y.size)return norm(a)===norm(b)?1:0
  let n=0;for(const g of x)if(y.has(g))n++
  return 2*n/(x.size+y.size)
}
export function findSimilarMis(notes,e){
  return misEntries(notes).filter(o=>(e.code?.trim()&&o.code&&norm(o.code)===norm(e.code))||
    (o.category===e.category&&similarity(o.title,e.title)>=0.6))
}
export function addMis(notes,e){
  const w=misWarnings(e);if(w.length)throw Error(w.join(' '))
  const path=uniquePath(notes,MIS_DIR+e.date+'-'+safeName(e.title)+'.md')
  return {notes:{...notes,[path]:buildMis(e)},path}
}
export function misProgress(notes,path,date,text,status){
  if(!Object.hasOwn(notes,path))throw Error('找不到這筆案例。')
  const v=text.replace(/\s+/g,' ').trim()
  if(!v&&!status)throw Error('請輸入進度內容。')
  let body=notes[path]
  const old=parseMis(path,body)
  if(status&&status!==old.status){
    if(status==='已解決'&&!old.cause)throw Error('標為「已解決」前請先在案例中填寫根因。')
    body=/^\s*[-*]\s*狀態\s*[:：]/m.test(body)?body.replace(/^(\s*[-*]\s*狀態\s*[:：]\s*).*$/m,'$1'+status):body
  }
  body=appendUnder(body,h=>h==='進度紀錄','進度紀錄',['- '+date+'：'+(v||'更新狀態')+(status&&status!==old.status?'（'+old.status+' → '+status+'）':'')])
  return {...notes,[path]:body}
}
export function searchText(q,text){
  const terms=q.toLowerCase().trim().split(/\s+/).filter(Boolean)
  const t=text.toLowerCase()
  return terms.every(x=>t.includes(x))
}

// ---------- projects ----------
export const PROJECT_DIR='02-Projects/'
export function projectStatus(text){
  return text.match(/^\s*(?:[-*]\s*)?狀態\s*[:：]\s*(.+)$/m)?.[1].trim()||''
}
export function addProjectProgress(notes,path,date,text,source=''){
  if(!Object.hasOwn(notes,path))throw Error('找不到這個專案。')
  const v=text.replace(/\s+/g,' ').trim()
  if(!v)throw Error('請輸入進度內容。')
  return {...notes,[path]:appendUnder(notes[path],h=>/進度/.test(h),'進度更新',['- '+date+'：'+v+(source?'（來源：'+source+'）':'')])}
}

// ---------- E. conversation digest ----------
const SPEAKER=/^\s*(?:\*\*)?(?:user|you|me|chatgpt|assistant|claude|gpt|ai|我|你|使用者|助理)(?:\*\*)?\s*[:：]\s*/i
const SENSITIVE=/密碼|password|passwd|token|權杖|金鑰|api[\s_-]?key|secret|序號|serial|身分證|身份證|信用卡|帳密|\b\d{1,3}(?:\.\d{1,3}){3}\b|[\w.+-]+@[\w-]+\.[\w.]+|\\\\[\w.-]+\\|-----BEGIN/i
const CHATTER=/^(?:謝謝|感謝|好的|好喔|ok|okay|哈哈+|嗨|你好|早安|晚安|thanks|thank you|讚|收到)[!！。.~～\s]*$/i
export const DIGEST_KINDS={journal:'日誌',todo:'待辦',knowledge:'知識庫',decision:'記憶・決策',project:'專案進度',skip:'略過'}
export function classify(text){
  if(/待辦|todo|要記得|記得要|下次|之後要|明天要|^\[ \]/i.test(text))return 'todo'
  if(/決定|決策|定案|改用|採用|選擇了|拍板/.test(text))return 'decision'
  if(/實測|測試|錯誤|error|指令|設定|修好|解決|根因|原因是|版本|驅動|cmd|powershell|regedit|登錄檔|bios|gpo|dns|dhcp/i.test(text))return 'knowledge'
  if(/進度|專案|里程碑|上線|交付/.test(text))return 'project'
  return 'journal'
}
export const digestId=text=>hash(norm(text))
export function parseDigest(input,notes={}){
  const r=readMeta(notes),seen=r.ok?r.meta.digest:{}
  const items=[],ids=new Set()
  let fence=false
  for(const raw of input.split(/\r?\n/)){
    if(raw.trim().startsWith('```')){fence=!fence;continue}
    if(fence)continue
    let t=raw.replace(SPEAKER,'').replace(/^\s*(?:[-*+•]|\d+[.)、])\s+/,'').replace(/^\[[ xX]\]\s*/,'').trim()
    if(!t||/^#{1,6}\s/.test(raw.trim())||t.length<4)continue
    let truncated=false
    if([...t].length>280){t=[...t].slice(0,280).join('')+'…';truncated=true}
    const id=digestId(t)
    if(ids.has(id))continue
    ids.add(id)
    const sensitive=SENSITIVE.test(t),chatter=CHATTER.test(t),done=Object.hasOwn(seen,id)
    items.push({id,text:t,kind:chatter?'skip':classify(t),include:!sensitive&&!chatter&&!done,sensitive,done,truncated})
  }
  return items
}
export const HOME='HOME.md'
export function updateHome(notes,date){
  if(!Object.hasOwn(notes,HOME))return notes
  const lines=['- 最新日誌：['+date+']('+journalPath(date)+')','- [長期記憶摘要]('+SUMMARY+')','- [記憶索引]('+MEMORY_INDEX+')','- [Q 寶設定]('+PERSONA+')','- [MIS 故障案例]('+MIS_DIR+')']
  let text=notes[HOME]
  if(/^##\s+AI Vault 索引\s*$/m.test(text)){
    text=text.replace(/^(\s*-\s*最新日誌：).*$/m,'$1['+date+']('+journalPath(date)+')')
    if(!/最新日誌：/.test(text))text=appendUnder(text,h=>h==='AI Vault 索引','AI Vault 索引',[lines[0]])
  }else text=appendUnder(text,h=>h==='AI Vault 索引','AI Vault 索引',lines)
  return text===notes[HOME]?notes:{...notes,[HOME]:text}
}
export const KNOWLEDGE_LOG='03-Knowledge/對話經驗.md'
// Apply chosen digest items in one change set. Already-recorded items are skipped.
export function applyDigest(notes,{date,source,items,project=''}){
  const r=readMeta(notes)
  if(!r.ok)throw Error('系統紀錄無法讀取，為避免重複收錄，暫停對話整理。請先下載備份。')
  const meta=r.meta,src=source.replace(/\s+/g,' ').trim()||'手動貼入'
  let next={...notes},added=0
  const jp=journalPath(date)
  const pick=items.filter(i=>i.include&&i.kind!=='skip'&&!Object.hasOwn(meta.digest,i.id))
  for(const i of pick){
    const tag='（來源：'+src+'）'
    if(i.kind==='todo')next[jp]=addJournalItem(next[jp],date,'todo',i.text)
    else if(i.kind==='knowledge'){
      next[KNOWLEDGE_LOG]=appendUnder(next[KNOWLEDGE_LOG]??'# 對話經驗\n\n從對話整理出的技術經驗。完整案例請建立到 [MIS 故障案例](MIS/)。\n',h=>h===date,date,['- '+i.text+tag])
      next[jp]=appendUnder(next[jp]||journalSkeleton(date),h=>sectionOf(h)==='digest','對話整理',['- 技術經驗：'+i.text.slice(0,60)+(i.text.length>60?'…':'')+'（見 ['+'對話經驗'+']('+relLink(jp,KNOWLEDGE_LOG)+')）'])
    }else if(i.kind==='decision'){
      const res=addMemory(next,{type:'decision',title:i.text.slice(0,30),content:i.text,source:src,reason:'對話整理',date,topic:'對話整理'})
      next=res.notes
      next[jp]=appendUnder(next[jp]||journalSkeleton(date),h=>sectionOf(h)==='digest','對話整理',['- 決策：['+i.text.slice(0,30)+']('+relLink(jp,res.path)+')'])
    }else if(i.kind==='project'&&project&&Object.hasOwn(next,project))next=addProjectProgress(next,project,date,i.text,src)
    else next[jp]=appendUnder(next[jp]||journalSkeleton(date),h=>sectionOf(h)==='digest','對話整理',['- '+i.text+tag])
    meta.digest[i.id]=date
    added++
  }
  if(!added)return {notes,added:0}
  next=updateHome(next,date)
  next[META]=writeMeta(meta)
  return {notes:next,added}
}

// ---------- F. maintenance ----------
export function checkVault(notes,now=new Date()){
  const paths=Object.keys(notes).filter(p=>p!==META)
  const r=readMeta(notes),times=r.ok?r.meta.times:{}
  const out={duplicates:[],broken:[],stale:[],orphans:[]}
  const byTitle=new Map(),byBody=new Map()
  for(const p of paths){
    const t=norm(titleOf(p,notes[p])),b=hash(notes[p].trim())
    if(t)byTitle.set(t,[...(byTitle.get(t)||[]),p])
    if(notes[p].trim())byBody.set(b,[...(byBody.get(b)||[]),p])
  }
  const seen=new Set()
  for(const [kind,map] of [['內容完全相同',byBody],['標題相同',byTitle]])
    for(const g of map.values()){
      const key=g.slice().sort().join('\n')
      if(g.length>1&&!seen.has(key)){seen.add(key);out.duplicates.push({paths:g,reason:kind,advice:'比較後決定合併或保留，不會自動刪除。'})}
    }
  const inbound=new Map(paths.map(p=>[p,0]))
  for(const p of paths)for(const l of linksOf(p,notes[p])){
    const t=linkTarget(p,l,notes)
    if(t&&Object.hasOwn(notes,t)){if(t!==p)inbound.set(t,(inbound.get(t)||0)+1)}
    else if(!(l.kind==='md'&&/\/$/.test(l.target)))out.broken.push({path:p,target:l.target,reason:'連結指向不存在的筆記',advice:'修正路徑或補建該筆記。'})
  }
  const old=new Date(now-180*864e5).toISOString()
  for(const p of paths){
    const why=[]
    if(/已停止|停止開發|已棄用|deprecated|obsolete|已過期|不再使用/i.test(notes[p]))why.push('內容提到已停止或過期')
    if(times[p]&&times[p]<old)why.push('超過 180 天未更新')
    if(why.length)out.stale.push({path:p,reason:why.join('、'),advice:'確認是否仍正確；已停止的專案可保留歷史並標註狀態。'})
  }
  for(const p of paths){
    if(inbound.get(p)||p==='HOME.md'||isJournal(p)||/^(?:AGENTS|README)\.md$/.test(p)||p.startsWith('05-Templates/'))continue
    out.orphans.push({path:p,reason:'沒有其他筆記連到它',advice:'可加到 HOME、資料夾索引或相關筆記。'})
  }
  return out
}
