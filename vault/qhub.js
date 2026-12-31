// QHub private task board. Uses Vault's authenticated save/sync, never model APIs.
export const PREFIX='02-Projects/QHub/Jobs/'
export const AGENTS=[
  {id:'duet',name:'Claude Duet',role:'分析與實作',icon:'D'},
  {id:'muse',name:'Meta Muse',role:'研究與核對',icon:'M'},
  {id:'qbao',name:'Q 寶 Dot',role:'彙整與回報',icon:'Q'}
]
const STATES={pending:'待派發',running:'已交接・待結果',blocked:'待授權／阻擋',done:'結果已回填'}
const MAX_TITLE=100,MAX_BRIEF=4000,MAX_RESULT=6000
const validDate=s=>typeof s==='string'&&Number.isFinite(Date.parse(s))
const idPattern=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/
export const jobPath=id=>PREFIX+id+'.md'
export function validateJob(j){
  if(!j||j.version!==1||!idPattern.test(j.id)||typeof j.title!=='string'||!j.title.trim()||j.title.length>MAX_TITLE||
    typeof j.brief!=='string'||!j.brief.trim()||j.brief.length>MAX_BRIEF||!validDate(j.createdAt)||
    !validDate(j.updatedAt)||typeof j.cancelled!=='boolean'||!Array.isArray(j.stages)||j.stages.length!==3)return false
  return j.stages.every((s,i)=>s.agent===AGENTS[i].id&&Object.hasOwn(STATES,s.state)&&typeof s.result==='string'&&
    s.result.length<=MAX_RESULT&&(s.state!=='done'||s.result.trim())&&validDate(s.updatedAt)&&
    (i===0||s.state==='pending'||j.stages[i-1].state==='done'))
}
export function encodeJob(j){
  if(!validateJob(j))throw Error('任務資料格式有誤。')
  return '# QHub 任務紀錄\n\n```json\n'+JSON.stringify(j,null,2)+'\n```\n'
}
export function decodeJob(path,body){
  if(!path.startsWith(PREFIX)||typeof body!=='string'||body.length>50000)return null
  try{
    const m=body.match(/^# QHub 任務紀錄\n\n```json\n([\s\S]*)\n```\n?$/)
    if(!m)return null
    const j=JSON.parse(m[1])
    return validateJob(j)&&jobPath(j.id)===path?j:null
  }catch{return null}
}
export function listJobs(notes){
  return Object.entries(notes).map(([p,t])=>decodeJob(p,t)).filter(Boolean).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt))
}
export function newJob(title,brief,id=crypto.randomUUID(),at=new Date().toISOString()){
  const j={version:1,id,title:title.trim(),brief:brief.trim(),createdAt:at,updatedAt:at,cancelled:false,
    stages:AGENTS.map(a=>({agent:a.id,state:'pending',result:'',updatedAt:at}))}
  if(!validateJob(j))throw Error('請填寫任務名稱與內容，並確認字數。')
  return j
}
export function updateStage(job,index,state,result,at=new Date().toISOString()){
  if(!validateJob(job)||job.cancelled||!Number.isInteger(index)||index<0||index>2||!Object.hasOwn(STATES,state))throw Error('這個任務無法變更。')
  if(index>0&&job.stages[index-1].state!=='done')throw Error('請先完成上一個助手的結果回填。')
  if(job.stages.slice(index+1).some(s=>s.state!=='pending'))throw Error('後續助手已接手，請保留前一階段的紀錄。')
  const next={...job,updatedAt:at,stages:job.stages.map((s,i)=>i===index?{...s,state,result:result.trim(),updatedAt:at}:s)}
  if(!validateJob(next))throw Error('完成狀態必須附上結果，最多 6000 字。')
  return next
}
export function handoff(job,index){
  if(!validateJob(job)||job.cancelled||index<0||index>2||(index>0&&job.stages[index-1].state!=='done'))throw Error('上一個階段尚未完成。')
  const before=job.stages.slice(0,index).map((s,i)=>AGENTS[i].name+' 的結果：\n'+s.result).join('\n\n')
  return ['QHub 協作任務 '+job.id,'任務：'+job.title,'你是 '+AGENTS[index].name+'，負責'+AGENTS[index].role+'。','使用者需求：\n'+job.brief,before,'只完成你負責的部分，列出結果、所用來源與不能確認的事項。不要自行更動權限或執行使用者未授權的外部操作。\n完成後將結果回填至 QHub。'].filter(Boolean).join('\n\n')
}
const el=(tag,txt='',cls='')=>{const n=document.createElement(tag);n.textContent=txt;n.className=cls;return n}
const button=(label,fn,cls='')=>{const b=el('button',label,cls);b.type='button';b.onclick=fn;return b}
const card=(title)=>{const d=el('section','','card qhub-card');d.append(el('h2',title));return d}
const field=(label,input)=>{const d=el('label','','qhub-field');d.append(el('span',label),input);return d}
const time=t=>new Date(t).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})
let selected=null
export function qhubView(root,app){
  const wrap=el('div','','qhub')
  const top=el('div','','viewhead')
  const title=el('div');title.append(el('h1','QHub · AI 關係圖'),el('p','一個任務，三個助手，共用交接紀錄。','sub'))
  top.append(title,button('同步狀態',()=>app.sync()));wrap.append(top)
  const banner=el('section','','card qhub-banner')
  banner.append(el('b','目前：半自動協作'),el('p','Q 寶已驗證雲端排程讀寫；Duet、Muse 的回寫測試也有結果。此版會保存任務與進度，交接仍需手動送出或經專門排程驗證；不會假裝助手已被呼叫。'))
  wrap.append(banner)
  if(!app.cloud){
    wrap.append(el('p','請登入私人雲端後建立任務。此頁不將任務或結果寫入公開網站。','muted'))
    root.append(wrap);return
  }
  const jobs=listJobs(app.notes)
  const stats=el('div','','qhub-stats')
  for(const [l,n] of [['任務總數',jobs.length],['處理中',jobs.filter(j=>!j.cancelled&&j.stages.some(s=>s.state!=='done')).length],['已完成',jobs.filter(j=>!j.cancelled&&j.stages.every(s=>s.state==='done')).length]]){
    const d=el('div','','tile');d.append(el('small',l),el('b',String(n)));stats.append(d)
  }
  wrap.append(stats)
  const create=card('建立雲端任務')
  const name=el('input');name.maxLength=MAX_TITLE;name.placeholder='例如：比較兩款 27 吋螢幕'
  const brief=el('textarea');brief.maxLength=MAX_BRIEF;brief.rows=3;brief.placeholder='輸入一次完整需求，三個助手共用。不要填入密碼或未授權的公司資料。'
  create.append(field('任務名稱',name),field('任務需求',brief),button('＋ 建立任務',()=>app.run(async()=>{
    const job=newJob(name.value,brief.value),path=jobPath(job.id)
    selected=job.id
    if(!await app.save(n=>{if(Object.hasOwn(n,path))throw Error('任務已存在，請同步。');return {...n,[path]:encodeJob(job)}},{reason:'QHub 建立任務',message:'任務已儲存到私人雲端；尚未派發。'}))app.notify('未儲存。')
  }),'primary'),el('p','資料與你已登入的私人 Vault 一起儲存；無額外 API 費用。','muted'))
  wrap.append(create)
  const sel=card('任務清單')
  if(!jobs.length){sel.append(el('p','還沒有任務。先建立一筆測試，完成後就會在下方顯示交接圖。','muted'));wrap.append(sel);root.append(wrap);return}
  if(!jobs.some(j=>j.id===selected))selected=jobs[0].id
  const list=el('select');list.dataset.filter='1';list.setAttribute('aria-label','選擇任務')
  for(const job of jobs){const opt=el('option',(job.cancelled?'[已取消] ':job.stages.every(s=>s.state==='done')?'[完成] ':'')+job.title+' · '+time(job.createdAt));opt.value=job.id;list.append(opt)}
  list.value=selected;list.onchange=()=>{selected=list.value;app.show('qhub',true)}
  sel.append(list);wrap.append(sel)
  const job=jobs.find(j=>j.id===selected),path=jobPath(job.id),base=app.notes[path]
  const graph=card(job.title);graph.append(el('p',job.brief,'qhub-brief'),el('small','更新於 '+time(job.updatedAt)+'　｜　'+(job.cancelled?'已取消':'私密任務'),'muted'))
  const flow=el('div','','qhub-flow')
  for(const [index,agent] of AGENTS.entries()){
    const stage=job.stages[index],node=el('div','','qhub-node '+stage.state)
    const icon=el('div',agent.icon,'qhub-icon');node.append(icon,el('b',agent.name),el('small',agent.role),el('span',STATES[stage.state],'qhub-badge'))
    flow.append(node)
    if(index<2)flow.append(el('span','→','qhub-arrow'))
  }
  graph.append(flow);wrap.append(graph)
  const controls=card('交接與結果')
  const commit=next=>app.run(()=>app.save(n=>({...n,[path]:encodeJob(next)}),{reason:'QHub 更新任務',expect:{[path]:base},message:'任務狀態已儲存。'}))
  for(const [index,agent] of AGENTS.entries()){
    const stage=job.stages[index],p=el('details','','qhub-stage')
    p.open=!job.cancelled&&stage.state!=='done'&&(index===0||job.stages[index-1].state==='done')
    p.append(el('summary',agent.name+' · '+STATES[stage.state]))
    if(stage.result)p.append(el('pre',stage.result,'qhub-result'))
    if(job.cancelled||index>0&&job.stages[index-1].state!=='done'||job.stages.slice(index+1).some(s=>s.state!=='pending')){
      p.append(el('p','目前不可變更此階段。','muted'));controls.append(p);continue
    }
    const copy=button('複製交接指令',async()=>{
      const prompt=handoff(job,index)
      try{await navigator.clipboard.writeText(prompt);app.notify('已複製，尚未送給助手。')}
      catch{const area=el('textarea');area.value=prompt;area.readOnly=true;area.rows=6;p.append(area);area.select();app.notify('請手動複製指令。')}
    })
    const status=el('select');for(const [key,label] of Object.entries(STATES)){const o=el('option',label);o.value=key;status.append(o)}status.value=stage.state
    const result=el('textarea');result.maxLength=MAX_RESULT;result.rows=3;result.placeholder='貼上助手的實際結果、來源，或需授權的原因。';result.value=stage.result
    p.append(copy,field('狀態（回填紀錄）',status),field('結果或原因',result),button('儲存此階段',()=>{try{commit(updateStage(job,index,status.value,result.value))}catch(e){app.notify(e.message)}},'primary'))
    controls.append(p)
  }
  if(!job.cancelled&&!job.stages.every(s=>s.state==='done'))controls.append(button('取消任務（保留紀錄）',()=>{if(confirm('取消這個任務並保留已回填的紀錄？'))commit({...job,cancelled:true,updatedAt:new Date().toISOString()})}))
  wrap.append(controls);root.append(wrap)
}
