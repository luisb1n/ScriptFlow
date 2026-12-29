import {validStory} from './narrative'
import {preference} from './importance'
export const uid=()=>crypto.randomUUID()
export const native=window.chrome?.webview
export const colors=['#b49aff','#65b6ff','#52d5bb','#ffba69','#fc839f','#c3d675']
export const kinds=['Gancho','Contexto','Desarrollo','Giro','Cierre','Idea']
export const states=['Borrador','Confirmado','Idea','Investigación','Producción','Archivado','Nota']
export const outside=n=>states.indexOf(n.status)>1
export const plain=html=>{
 const t=document.createElement('template');t.innerHTML=html.replace(/<br\s*\/?\s*>|<\/(p|li|pre|h\d)>/gi,' ');return t.content.textContent.trim()
}
export const words=html=>plain(html).split(/\s+/).filter(Boolean).length
export function block(title,i,x,y,text=''){
 const t=document.createElement('p');t.textContent=text
 return {id:uid(),title,kind:kinds[i],color:colors[i],x,y,html:t.outerHTML,status:i===5?'Idea':'Borrador'}
}
export const allNodes=p=>[...p.nodes,...(p.bank||[])]
const str=v=>typeof v==='string'?v:''
const ident=v=>/^[a-z0-9_-]{1,90}$/i.test(str(v))?v:uid()
export const safeLink=s=>/^https?:\/\//i.test(str(s))?s:''
function clean(html){
 const t=document.createElement('template');t.innerHTML=str(html)||'<p></p>'
 for(const el of t.content.querySelectorAll('*')){
  if(!/^(P|BR|STRONG|EM|UL|OL|LI|H[1-6]|S|U|BLOCKQUOTE|PRE|CODE|HR|A|MARK|SPAN|IMG)$/.test(el.tagName))throw Error('Formato de texto no válido')
  const mark=el.tagName==='MARK'
  if(mark&&!validStory(el.dataset.story,el.dataset.role))throw Error('Marca no válida')
  for(const a of [...el.attributes]){
   if(mark&&['data-story','data-role'].includes(a.name))continue
   if(el.tagName==='IMG'&&a.name==='src'&&safeImage(a.value))continue
   if(el.tagName==='SPAN'&&(a.name==='data-ink'&&/^#[a-f0-9]{6}$/i.test(a.value)||a.name==='data-bookmark'&&a.value.length<=90))continue
   if(el.tagName==='HR'&&a.name==='data-page-break')continue
   el.removeAttribute(a.name)
  }
 }
 return t.innerHTML
}
export function normalize(p){
 if(!str(p.name).trim()||!Array.isArray(p.nodes)||!Array.isArray(p.links))throw Error('Proyecto no válido')
 const seen=new Set()
 function read(n,bank){
  if(seen.has(n.id)||ident(n.id)!==n.id||!Number.isFinite(n.x)||!Number.isFinite(n.y)||!kinds.includes(n.kind)||!/^#[\da-f]{6}$/i.test(n.color)||typeof n.html!=='string')throw Error('Nodo no válido')
  seen.add(n.id)
  return {id:n.id,title:str(n.title),x:n.x,y:n.y,color:n.color,kind:n.kind,html:clean(n.html),
   status:states.includes(n.status)&&outside(n)===bank?n.status:bank?'Idea':'Borrador',group:str(n.group),locked:!!n.locked,
   layer:Number.isSafeInteger(n.layer)?n.layer:0,importance:preference(n.importance),visuals:(Array.isArray(n.visuals)?n.visuals:[]).filter(Boolean).map(c=>({id:ident(c.id),type:str(c.type),sound:str(c.sound),text:str(c.text),quote:str(c.quote),note:str(c.note),resource:str(c.resource),url:safeLink(c.url),ready:!!c.ready})),
   variant:str(n.variant),alts:(n.alts||[]).map(a=>({name:str(a.name),title:str(a.title),html:clean(a.html)}))}
 }
 const nodes=p.nodes.map(n=>read(n,false)),bank=(p.bank||[]).map(n=>read(n,true))
 const links=p.links.map(e=>{
  if(!seen.has(e.source)||!seen.has(e.target)||![e.sourceHandle,e.targetHandle].every(h=>['l','r','t','b'].includes(h)))throw Error('Conexión no válida')
  return {id:ident(e.id),source:e.source,target:e.target,sourceHandle:e.sourceHandle,targetHandle:e.targetHandle,ref:!!e.ref,label:str(e.label),auto:!!e.auto,lineWidth:[1,2,3,4,6].includes(e.lineWidth)?e.lineWidth:2,lineStyle:["solid","dash","dot"].includes(e.lineStyle)?e.lineStyle:"",lineColor:/^#[a-f0-9]{6}$/i.test(e.lineColor)?e.lineColor:""}
 })
 const resources=(p.resources||[]).map(r=>({id:ident(r.id),name:str(r.name),url:safeLink(r.url),notes:str(r.notes),status:str(r.status),node:str(r.node),quote:str(r.quote),file:str(r.file).replace(/[<>:"/\\|?*]/g,'-'),
 data:/^data:(image\/(png|jpeg|gif|webp)|application\/pdf);base64,[a-zA-Z0-9+/=]+$/.test(str(r.data))?r.data:''}))
 const comments=(p.comments||[]).map(c=>({id:ident(c.id),node:str(c.node),author:str(c.author),text:str(c.text),done:!!c.done,date:+c.date||0}))
 const id=ident(p.id)
 const frames=(p.frames||[]).map(({id,name,color,x,y,width,height,margins})=>{
  if(![x,y,width,height].every(Number.isFinite)||width<1||height<1||!/^#[a-f0-9]{6}$/i.test(color))throw Error('Marco no válido')
  return {id:ident(id),name:str(name).slice(0,90),color,x,y,width,height,...(Array.isArray(margins)&&margins.length===4&&margins.every(x=>Number.isFinite(x)&&x>=0)?{margins}:{})}
 })
 return {id,frames,name:p.name,lineage:ident(p.lineage||id),goal:Math.max(0,+p.goal||0),nodes,bank,links,resources,comments,deleted:!!p.deleted}
}
export function transfer(p){const {base,deleted,...rest}=p;return normalize(rest)}
export function unpack(raw){
 const data=JSON.parse(raw)
 if(Array.isArray(data))return data.map(p=>({project:normalize(p)}))
 if(data.protocol==='scriptflow/1')return [{project:normalize(data.project),base:data.base?normalize(data.base):null,author:str(data.author),note:str(data.note)}]
 return [{project:normalize(data)}]
}
export function download(name,content,type='application/json'){
 const a=document.createElement('a')
 a.download=name.replace(/[<>:"/\\|?*]/g,'-')
 a.href=URL.createObjectURL(new Blob([content],{type}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
let db
function ready(){
 if(!db)db=new Promise((ok,fail)=>{
  const req=indexedDB.open('scriptflow-studio',1)
  req.onupgradeneeded=()=>{req.result.createObjectStore('data');req.result.createObjectStore('history',{keyPath:'id'}).createIndex('project','project')}
  req.onsuccess=()=>ok(req.result);req.onerror=()=>fail(req.error)
 })
 return db
}
async function transaction(name,write,action){
 const database=await ready()
 return new Promise((ok,fail)=>{
  const t=database.transaction(name,write?'readwrite':'readonly'),q=action(t.objectStore(name))
  t.oncomplete=()=>ok(q?.result);t.onabort=t.onerror=()=>fail(t.error)
 })
}
function disk(){
 return new Promise((ok,fail)=>{
  const cb=e=>{
   if(e.data==='error')fail(Error('Error de disco'))
   if(e.data.startsWith('disk:')){native.removeEventListener('message',cb);ok(e.data.slice(5))}
  }
  native.addEventListener('message',cb);native.postMessage('ready')
 })
}
export async function load(){
 const current=await transaction('data',false,s=>s.get('workspace'))
 if(native){
  const file=await disk()
  if(file&&!current)return JSON.parse(file).map(normalize)
 }
 if(current)return current
 const old=localStorage.getItem('scriptflow.v1')
 return old?JSON.parse(old).map(normalize):[]
}
let timer
export async function save(list){
 await transaction('data',true,s=>s.put(list,'workspace'))
 if(native){
  clearTimeout(timer)
  timer=setTimeout(()=>native.postMessage('save:'+JSON.stringify(list)),300)
 }
}
export const versions=p=>transaction('history',false,s=>s.index('project').getAll(p.id)).then(a=>a.sort((x,y)=>y.date-x.date))
export async function snapshot(p,label,auto=false){
 const date=Date.now()
 const items=await versions(p)
 if(auto&&items.some(v=>v.auto&&date-v.date<180000))return
 await transaction('history',true,s=>{
  for(const v of items.filter(v=>v.auto).slice(auto?19:20))s.delete(v.id)
  s.put({id:uid(),date,project:p.id,label,auto,value:p})
 })
}
export const forget=id=>transaction('history',true,s=>s.delete(id))

// Three-way review. Revisions use stable entity IDs, independent of their local project ID.
export function differences(local,other,base){
 const rows=[],same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
 function add(type,key,a,b,prev,format){
  if(same(a,b)||base&&same(prev,b)||!base&&!b)return
  rows.push({type,key,a,b,before:format(a),after:format(b),conflict:base?!same(prev,a):!!a})
 }
 for(const [type,read,format] of [
  ['Nodo',allNodes,n=>n?n.title+' · '+n.status+' · '+(n.group||'Sin acto')+' · '+n.kind+' · '+n.color+' · ('+Math.round(n.x)+', '+Math.round(n.y)+')\n'+plain(n.html)+(n.visuals||[]).map(c=>'\n'+c.type+' · '+c.text+' '+(c.sound||'')+' '+c.quote+' '+c.url+(c.ready?' ✓':'')).join('')+(n.alts.length?'\n'+n.alts.map(a=>a.name+': '+plain(a.html)).join('\n'):''):'—'],
  ['Marco',p=>p.frames||[],f=>f?[f.name,f.color,f.x,f.y,f.width,f.height].join(' '):'—'],
  ['Recurso',p=>p.resources,r=>r?[r.name,r.status,r.url,r.notes,r.quote,r.file].join(' '):'—'],
  ['Comentario',p=>p.comments,c=>c?c.author+' · '+c.text+(c.done?' ✓':''):'—'],
  ['Enlace',p=>p.links,l=>l?(l.label||'Conexión')+' '+l.source.slice(0,6)+' → '+l.target.slice(0,6):'—']
 ]){
  const sets=[local,other,base].map(p=>new Map((p?read(p):[]).map(x=>[x.id,x])))
  for(const key of new Set([...sets[0].keys(),...sets[1].keys()]))add(type,key,...sets.map(m=>m.get(key)),format)
 }
 const order=p=>p?.nodes.map(n=>n.id)
 const names=new Map([...allNodes(local),...allNodes(other)].map(n=>[n.id,n.title]))
 add('Orden','order',order(local),order(other),order(base),v=>v.map(id=>names.get(id)).join(' → '))
 return rows
}
export function merge(local,rows){
 const nodes=allNodes(local),resources=[...local.resources],links=[...local.links],comments=[...local.comments]
 const frames=[...(local.frames||[])]
 const lists={Marco:frames,Nodo:nodes,Recurso:resources,Enlace:links,Comentario:comments}
 for(const {type,key,b} of rows){
  const list=lists[type];if(!list)continue
  const i=list.findIndex(x=>x.id===key)
  if(i!==-1)list.splice(i,1,...(b?[b]:[]));else if(b)list.push(b)
 }
 const order=rows.find(r=>r.type==='Orden')?.b
 const live=nodes.filter(n=>!outside(n))
 if(order)live.sort((a,b)=>(order.includes(a.id)?order.indexOf(a.id):Infinity)-(order.includes(b.id)?order.indexOf(b.id):Infinity))
 return {...local,frames,nodes:live,bank:nodes.filter(outside),links:links.filter(l=>[l.source,l.target].every(id=>nodes.some(n=>n.id===id))),resources,comments}
}
export const safeImage=s=>/^data:image\/(png|jpeg|gif|webp);base64,[a-zA-Z0-9+/=]+$/.test(str(s))
