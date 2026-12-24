// Safe Markdown display: every piece of note text goes through textContent, never innerHTML.
import {splitFront,resolveLink,resolveWiki} from './core.js?v=vault3'
export const el=(tag,text='',cls='')=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n}
const PATTERN=/(\x60[^\x60]+\x60|\*\*[^*]+\*\*|\[\[[^\]]+\]\]|\[[^\]]+\]\([^)]+\))/g
export function inline(node,text,ctx){
  for(const part of text.split(PATTERN)){
    if(!part)continue
    if(part.startsWith('**')&&part.endsWith('**')&&part.length>4)node.append(el('strong',part.slice(2,-2)))
    else if(part.startsWith('\x60')&&part.endsWith('\x60')&&part.length>2)node.append(el('code',part.slice(1,-1)))
    else if(part.startsWith('[[')&&part.endsWith(']]')){
      const inner=part.slice(2,-2),label=inner.split('|')[1]||inner.split('|')[0]
      const dest=resolveWiki(inner,ctx.notes)
      node.append(internal(label,dest,ctx))
    }else{
      const m=part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
      if(!m){node.append(part);continue}
      const [,label,target]=m
      if(/^https?:\/\//i.test(target)){
        const a=el('a',label+' ↗')
        a.href=target;a.target='_blank';a.rel='noopener noreferrer';node.append(a)
      }else if(/\.md(#.*)?$/i.test(target))node.append(internal(label,resolveLink(ctx.current,target,ctx.notes),ctx))
      else node.append(label)
    }
  }
}
function internal(label,dest,ctx){
  const b=el('button',label,'internal');b.type='button'
  b.onclick=()=>dest&&Object.hasOwn(ctx.notes,dest)?ctx.open(dest):ctx.notify('找不到這份筆記。')
  return b
}
export function render(root,text,ctx){
  root.replaceChildren()
  const {data,body}=splitFront(text)
  const keys=Object.entries(data).filter(([,v])=>v)
  if(keys.length){
    const box=el('p','','front')
    box.textContent=keys.map(([k,v])=>k+'：'+v).join('　')
    root.append(box)
  }
  let pre=null,comment=false
  for(const line of body.split(/\r?\n/)){
    if(line.trim().startsWith('\x60\x60\x60')){
      if(pre)pre=null
      else{pre=el('pre');root.append(pre)}
      continue
    }
    if(pre){pre.append(line+'\n');continue}
    if(comment){if(line.includes('-->'))comment=false;continue}
    if(line.trim().startsWith('<!--')){if(!line.includes('-->'))comment=true;continue}
    if(!line.trim())continue
    const h=line.match(/^(#{1,6})\s+(.*)$/)
    if(h){const n=el('h'+Math.min(h[1].length,3));inline(n,h[2],ctx);root.append(n);continue}
    if(/^\s*(?:---|\*\*\*)\s*$/.test(line)){root.append(el('hr'));continue}
    const q=line.match(/^>\s?(.*)$/)
    if(q){const n=el('blockquote');inline(n,q[1],ctx);root.append(n);continue}
    const li=line.match(/^(\s*)(?:([-*+])|(\d+[.)]))\s+(?:\[([ xX])\]\s+)?(.*)$/)
    if(li){
      const n=el('p','','li'+(li[1].length>=2?' sub':''))
      const mark=li[4]!==undefined?(li[4]===' '?'☐ ':'☑ '):li[3]?li[3]+' ':'• '
      n.append(mark)
      inline(n,li[5],ctx);root.append(n);continue
    }
    const n=el('p');inline(n,line,ctx);root.append(n)
  }
  root.scrollTop=0
}
