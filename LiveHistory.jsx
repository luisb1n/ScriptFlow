import React,{useEffect,useState} from 'react'
import {History,X,RotateCcw} from 'lucide-react'

function excerpt(old,value){
 if(old===value)return <small>Cambio de formato o marcas</small>
 let i=0,j=0
 while(i<Math.min(old.length,value.length)&&old[i]===value[i])i++
 while(j<Math.min(old.length,value.length)-i&&old.at(-j-1)===value.at(-j-1))j++
 const start=i>45?'…'+old.slice(i-45,i):old.slice(0,i)
 const end=j>50?old.slice(-j,50-j)+'…':old.slice(old.length-j)
 return <p>{start}<del>{old.slice(i,old.length-j)}</del><ins>{value.slice(i,value.length-j)}</ins>{end}</p>
}
function parse(editor,value){
 const node=editor.schema.nodeFromJSON(JSON.parse(value))
 node.check()
 return {node,text:node.textBetween(0,node.content.size,'\n')}
}
function Revision({row,editor,id,restore}){
 let before,after
 try{before=parse(editor,row.previous);after=parse(editor,row.current)}
 catch{return <p>Versión incompatible</p>}
 if(before.node.attrs.key!==id||after.node.attrs.key!==id)return null
 return <section className="liveRevision">
 <b>{row.author}</b><time>{new Date(row.stamp).toLocaleString()}</time>
 {excerpt(before.text,after.text)}
 <details><summary>Comparar y restaurar</summary>
 {[[before,'Antes'],[after,'Después']].map(([v,label])=><div key={label}>
 <strong>{label}</strong><pre>{v.text}</pre>
 <button className="soft" data-action="restore" onClick={()=>restore(v.node)}><RotateCcw size={14}/>Restaurar «{label}»</button>
 </div>)}</details></section>
}
export function LiveHistory({room,draft,live,id,select,close,online}){
 const chapter=draft.nodes.find(v=>v.id===id)||draft.nodes[0]
 const [rows,set]=useState([]),[error,warn]=useState(''),[tick,refresh]=useState(0)
 useEffect(()=>{
  if(!online)return
  const abort=new AbortController()
  set([]);warn('')
  fetch(room.origin+'/rooms/'+room.id+'/history/'+chapter.id,{
   headers:{Authorization:'Bearer '+(room.owner||room.guest)},credentials:'omit',redirect:'error',signal:abort.signal
  }).then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{if(!abort.signal.aborted)set(data)})
   .catch(()=>{if(!abort.signal.aborted)warn('No se pudo leer el historial.')})
  return()=>abort.abort()
 },[chapter.id,room.id,online,tick])
 function restore(node){
  if(!online||!confirm('¿Reemplazar el título, el texto y las marcas de este capítulo para todos? Los demás capítulos se conservarán.'))return
  const editor=live.current
  const {state,view}=editor
  state.doc.forEach((v,pos)=>{
   if(v.attrs.key!==chapter.id||v.eq(node))return
   room.doc.transact(()=>{
    room.doc.getMap('restores').set(chapter.id,crypto.randomUUID())
    view.dispatch(state.tr.replaceWith(pos+1,pos+v.nodeSize-1,node.content))
   },'restore')
  })
  close()
 }
 return <aside className="liveHistory">
 <div className="row"><History size={17}/><h2>Historial del fragmento</h2><button title="Cerrar historial" onClick={close}><X size={17}/></button></div>
 <select aria-label="Capítulo del historial" value={chapter.id} onChange={e=>select(e.target.value)}>
 {draft.nodes.map((n,i)=><option key={n.id} value={n.id}>{i+1} · {n.title||'Sin título'}</option>)}</select>
 <div className="line"><small>Últimos 50 cambios</small><button onClick={()=>refresh(v=>v+1)}>Actualizar</button></div>
 <div className="scroll">{!online?'Conéctate para ver las versiones.':error||(!rows.length?'Sin cambios registrados en este capítulo.':
 rows.map(row=><Revision key={row.rev} row={row} editor={live.current} id={chapter.id} restore={restore}/>))}</div>
 </aside>
}
