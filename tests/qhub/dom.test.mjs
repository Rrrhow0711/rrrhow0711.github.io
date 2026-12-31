import assert from 'node:assert/strict'
import {qhubView,listJobs} from '../../vault/qhub.js'
class Node{
  constructor(tag){this.tagName=tag;this.children=[];this.textContent='';this.className='';this.value='';this.dataset={};this.attributes={}}
  append(...x){this.children.push(...x)}
  replaceChildren(...x){this.children=x}
  setAttribute(k,v){this.attributes[k]=v}
}
globalThis.document={createElement:tag=>new Node(tag)}
const root=new Node('div')
function walk(n,p){return [n,...n.children.filter(x=>x instanceof Node).flatMap(x=>walk(x,p))].filter(p)}
let notes={'KEEP.md':'unchanged'},msg=''
const app={get notes(){return notes},cloud:true,show(){root.replaceChildren();qhubView(root,app)},run:fn=>fn(),notify:t=>msg=t,sync:()=>app.show(),save:async(op,{expect,message}={})=>{for(const [p,v] of Object.entries(expect||{}))assert.equal(notes[p],v);notes=op(notes);app.show();msg=message;return true}}
app.show()
const find=(tag,text)=>walk(root,n=>n.tagName===tag&&(!text||n.textContent===text))
find('input')[0].value='測試任務'
find('textarea')[0].value='模擬資料 <img src=x>'
await find('button','＋ 建立任務')[0].onclick()
assert.equal(listJobs(notes).length,1)
assert.equal(notes['KEEP.md'],'unchanged')
assert.equal(walk(root,n=>n.className.includes('qhub-node pending')).length,3)
for(let i=0;i<3;i++){
  const stage=walk(root,n=>n.className==='qhub-stage')[i]
  const s=walk(stage,n=>n.tagName==='select')[0],r=walk(stage,n=>n.tagName==='textarea')[0]
  s.value='done';r.value=['D mock','M mock','Q mock'][i]
  await walk(stage,n=>n.tagName==='button'&&n.textContent==='儲存此階段')[0].onclick()
  await new Promise(r=>setImmediate(r))
  assert.equal(listJobs(notes)[0].stages[i].state,'done')
}
assert.equal(walk(root,n=>n.className.includes('qhub-node done')).length,3)
assert.equal(notes['KEEP.md'],'unchanged')
assert.equal(Object.keys(notes).length,2)
assert.equal(walk(root,n=>n.tagName==='img').length,0)
console.log('DOM harness passed: create, three result saves, safe text, no existing note changes')
