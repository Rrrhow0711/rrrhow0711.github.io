// A limited Markdown-only ZIP reader. Never extract paths to the filesystem.
const enc = new TextEncoder(), dec = new TextDecoder('utf-8', {fatal:true})
const MAX = 4 * 1024 * 1024, COUNT = 600
function check(ok, msg='檔案有誤，請選擇未加密的 Markdown ZIP。') {
  if(!ok) throw new Error(msg)
}
export function valid(path) {
  return typeof path==='string' && path.length<=240 && /\.md$/i.test(path)
    && !/[\u0000-\u001f\\:*?"<>|]/.test(path)
    && path.split('/').every(s=>s && s!=='.' && s!=='..' && s.trim()===s)
}
export function validate(notes) {
  check(notes && typeof notes==='object' && !Array.isArray(notes))
  check(Object.keys(notes).length<=COUNT && enc.encode(JSON.stringify(notes)).length<=MAX,
    '目前每個 Vault 最多 600 份筆記、4 MiB。')
  for(const [path,body] of Object.entries(notes)) check(valid(path) && typeof body==='string','請檢查檔名與內容。')
  return notes
}
function crc(bytes) {
  let n=-1
  for(const b of bytes) {
    n ^= b
    for(let j=0;j<8;j++) n=(n>>>1)^((n&1)?0xedb88320:0)
  }
  return (~n)>>>0
}
async function inflate(raw,size) {
  const out=new Uint8Array(size)
  const reader=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader()
  let i=0
  try {
    for(;;) {
      const {value,done}=await reader.read()
      if(done) break
      check(i+value.length<=size)
      out.set(value,i); i+=value.length
    }
  } finally {await reader.cancel()}
  check(i===size)
  return out
}
export async function readZip(file) {
  check(file.size<=10*1024*1024 && file.size>=22,'請選擇 10 MiB 以內的 ZIP。')
  const buf=await file.arrayBuffer(), v=new DataView(buf), bytes=new Uint8Array(buf)
  const w=i=>v.getUint16(i,true), d=i=>v.getUint32(i,true)
  let end=file.size-22
  while(end>=Math.max(0,file.size-65557) && d(end)!==0x06054b50) end--
  check(end>=0 && d(end)===0x06054b50 && !w(end+4) && !w(end+6) && w(end+10)<=1200)
  let pos=d(end+16), total=0
  const docs=[]
  for(let i=0;i<w(end+10);i++) {
    check(d(pos)===0x02014b50)
    const method=w(pos+10), len=d(pos+20), size=d(pos+24), local=d(pos+42)
    const name=dec.decode(bytes.subarray(pos+46,pos+46+w(pos+28))).replace(/^\.\/+/,'')
    const entry=pos
    pos+=46+w(pos+28)+w(pos+30)+w(pos+32)
    if(!/\.md$/i.test(name)||name.startsWith('__MACOSX/')) continue
    total+=size
    check(total<=MAX && docs.length<COUNT,'筆記總量超出上限。')
    check(valid(name) && !(w(entry+8)&1) && [0,8].includes(method) && d(local)===0x04034b50)
    const start=local+30+w(local+26)+w(local+28)
    check(start+len<=d(end+16))
    const raw=bytes.subarray(start,start+len)
    const content=method===0?raw:await inflate(raw,size)
    check(content.length===size && crc(content)===d(entry+16))
    docs.push([name,dec.decode(content)])
  }
  check(docs.length,'找不到 .md 筆記。')
  const root=docs[0][0].split('/')[0]+'/'
  const prefix=docs.every(([p])=>p.startsWith(root)) && (/^(?:Hao-AI-Vault|Rhow-Vault)\/$/i.test(root)||docs.some(([p])=>p===root+'HOME.md'))?root.length:0
  const result=Object.fromEntries(docs.map(([p,b])=>[p.slice(prefix),b]))
  check(Object.keys(result).length===docs.length,'ZIP 中有重複路徑。')
  return validate(result)
}
export function writeZip(notes) {
  const chunks=[], index=[]
  let offset=0, length=0
  for(const [path,body] of Object.entries(validate(notes))) {
    const name=enc.encode('Rhow-Vault/'+path), data=enc.encode(body)
    const header=new DataView(new ArrayBuffer(30)), record=new DataView(new ArrayBuffer(46))
    header.setUint32(0,0x04034b50,true); record.setUint32(0,0x02014b50,true)
    record.setUint16(4,20,true); record.setUint32(42,offset,true)
    const sum=crc(data)
    for(const [v,i] of [[header,0],[record,2]]) {
      v.setUint16(i+4,20,true); v.setUint16(i+6,0x800,true); v.setUint16(i+12,33,true)
      v.setUint32(i+14,sum,true); v.setUint32(i+18,data.length,true)
      v.setUint32(i+22,data.length,true); v.setUint16(i+26,name.length,true)
    }
    chunks.push(header,name,data); index.push(record,name)
    offset+=30+name.length+data.length; length+=46+name.length
  }
  const end=new DataView(new ArrayBuffer(22))
  end.setUint32(0,0x06054b50,true)
  end.setUint16(8,index.length/2,true); end.setUint16(10,index.length/2,true)
  end.setUint32(12,length,true); end.setUint32(16,offset,true)
  return new Blob([...chunks,...index,end],{type:'application/zip'})
}
