// Synthetic data only. Run: node --test tests/vault
import test from 'node:test'
import assert from 'node:assert/strict'
import * as C from '../../vault/core.js'

const legacy={
  'HOME.md':'# 首頁\n\n- [偏好](01-Context/Preferences.md)\n',
  '01-Context/Preferences.md':'# 偏好\n- 測試用偏好\n',
  '04-Journal/2026-12-20.md':'# 12/20 日誌\n\n## 今日重點\n- 整理測試環境\n\n## 完成\n- 換了一台測試印表機\n- [x] 回覆假工單\n\n## 待辦\n- [ ] 測試備份\n\n## 遇到的困難\n- 假網路斷線\n\n## 決定\n- 改用新測試流程\n',
  '04-Journal/2026-12-21.md':'---\nmood: \nfocus: 寫測試\n---\n# 12/21\n\n## 心情\n- 心情：\n\n## 今日重點\n- 只有重點\n',
  '05-Templates/Daily.md':'# {{date}}\n## 今日重點\n- \n## 待辦\n- [ ]\n',
}

test('taipei date crosses midnight correctly',()=>{
  assert.equal(C.taipeiDate(new Date('2026-12-24T15:59:00Z')),'2026-12-24')
  assert.equal(C.taipeiDate(new Date('2026-12-24T16:00:00Z')),'2026-12-25')
  assert.equal(C.addDays('2026-01-01',-1),'2025-12-31')
})

test('legacy journal without YAML is read',()=>{
  const j=C.parseJournal(legacy['04-Journal/2026-12-20.md'])
  assert.equal(j.title,'12/20 日誌')
  assert.deepEqual(j.highlight,['整理測試環境'])
  assert.deepEqual(j.done,['換了一台測試印表機','回覆假工單'])
  assert.deepEqual(j.todo,['測試備份'])
  assert.deepEqual(j.hard,['假網路斷線'])
  assert.deepEqual(j.decision,['改用新測試流程'])
  assert.equal(j.mood,null)
})

test('blank mood never becomes a score; optional fields read',()=>{
  const j=C.parseJournal(legacy['04-Journal/2026-12-21.md'])
  assert.equal(j.mood,null)
  assert.equal(j.focus,'寫測試')
  assert.equal(C.parseJournal('# x\n- 心情：4/5\n').mood,4)
  assert.equal(C.parseJournal('---\nmood: 2\n---\n# x\n').mood,2)
  assert.equal(C.parseJournal('# x\n心情：很好\n').mood,null)
})

test('empty template lines are not counted as activity',()=>{
  const j=C.parseJournal(legacy['05-Templates/Daily.md'])
  assert.equal(j.todo.length+j.done.length+j.highlight.length,0)
})

test('quick add appends without rebuilding the journal',()=>{
  const old=legacy['04-Journal/2026-12-20.md']
  const next=C.addJournalItem(old,'2026-12-20','todo','新的待辦')
  assert.ok(next.startsWith(old.split('## 待辦')[0]))
  assert.match(next,/- \[ \] 測試備份\n- \[ \] 新的待辦\n/)
  assert.equal(C.parseJournal(next).todo.length,2)
  const created=C.addJournalItem(undefined,'2026-12-24','highlight','第一筆')
  assert.equal(created,'# 2026-12-24 每日日誌\n\n## 今日重點\n- 第一筆\n')
  const crlf=C.addJournalItem('# a\r\n\r\n## 完成\r\n- x\r\n','2026-12-24','done','y')
  assert.equal(crlf,'# a\r\n\r\n## 完成\r\n- x\r\n- [x] y\r\n')
})

test('mood is set and cleared only where asked',()=>{
  const a=C.setMood(legacy['04-Journal/2026-12-21.md'],'2026-12-21',3)
  assert.equal(C.parseJournal(a).mood,3)
  assert.match(a,/^---\nmood: 3\n/)
  const b=C.setMood(a,'2026-12-21',null)
  assert.equal(C.parseJournal(b).mood,null)
  const c=C.setMood('# x\n','2026-12-24',5)
  assert.match(c,/## 心情\n- 心情：5\/5/)
  assert.equal(C.setMood('# x\n','2026-12-24',null),'# x\n')
  assert.throws(()=>C.setMood('# x','2026-12-24',7))
})

test('stamp records times and history, coalesces, never on restore',()=>{
  const t0=new Date('2026-12-24T01:00:00Z')
  const s1=C.stamp(legacy,{...legacy,'HOME.md':'# 首頁 v2'},'編輯',t0)
  const m1=C.readMeta(s1.notes).meta
  assert.equal(m1.times['HOME.md'],t0.toISOString())
  assert.equal(m1.history.length,1)
  assert.equal(m1.history[0].text,legacy['HOME.md'])
  const s2=C.stamp(s1.notes,{...s1.notes,'HOME.md':'# 首頁 v3'},'編輯',new Date(+t0+60000))
  assert.equal(C.readMeta(s2.notes).meta.history.length,1,'coalesced within 10 min')
  const s3=C.stamp(s2.notes,{...s2.notes,'HOME.md':legacy['HOME.md']},'還原',new Date(+t0+120000))
  const h=C.readMeta(s3.notes).meta.history
  assert.equal(h.length,2)
  assert.equal(h[1].text,'# 首頁 v3')
  const broken={...legacy,[C.META]:'壞掉'}
  const s4=C.stamp(broken,{...broken,'HOME.md':'x'})
  assert.equal(s4.ok,false)
  assert.equal(s4.notes[C.META],'壞掉','never overwrites unreadable meta')
})

test('recent notes show unknown for legacy files',()=>{
  const s=C.stamp(legacy,{...legacy,'HOME.md':'# new'},'編輯',new Date('2026-12-24T00:00:00Z')).notes
  const r=C.recentNotes(s)
  assert.deepEqual(r.items.map(i=>i.path),['HOME.md'])
  assert.equal(r.unknown,Object.keys(legacy).length-1)
})

test('three-way merge keeps both sides and flags real conflicts',()=>{
  const base=legacy
  const mine={...base,'99-Inbox/a.md':'# A'}
  const theirs={...base,'99-Inbox/b.md':'# B','HOME.md':'# 他們改的'}
  const {merged,conflicts}=C.merge3(base,mine,theirs)
  assert.equal(merged['99-Inbox/a.md'],'# A')
  assert.equal(merged['99-Inbox/b.md'],'# B')
  assert.equal(merged['HOME.md'],'# 他們改的')
  assert.deepEqual(conflicts,[])
  const c=C.merge3(base,{...base,'HOME.md':'# 我'},{...base,'HOME.md':'# 他'})
  assert.deepEqual(c.conflicts,['HOME.md'])
})

test('persona, memory summary and index link to each other',()=>{
  let n={...legacy,[C.PERSONA]:C.PERSONA_TEMPLATE,[C.DECISION]:C.DECISION_TEMPLATE}
  const r=C.addMemory(n,{type:'reminder',title:'檢查 (測試) 備份',topic:'IT',source:'測試',reason:'合成',date:'2026-12-24',link:'HOME.md'})
  n=r.notes
  assert.equal(r.path,'06-Memory/IT/2026-12-24-檢查 (測試) 備份.md')
  const line=C.summaryItems(n[C.SUMMARY],'重要提醒')[0]
  assert.ok(line)
  for(const [from,text] of [[C.SUMMARY,n[C.SUMMARY]],[C.MEMORY_INDEX,n[C.MEMORY_INDEX]],[r.path,n[r.path]],[C.PERSONA,n[C.PERSONA]]])
    for(const l of C.linksOf(from,text)){
      const t=C.linkTarget(from,l,n)
      if([C.PERSONA,C.DECISION,C.SUMMARY,C.MEMORY_INDEX,r.path,'HOME.md','01-Context/Preferences.md'].includes(t))assert.ok(Object.hasOwn(n,t),from+' → '+t)
    }
  const done=C.completeReminder(n,line,'2026-12-25')
  assert.equal(C.summaryItems(done[C.SUMMARY],'重要提醒').length,0)
  assert.equal(C.summaryItems(done[C.SUMMARY],'已完成提醒').length,1)
  assert.match(done[r.path],/狀態：已完成（2026-12-25）/)
})

test('MIS create, parse, search, status rules and progress',()=>{
  const e={date:'2026-12-24',title:'測試 Outlook 無法開啟',category:'Outlook',status:'已解決',software:'Outlook 測試版',symptom:'啟動閃退',impact:'1 台測試機',code:'0x0000TEST',process:'重建設定檔',commands:'outlook.exe /safe',cause:'',fix:'重建',result:'可開啟',notes:'',source:'合成'}
  assert.throws(()=>C.addMis({},e),/根因/)
  e.status='已緩解'
  const {notes,path}=C.addMis({},e)
  const p=C.parseMis(path,notes[path])
  assert.equal(p.category,'Outlook');assert.equal(p.status,'已緩解');assert.equal(p.code,'0x0000TEST')
  assert.equal(p.commands,'outlook.exe /safe');assert.equal(p.cause,'')
  assert.ok(C.searchText('outlook 閃退',notes[path]))
  assert.equal(C.findSimilarMis(notes,{...e,title:'測試 Outlook 無法開啟了',code:''}).length,1)
  assert.equal(C.findSimilarMis(notes,{...e,title:'完全不同',code:'0x0000test'}).length,1)
  assert.throws(()=>C.misProgress(notes,path,'2026-12-25','好了','已解決'),/根因/)
  const n2=C.misProgress(notes,path,'2026-12-25','再觀察一天','')
  assert.match(n2[path],/- 2026-12-25：再觀察一天/)
  assert.equal(C.parseMis(path,n2[path]).status,'已緩解')
})

test('digest: classify, private lines unchecked, rerun adds nothing',()=>{
  const input=['User: 我們決定改用測試方案 B','ChatGPT: 實測發現重新安裝驅動後錯誤消失','- 待辦：明天要檢查假備份','密碼是 hunter2','thank you','```','程式碼不收錄','```'].join('\n')
  let n={...legacy}
  const items=C.parseDigest(input,n)
  assert.deepEqual(items.map(i=>i.kind),['decision','knowledge','todo','journal','skip'])
  assert.equal(items[3].include,false);assert.equal(items[3].sensitive,true)
  assert.equal(items[4].include,false)
  const r1=C.applyDigest(n,{date:'2026-12-24',source:'測試對話',items})
  assert.equal(r1.added,3)
  n=r1.notes
  assert.equal(C.parseJournal(n['04-Journal/2026-12-24.md']).todo.length,1)
  assert.match(n[C.KNOWLEDGE_LOG],/重新安裝驅動/)
  assert.ok(C.summaryItems(n[C.SUMMARY],'重要決策').length===1)
  assert.match(n['HOME.md'],/最新日誌：\[2026-12-24\]/)
  assert.ok(!JSON.stringify(n).includes('hunter2'))
  const again=C.parseDigest(input,n)
  assert.ok(again.every(i=>!i.include))
  const r2=C.applyDigest(n,{date:'2026-12-24',source:'測試對話',items:again.map(i=>({...i,include:!i.sensitive}))})
  assert.equal(r2.added,0)
  assert.equal(r2.notes,n)
  const moodDay=C.setMood(n['04-Journal/2026-12-24.md'],'2026-12-24',2)
  const n3={...n,'04-Journal/2026-12-24.md':moodDay}
  const r3=C.applyDigest(n3,{date:'2026-12-24',source:'另一段',items:C.parseDigest('今天實際測試新的流程很順',n3)})
  assert.equal(C.parseJournal(r3.notes['04-Journal/2026-12-24.md']).mood,2)
  assert.ok(r3.notes['04-Journal/2026-12-24.md'].startsWith(moodDay.trimEnd().split('\n').slice(0,3).join('\n')))
})

test('maintenance finds duplicates, broken links, stale and orphans without changing notes',()=>{
  const n={...legacy,'02-Projects/old.md':'# 舊系統\n狀態：已停止開發\n','99-Inbox/dup.md':'# 偏好\n- 測試用偏好\n','99-Inbox/link.md':'# L\n[[不存在]] [x](../nope.md) [ok](../HOME.md)\n'}
  const before=JSON.stringify(n)
  const r=C.checkVault(n)
  assert.equal(JSON.stringify(n),before)
  assert.ok(r.duplicates.some(d=>d.paths.includes('99-Inbox/dup.md')))
  assert.equal(r.broken.length,2)
  assert.ok(r.stale.some(s=>s.path==='02-Projects/old.md'))
  assert.ok(r.orphans.some(o=>o.path==='02-Projects/old.md'))
  assert.ok(!r.orphans.some(o=>o.path==='01-Context/Preferences.md'))
})

test('diff preview',()=>{
  const d=C.diffLines('a\nb\nc','a\nc\nd')
  assert.deepEqual(d.map(x=>x.op+x.t),[' a','-b',' c','+d'])
})

test('home index section is added once and only date line changes',()=>{
  const a=C.updateHome(legacy,'2026-12-24')
  const b=C.updateHome(a,'2026-12-25')
  assert.equal((b['HOME.md'].match(/AI Vault 索引/g)||[]).length,1)
  assert.match(b['HOME.md'],/最新日誌：\[2026-12-25\]/)
  assert.ok(b['HOME.md'].startsWith(legacy['HOME.md'].trimEnd()))
})
