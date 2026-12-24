// Only public project settings belong here. Authorization is enforced in Postgres.
const base='https://ifpgvevtxiceuksoheal.supabase.co'
const apikey='sb_publishable_OUKrSC_pGmkMVL-YspsgJA_msRwaVSm'
const callback='https://rrrhow0711.github.io/vault/'
const key='rhow.pkce.v1'
let session, refreshing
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
  if(!res.ok) throw Error('登入已失效，請重新登入。')
  const t=await res.json()
  if(!t.access_token || !t.refresh_token) throw Error('登入未完成。')
  return {access:t.access_token,refresh:t.refresh_token,until:Date.now()+t.expires_in*1000}
}
export async function callbackLogin(){
  const params=new URLSearchParams(location.search)
  const code=params.get('code')
  if(location.search || location.hash) history.replaceState(null,'',location.pathname)
  const verifier=sessionStorage.getItem(key)
  sessionStorage.removeItem(key)
  if(params.has('error')) throw Error('登入取消或未獲授權。')
  if(!code) return false
  if(!verifier) throw Error('請在同一個分頁重新登入。')
  session=await token('pkce',{auth_code:code,code_verifier:verifier})
  return true
}
async function access(){
  if(!session) throw Error('請重新登入。')
  if(Date.now()>session.until-90000){
    const old=session
    refreshing??=token('refresh_token',{refresh_token:session.refresh})
      .then(next=>{if(session===old) session=next})
      .finally(()=>{refreshing=null})
    await refreshing
  }
  return session.access
}
export function logout(){
  const old=session
  session=null
  if(old) fetch(base+'/auth/v1/logout?scope=local',{method:'POST',keepalive:true,headers:{apikey,Authorization:'Bearer '+old.access}}).catch(()=>{})
}
export async function sync(notes,revision){
  const headers={apikey,Authorization:'Bearer '+await access()}
  let target=base+'/rest/v1/rhow_vault?id=eq.1&select=notes,revision,updated_at'
  if(notes){
    headers['Content-Type']='application/json'
    headers.Prefer='return=representation'
    target+='&revision=eq.'+Number(revision)
  }
  const r=await fetch(target,{headers,method:notes?'PATCH':'GET',body:notes?JSON.stringify({notes}):undefined,cache:'no-store',signal:AbortSignal.timeout(24000)})
  if(!r.ok) throw Error([401,403].includes(r.status)?'沒有存取權限或登入已過期。':'雲端連線失敗，請稍後重試。')
  const rows=await r.json()
  if(rows.length!==1) throw Error(notes?'雲端已有新版本或權限已變更。請先下載備份，再重新載入。':'此帳號沒有 Vault 存取權。')
  return rows[0]
}
export async function googleReady(){
  const response=await fetch(base+'/auth/v1/settings',{headers:{apikey},cache:'no-store',signal:AbortSignal.timeout(9000)})
  if(!response.ok)throw Error('登入服務無法連線。')
  return (await response.json()).external?.google===true
}
