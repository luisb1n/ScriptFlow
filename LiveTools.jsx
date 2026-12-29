import {SectionPanel} from './Sections'
import {shortcut,hint} from './Workspace'
import {Highlight,useMatches} from './WritingTools'
import {ActionIcon} from './Actions'
import React,{useEffect,useRef,useState} from 'react'
import {X} from 'lucide-react'
import {colors,kinds,plain} from './vault'
import {changeMap,duplicateChapters,mapHistory,removeChapters} from './live-model'

const commands=[
 ['commands','Comandos','Ctrl + K'],['keys','Atajos de teclado','Ctrl + /'],
 ['find','Buscar en el guion','Ctrl + F'],['replace','Buscar y reemplazar','Ctrl + H'],
 ['save','Descargar copia','Ctrl + S'],['history','Historial del fragmento','Ctrl + Mayús + S'],
 ['add','Nuevo capítulo','Ctrl + Intro'],['duplicate','Duplicar','Ctrl + D'],
 ['undo','Deshacer','Ctrl + Z'],['redo','Rehacer','Ctrl + Y'],
 ['script','Guion'],['map','Mapa'],['both','Dividir'],['node','Opciones del nodo'],
 ['write','Escribir en el capítulo'],['group','Secciones'],['lock','Bloquear posición'],
 ['fit','Encuadrar'],['layout','Ordenar automáticamente'],['filter','Filtrar mapa'],
 ['copy','Copiar nodos','Ctrl + C'],['paste','Pegar nodos','Ctrl + V'],['remove','Eliminar','Supr']
]
const labels=Object.fromEntries(commands)
const mapOnly=['fit','layout','filter','copy','paste']
const nodeOnly=['node','write','lock','duplicate','copy']
const help=[['Seleccionar varios nodos','Arrastrar en el fondo'],['Desplazar el mapa','Espacio + arrastrar'],['Zoom del panel activo en Dividir','Ctrl + / Ctrl −'],['Restablecer zoom en Dividir','Ctrl + 0'],['Negrita, cursiva y subrayado','Ctrl + B / I / U'],['Cambiar de página','Re Pág / Av Pág'],['Seleccionar varios nodos','Mayús + clic'],['Cerrar o dejar de seguir','Esc']]
export function LiveTools({api,actions,room,draft,selected,select,board,go,change,add,live,saveCopy,inspect,tell,av}){
 const [panel,open]=useState(''),[ctx,context]=useState(null),[query,search]=useState(''),[replacement,replace]=useState('')
 useMatches(live,['find','replace'].includes(panel)?query:'')
 const history=useRef(),copied=useRef([])
 const n=draft.nodes.find(v=>v.id===selected)
 function close(){context(null);open('');search('');replace('')}
 function menu(ev,id){
  ev.preventDefault()
  if(id!==undefined)select(id)
  context({x:Math.max(4,Math.min(innerWidth-254,ev.clientX)),y:Math.max(4,Math.min(innerHeight-425,ev.clientY))})
 }
 function edit(diff,items=[n]){
  const ids=new Set(items.map(v=>v.id))
  changeMap(room.doc,draft,{nodes:draft.nodes.map(v=>ids.has(v.id)?{...v,...diff}:v)})
 }
 function run(key,id=selected){
  close()
  const map=board?actions.current:null
  const node=draft.nodes.find(v=>v.id===id)
  const items=map?.chosen.length?draft.nodes.filter(v=>map.chosen.includes(v.id)):node?[node]:[]
  if(nodeOnly.includes(key)&&!items.length)return tell('Selecciona un capítulo.')
  switch(key){
   case 'script':case 'map':case 'both':return change(key)
   case 'save':return saveCopy()
   case 'history':return inspect(true)
   case 'add':return map?map.add():add()
   case 'fit':return map?.fit()
   case 'filter':return map?.filter()
   case 'layout':return map?.arrangeAll()
   case 'write':return node&&go(node)
   case 'group':return open('group')
   case 'lock':return edit({locked:!items[0].locked},items)
   case 'undoVisual':return history.current.undo()
   case 'redoVisual':return history.current.redo()
   case 'undo':case 'redo':return map||av?history.current[key]():live.current?.commands[key]()
   case 'copy':copied.current=items;return tell('Nodos copiados · '+items.length)
   case 'paste':case 'duplicate':{
    const source=key==='paste'?copied.current:items
    if(!source.length)return tell('Primero copia un nodo del mapa.')
    const next=duplicateChapters(room.doc,draft,source)
    if(map){map.pick(next);requestAnimationFrame(()=>actions.current?.fit())}
    else go({id:next})
    return
   }
   case 'remove':{
    if(map?.edge)return map.run('remove')
    if(!items.length)return
    if(items.length===draft.nodes.length)return tell('La sala necesita al menos un capítulo.')
    if(!confirm('¿Eliminar '+(items.length===1?'«'+items[0].title+'»':items.length+' capítulos')+' y sus enlaces para todos?'))return
    if(removeChapters(room.doc,new Set(items.map(v=>v.id)))){
     if(map)map.pick(null)
     else select(null)
    }
    return
   }
   default:open(key)
  }
 }
 api.current={menu,run}
 useEffect(()=>{
  const undo=mapHistory(room.doc)
  history.current=undo
  return()=>undo.destroy()
 },[room.doc])
 useEffect(()=>{
  function away(e){if(!e.target.closest('.context'))context(null)}
  function keys(e){
   if(e.target.closest('.helpGuide,.workspacePrefs'))return
   if(e.key==='Escape'){if(!panel&&!ctx&&board)actions.current?.pick(null);close();return}
   if(panel||e.isComposing)return
   const key=e.key.toLowerCase(),typing=e.target.closest('input,textarea,select,[contenteditable=true]')
   const combo=e.ctrlKey||e.metaKey
   if(typing&&['z','y','c','v','backspace','delete'].includes(key))return
   let action=combo?({k:'commands',f:'find',h:'replace',s:e.shiftKey?'history':'save',d:'duplicate',enter:'add','/':'keys',z:e.shiftKey?'redo':'undo',y:'redo'})[key]:null
   if(combo)action=shortcut(e,action)
   if(action==='ideas')return
   if(board&&!typing){
    if(combo&&key==='c')action='copy'
    if(!combo&&['backspace','delete'].includes(key))action='remove'
   }
   if(!action)return
   e.preventDefault();e.stopPropagation();run(action)
  }
  function paste(e){if(board&&!panel&&copied.current.length&&!e.clipboardData?.files.length&&!e.target.closest('input,textarea,select,[contenteditable],dialog')){e.preventDefault();run('paste')}}
  window.addEventListener('paste',paste)
  window.addEventListener('pointerdown',away)
  window.addEventListener('keydown',keys,true)
  return()=>{window.removeEventListener('paste',paste);window.removeEventListener('pointerdown',away);window.removeEventListener('keydown',keys,true)}
 })
 function replaceIn(v){
  const editor=live.current
  if(!query.trim()||!editor)return
  const tr=editor.state.tr,ranges=[]
  editor.state.doc.forEach((chapter,start)=>{
   if(chapter.attrs.key!==v.id)return
   chapter.descendants((text,offset)=>{
    if(!text.isText)return
    let at=0
    while((at=text.text.indexOf(query,at))>=0){ranges.push(start+1+offset+at);at+=query.length}
   })
  })
  if(!ranges.length)return tell('Sin coincidencias exactas dentro del mismo formato.')
  if(!confirm('¿Reemplazar '+ranges.length+' coincidencias en «'+v.title+'» para todos?'))return
  for(const at of ranges.reverse())tr.insertText(replacement,at,at+query.length)
  editor.view.dispatch(tr);close();go(v)
 }
 if(ctx){
  const multi=board&&actions.current?.chosen.length>1
  const keys=multi?['group','duplicate','remove']:n?['node','write','history','group','lock','duplicate','remove']:['add','find','commands','keys']
  if(board&&!n&&!multi)keys.push('fit','filter','layout')
  return <div className="context" style={{left:ctx.x,top:ctx.y}}>{keys.map(k=><button key={k} data-action={k} onClick={()=>run(k)}><ActionIcon action={k}/>{k==='lock'&&n.locked?'Desbloquear posición':labels[k]}<kbd>{hint(k)}</kbd></button>)}</div>
 }
 if(!panel)return null
 const matches=value=>value.toLowerCase().includes(query.toLowerCase())
 return <div className="shade" onMouseDown={e=>{if(e.target===e.currentTarget)close()}}>
 <section className="pane" role="dialog" aria-label={labels[panel]} aria-modal="true">
 <div className="paneHead"><h2>{labels[panel]}</h2><button title="Cerrar ventana" onClick={close}><X size={18}/></button></div>
 <div className="paneBody">
 {panel==='group'&&<SectionPanel p={{...draft,bank:[]}} chosen={board?actions.current?.chosen:[]} n={n} close={close} commit={diff=>changeMap(room.doc,draft,diff)}/>}
 {panel==='keys'&&[...commands.filter(v=>v[2]).map(([id,v,k])=>[v,hint(id,k)]),...help].map(([v,k])=><div className="keyrow" key={k}>{v}<kbd>{k}</kbd></div>)}
 {panel==='commands'&&<><input autoFocus placeholder="Buscar comando" value={query} onChange={e=>search(e.target.value)}/>
 {commands.filter(([k,v])=>k!=='commands'&&matches(v)&&(board||!mapOnly.includes(k))&&(n||!nodeOnly.includes(k))).map(([k,v,h])=><button className="command" key={k} data-action={k} onClick={()=>run(k)}><ActionIcon action={k}/>{v}<small>{hint(k,h)}</small></button>)}</>}
 {['find','replace'].includes(panel)&&<><input autoFocus placeholder="Buscar en el guion" value={query} onChange={e=>search(e.target.value)}/>
 {panel==='replace'?<><input placeholder="Reemplazar por" value={replacement} onChange={e=>replace(e.target.value)}/><small>Se reemplaza el texto exacto dentro de cada tramo con el mismo formato.</small></>:<button onClick={()=>open('replace')}>Reemplazar</button>}
 {draft.nodes.filter(v=>matches(v.title+' '+plain(v.html))).map(v=><div className="line" key={v.id}><button className="result" onClick={()=>{close();go(v)}}><b><Highlight text={v.title||'Sin título'} query={query}/></b><span><Highlight text={plain(v.html)} query={query}/></span></button>
 {panel==='replace'&&<button data-action="replace" disabled={!query.trim()} onClick={()=>replaceIn(v)}>Reemplazar en este capítulo</button>}</div>)}</>}
 {panel==='node'&&n&&<><b>{n.title}</b><div className="line"><select aria-label="Tipo" value={n.kind} onChange={e=>edit({kind:e.target.value,color:colors[kinds.indexOf(e.target.value)]})}>{kinds.map(k=><option key={k}>{k}</option>)}</select>
 <select aria-label="Estado" value={n.status} onChange={e=>edit({status:e.target.value})}><option>Borrador</option><option>Confirmado</option></select></div>
 {['write','group','history','duplicate','remove'].map(k=><button className="command" key={k} data-action={k} onClick={()=>run(k)}><ActionIcon action={k}/>{labels[k]}</button>)}</>}
 </div></section></div>
}
