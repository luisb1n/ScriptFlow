import React,{useState,useEffect,useRef,useMemo} from 'react'
import {ReactFlow,Handle,Position,Background,ConnectionMode,MarkerType,applyNodeChanges,MiniMap,useReactFlow} from '@xyflow/react'
import {Flame,Layers3,AlignLeft,Shuffle,Flag,Lightbulb,Clock3,Link2,ChevronDown,ChevronRight,Lock,Plus,Minus,Maximize,Map as MapIcon,Filter,LayoutGrid,MoreHorizontal,GitBranch,BookOpen,Network} from 'lucide-react'
import {uid,allNodes,outside,plain,words,kinds,states} from './vault'
import {stamp} from './Script'
import {storyEdges} from './narrative'

function Handles(){
 return Object.entries({l:Position.Left,r:Position.Right,b:Position.Bottom,t:Position.Top}).map(([id,pos])=><Handle key={id} id={id} type="source" position={pos}/>)
}
function Card({data:d}){
 const {v,index,threads,api}=d
 const Icon=[Flame,Layers3,AlignLeft,Shuffle,Flag,Lightbulb][kinds.indexOf(v.kind)]
 return <article style={{'--tone':v.color}} className={(d.active?' active':'')+(outside(v)?' offscript':'')+(v.status==='Nota'?' sticky':'')}>
 <div className="tag"><Icon size={16}/>{outside(v)?v.status:v.kind}{v.locked&&<Lock size={13}/>}<span>{index<0?'—':String(index+1).padStart(2,'0')}</span>
 <button className="nodrag" title="Opciones del nodo" onClick={e=>{e.stopPropagation();api.current.options(v)}}><MoreHorizontal size={16}/></button></div>
 {d.image&&<img className="thumb" alt="" src={d.image}/>}<h3>{v.title||'Sin título'}</h3><div className="excerpt">{d.text||'Haz clic para escribir…'}</div>
 <small>{!outside(v)&&<><Clock3 size={13}/>{stamp(d.duration)} · </>}{d.count} palabras {d.alts>0&&<><GitBranch size={13}/>{d.alts+1}</>}{d.sources&&<BookOpen size={13}/>}</small>
 {!!threads.length&&<button className={'nodrag storybadge '+(threads.some(t=>t.status)?'warn':'')} title="Ver conexiones de este nodo"
 onClick={ev=>{ev.stopPropagation();api.current.openStory((threads.find(t=>t.status)||threads[0]).id)}}><Link2 size={13}/>{threads.length}</button>}
 <Handles/></article>
}
function Act({data:d}){
 return <div className={'act '+(d.fold?'folded':'')} style={{'--tone':d.color}}>
 <button className="nodrag" title={d.fold?'Expandir acto':'Contraer acto'} onClick={e=>{e.stopPropagation();d.api.current.fold(d.name)}}>
 {d.fold?<ChevronRight size={16}/>:<ChevronDown size={16}/>}<b>{d.name}</b><small>{d.list.length} · {stamp(d.seconds)}</small></button>
 {d.fold&&<><span>{d.list.map(n=>n.title).join('  /  ')}</span><Handles/></>}</div>
}
const nodeTypes={card:Card,act:Act}
export function Board(a){
 const {p,n,report,rate,select,openStory,controls,choose,commit,folded,notify,e,run,chosen,setChosen,ctx,addIdea,go,board,split}=a
 const api=useRef()
 api.current={...a,options:v=>{select(v.id);a.open('node')}}
 const flow=useReactFlow(),box=useRef(),[zoom,scale]=useState(1),[mini,map]=useState(false),[filter,popup]=useState(false),[q,search]=useState(''),[status,setStatus]=useState(''),[wires,display]=useState(true),[cards,draw]=useState([])
 const all=useMemo(()=>allNodes(p),[p])
 const matches=all.filter(v=>(!status||v.status===status)&&(!q||(v.title+' '+plain(v.html)+' '+v.group).toLowerCase().includes(q.toLowerCase())))
 const layout=useMemo(()=>{
 const groups=new Map(),acts=[],hidden=new Map()
 for(const v of matches)if(v.group){if(!groups.has(v.group))groups.set(v.group,[]);groups.get(v.group).push(v)}
 for(const [name,list] of groups){
  const xs=list.map(v=>v.x),ys=list.map(v=>v.y)
  const x=Math.min(...xs)-24,y=Math.min(...ys)-60,fold=folded.includes(name),id='act:'+list[0].id
  if(fold)for(const v of list)hidden.set(v.id,id)
  acts.push({id,type:'act',position:{x,y},selectable:false,draggable:!list.some(v=>v.locked),zIndex:-1,
    style:{width:fold?308:Math.max(...xs)-x+302,height:fold?128:Math.max(...ys)-y+190},
    data:{api,name,list,fold,color:list[0].color,seconds:Math.round(list.reduce((s,v)=>s+(outside(v)?0:words(v.html)),0)*60/rate)}})
 }
 const data=matches.filter(v=>!hidden.has(v.id)).map(v=>{
  const count=words(v.html)
  return {id:v.id,type:'card',position:{x:v.x,y:v.y},draggable:!v.locked,selected:chosen.includes(v.id),
  data:{api,v,count,text:plain(v.html),duration:Math.round(count*60/rate),index:p.nodes.indexOf(v),active:n===v||chosen.includes(v.id),threads:[...(report.byNode.get(v.id)||[])],alts:v.alts?.length||0,sources:p.resources.some(r=>r.node===v.id),image:p.resources.find(r=>r.node===v.id&&r.data?.startsWith('data:image/'))?.data}}
 })
 const visible=new Set(matches.map(v=>v.id))
 const edges=!wires?[]:p.links.map(l=>{
  const color=l===e?'#fff':l.ref?'#b89aff':'#8593b8'
  const source=matches.find(v=>v.id===l.source),target=matches.find(v=>v.id===l.target)
  let sourceHandle=l.sourceHandle,targetHandle=l.targetHandle
  if(source&&target&&l.auto){
   const dx=target.x-source.x,dy=target.y-source.y
   ;[sourceHandle,targetHandle]=Math.abs(dx)>Math.abs(dy)?dx>0?['r','l']:['l','r']:dy>0?['b','t']:['t','b']
  }
  return {...l,sourceHandle,targetHandle,type:sourceHandle===targetHandle?'smoothstep':'default',labelStyle:{fill:'#eee'},labelBgStyle:{fill:'#212532'},style:{stroke:color,strokeWidth:2,strokeDasharray:l.ref?'6 5':undefined},markerEnd:{type:MarkerType.ArrowClosed,color},interactionWidth:22}
 }).concat(storyEdges(report.items,p.nodes)).filter(l=>visible.has(l.source)&&visible.has(l.target)).map(l=>({...l,source:hidden.get(l.source)||l.source,target:hidden.get(l.target)||l.target})).filter(l=>l.source!==l.target||!l.source.startsWith('act:'))
 return {cards:[...acts,...data],edges,hidden}
 },[p,n,report,chosen,rate,wires,q,status,folded,e])
 useEffect(()=>draw(layout.cards),[layout])
 function fit(){
 const el=box.current;if(!el||!layout.cards.length)return
 const x=Math.min(...layout.cards.map(v=>v.position.x)),y=Math.min(...layout.cards.map(v=>v.position.y))
 const w=Math.max(...layout.cards.map(v=>v.position.x+(v.style?.width||278)))-x,h=Math.max(...layout.cards.map(v=>v.position.y+(v.style?.height||166)))-y
 const z=Math.max(.045,Math.min(1.12,(el.clientWidth-25)/(w+174),(el.clientHeight-155)/(h+65)))
 flow.setViewport({x:el.clientWidth/2-(x+w/2)*z,y:el.clientHeight/2-(y+h/2)*z,zoom:z},{duration:180})
 }
 useEffect(()=>{const t=setTimeout(fit,110);return()=>clearTimeout(t)},[p.id,q,status,folded,split,a.fitToken])
 board.current={fit,center:()=>{const b=box.current.getBoundingClientRect();return flow.screenToFlowPosition({x:b.left+b.width/2,y:b.top+b.height/2})},focus:v=>{search('');setStatus('');setTimeout(()=>flow.setCenter(v.x+139,v.y+83,{zoom:1,duration:220}),220)}}
 function moved(_,card,list){
 const positions=new Map()
 if(card.type==='act'){
  const old=layout.cards.find(v=>v.id===card.id)
  for(const v of card.data.list)positions.set(v.id,{x:v.x+card.position.x-old.position.x,y:v.y+card.position.y-old.position.y})
 }else for(const v of list?.length?list:[card])positions.set(v.id,v.position)
 const update=v=>positions.has(v.id)&&!v.locked?{...v,...positions.get(v.id)}:v
 commit({nodes:p.nodes.map(update),bank:p.bank.map(update)})
 }
 function drop(ev){
 ev.preventDefault()
 const pos=flow.screenToFlowPosition({x:ev.clientX,y:ev.clientY})
 const id=ev.dataTransfer.getData('application/x-scriptflow')
 const node=all.find(v=>v.id===id)
 if(node&&!node.locked)a.edit(id,{x:pos.x-137,y:pos.y-80})
 else if(!node){const text=ev.dataTransfer.getData('text/plain');if(text)addIdea(text.slice(0,38),text,pos)}
 }
 return <div ref={box} className={'canvas board '+(zoom<.47?'far':zoom>1.12?'closeup':'')} onDragOver={ev=>ev.preventDefault()} onDrop={drop}>
 <ReactFlow nodes={cards} nodeTypes={nodeTypes} edges={layout.edges} onNodesChange={changes=>draw(old=>applyNodeChanges(changes,old))}
 onNodeDragStop={moved} onSelectionDragStop={(ev,list)=>moved(ev,list[0],list)}
 onNodeClick={(ev,v)=>{
 if(v.type==='act')return
 if(ev.shiftKey){setChosen(ids=>ids.includes(v.id)?ids.filter(x=>x!==v.id):[...new Set([...ids,...(n?[n.id]:[]),v.id])]);return}
 select(v.id);if(split&&!outside(v.data.v))a.nav.current?.(v.id)
 }}
 onNodeDoubleClick={(_,v)=>{if(v.type==='card')go(v.data.v,'',true)}}
 onSelectionEnd={()=>setTimeout(()=>setChosen(flow.getNodes().filter(v=>v.selected&&v.type==='card').map(v=>v.id)),20)}
 onNodeContextMenu={(ev,v)=>{if(v.type==='card')ctx(ev,v.id)}}
 onPaneContextMenu={ev=>ctx(ev,null)}
 onEdgeClick={(_,l)=>{if(l.data?.story)openStory(l.data.story);else{select(null);choose(l.id)}}} onPaneClick={()=>select(null)}
 onMove={(_,v)=>scale(v.zoom)} deleteKeyCode={null} minZoom={.045} maxZoom={2} connectionMode={ConnectionMode.Loose}
 onConnect={c=>{if([c.source,c.target].some(s=>s.startsWith('act:')))return notify('Expande el acto para enlazar sus nodos')
 if(c.source!==c.target&&!p.links.some(l=>l.source===c.source&&l.target===c.target&&l.sourceHandle===c.sourceHandle&&l.targetHandle===c.targetHandle))commit({links:[...p.links,{...c,id:uid()}]})}}>
 <Background gap={21} size={1.1} color="#333747"/>
 {mini&&<MiniMap pannable zoomable nodeColor={v=>v.data.v?.color||'#423762'} maskColor="#13141a99" style={{background:'#20222d',width:145,height:100,bottom:50}}/>}
 </ReactFlow>
 <div className="bar top">{controls}</div>
 {chosen.length>1&&<div className="bar multi"><button onClick={()=>run('groups')}>Agrupar {chosen.length}</button><button onClick={()=>run('duplicate')}>Duplicar</button></div>}
 <div className="bar review"><button title="Abrir conexiones del guion" onClick={()=>openStory(null)}><Link2 size={16}/><b className={report.issues?'warn':''}>{report.issues} pend.</b></button></div>
 {(!all.length||!matches.length)&&<div className="empty"><Network/><h2>{all.length?'Sin coincidencias':'Tu mapa narrativo'}</h2><button className="primary" onClick={()=>{if(all.length){search('');setStatus('')}else run('add')}}>{all.length?'Limpiar filtros':'Crear primer nodo'}</button></div>}
 <div className="bar bottom">
 <button title="Alejar" onClick={()=>flow.zoomOut()}><Minus size={15}/></button>{Math.round(zoom*100)}%
 <button title="Acercar" onClick={()=>flow.zoomIn()}><Plus size={15}/></button>
 <button title="Encuadrar" onClick={fit}><Maximize size={15}/></button>
 <button title="Minimapa" aria-pressed={mini} onClick={()=>map(!mini)}><MapIcon size={16}/></button>
 <button title="Filtrar mapa" aria-pressed={filter||!!status||!!q} onClick={()=>popup(!filter)}><Filter size={16}/></button>
 <button title="Actos y grupos" onClick={()=>run('groups')}><Layers3 size={16}/>{chosen.length||''}</button>
 <button title="Ordenar automáticamente" onClick={()=>a.arrangeAll(true)}><LayoutGrid size={16}/></button></div>
 {filter&&<div className="mapFilter"><input placeholder="Buscar en el mapa" value={q} onChange={ev=>search(ev.target.value)}/><select value={status} onChange={ev=>setStatus(ev.target.value)}><option value="">Todos los estados</option>{states.map(s=><option key={s}>{s}</option>)}</select><label><input type="checkbox" checked={wires} onChange={()=>display(!wires)}/> Mostrar conexiones</label></div>}
 {e&&<div className="bar link"><button onClick={()=>run('edge')}>Etiqueta</button><button onClick={()=>commit({links:p.links.map(l=>l===e?{...l,ref:!l.ref}:l)})}>{e.ref?'Normal':'Referencia'}</button><button onClick={()=>run('remove')}>Eliminar</button></div>}
 </div>
}
