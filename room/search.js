'use strict'
// Google 搜尋列的即時建議。取不到建議時，搜尋列仍可照常使用。
{
  const form=document.querySelector('#gsearch'),input=form.q,list=document.querySelector('#suggest')
  let timer,script,typed='',active=-1
  const close=()=>{
    clearTimeout(timer);list.hidden=true;active=-1
    input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant')
  }
  const go=text=>{input.value=text;close();form.requestSubmit()}
  function show(words){
    const icon=form.querySelector('button').innerHTML
    list.replaceChildren(...words.map((word,i)=>{
      const li=document.createElement('li'),text=document.createElement('span')
      li.id='suggest-'+i;li.setAttribute('role','option');li.setAttribute('aria-selected','false')
      li.innerHTML=icon
      // 跟 Google 一樣，把補上的字加粗
      if(word.toLowerCase().startsWith(typed.toLowerCase())){
        const rest=document.createElement('b');rest.textContent=word.slice(typed.length)
        text.append(word.slice(0,typed.length),rest)
      }else text.textContent=word
      li.append(text);li.onclick=()=>go(word);li.dataset.word=word
      return li
    }))
    active=-1;list.scrollTop=0;list.hidden=!words.length
    input.setAttribute('aria-expanded',String(!!words.length));input.removeAttribute('aria-activedescendant')
  }
  window.haoSuggest=data=>{
    if(!Array.isArray(data)||data[0]!==typed||input.value.trim()!==typed||document.activeElement!==input)return
    const types=data[4]?.['google:suggesttype']||[]
    show((data[1]||[]).filter((word,i)=>typeof word==='string'&&(types[i]||'QUERY')==='QUERY').slice(0,10))
  }
  function ask(){
    typed=input.value.trim();script?.remove()
    if(!typed){close();return}
    script=document.createElement('script')
    script.src='https://suggestqueries.google.com/complete/search?'+new URLSearchParams({client:'chrome',hl:'zh-TW',gl:'tw',ie:'utf-8',oe:'utf-8',callback:'haoSuggest',q:typed})
    script.referrerPolicy='no-referrer';script.onerror=close
    document.head.append(script)
  }
  const later=()=>{clearTimeout(timer);if(!input.value.trim()){typed='';close()}else timer=setTimeout(ask,150)}
  // 注音選字途中不查詢，選定後才查
  input.addEventListener('input',e=>{if(!e.isComposing)later()})
  input.addEventListener('compositionend',later)
  input.addEventListener('focus',()=>{if(input.value.trim())later()})
  input.addEventListener('blur',close)
  input.addEventListener('keydown',e=>{
    if(e.isComposing||e.keyCode===229||list.hidden)return
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return}
    if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return
    e.preventDefault()
    const items=[...list.children],n=items.length+1
    active=(active+1+(e.key==='ArrowDown'?1:-1)+n)%n-1
    items.forEach((li,i)=>li.setAttribute('aria-selected',String(i===active)))
    input.value=active<0?typed:items[active].dataset.word
    if(active<0)input.removeAttribute('aria-activedescendant')
    else{input.setAttribute('aria-activedescendant',items[active].id);items[active].scrollIntoView({block:'nearest'})}
  })
  list.addEventListener('mousedown',e=>e.preventDefault())
  form.addEventListener('submit',close)
}
