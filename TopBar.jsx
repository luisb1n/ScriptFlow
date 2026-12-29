import React,{useState} from 'react'
import {ChevronDown,ChevronUp} from 'lucide-react'
import './topbar.css'

export function TopBar({children}){
 const key='scriptflow.compactBar'
 const [compact,setCompact]=useState(()=>localStorage.getItem(key)==='1')
 const title=compact?'Expandir barra superior':'Compactar barra superior'
 const Icon=compact?ChevronDown:ChevronUp
 return <header className={compact?'compactBar':''}>
  {children}
  <button className="barToggle" title={title} aria-label={title} aria-expanded={!compact}
   onClick={()=>{setCompact(!compact);localStorage.setItem(key,compact?'0':'1')}}>
   <Icon size={17}/>
  </button>
 </header>
}
