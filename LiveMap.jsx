import React,{useEffect,useRef,useState} from 'react'
import {ReactFlowProvider} from '@xyflow/react'
import {Feather,Plus,History,Undo2,Redo2} from 'lucide-react'
import {Board} from './Board'
import {arrangeSections} from './Sections'
import {colors,kinds} from './vault'
import {appendChapter,changeMap,renameChapter,duplicateChapters} from './live-model'

export function LiveMap({room,project,selected,select,go,point,target,report,history,story,peers,actions,menu,dispatch,nav,split,toggleOutline,reading,avButton,production}){
 const [edge,choose]=useState(null),[chosen,setChosen]=useState([]),[folded,collapse]=useState([])
 const [fitToken,fit]=useState(0),[notice,tell]=useState('')
 const board=useRef(),timer=useRef()
 // Keep all off-script nodes and their links outside the shared board.
 const ids=new Set(project.nodes.map(v=>v.id))
 const transient=new Map()
 for(const peer of peers)if(Array.isArray(peer.drag))for(const m of peer.drag){
  if(ids.has(m?.id)&&Number.isFinite(m.x)&&Number.isFinite(m.y))transient.set(m.id,m)
 }
 const nodes=project.nodes.map(n=>{
  const at=transient.get(n.id)
  return at&&!n.locked?{...n,x:at.x,y:at.y}:n
 })
 function preview(moves){room.provider.setAwarenessField('drag',moves)}
 useEffect(()=>()=>room.provider.setAwarenessField('drag',null),[room])
 const p={...project,nodes,bank:[],resources:[],links:project.links.filter(e=>ids.has(e.source)&&ids.has(e.target))}
 const n=p.nodes.find(v=>v.id===selected),e=p.links.find(v=>v.id===edge)
 function pick(id){select(id);choose(null);setChosen([]);point(id)}
 function commit(diff){changeMap(room.doc,p,diff);if(diff.frames||diff.links)notify('Mapa actualizado')}
 function notify(s){tell(s);clearTimeout(timer.current);timer.current=setTimeout(()=>tell(''),3000)}
 function duplicate(items,places){pick(duplicateChapters(room.doc,p,items,places))}
 function rename(id,title,old){if(!renameChapter(room.doc,id,title,old))notify('El título cambió en otra ventana. Inténtalo de nuevo.')}
 function picture(src,pos){
  const id=appendChapter(room.doc,pos,'Imagen',p.nodes,src)
  pick(id)
 }
 function add(pos){
  const title=prompt('Título del nuevo capítulo','Nuevo capítulo')?.trim()
  if(!title)return
  const id=appendChapter(room.doc,Number.isFinite(pos?.x)?pos:board.current.center(),title.slice(0,160),p.nodes)
  pick(id)
  fit(v=>v+1)
 }
 function run(action){
  if(action==='add')return add()
  if(action==='duplicate')return dispatch(action)
  if(action==='groups')return dispatch('group')
  if(!e)return
  if(action==='remove')commit({links:p.links.filter(l=>l!==e)})
  if(action==='edge'){
   const label=prompt('Etiqueta de la conexión',e.label||'')
   if(label!==null)commit({links:p.links.map(l=>l===e?{...l,label:label.slice(0,120)}:l)})
  }
 }
 function arrangeAll(){
  commit(arrangeSections(p))
  fit(v=>v+1)
 }
 function fold(group){collapse(prev=>prev.includes(group)?prev.filter(g=>g!==group):[...prev,group])}
 actions.current={pick,chosen,edge:e,run,add,arrangeAll,fit:()=>board.current?.fit(),filter:()=>board.current?.filter()}
 const focus=target?.focus
 const active=p.nodes.find(v=>v.id===focus?.id)
 useEffect(()=>{
  if(!focus)return
  if(folded.length)collapse([])
  const view=focus.viewport
  const valid=view&&[view.x,view.y,view.zoom].every(Number.isFinite)
  if(!active&&!valid)return
  const follow=()=>board.current?.follow(active,valid?view:null)
  follow()
  const afterFit=setTimeout(follow,340)
  return()=>clearTimeout(afterFit)
 },[focus?.id,focus?.viewport?.x,focus?.viewport?.y,focus?.viewport?.zoom,target?.clientId])
 useEffect(()=>()=>clearTimeout(timer.current),[])
 const controls=<>{toggleOutline}<em/><button title="Deshacer en el mapa" onClick={()=>dispatch("undo")}><Undo2 size={16}/></button><button title="Rehacer en el mapa" onClick={()=>dispatch("redo")}><Redo2 size={16}/></button>{avButton}
 {n&&<>
 <button title="Escribir en el capítulo" onClick={()=>go(n)}><Feather size={16}/>Escribir</button>
 <select aria-label="Tipo del capítulo" value={n.kind} onChange={ev=>{
  const kind=ev.target.value
  commit({nodes:p.nodes.map(v=>v===n?{...v,kind,color:colors[kinds.indexOf(kind)]}:v)})
 }}>{kinds.map(k=><option key={k}>{k}</option>)}</select>
 <button title="Historial del capítulo" onClick={history}><History size={16}/></button></>}</>
 return <ReactFlowProvider><Board roomId={room.id} {...{picture,add,rename,duplicate,p,n:active||n,e,chosen,setChosen,choose,folded,fold,report,go,board,controls,commit,fitToken,run,arrangeAll,notify,point,preview,nav,split,reading}}
 shared production={production} peers={peers} select={pick} openStory={story} open={(_,v)=>dispatch('node',v.id)}
 ctx={(ev,id)=>{if(id!==undefined)pick(id);menu(ev,id)}}/>
 {notice&&<div className="toast" role="status">{notice}{notice==='Mapa actualizado'&&<button onClick={()=>{dispatch('undo');tell('')}}>Deshacer</button>}</div>}</ReactFlowProvider>
}
