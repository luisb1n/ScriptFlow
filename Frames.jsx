import {sectionsOf,saveSection,stats,enclosed,resizeSection,withMargins} from './Sections'
import React,{useState,useEffect,useRef} from 'react'
import {ViewportPortal,useReactFlow,useViewport} from '@xyflow/react'
import {Trash2,GripHorizontal,Check} from 'lucide-react'
import {uid,allNodes} from './vault'

export function Frames({p,commit,drawing,setDrawing,guides,moveFrame,fold,folded,notify,target}){
 const flow=useReactFlow(),drag=useRef(),[draft,show]=useState(null),[active,edit]=useState(null)
 const frames=sectionsOf(p),{zoom}=useViewport()
 useEffect(()=>{
  const cancel=e=>{if(e.key==='Escape'){drag.current=null;moveFrame(null);show(null);edit(null);setDrawing(false)}}
  window.addEventListener('keydown',cancel)
  return()=>window.removeEventListener('keydown',cancel)
 },[])
 useEffect(()=>{if(drawing)edit(null)},[drawing])
 function point(e){return flow.screenToFlowPosition({x:e.clientX,y:e.clientY})}
 function start(e,f,resize){
  if(e.button!==0||drag.current)return
  if(f)edit(null)
  e.stopPropagation()
  e.currentTarget.setPointerCapture(e.pointerId)
  drag.current={f,resize,origin:point(e),id:f?.id||uid(),pointer:e.pointerId}
 }
 function calc(e){
  const {origin,f,resize,id}=drag.current,end=point(e),x=end.x-origin.x,y=end.y-origin.y
  if(!f&&Math.hypot(x,y)*zoom<6)return {id,x:origin.x-210,y:origin.y-150,width:420,height:300,name:'Sección '+(frames.length+1),color:'#586bea'}
  if(!f)return {id,x:Math.min(origin.x,end.x),y:Math.min(origin.y,end.y),width:Math.max(140,Math.abs(x)),height:Math.max(90,Math.abs(y)),name:'Sección '+(frames.length+1),color:'#586bea'}
  return resize?resizeSection(f,resize,x,y):{...f,x:f.x+x,y:f.y+y}
 }
 function finish(e){
  if(drag.current?.pointer!==e.pointerId)return
  const {f,resize}=drag.current,next=calc(e)
  drag.current=null;moveFrame(null);show(null);setDrawing(false)
  if(!f){edit({...next,list:allNodes(p).filter(v=>enclosed(v,next)),fresh:true});return}
  if(!resize&&Math.hypot(f.x-next.x,f.y-next.y)<2){edit(f);return}
  if(!resize&&f.indexed&&f.list.some(v=>v.locked))return notify('Desbloquea las tarjetas de la sección para moverla.')
  if(resize){
   if(next.x===f.x&&next.y===f.y&&next.width===f.width&&next.height===f.height)return
   const frames=p.frames||[]
   commit({frames:f.indexed?withMargins(frames,next):frames.map(t=>t.id===f.id?{...t,x:next.x,y:next.y,width:next.width,height:next.height}:t)})
   return
  }
  const move=v=>{
   return resize||v.locked||!f.list.some(n=>n.id===v.id)?v:{...v,x:v.x+next.x-f.x,y:v.y+next.y-f.y}
  }
  commit({frames:(p.frames||[]).map(t=>t.id===f.id?{...t,x:next.x,y:next.y,width:next.width,height:next.height}:t),nodes:p.nodes.map(move),bank:p.bank.map(move)})
 }
 function preview(e){
  if(drag.current?.pointer!==e.pointerId)return
  const {f,resize}=drag.current,next=calc(e)
  if(!f||resize&&!f.indexed)next.list=allNodes(p).filter(v=>enclosed(v,next))
  if(f?.indexed&&!resize&&f.list.some(v=>v.locked))return
  if(f&&!resize)moveFrame({ids:new Set(f.list.filter(v=>!v.locked).map(v=>v.id)),dx:next.x-f.x,dy:next.y-f.y})
  show(next)
 }
 const events={onPointerMove:preview,onPointerUp:finish,onLostPointerCapture:e=>{if(drag.current?.pointer===e.pointerId){show(null);moveFrame(null);drag.current=null;setDrawing(false)}},onPointerCancel:()=>{show(null);moveFrame(null);drag.current=null;setDrawing(false)}}
 const update=remove=>{
  const old=frames.find(f=>f.id===active.id)
  if(!old&&(!active.fresh||remove))return edit(null)
  const list=old?.list||allNodes(p).filter(v=>enclosed(v,active))
  if(active.indexed&&!list.length)return edit({...active,indexed:false,list})
  commit(saveSection(p,old,{...active,list},remove))
  edit(null)
 }
 return <>
 <ViewportPortal>
 {frames.filter(f=>!folded.includes(f.id)).map(f=>f.id===draft?.id?draft:f).concat(draft&&!drag.current?.f?draft:active?.fresh?active:[]).map(f=>
 <div className="sfFrame" data-receiving={target===f.id||undefined} key={f.id} data-narrow={f.width*zoom<230||undefined} data-tiny={f.width*zoom<145||undefined} style={{"--unit":Math.min(1,Math.max(.77,Math.sqrt(zoom)))/Math.max(.22,zoom)+"px","--handle":Math.min(46,Math.max(9,16/zoom))+"px",left:f.x,top:f.y,width:f.width,height:f.height,color:'var(--role-8)',background:'color-mix(in srgb,var(--role-8) 7%,transparent)'}}>
 <button className="nodrag nopan" title={f.name+" · "+stats(f.list||[])+" · Clic para editar o arrastra para mover"} disabled={!!f.fresh} onClick={e=>{if(e.detail===0)edit(f)}} onPointerDown={e=>start(e,frames.find(t=>t.id===f.id))} {...events}><GripHorizontal size={14}/><b>{f.name}</b> {f.list&&<small>{stats(f.list)}</small>}</button>
 {f.list?.length>0&&!f.fresh&&<button className="sectionFold nodrag nopan" title="Contraer sección" onClick={()=>fold(f.id)}>−</button>}
 {!f.fresh&&['se','sw','nw','ne','w','e','s','n'].map(dir=><i key={dir} className="nodrag nopan resizeSection" data-side={dir} title="Cambiar tamaño" style={{cursor:dir+'-resize',left:dir.includes('w')?'0%':dir.includes('e')?'100%':'50%',top:dir.includes('n')?'0%':dir.includes('s')?'100%':'50%'}} onPointerDown={e=>start(e,frames.find(t=>t.id===f.id),dir)} {...events}/>)}
 </div>)}
 {guides.map(([key,v,a,b,gap],i)=><div key={i} className="magLine" style={key==='x'?{left:v,top:a,height:b-a,width:1}:{top:v,left:a,width:b-a,height:1}}>{gap&&<b>{Math.round(b-a)}</b>}</div>)}
 </ViewportPortal>
 {drawing&&<div className="frameDraw nopan" onPointerDown={e=>start(e)} {...events}><span>Clic para colocar una sección o arrastra para dibujar · Esc cancela</span></div>}
 {target&&<div className="sectionHint" role="status">Soltar en «{frames.find(f=>f.id===target)?.name}»</div>}
 {active?.fresh&&<div className="sectionShield nopan" onDoubleClick={e=>e.stopPropagation()}/>}
 {active&&<form className="frameForm nodrag nopan" onSubmit={e=>{e.preventDefault();update(false)}}>
 {active.fresh&&<strong>Nueva sección</strong>}
 <input autoFocus onFocus={e=>e.target.select()} aria-label="Nombre de sección" maxLength={90} value={active.name} onChange={e=>edit({...active,name:e.target.value})}/>
 <small>{active.list.length} {active.list.length===1?'tarjeta':'tarjetas'}</small>
 <label><input type="checkbox" disabled={!active.list.length} checked={!!active.indexed} onChange={e=>edit({...active,indexed:e.target.checked})}/> Mostrar en el índice</label>
 <button disabled={!active.name.trim()||active.indexed&&frames.some(f=>f.id!==active.id&&f.indexed&&f.name===active.name.trim())} title="Guardar sección" data-action="add"><Check size={18}/>{active.fresh?"Crear sección":"Guardar"}</button>
 {!active.fresh&&<button type="button" onClick={()=>edit(null)}>Cancelar</button>}
 <button type="button" title={active.fresh?"Cancelar":"Eliminar solo sección"} data-action="remove" onClick={()=>update(true)}><Trash2 size={16}/></button></form>}
 </>
}
