import React,{useState,useEffect,useRef} from 'react'
import {Check,Minus,Plus,RotateCcw,X} from 'lucide-react'
import courier from '@fontsource/courier-prime/LICENSE?raw'
import serif from '@fontsource-variable/source-serif-4/LICENSE?raw'
import sans from '@fontsource-variable/dm-sans/LICENSE?raw'

const key='scriptflow.reading.1'
const initial={font:'serif',paper:'ivory',size:19,height:1.55,pages:true}
const fonts=[['courier','Courier Prime','Guion'],['serif','Source Serif 4','Editorial'],['sans','DM Sans','Moderna']]
const tones=[['ivory','Marfil'],['white','Blanco'],['night','Noche']]
const heights=[1.35,1.55,1.8]
export function useReading(){
 const [settings,set]=useState(()=>{
  try{
   const d=JSON.parse(localStorage.getItem(key))
  if(fonts.some(([v])=>v===d?.font)&&tones.some(([v])=>v===d.paper)&&heights.includes(d.height)&&Number.isInteger(d.size)&&d.size>=15&&d.size<=26)return {...initial,...d}
  }catch{}
  return initial
 })
 useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(settings))}catch{}},[settings])
 return {settings,set}
}

export function Appearance({reading}){
 const {settings:s,set}=reading
 const [open,show]=useState(false)
 const ref=useRef()
 useEffect(()=>{
  if(!open)return
  function click(e){if(!ref.current?.contains(e.target))show(false)}
  function escape(e){if(e.key==='Escape'){e.stopPropagation();show(false)}}
  document.addEventListener('pointerdown',click)
  document.addEventListener('keydown',escape,true)
  return ()=>{document.removeEventListener('pointerdown',click);document.removeEventListener('keydown',escape,true)}
 },[open])
 return <div className="reading" ref={ref}>
 <button className="aa" title="Apariencia del guion" aria-label="Apariencia del guion" aria-expanded={open}
 onMouseDown={e=>e.preventDefault()} onClick={()=>show(!open)}>Aa</button>
 {open&&<div className="preferences" role="dialog" aria-label="Apariencia del guion" onMouseDown={e=>e.preventDefault()}>
 <div className="prefsHead"><b>Apariencia del guion</b><button title="Cerrar apariencia" onClick={()=>show(false)}><X size={16}/></button></div>
 <div className="prefRow"><b>Vista</b>{[true,false].map(pages=><button key={String(pages)} aria-pressed={s.pages===pages} onClick={()=>set({...s,pages})}>{pages?'Páginas':'Continua'}</button>)}</div>
 <div className="fontList">
 {fonts.map(([font,name,use])=><button key={font} data-font={font} aria-pressed={s.font===font} onClick={()=>set({...s,font})}>
 <span>{name}</span><small>{use}</small>{s.font===font&&<Check size={15}/>}</button>)}
 </div>
 <div className="prefRow"><b>Tamaño</b>
 <button title="Reducir tamaño" disabled={s.size<=15} onClick={()=>set({...s,size:s.size-1})}><Minus size={15}/></button>
 <output>{s.size} px</output>
 <button title="Aumentar tamaño" disabled={s.size>=26} onClick={()=>set({...s,size:s.size+1})}><Plus size={15}/></button></div>
 <div className="prefRow"><b>Interlineado</b>{heights.map(height=><button key={height} aria-pressed={s.height===height} onClick={()=>set({...s,height})}>{String(height).replace('.',',')}</button>)}</div>
 <div className="tones">{tones.map(([paper,label])=><button key={paper} data-paper={paper} aria-pressed={s.paper===paper} onClick={()=>set({...s,paper})}><span/>{label}</button>)}</div>
 <button className="reset" onClick={()=>set(initial)}><RotateCcw size={13}/>Restablecer apariencia</button>
 </div>}
 </div>
}

// Preserve the license texts in the offline HTML alongside the embedded typefaces.
export function FontLicenses(){return <div hidden>{[courier,serif,sans].map((license,i)=><pre key={i}>{license}</pre>)}</div>}
