import React,{useEffect,useRef,useState} from 'react'
import {Background,BackgroundVariant} from '@xyflow/react'
import {Grid3X3,Check} from 'lucide-react'

const storageKey='scriptflow.board.grid'
const variants=[
 [BackgroundVariant.Dots,'Puntos',1.15,'#b7c1d4'],
 [BackgroundVariant.Lines,'Líneas',1,'#dae0eb'],
 [BackgroundVariant.Cross,'Cruces',6,'#bac5d8'],
 ['none','Sin cuadrícula']
]
const sizes=[[16,'Fina'],[24,'Media'],[40,'Amplia']]
export function useGrid(){
 const [grid,update]=useState(()=>{
  try{
   const setting=JSON.parse(localStorage.getItem(storageKey))
   if(variants.some(([v])=>v===setting?.type)&&sizes.some(([g])=>g===setting.gap))return setting
  }catch{}
  return {type:BackgroundVariant.Dots,gap:24}
 })
 function set(change){
  const next={...grid,...change}
  update(next)
  try{localStorage.setItem(storageKey,JSON.stringify(next))}catch{}
 }
 return [grid,set]
}
export function GridBackground({grid,zoom}){
 const [variant,,size,color]=variants.find(([v])=>v===grid.type)
 if(variant==='none')return null
 // Skip subdivisions at low zoom to avoid a solid field of grid lines.
 const factor=2**Math.max(0,Math.ceil(Math.log2(10/(grid.gap*zoom))))
 return <Background variant={variant} size={size*factor} color={color} gap={grid.gap*factor} lineWidth={1}/>
}
export function GridPicker({grid,set,hideFilter}){
 const [open,toggle]=useState(false),box=useRef(),trigger=useRef()
 useEffect(()=>{
  if(!open)return
  const away=e=>{if(!box.current?.contains(e.target))toggle(false)}
  const key=e=>{if(e.key==='Escape'){toggle(false);trigger.current?.focus()}}
  document.addEventListener('pointerdown',away)
  document.addEventListener('keydown',key)
  return()=>{document.removeEventListener('pointerdown',away);document.removeEventListener('keydown',key)}
 },[open])
 return <div className="gridPicker" ref={box}>
 <button title="Cuadrícula" aria-label="Cuadrícula" aria-expanded={open} ref={trigger} onClick={()=>{hideFilter();toggle(!open)}}><Grid3X3 size={17}/></button>
 {open&&<section className="gridOptions" aria-label="Cuadrícula del mapa">
 <h2>Cuadrícula</h2>
 <div className="gridTypes">{variants.map(([type,label])=><button key={type} aria-pressed={type===grid.type} onClick={()=>set({type})}>
 <span className={'gridSample '+type}/>{label}{type===grid.type&&<Check size={13}/>}</button>)}</div>
 <b>Separación</b>
 <div className="gridGaps">{sizes.map(([gap,label])=><button key={gap} disabled={grid.type==='none'} aria-pressed={grid.gap===gap} onClick={()=>set({gap})}>{label}</button>)}</div>
 <label><input type="checkbox" checked={!!grid.snap} onChange={()=>set({snap:!grid.snap})}/> Ajustar a la cuadrícula</label>
 <label><input type="checkbox" checked={grid.magnet!==false} onChange={()=>set({magnet:grid.magnet===false})}/> Guías magnéticas</label>
 </section>}
 </div>
}
