import {schemes,applyScheme} from './schemes'
import React,{useState,useRef,useLayoutEffect} from 'react'
import {createPortal} from 'react-dom'
import {Settings2,X} from 'lucide-react'
const defaults={commands:'k',find:'f',replace:'h',save:'s',duplicate:'d',add:'enter',keys:'/',history:'shift+s',ideas:'shift+i'}
const names={commands:'Comandos',find:'Buscar',replace:'Reemplazar',save:'Guardar copia',duplicate:'Duplicar',add:'Nuevo capítulo',keys:'Atajos',history:'Historial',ideas:'Ideas'}
const options={mini:'Minimapa',filter:'Filtro',layout:'Ordenar mapa',format:'Formato de texto',copy:'Copiar narración'}
let prefs={}
try{prefs=JSON.parse(localStorage.getItem('sf.options'))||{}}catch{}
function bindings(){return {...defaults,...prefs.keys}}
export function shortcut(e,fallback){
 const key=(e.shiftKey?'shift+':'')+e.key.toLowerCase()
 return Object.entries(bindings()).find(([,v])=>key===v)?.[0]||(defaults[fallback]?null:fallback)
}
export function hint(id,fallback){
 const k=bindings()[id]
 return k?'Ctrl + '+k.toUpperCase().replace('SHIFT+','Mayús + ').replace('ENTER','Intro'):({remove:'Supr',undo:'Ctrl + Z',redo:'Ctrl + Y'})[id]||fallback
}
function apply(){
 const root=document.documentElement
 applyScheme(prefs.scheme)
 root.dataset.theme=prefs.theme||'auto'
 root.dataset.hide=Object.keys(options).filter(k=>prefs[k]===false).join(' ')
 for(const k of ['left','right','split'])if(prefs[k])root.style.setProperty('--sf-'+k,prefs[k]+(k==='split'?'%':'px'))
}
function save(diff){prefs={...prefs,...diff};apply();localStorage.setItem('sf.options',JSON.stringify(prefs))}
apply()
export function Divider({side}){
 const start=useRef()
 return <div className={'sfDivider '+side} title="Arrastra para cambiar el ancho" onPointerDown={e=>{
  e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId)
  const parent=e.currentTarget.parentElement
  start.current={width:parent.offsetWidth,base:parent.parentElement.clientWidth,x:e.clientX}
 }} onPointerMove={e=>{
  if(!start.current)return
  const {width,base,x}=start.current,w=width+(e.clientX-x)*(side==='right'?-1:1)
  save({[side]:side==='split'?Math.max(22,Math.min(72,w/base*100)):Math.max(side==='left'?180:260,Math.min(base*.43,w))})
 }} onLostPointerCapture={()=>start.current=null}/>
}
export function Workspace(){
 const ref=useRef(),[settings,set]=useState(prefs),[error,warn]=useState('')
 function change(diff){save(diff);set(prefs);warn('')}
 function record(e,id){
  if(['Control','Shift','Tab','Escape'].includes(e.key))return
  e.preventDefault();e.stopPropagation()
  const key=(e.shiftKey?'shift+':'')+e.key.toLowerCase()
  if(!e.ctrlKey||e.altKey||! /^(shift\+)?([a-z]|enter|\/)$/.test(key)||['b','i','u','c','v','x','a','y','z','shift+z'].includes(key))return warn('Usa Ctrl con una letra libre. También puedes añadir Mayús.')
  if(Object.entries(bindings()).some(([name,v])=>name!==id&&v===key))return warn('Ese atajo ya está asignado.')
  change({keys:{...prefs.keys,[id]:key}})
 }
 useLayoutEffect(()=>{
  const describe=e=>{
   const button=e.target.closest?.('button')
   if(button&&!button.title){const label=button.getAttribute('aria-label')||button.textContent.trim();if(label)button.title=label.slice(0,100)}
  }
  document.addEventListener('pointerover',describe)
  return()=>document.removeEventListener('pointerover',describe)
 },[])
 return <><button title="Personalizar espacio" onClick={()=>{ref.current.showModal();ref.current.scrollTop=0}}><Settings2 size={17}/></button>
 {createPortal(<dialog ref={ref} className="workspacePrefs">
 <div><h2>Personalizar espacio</h2><button title="Cerrar ajustes" onClick={()=>ref.current.close()}><X size={18}/></button></div>
 <label>Tema<select value={settings.theme||'auto'} onChange={e=>change({theme:e.target.value})}><option value="auto">Automático</option><option value="light">Claro</option><option value="dark">Oscuro</option></select></label>
 <h3>Colores del mapa</h3>
 <div className="schemeOptions">{Object.entries(schemes).map(([name,colors])=><button key={name} aria-pressed={(settings.scheme||"Clásico")===name} onClick={()=>change({scheme:name})}>{name}<span>{colors.slice(0,6).map(c=><i key={c} style={{background:c}}/>)}</span></button>)}</div>
 <details><summary>Barra de herramientas</summary>
 {Object.entries(options).map(([k,v])=><label key={k}>{v}<input type="checkbox" checked={settings[k]!==false} onChange={e=>change({[k]:e.target.checked})}/></label>)}
 </details><details><summary>Atajos</summary><p>Elige una acción y pulsa la nueva combinación con Ctrl.</p>
 {error&&<p role="alert">{error}</p>}
 {Object.entries(names).map(([id,name])=><label key={id}>{name}<button onKeyDown={e=>record(e,id)}>{hint(id)}</button></label>)}
 <button onClick={()=>change({keys:{}})}>Restablecer atajos</button></details>
 </dialog>,document.body)}</>
}
