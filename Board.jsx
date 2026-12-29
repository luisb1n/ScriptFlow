import {ProductionTabs} from './Production'
import {tone} from './schemes'
import {sectionsOf,stats,sectionTarget,dropCards} from './Sections'
import {Frame,BringToFront,SendToBack} from 'lucide-react'
import {Frames} from './Frames'
import {Obstacles} from './Arrow'
import {align} from './geometry'
import {readPicture} from './WritingTools'
import {Divider} from './Workspace'
import {useSplitZoom} from './useSplitZoom'
import {GridBackground,GridPicker,useGrid} from './Grid'
import React,{useState,useLayoutEffect,useEffect,useRef,useMemo} from 'react'
import {ReactFlow,Handle,Position,SelectionMode,ConnectionMode,applyNodeChanges,MiniMap,useReactFlow} from '@xyflow/react'
import {Flame,Layers3,AlignLeft,Shuffle,Flag,Lightbulb,Link2,ChevronDown,ChevronRight,Lock,Plus,Minus,Maximize,Map as MapIcon,Filter,LayoutGrid,MoreHorizontal,GitBranch,BookOpen,Network} from 'lucide-react'
import {uid,allNodes,outside,plain,words,kinds,states} from './vault'
import {edgeTypes} from './Arrow'
import {storyEdges} from './narrative'
import {Star} from 'lucide-react'
import {bounds,fromTopLeft,centerOf,atCenter,importance,levels} from './importance'
import './importance.css'

function stickyText(v){
 const text=plain(v.html)
 return outside(v)&&text===v.title?'':text
}
function Handles(){
 return Object.entries({l:Position.Left,r:Position.Right,b:Position.Bottom,t:Position.Top}).map(([id,pos])=><Handle key={id} id={id} type="source" position={pos}/>)
}
function Card({data:d}){
 const {v,index,threads,api}=d
 const [title,type]=useState(null),timer=useRef()
 useEffect(()=>()=>clearTimeout(timer.current),[])
 const Icon=[Flame,Layers3,AlignLeft,Shuffle,Flag,Lightbulb][kinds.indexOf(v.kind)]
 const level=importance(v),compact=level==='compact'
 const sticky=v.status==='Nota'||v.status==='Idea'||v.kind==='Idea'
 return <>{api.current.production&&!!(d.alts||v.visuals?.length)&&<ProductionTabs shared={api.current.shared} n={v} show={(tab)=>api.current.production(tab,v)} card/>}<article data-level={level} aria-label={(v.title||'Sin título')+' · '+levels[level].label} style={{'--tone':tone(v),'--note':tone(v)}} className={(d.active?' active':'')+(outside(v)?' offscript':'')+(sticky?' sticky':'')}>
 {d.peers?.length>0&&<div className="liveBadges">{d.peers.map(({clientId,user})=><b key={clientId} style={{backgroundColor:/^#[a-f0-9]{6}$/i.test(user.color)?user.color:'#584a80'}}>{user.name.slice(0,24)}</b>)}</div>}
 <div className="tag"><Icon size={compact?14:16}/>{outside(v)?v.status:v.kind}{v.locked&&<Lock size={13}/>}
 {level==='key'&&<b className="levelStar"><Star size={12} fill="currentColor"/>Clave</b>}
 <span>{index<0?'':String(index+1).padStart(2,'0')}</span>
 <button className="nodrag" title="Opciones del nodo" onClick={e=>{e.stopPropagation();api.current.options(v)}}><MoreHorizontal size={16}/></button></div>
 {d.image&&<img className="thumb" alt="" src={d.image}/>}
 {title!==null?<input className="nodrag directTitle" aria-label="Título del nodo" autoFocus value={title.value} onChange={e=>type({...title,value:e.target.value})} onClick={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==='Escape')type(null);if(e.key==='Enter')e.target.blur()}} onBlur={()=>{if(title.value!==title.old)api.current.rename(v.id,title.value,title.old);type(null)}}/>:<h3 title="Doble clic para editar el título" onClick={e=>{if(e.detail===1)api.current.recent.current={x:e.clientX,y:e.clientY,time:performance.now(),id:v.id,edit:()=>{clearTimeout(timer.current);type({old:v.title,value:v.title})}}
 if(!e.shiftKey&&!api.current.n&&!api.current.shared){e.stopPropagation();clearTimeout(timer.current);timer.current=setTimeout(()=>api.current.select(v.id),310)}}} onDoubleClick={e=>{clearTimeout(timer.current);e.stopPropagation();type({old:v.title,value:v.title})}}>{v.title||'Sin título'}</h3>}<div className="excerpt">{d.text||(sticky?'':'Haz clic para escribir…')}</div>
 <small>{d.count} {compact?'pal.':'palabras'} {d.sources&&<BookOpen size={13}/>}</small>
 {!!threads.length&&<button className={'nodrag storybadge '+(threads.some(t=>t.status)?'warn':'')} title="Ver conexiones de este nodo"
 onClick={ev=>{ev.stopPropagation();api.current.openStory((threads.find(t=>t.status)||threads[0]).id)}}><Link2 size={13}/>{threads.length}</button>}
 <Handles/></article></>
}
function Act({data:d}){
 return <div className={'act '+(d.fold?'folded':'')} style={{'--tone':d.color}}>
 <button className="nodrag" title={d.fold?'Expandir sección':'Contraer sección'} onClick={e=>{e.stopPropagation();d.api.current.fold(d.key)}}>
 {d.fold?<ChevronRight size={16}/>:<ChevronDown size={16}/>}<b>{d.name}</b><small>{stats(d.list)}</small></button>
 {d.fold&&<><span>{d.list.map(n=>n.title).join('  /  ')}</span><Handles/></>}</div>
}
const nodeTypes={card:Card,act:Act}
export function Board(a){
 const {p,n,report,select,openStory,controls,choose,commit,folded,notify,e,run,chosen,setChosen,ctx,addIdea,go,board,split}=a
 const [grid,setGrid]=useGrid()
 const [moving,moveFrame]=useState(null)
 const [target,setTarget]=useState(null)
 const api=useRef(),recent=useRef()
 api.current={...a,recent,options:v=>{select(v.id);a.open('node',v)}}
 const flow=useReactFlow(),box=useRef(),[zoom,scale]=useState(1),[mini,map]=useState(false),[filter,popup]=useState(false),[q,search]=useState(''),[status,setStatus]=useState(''),[wires,display]=useState(true),[cards,draw]=useState([])
 useSplitZoom(box,flow,split,a.reading)
 const lastDrag=useRef(0),dragging=useRef(new Set()),marquee=useRef(null)
 const all=useMemo(()=>allNodes(p),[p])
 const matches=all.filter(v=>(!status||v.status===status)&&(!q||(v.title+' '+plain(v.html)+' '+v.group).toLowerCase().includes(q.toLowerCase())))
 const layout=useMemo(()=>{
 const acts=[],hidden=new Map()
 for(const section of sectionsOf(p)){
  if(!folded.includes(section.id))continue
  const list=section.list.filter(v=>matches.includes(v)&&!hidden.has(v.id))
  if(!list.length)continue
  const id='act:'+section.id
  for(const v of list)hidden.set(v.id,id)
  acts.push({id,type:'act',position:{x:section.x,y:section.y},selectable:false,draggable:!section.list.some(v=>v.locked),zIndex:all.length+1,
   style:{width:308,height:128},data:{api,name:section.name,key:section.id,list:section.list,fold:true,color:'var(--role-8)'}})
 }
 const data=matches.filter(v=>!hidden.has(v.id)).map(v=>{
  const count=words(v.html)
  const {x,y,width,height}=bounds(v)
  return {id:v.id,type:'card',zIndex:v.layer||0,position:{x,y},style:{width,height},draggable:!v.locked,selected:chosen.includes(v.id),
  data:{api,v,count,peers:a.peers?.filter(u=>u.focus?.id===v.id),text:stickyText(v),index:p.nodes.indexOf(v),active:n===v||chosen.includes(v.id),threads:[...(report.byNode.get(v.id)||[])],alts:v.alts?.length||0,sources:p.resources.some(r=>r.node===v.id),image:v.html.match(/<img src="([^"]+)"/)?.[1]||p.resources.find(r=>r.node===v.id&&r.data?.startsWith('data:image/'))?.data}}
 })
 const visible=new Set(matches.map(v=>v.id))
 const edges=!wires?[]:p.links.map(l=>{
  const color=l.ref?'var(--role-7)':'var(--role-6)'
  const source=matches.find(v=>v.id===l.source),target=matches.find(v=>v.id===l.target)
  let sourceHandle=l.sourceHandle,targetHandle=l.targetHandle
  if(source&&target){
   const dx=target.x-source.x,dy=target.y-source.y
   ;[sourceHandle,targetHandle]=Math.abs(dx)>Math.abs(dy)?dx>0?['r','l']:['l','r']:dy>0?['b','t']:['t','b']
  }
  return {...l,sourceHandle,targetHandle,type:'arrow',data:{bend:sourceHandle===targetHandle?{offset:40}:null},labelStyle:{fill:'#18213e'},labelBgStyle:{fill:'#ffffff'},style:{stroke:color,strokeWidth:2,strokeDasharray:l.ref?'7 6':undefined},interactionWidth:22}
 }).concat(storyEdges(report.items,p.nodes)).filter(l=>visible.has(l.source)&&visible.has(l.target)).map(l=>({...l,source:hidden.get(l.source)||l.source,target:hidden.get(l.target)||l.target})).filter(l=>l.source!==l.target||!l.source.startsWith('act:'))
 return {cards:[...acts,...data],edges,hidden}
 },[p,n,report,chosen,wires,q,status,folded,e,a.peers])
 // Awareness and remote edits refresh card content. React Flow owns the
 // positions of the locally dragged cards until the pointer is released.
 useLayoutEffect(()=>{
  const local=dragging.current,selection=marquee.current
  draw(previous=>{
   if(selection)return layout.cards.map(v=>({...v,selected:selection.has(v.id)}))
   if(!local.size)return layout.cards
   const prior=new Map(previous.map(v=>[v.id,v]))
   return layout.cards.map(v=>{
    const old=local.has(v.id)&&prior.get(v.id)
    return old?{...v,position:old.position,dragging:true}:v
   })
  })
 },[layout])
 const [drawing,setDrawing]=useState(false),[guides,guide]=useState([])
 const duplicate=useRef(false),viewKey='sf.view.'+(a.roomId||p.id),restored=useRef('')
 const shown=useMemo(()=>moving?cards.map(v=>{
  if(!moving.ids.has(v.id))return v
  return {...v,position:{x:v.position.x+moving.dx,y:v.position.y+moving.dy}}
 }):cards,[cards,moving])
 const obstacles=useMemo(()=>shown.filter(c=>c.type==='card'||c.data.fold).map(({id,position:{x,y},style:{width,height}})=>({id,l:x-12,r:x+width+12,t:y-12,b:y+height+12})),[shown])
 function snapped(id,position){
  const c=layout.cards.find(v=>v.id===id)
  if(dragging.current.size!==1||c?.type!=='card')return {position,guides:[]}
  return align({...position,...c.style},layout.cards.filter(v=>v.type==='card'&&v.id!==id).map(v=>({...v.position,...v.style})),grid,zoom)
 }
 function layer(front){
  const order=all.slice().sort((x,y)=>(x.layer||0)-(y.layer||0))
  const ids=chosen.length?chosen:[n.id]
  const rank=order.sort((x,y)=>(ids.includes(x.id)-ids.includes(y.id))*(front?1:-1))
  const update=v=>({...v,layer:rank.indexOf(v)})
  commit({nodes:p.nodes.map(update),bank:p.bank.map(update)})
 }
 useEffect(()=>{
  function paste(ev){
   if(ev.target.closest('input,textarea,[contenteditable]')||document.querySelector('.shade,dialog[open]'))return
   const image=ev.clipboardData?.files[0]
   if(!image?.type.startsWith('image/'))return
   ev.preventDefault()
   readPicture(image,src=>api.current.picture(src,board.current.center()))
  }
  window.addEventListener('paste',paste)
  return()=>window.removeEventListener('paste',paste)
 },[])
 function fit(){
 const el=box.current;if(!el||!layout.cards.length&&!p.frames?.length)return
 const items=layout.cards.concat(sectionsOf(p).filter(f=>!folded.includes(f.id)).map(f=>({position:{x:f.x,y:f.y-34},style:{width:f.width,height:f.height+34}})))
 if(!items.length)return
 const x=Math.min(...items.map(v=>v.position.x)),y=Math.min(...items.map(v=>v.position.y))
 const w=Math.max(...items.map(v=>v.position.x+v.style.width))-x,h=Math.max(...items.map(v=>v.position.y+v.style.height))-y
 const z=Math.max(.045,Math.min(1.12,(el.clientWidth-25)/(w+174),(el.clientHeight-155)/(h+65)))
 flow.setViewport({x:el.clientWidth/2-(x+w/2)*z,y:el.clientHeight/2-(y+h/2)*z,zoom:z},{duration:180})
 }
 useEffect(()=>{const t=setTimeout(()=>{
  if(restored.current!==viewKey){
   restored.current=viewKey
   try{const v=JSON.parse(localStorage.getItem(viewKey));if(v&&[v.x,v.y,v.zoom].every(Number.isFinite)){flow.setViewport(v);return}}catch{}
  }
  fit()
 },110);return()=>clearTimeout(t)},[p.id,q,status,split,a.fitToken])
 // Opening the inspector narrows the canvas. Pan only as far as needed to keep the card visible.
 useEffect(()=>{
  if(!n||a.shared||chosen.length>1)return
  const frame=requestAnimationFrame(()=>{
   const el=box.current
   if(!el)return
   const {x,y,zoom}=flow.getViewport(),r=bounds(n)
   const shift=(pos,length,space)=>{
    if(length+40>space)return (space-length)/2-pos
    return pos<20?20-pos:Math.min(0,space-20-pos-length)
   }
   const dx=shift(x+r.x*zoom,r.width*zoom,el.clientWidth)
   const dy=shift(y+r.y*zoom,r.height*zoom,el.clientHeight)
   if(dx||dy)flow.setViewport({x:x+dx,y:y+dy,zoom},{duration:160})
  })
  return()=>cancelAnimationFrame(frame)
 },[n?.id,n&&importance(n),split,a.shared])
 board.current={fit,filter:()=>popup(true),follow:(v,viewport)=>{
  search('');setStatus('')
  if(viewport)flow.setCenter(viewport.x,viewport.y,{zoom:viewport.zoom})
  else if(v)flow.setCenter(centerOf(v).x,centerOf(v).y,{zoom:1})
 },center:()=>{const b=box.current.getBoundingClientRect();return flow.screenToFlowPosition({x:b.left+b.width/2,y:b.top+b.height/2})},focus:v=>{search('');setStatus('');setTimeout(()=>flow.setCenter(centerOf(v).x,centerOf(v).y,{zoom:1,duration:220}),220)}}
 function startDrag(ev,card,list){
  duplicate.current=ev.altKey&&card?.type==="card"
  dragging.current=new Set([card,...(list||[])].filter(Boolean).map(v=>v.id))
  if(a.shared&&card?.type==='card')a.point(card.id)
 }
 function destination(ev,positions){
  if(!positions.size)return
  const cursor=ev.touches?.[0]||ev.changedTouches?.[0]||ev
  const point=flow.screenToFlowPosition({x:cursor.clientX,y:cursor.clientY})
  return sectionTarget(p,folded,point,all.filter(v=>positions.has(v.id)).map(v=>({...v,...positions.get(v.id)})))
 }
 function preview(ev,card,list){
  if(card?.type==='card'&&!duplicate.current){
   const positions=new Map()
   for(const v of list?.length?list:[card])if(v.type==='card'&&!v.data.v.locked)positions.set(v.id,fromTopLeft(v.data.v,snapped(v.id,v.position).position))
   setTarget(destination(ev,positions)?.id)
  }
  if(!a.shared||duplicate.current||!card||performance.now()-lastDrag.current<32)return
  lastDrag.current=performance.now()
  const moves=(list?.length?list:[card]).filter(v=>v.type==='card').map(v=>({id:v.id,...fromTopLeft(v.data.v,snapped(v.id,v.position).position)}))
  if(moves.length)a.preview(moves)
 }
 function moved(ev,card,list){
 setTarget(null)
 guide([])
 if(!card||!dragging.current.size)return
 const positions=new Map()
 if(card.type==='act'){
  const old=layout.cards.find(v=>v.id===card.id)
  dragging.current=new Set()
  if(!old)return
  const dx=card.position.x-old.position.x,dy=card.position.y-old.position.y
  const ids=new Set(card.data.list.map(v=>v.id))
  const shift=v=>ids.has(v.id)&&!v.locked?{...v,x:v.x+dx,y:v.y+dy}:v
  commit({nodes:p.nodes.map(shift),bank:p.bank.map(shift),frames:(p.frames||[]).map(f=>f.id===card.data.key?{...f,x:f.x+dx,y:f.y+dy}:f)})
  return
 }else for(const v of list?.length?list:[card])if(v.type==='card')positions.set(v.id,fromTopLeft(v.data.v,snapped(v.id,v.position).position))
 dragging.current=new Set()
 if(duplicate.current){duplicate.current=false;draw(layout.cards);return a.duplicate(all.filter(v=>positions.has(v.id)),positions)}
 commit(dropCards(p,positions,destination(ev,positions)))
 if(a.shared)a.preview(null)
 }
 function drop(ev){
 ev.preventDefault()
 if(a.shared)return
 const pos=flow.screenToFlowPosition({x:ev.clientX,y:ev.clientY})
 const id=ev.dataTransfer.getData('application/x-scriptflow')
 const node=all.find(v=>v.id===id)
 if(node&&!node.locked){const positions=new Map([[id,atCenter(pos)]]);commit(dropCards(p,positions,destination(ev,positions)));a.close();select(id)}
 else if(!node){const text=ev.dataTransfer.getData('text/plain');if(text)addIdea(text.slice(0,38),text,pos)}
 }
 return <div ref={box} className={'canvas board '+(zoom<.47?'far':zoom>1.12?'closeup':'')} onDragOver={ev=>ev.preventDefault()} onDrop={drop}>
 <Obstacles.Provider value={obstacles}>
 <ReactFlow autoPanOnNodeFocus={false} zoomOnDoubleClick={false} onDoubleClick={ev=>{if(!ev.target.classList.contains('react-flow__pane'))return
  // The first click can shift the canvas under the pointer as the inspector opens.
  const last=recent.current
  if(last&&performance.now()-last.time<600&&Math.hypot(ev.clientX-last.x,ev.clientY-last.y)<5){
   recent.current=null;last.edit();return
  }
  a.add(flow.screenToFlowPosition({x:ev.clientX,y:ev.clientY}))}} nodes={shown} nodeTypes={nodeTypes} edgeTypes={edgeTypes} edges={layout.edges}
 selectionOnDrag selectionMode={SelectionMode.Partial} panOnDrag={[1]} panActivationKeyCode="Space" paneClickDistance={4}
 onNodesChange={changes=>{
  if(marquee.current)for(const c of changes)if(c.type==='select'){
   if(c.selected)marquee.current.add(c.id)
   else marquee.current.delete(c.id)
  }
  const adjusted=changes.map(c=>{
   if(c.type!=='position'||!c.position||!c.dragging)return c
   const snap=snapped(c.id,c.position)
   guide(snap.guides)
   return {...c,position:snap.position}
  })
  draw(old=>applyNodeChanges(adjusted,old))
 }}
 onNodeDragStart={startDrag} onNodeDrag={preview}
 onSelectionDragStart={(ev,list)=>startDrag(ev,list[0],list)} onSelectionDrag={(ev,list)=>preview(ev,list[0],list)}
  onNodeDragStop={moved} onSelectionDragStop={(ev,list)=>moved(ev,list[0],list)}
 onNodeClick={(ev,v)=>{
 if(v.type==='act')return
 if(ev.shiftKey){setChosen(ids=>ids.includes(v.id)?ids.filter(x=>x!==v.id):[...new Set([...ids,...(n?[n.id]:[]),v.id])]);return}
 select(v.id);if(split&&!outside(v.data.v))a.nav?.current?.(v.id)
 }}
 onNodeDoubleClick={(_,v)=>{if(v.type==='card')go(v.data.v,'',true)}}
 onSelectionStart={()=>{marquee.current=new Set()}}
 onSelectionEnd={()=>{
  const ids=layout.cards.filter(v=>v.type==='card'&&marquee.current?.has(v.id)).map(v=>v.id)
  marquee.current=null
  select(ids.length===1?ids[0]:null)
  if(ids.length>1)setChosen(ids)
 }}
 onSelectionContextMenu={ev=>ctx(ev,undefined)}
 onPointerCancel={()=>{setTarget(null);guide([]);marquee.current=null;dragging.current=new Set();if(a.shared)a.preview(null)}}
 onNodeContextMenu={(ev,v)=>{if(v.type==='card')ctx(ev,v.id)}}
 onPaneContextMenu={ev=>ctx(ev,null)}
 onEdgeClick={(_,l)=>{if(l.data?.story)openStory(l.data.story);else{select(null);choose(l.id)}}} onPaneClick={()=>select(null)}
 onMove={(_,v)=>scale(v.zoom)} onMoveEnd={(ev,v)=>{if(restored.current===viewKey&&!q&&!status)try{localStorage.setItem(viewKey,JSON.stringify(v))}catch{};if(ev&&a.shared)a.point(null,{...board.current.center(),zoom:v.zoom})}} deleteKeyCode={null} minZoom={.045} maxZoom={2} connectionMode={ConnectionMode.Loose}
 onConnect={c=>{if([c.source,c.target].some(s=>s.startsWith('act:')))return notify('Expande la sección para enlazar sus nodos')
 if(c.source!==c.target&&!p.links.some(l=>l.source===c.source&&l.target===c.target))commit({links:[...p.links,{...c,id:uid()}]})}}>
 <GridBackground grid={grid} zoom={zoom}/>
 {mini&&<MiniMap pannable zoomable nodeColor={v=>v.data.v?tone(v.data.v):"var(--role-8)"} maskColor="#e1e7f680" style={{background:'#fff',width:145,height:100,bottom:50}}/>}
 <Frames key={p.id} {...{p,commit,drawing,setDrawing,guides,moveFrame,notify,target,fold:id=>{select(null);a.fold(id)},folded}}/>
 </ReactFlow></Obstacles.Provider>
 {split&&<Divider side="split"/>}
 {(n||chosen.length>1)&&<div className="layerBtns"><button title="Traer al frente" onClick={()=>layer(true)}><BringToFront size={16}/></button><button title="Enviar al fondo" onClick={()=>layer(false)}><SendToBack size={16}/></button></div>}
 <div className="bar top">{controls}</div>
 {chosen.length>1&&<div className="bar multi"><button onClick={()=>run('groups')}>Crear sección · {chosen.length}</button>
 <button data-action="duplicate" onClick={()=>run('duplicate')}>Duplicar</button></div>}
 <div className="bar review"><button title="Abrir conexiones del guion" onClick={()=>openStory(null)}><Link2 size={16}/><b className={report.issues?'warn':''}>{report.issues} pend.</b></button></div>
 {(!all.length||!matches.length)&&<div className="empty"><Network/><h2>{all.length?'Sin coincidencias':'Tu mapa narrativo'}</h2><button className="primary" data-action={all.length?'filter':'add'} onClick={()=>{if(all.length){search('');setStatus('')}else run('add')}}>{all.length?'Limpiar filtros':'Crear primer nodo'}</button></div>}
 <div className="bar bottom">
 <button title="Alejar" onClick={()=>flow.zoomOut()}><Minus size={15}/></button>{Math.round(zoom*100)}%
 <button title="Acercar" onClick={()=>flow.zoomIn()}><Plus size={15}/></button>
 <button title="Encuadrar" onClick={fit}><Maximize size={15}/></button>
 <button title="Dibujar sección" aria-pressed={drawing} onClick={()=>{select(null);setDrawing(!drawing)}}><Frame size={17}/></button>
 <GridPicker grid={grid} set={setGrid} hideFilter={()=>popup(false)}/>
 <button title="Minimapa" aria-pressed={mini} onClick={()=>map(!mini)}><MapIcon size={16}/></button>
 <button title="Filtrar mapa" aria-pressed={filter||!!status||!!q} onClick={()=>popup(!filter)}><Filter size={16}/></button>
 <button title="Secciones" onClick={()=>run('groups')}><Layers3 size={16}/>{chosen.length||''}</button>
 <button title="Ordenar automáticamente" onClick={()=>a.arrangeAll(true)}><LayoutGrid size={16}/></button></div>
 {filter&&<div className="mapFilter"><input placeholder="Buscar en el mapa" value={q} onChange={ev=>search(ev.target.value)}/><select value={status} onChange={ev=>setStatus(ev.target.value)}><option value="">Todos los estados</option>{states.map(s=><option key={s}>{s}</option>)}</select><label><input type="checkbox" checked={wires} onChange={()=>display(!wires)}/> Mostrar conexiones</label></div>}
 {e&&<div className="bar link">
 <button onClick={()=>run('edge')}>Etiqueta</button><button onClick={()=>commit({links:p.links.map(l=>l===e?{...l,ref:!l.ref}:l)})}>{e.ref?'Normal':'Referencia'}</button><button data-action="remove" onClick={()=>run('remove')}>Eliminar</button></div>}
 </div>
}
