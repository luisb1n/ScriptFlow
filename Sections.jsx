import {arrange} from './edit'
import React,{useState} from 'react'
import {bounds} from './importance'
import {allNodes,words,uid} from './vault'

export function enclosed(v,f){
 const r=bounds(v)
 const x=r.x+r.width/2,y=r.y+r.height/2
 return x>=f.x&&y>=f.y&&x<f.x+f.width&&y<f.y+f.height
}
export function wrap(list){
 const boxes=list.map(bounds)
 const x=Math.min(...boxes.map(r=>r.x))-22,y=Math.min(...boxes.map(r=>r.y))-22
 return {x,y,width:Math.max(...boxes.map(r=>r.x+r.width))-x+22,height:Math.max(...boxes.map(r=>r.y+r.height))-y+22}
}
// Prefer the smallest frame under the pointer when sections overlap.
export function sectionTarget(p,folded,point,cards){
 const frames=sectionsOf(p).filter(f=>!folded.includes(f.id)).sort((a,b)=>a.width*a.height-b.width*b.height)
 return frames.find(f=>point&&point.x>=f.x&&point.x<f.x+f.width&&point.y>=f.y&&point.y<f.y+f.height)
  ||frames.find(f=>cards.some(v=>enclosed(v,f)))
}
export function dropCards(p,positions,target){
 const update=v=>{
  if(!positions.has(v.id)||v.locked)return v
  const next={...v,...positions.get(v.id)}
  if(target?.indexed)next.group=target.name
  else if(target&&next.group)next.group=''
  return next
 }
 const nodes=p.nodes.map(update),bank=p.bank.map(update)
 if(!target||target.indexed)return {nodes,bank}
 const box=wrap([...nodes,...bank].filter(v=>positions.has(v.id)&&!v.locked))
 const frames=p.frames.map(f=>{
  if(f.id!==target.id)return f
  const x=Math.min(f.x,box.x),y=Math.min(f.y,box.y)
  return {...f,x,y,width:Math.max(f.x+f.width,box.x+box.width)-x,height:Math.max(f.y+f.height,box.y+box.height)-y}
 })
 return {nodes,bank,frames}
}
export function resizeSection(f,dir,dx,dy){
 const box=f.indexed?wrap(f.list):null
 const left=dir.includes('w')?Math.min(f.x+dx,box?box.x:f.x+f.width-140):f.x
 const top=dir.includes('n')?Math.min(f.y+dy,box?box.y:f.y+f.height-90):f.y
 const right=dir.includes('e')?Math.max(f.x+f.width+dx,box?box.x+box.width:f.x+140):f.x+f.width
 const bottom=dir.includes('s')?Math.max(f.y+f.height+dy,box?box.y+box.height:f.y+90):f.y+f.height
 return {...f,x:left,y:top,width:right-left,height:bottom-top}
}
// Store extra margins relative to the cards so an indexed section still follows its contents.
export function withMargins(frames,f){
 const box=wrap(f.list)
 const margins=[box.x-f.x,box.y-f.y,f.x+f.width-box.x-box.width,f.y+f.height-box.y-box.height].map(x=>Math.max(0,x))
 const old=frames.find(t=>t.margins&&t.name===f.name)
 const keep=frames.filter(t=>t!==old)
 if(margins.some(v=>v>0))keep.push({id:old?.id||uid(),name:f.name,margins,...box,color:'#506ad1'})
 return keep
}
export function sectionsOf(p){
 const all=allNodes(p),byName=new Map()
 for(const n of all)if(n.group){
  if(!byName.has(n.group))byName.set(n.group,[])
  byName.get(n.group).push(n)
 }
 return [...Array.from(byName,([name,list])=>{
  const box=wrap(list)
  const [l,t,r,b]=(p.frames||[]).find(f=>f.margins&&f.name===name)?.margins||[0,0,0,0]
  return {x:box.x-l,y:box.y-t,width:box.width+l+r,height:box.height+t+b,id:'group:'+name,indexed:true,name,list}
 }),
 ...(p.frames||[]).filter(f=>!f.margins).map(f=>({...f,list:all.filter(v=>enclosed(v,f))}))]
}
// Keep visual sections around their cards when the user redistributes the map.
// The temporary grouping keys are used for layout only.
export function arrangeSections(p,vertical=true){
 const all=allNodes(p),visual=sectionsOf(p).filter(s=>!s.indexed)
 const buckets=all.map(v=>{
  const f=visual.find(t=>t.list.includes(v))
  return f&&!v.group?{...v,group:'visual:'+f.id}:v
 })
 const place=arrange(buckets,vertical)
 const positioned=new Map(buckets.map(v=>[v.id,place(v)]))
 const update=v=>{
  const moved=positioned.get(v.id)
  return v.locked?v:{...v,x:moved.x,y:moved.y}
 }
 const frames=visual.map(({list,...f})=>list.length?{...f,...wrap(list.map(update))}:f)
 frames.push(...(p.frames||[]).filter(t=>t.margins))
 return {frames,nodes:p.nodes.map(update),bank:(p.bank||[]).map(update),links:p.links.map(l=>({...l,auto:true}))}
}
export function stats(list){
 const chapters=list.filter(n=>['Borrador','Confirmado'].includes(n.status))
 return chapters.length+' cap. · '+chapters.reduce((s,v)=>s+words(v.html),0)+' pal.'
}
export function saveSection(p,old,values,remove=false){
 const ids=new Set(values.list.map(n=>n.id)),name=values.name.trim()
 const assign=v=>{
  if(!remove&&values.indexed&&ids.has(v.id))return {...v,group:name}
  if(old?.indexed&&v.group===old.name)return {...v,group:''}
  return v
 }
 let frames=(p.frames||[]).filter(f=>f.id!==old?.id)
 if(old?.indexed)frames=frames.flatMap(f=>f.margins&&f.name===old.name?remove||!values.indexed?[]:[{...f,name}]:[f])
 if(!remove&&values.indexed&&!old?.indexed&&values.list.length)frames=withMargins(frames,{...values,name})
 if(!remove&&!values.indexed){
  const {x,y,width,height}=values
  frames.push({id:old&&!old.indexed?old.id:uid(),name,x,y,width,height,color:old?.color||'#506ad1'})
 }
 return {frames,nodes:p.nodes.map(assign),bank:(p.bank||[]).map(assign)}
}
export function SectionPanel({p,commit,chosen=[],n,close,arrangeAll}){
 const list=allNodes(p),sections=sectionsOf(p)
 const current=!chosen.length&&n?.group?sections.find(s=>s.indexed&&s.name===n.group):null
 const [old,edit]=useState(current),[name,set]=useState(current?.name||''),[indexed,index]=useState(true)
 const [ids,select]=useState(current?current.list.map(v=>v.id):chosen.length?chosen:n?[n.id]:[])
 const picked=list.filter(v=>ids.includes(v.id))
 function load(s){
  edit(s);set(s.name);index(!!s.indexed);select(s.list.map(v=>v.id))
 }
 function finish(remove){
  const area=old&&!old.indexed&&!indexed?sections.find(s=>s.id===old.id):picked.length?wrap(picked):old
  if(old&&!sections.some(s=>s.id===old.id))return close()
  commit(saveSection(p,old,{...area,name,indexed,list:picked},remove));close()
 }
 const conflict=indexed&&sections.some(s=>s.indexed&&s.id!==old?.id&&s.name===name.trim())
 return <>
 <input autoFocus onKeyDown={e=>{if(e.key==="Enter"&&!conflict&&name.trim()&&(picked.length||!indexed&&old))finish(false)}} maxLength={90} placeholder="Nombre de sección" value={name} onChange={e=>set(e.target.value)}/>
 <label className="check"><input type="checkbox" checked={indexed} onChange={e=>index(e.target.checked)}/> Mostrar en el índice del guion</label>
 <small>{indexed?'Cada capítulo pertenece a una sección del índice. Se conserva el orden de lectura.':'Solo en el mapa. Incluye las tarjetas cuyo centro quede dentro del rectángulo.'}</small>
 {(indexed||!old||old.indexed)&&<div className="groupList">{list.map(v=><label key={v.id} className="check"><input type="checkbox" checked={ids.includes(v.id)} onChange={()=>select(ids.includes(v.id)?ids.filter(id=>id!==v.id):[...ids,v.id])}/>{v.title||'Sin título'}<small>{v.group}</small></label>)}</div>}
 {conflict&&<small>Selecciona la sección existente para editarla.</small>}
 <div className="line"><button className="primary" disabled={conflict||!name.trim()||!picked.length&&(indexed||!old)} onClick={()=>finish(false)}>{old?'Guardar cambios':'Crear sección'}</button>
 {old&&<button onClick={()=>{edit(null);set('');index(true);select([])}}>Nueva</button>}
 {old&&<button data-action="remove" onClick={()=>finish(true)}>Eliminar solo sección</button>}</div>
 {sections.map(s=><button className="command" key={s.id} onClick={()=>load(s)}>{s.name}<small>{s.indexed?'Índice':'Mapa'} · {stats(s.list)}</small></button>)}
 {arrangeAll&&<button onClick={()=>arrangeAll(true)}>Ordenar mapa automáticamente</button>}
 </>
}
