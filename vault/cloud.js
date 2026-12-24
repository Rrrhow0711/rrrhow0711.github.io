// Only public project settings belong here. Authorization is enforced in Postgres.
const base='https://ifpgvevtxiceuksoheal.supabase.co'
const apikey='sb_publishable_OUKrSC_pGmkMVL-YspsgJA_msRwaVSm'
const callback='https://rrrhow0711.github.io/vault/'
const key='rhow.pkce.v1'
// The database checks auth.sessions.created_at independently of this browser deadline.
const storageKey='rhow.vault.login.v1'
const lifetime=30*24*60*60*1000
let session, persistent=false, expiryTimer, refreshing
const expired='登入已到期，請重新登入。'
function readSaved(){
  try{
    const raw=localStorage.getItem(storageKey)
    if(!raw)return null
    const s=JSON.parse(raw)
    if(typeof s?.id==='string'&&typeof s.access==='string'&&typeof s.refresh==='string'
      &&Number.isFinite(s.until)&&Number.isFinite(s.end)&&s.end<=Date.now()+lifetime)return s
    localStorage.removeItem(storageKey)
  }catch{}
  return null
}
function remember(s){
  session=s
  try{
    localStorage.setItem(storageKey,JSON.stringify(s))
    persistent=true
  }catch{persistent=false}
  scheduleExpiry()
}
function scheduleExpiry(){
  clearTimeout(expiryTimer)
  if(!session)return
  const left=session.end-Date.now()
  // Browser timers cannot cover 30 days in one interval.
  expiryTimer=setTimeout(checkSession,Math.max(0,Math.min(left,86400000)))
}
function forget(){
  session=null
  persistent=false
  clearTimeout(expiryTimer)
  window.dispatchEvent(new Event('vault-locked'))
}
function checkSession(){
  if(!session)return
  if(persistent){
    const latest=readSaved()
    if(latest?.id!==session.id){forget();return}
    session=latest
  }
  if(Date.now()>=session.end){logout();return}
  scheduleExpiry()
}
window.addEventListener('storage',e=>{
  if(e.key===storageKey||e.key===null)checkSession()
})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkSession()})
export function loginExpiry(){return persistent?session?.end:null}
const encode=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
export async function login(){
  const verifier=encode(crypto.getRandomValues(new Uint8Array(48)))
  sessionStorage.setItem(key,verifier)
  const challenge=encode(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier)))
  const query=new URLSearchParams({provider:'google',redirect_to:callback,code_challenge:challenge,code_challenge_method:'s256',prompt:'select_account'})
  location.assign(base+'/auth/v1/authorize?'+query)
}
async function token(grant,data){
  const res=await fetch(base+'/auth/v1/token?grant_type='+grant,{method:'POST',headers:{apikey,'Content-Type':'application/json'},body:JSON.stringify(data),cache:'no-store',signal:AbortSignal.timeout(20000)})
  if(!res.ok){
    const invalid=[400,401,403].includes(res.status)
    if(invalid&&grant==='refresh_token')logout()
    throw Error(invalid?'登入已失效，請重新登入。':'登入服務暫時無法連線，請稍後再試。')
  }
  const t=await res.json()
  if(!t.access_token || !t.refresh_token || !(t.expires_in>0)) throw Error('登入未完成。')
  return {access:t.access_token,refresh:t.refresh_token,until:Date.now()+t.expires_in*1000}
}
export async function callbackLogin(){
  const params=new URLSearchParams(location.search)
  const code=params.get('code')
  if(location.search || location.hash) history.replaceState(null,'',location.pathname)
  if(params.has('error')){
    sessionStorage.removeItem(key)
    throw Error('登入取消或未獲授權。')
  }
  if(!code){
    session=readSaved()
    persistent=!!session
    checkSession()
    return !!session
  }
  const verifier=sessionStorage.getItem(key)
  sessionStorage.removeItem(key)
  if(!verifier) throw Error('請在同一個分頁重新登入。')
  const start=Date.now()
  const credentials=await token('pkce',{auth_code:code,code_verifier:verifier})
  // Save only Supabase session fields, never Google credentials or notes.
  remember({...credentials,id:crypto.randomUUID(),end:start+lifetime})
  return true
}
async function refreshIfNeeded(){
  // Another tab may already have rotated the single-use refresh token.
  checkSession()
  if(!session)throw Error(expired)
  if(Date.now()<session.until-90000)return
  const old=session
  const next=await token('refresh_token',{refresh_token:old.refresh})
  checkSession()
  if(!session||session.id!==old.id)throw Error(expired)
  if(session.refresh===old.refresh)remember({...old,...next})
}
async function access(){
  checkSession()
  if(!session)throw Error(expired)
  if(Date.now()>=session.until-90000){
    refreshing??=(navigator.locks?navigator.locks.request(storageKey,refreshIfNeeded):refreshIfNeeded())
      .finally(()=>{refreshing=null})
    await refreshing
  }
  if(!session)throw Error(expired)
  return session.access
}
export function logout(){
  const old=session
  if(!old)return
  if(readSaved()?.id===old.id){
    try{localStorage.removeItem(storageKey)}catch{}
  }
  forget()
  fetch(base+'/auth/v1/logout?scope=local',{method:'POST',keepalive:true,headers:{apikey,Authorization:'Bearer '+old.access}}).catch(()=>{})
}
export async function sync(notes,revision){
  const id=session?.id
  const headers={apikey,Authorization:'Bearer '+await access()}
  let target=base+'/rest/v1/rhow_vault?id=eq.1&select=notes,revision,updated_at'
  if(notes){
    headers['Content-Type']='application/json'
    headers.Prefer='return=representation'
    target+='&revision=eq.'+Number(revision)
  }
  const r=await fetch(target,{headers,method:notes?'PATCH':'GET',body:notes?JSON.stringify({notes}):undefined,cache:'no-store',signal:AbortSignal.timeout(24000)})
  if(!session||session.id!==id)throw Error(expired)
  if([401,403].includes(r.status)){logout();throw Error('沒有存取權限或登入已過期。')}
  if(!r.ok)throw Error('雲端連線失敗，請稍後重試。')
  const rows=await r.json()
  checkSession()
  if(!session||session.id!==id)throw Error(expired)
  if(!notes&&rows.length===0)logout()
  if(rows.length!==1){
    // A conditional PATCH that matches no row means another tab or device saved first.
    const err=Error(notes?'雲端已有新版本或權限已變更。請先下載備份，再重新載入。':'此帳號沒有 Vault 存取權。')
    if(notes)err.code='conflict'
    throw err
  }
  return rows[0]
}
export async function googleReady(){
  const response=await fetch(base+'/auth/v1/settings',{headers:{apikey},cache:'no-store',signal:AbortSignal.timeout(9000)})
  if(!response.ok)throw Error('登入服務無法連線。')
  return (await response.json()).external?.google===true
}
