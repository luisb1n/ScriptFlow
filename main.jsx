import {Production,ProductionTabs} from './Production'
import {TopBar} from './TopBar'
import {Home} from './Home'
import {arrangeSections} from './Sections'
import {tone} from './schemes'
import {Workspace,Divider,shortcut} from './Workspace'
import {writingExtensions} from './WritingTools'
import logo from './scriptflow.jpg'
import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {ReactFlow, Background, Handle, Position, ConnectionMode, MarkerType, useReactFlow, ReactFlowProvider, applyNodeChanges} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import {EditorContent,useEditor} from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import {Workflow,Plus,Minus,Undo2,Redo2,Maximize,Download,Upload,Trash2,ChevronDown,ChevronUp,GripVertical,X,Bold,Italic,List,Check,HelpCircle,Copy,PanelLeft,Link2,Pencil,FileText,Network,Flame,Layers3,AlignLeft,Shuffle,Flag,Lightbulb} from 'lucide-react'
import {Script,stamp} from './Script'
import './style.css'
import './phase2.css'
import {Story,study,stripStories,validStory,storyEdges} from './narrative'
import './connections.css'
import {Feather,Users} from 'lucide-react'
import {useReading,FontLicenses,Appearance} from './Reading'
import './manuscript.css'

import {uid,allNodes,load,save,snapshot,native,normalize,transfer,unpack,plain,download,words,colors,kinds,block,states,outside} from './vault'
import {fresh,splitAt,splitProject,joinProject,template} from './edit'
import {Board} from './Board'
import {atCenter} from './importance'
import {Panels,Context,Rail,shortcuts,snapshotSafe} from './Panels'
import {Keyboard,Columns2,MoreHorizontal,GitBranch,BookOpen,Target,CheckCheck,FolderOpen,Boxes} from 'lucide-react'
import './studio.css'
import {LiveSession,Guest} from './Live'
import {HostIndicator} from './DesktopHost'
import './live.css'
import './finish.css'
import './whiteboard.css'
import './guide.css'
import './actions.css'
import './next.css'
import './paper.css'
const num=i=>String(i+1).padStart(2,'0')
const cache=new WeakMap()
function measure(n){
 if(!cache.has(n)){
  const text=plain(n.html)
  cache.set(n,{text,count:text.split(/\s+/).filter(Boolean).length})
 }
 return cache.get(n)
}
function demo(){
 const nodes=[
 block('¿Cuánto aguantas?',0,0,0,'¿Cuántas veces has mirado el teléfono desde que empezó este video?'),
 block('El hábito invisible',1,370,0,'Abrí los ajustes de mi móvil y encontré un dato que me dio vergüenza admitir.'),
 block('Las reglas del reto',2,370,226,'Siete días sin redes. Solo puedo usar el teléfono para llamadas y mapas.'),
 block('El tercer día',3,0,226,'En la fila del supermercado, mi mano buscó el teléfono por sí sola.'),
 block('Volver a mirar',4,0,452,'¿Recuerdas mi primera pregunta? Esta vez, dejé el teléfono en el bolsillo.')]
 const pair=uid()
 nodes[0].html='<p><mark data-story="'+pair+'" data-role="setup">¿Qué haría con las manos si dejara el teléfono en casa?</mark></p>'
 nodes[1].html='<p>Abrí los ajustes de mi móvil. <mark data-story="'+uid()+'" data-role="setup">Al final te contaré cuántas horas recuperé en una semana.</mark></p>'
 nodes[4].html='<p>¿Recuerdas mi primera pregunta? <mark data-story="'+pair+'" data-role="payoff">Esta vez saqué una libreta y dibujé a la gente de la fila.</mark></p>'
 const links=[[0,1,'r','l'],[1,2,'b','t'],[2,3,'l','r'],[3,4,'b','t']].map(([a,b,s,t])=>({source:nodes[a].id,target:nodes[b].id,sourceHandle:s,targetHandle:t,id:uid(),ref:false}))
 return {id:uid(),name:'7 días sin redes sociales',nodes,links}
}
function Btn({icon:I,label,children,...props}){return <button type="button" title={label} aria-label={label} {...props}>{I&&<I size={17}/>}{children}</button>}
function Writer({node,change,writer}){
 const editor=useEditor({extensions:[...writingExtensions,Story,StarterKit.configure({undoRedo:false,link:false,trailingNode:false})],content:node.html,onUpdate:({editor})=>change({html:editor.getHTML()},'text')})
 useEffect(()=>{writer.current=editor;return ()=>{writer.current=null}},[editor])
 useEffect(()=>{if(editor&&editor.getHTML()!==node.html)editor.commands.setContent(node.html,{emitUpdate:false})},[node.html,editor])
 return <><div className="tools">{[[Bold,'Negrita','toggleBold'],[Italic,'Cursiva','toggleItalic'],[List,'Lista','toggleBulletList']].map(([icon,label,cmd])=><Btn key={cmd} icon={icon} label={label} onClick={()=>editor.chain().focus()[cmd]().run()}/>)}</div><EditorContent editor={editor}/></>
}
function App({initial}){
 const writer=useRef(),[dock,setDock]=useState(null)
 const [avOrigin,setAV]=useState(null)
 const [home,setHome]=useState(true)
 const [session,startRoom]=useState(null)
 const [all,set]=useState(initial),p=all[0],{nodes,links,bank}=p,list=allNodes(p)
 const [selected,pick]=useState(null),[edge,choose]=useState(null),[panelLeft,toggle]=useState(()=>innerWidth>950),[menu,show]=useState(false),[ok,saved]=useState('Guardando…')
 const [panel,modal]=useState(''),[context,contextual]=useState(null),[request,setRequest]=useState(null),[incoming,receive]=useState(null)
 const [fitToken,frame]=useState(0),[folded,collapse]=useState([]),[chosen,setChosen]=useState([]),[bankTab,tab]=useState(false),[quote,onQuote]=useState(''),[message,say]=useState('')
 const [view,mode]=useState(()=>localStorage.getItem('scriptflow.view')||'script'),[quiet,setQuiet]=useState(false)
 const reading=useReading(),script=view!=='map',split=view==='both',writing=script&&nodes.length>0
 const live=useRef(),nav=useRef(),board=useRef(),file=useRef(),drag=useRef(),copied=useRef([]),clock=useRef()
 const history=useRef({back:[],next:[]}).current
 const report=React.useMemo(()=>study(nodes),[nodes])
 let total=0
 const stats=nodes.map(v=>{
  const {text,count}=measure(v)
  total+=count
  return {text,count}
 })
 const n=list.find(v=>v.id===selected),e=links.find(v=>v.id===edge)
 const inspector=!avOrigin&&n&&(view==='map'||split&&outside(n))
 const undoTarget=useRef()
 function notify(s){undoTarget.current=history.back.at(-1)===p?p:null;say(s);clearTimeout(clock.current);clock.current=setTimeout(()=>say(''),3800)}
 function open(name){modal(name);show(false);contextual(null)}
 function close(){open('')}
 function production(tab,v=n||nodes[0],review=false){
  if(!v)return
  const ed=inspector?writer.current:live.current
  const sel=ed?.state.selection
  const part=sel&&!sel.empty&&sel.$from.sameParent(sel.$to)&&sel.$from.parent.type.name!=='chapterTitle'&&(inspector?n?.id===v.id:sel.$from.node(1)?.attrs.key===v.id)
  const excerpt=part&&!review?ed.state.doc.textBetween(sel.from,sel.to,' ').trim():''
  if(n?.id!==v.id)select(v.id)
  setDock({tab,id:v.id,excerpt})
 }
 function select(id){if(id!==selected)setDock(null);pick(id);choose(null);show(false);setChosen([])}
 function ctx(ev,id){ev.preventDefault();if(id!==undefined)select(id);contextual({x:ev.clientX,y:ev.clientY})}
 useEffect(()=>{
  const adapt=()=>toggle(innerWidth>950)
  const status=ev=>{if(ev.data==='error')saved('Error de copia en disco')}
  const away=ev=>{if(!ev.target.closest('.project,.menu'))show(false);if(!ev.target.closest('.context'))contextual(null)}
  window.addEventListener('resize',adapt);window.addEventListener('pointerdown',away)
  native?.addEventListener('message',status)
  return()=>{window.removeEventListener('resize',adapt);window.removeEventListener('pointerdown',away);native?.removeEventListener('message',status)}
 },[])
 useEffect(()=>{
  let alive=true
  saved('Guardando…')
  save(all).then(()=>{if(alive)saved('Guardado local')}).catch(()=>saved('Sin guardar · Exporta una copia'))
  const timer=setTimeout(()=>snapshot(p,'Autoguardado',true).catch(()=>notify('No fue posible guardar el historial. Exporta una copia.')),1500)
  return()=>{alive=false;clearTimeout(timer)}
 },[all])
 useEffect(()=>{
  if(!home||session)return
  const key=e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))close()}
  window.addEventListener('keydown',key)
  return()=>window.removeEventListener('keydown',key)
 },[home,session])
 useEffect(()=>{if(!session)document.title=home?'ScriptFlow':'ScriptFlow · '+p.name},[session,p.name,home])
 useEffect(()=>{localStorage.setItem('scriptflow.view',avOrigin?.view||view)},[view,avOrigin])
 useEffect(()=>{if(!writing)setQuiet(false)},[writing])
 function commit(diff,group){
  if(message)say("")
  const now=Date.now()
  if(!group||history.group!==group||now-history.time>650){history.back.push(p);if(history.back.length>100)history.back.shift()}
  Object.assign(history,{group,time:now,next:[]})
  if(!group&&(diff.frames||diff.links))notify(diff.frames?'Secciones actualizadas':'Mapa actualizado')
  set([{...p,...diff},...all.slice(1)])
 }
 function undo(reverse=false){
  say("")
  const {back,next}=history,q=(reverse?next:back).pop()
  if(q){(reverse?back:next).push(p);history.group=null;set([q,...all.slice(1)]);setChosen([])}
 }
 function edit(id,d,g){
  const key=nodes.some(v=>v.id===id)?'nodes':'bank'
  commit({[key]:p[key].map(v=>v.id===id?{...v,...d}:v)},g&&g+id)
 }
 function changeView(value){
  setAV(null)
  setDock(null)
  setRequest(null);mode(value);close();choose(null);setQuiet(false);setChosen([])
  if(innerWidth<=760||value==='both')toggle(false)
 }
 function openStory(id){select(null);changeView('script');setRequest({id});if(innerWidth<1140)toggle(false)}
 function backHome(){
  setAV(null)
  close();select(null);setQuiet(false);setRequest(null);say('');setHome(true)
 }
 function switchTo(q,previous=all){
  setAV(null)
  setHome(false)
  if(home&&q===p&&previous===all){close();return}
  copied.current=[]
  setRequest(null);setQuiet(false);history.back=[];history.next=[];history.group=null
  select(null);collapse([]);tab(false);close();set([q.bank?q:normalize(q),...previous.filter(v=>v.id!==q.id)])
 }
 function removeProject(){
  const rest=all.slice(1),next=rest.find(v=>!v.deleted)||normalize(template('Mi guion',0))
  switchTo(next,[...rest,{...p,deleted:true}])
 }
 function go(v,query='',force=false){
  close()
  if(outside(v))changeView('map')
  else if(force||query)changeView('script')
  if(folded.length)collapse([])
  select(v.id)
  if(innerWidth<=760)toggle(false)
  setTimeout(()=>{
   if(!outside(v)&&live.current){
    nav.current?.(v.id)
    if(query){
     const ed=live.current
     let range
     ed.state.doc.forEach((ch,pos)=>{
      if(ch.attrs.key!==v.id)return
      ch.descendants((child,j)=>{
       if(!child.isText||range)return
       const index=child.text.toLowerCase().indexOf(query.toLowerCase())
       if(index>=0){const from=pos+1+j+index;range={from,to:from+query.length}}
      })
     })
     if(range)ed.chain().focus().setTextSelection(range).scrollIntoView().run()
    }
   }
   if(document.querySelector('.board'))board.current?.focus(v)
  },90)
 }
 function transition(v,status){
  const item={...v,status,...(outside(v)&&status==='Borrador'&&v.kind==='Idea'?{kind:'Desarrollo',color:colors[2]}:{})}
  if(outside(v)===outside(item)){edit(v.id,{status});return}
  commit({nodes:outside(item)?nodes.filter(a=>a!==v):[...nodes,item],bank:outside(item)?[item,...bank]:bank.filter(a=>a!==v)})
  if(selected===v.id)select(null)
  notify(outside(item)?'En el banco · fuera del guion':'Capítulo añadido al final del guion')
 }
 async function remove(){
  if(e){commit({links:links.filter(l=>l!==e)});choose(null);return}
  const ids=chosen.length?chosen:n?[n.id]:[]
  if(!ids.length)return
  await snapshotSafe(p,'Antes de eliminar · '+list.filter(v=>ids.includes(v.id)).map(v=>v.title||'Sin título').join(', '))
  commit({nodes:nodes.filter(v=>!ids.includes(v.id)),bank:bank.filter(v=>!ids.includes(v.id)),links:links.filter(l=>!ids.includes(l.source)&&!ids.includes(l.target))})
  select(null);notify('Eliminado · recuperable en Historial')
 }
 function addIdea(title,text,pos){
  const spot=pos?atCenter(pos):{x:Math.max(0,...nodes.map(a=>a.x))+410,y:0}
  const v=fresh(list,block(title,5,spot.x,spot.y,text))
  commit({bank:[v,...bank]});notify('Guardado en el banco de ideas')
 }
 function picture(src,pos){
  const v=fresh(list,{...block('Imagen',5,0,0),...atCenter(pos),html:'<p><img src="'+src+'"></p>',importance:'normal'})
  commit({bank:[v,...bank]});select(v.id);notify('Imagen añadida al banco')
 }
 function add(point){
  const pos=Number.isFinite(point?.x)?point:view!=='script'?board.current?.center():null,last=nodes.at(-1)
  const spot=pos?atCenter(pos):{x:last?.x||0,y:last?last.y+235:0}
  const v=fresh(list,block('',2,spot.x,spot.y))
  commit({nodes:[...nodes,v]});tab(false);go(v)
 }
 function duplicate(items,places){
  if(!items.length)return notify('Selecciona uno o varios nodos.')
  const out=[...list],ids=new Map()
  for(const item of items){
   const v=fresh(out,{...item,id:uid(),title:item.title+' (copia)',html:stripStories(item.html),alts:(item.alts||[]).map(a=>({...a,html:stripStories(a.html)})),locked:false,x:item.x+370})
   if(places?.has(item.id))Object.assign(v,places.get(item.id))
   out.push(v);ids.set(item.id,v.id)
  }
  const copies=links.filter(l=>ids.has(l.source)&&ids.has(l.target)).map(l=>({...l,id:uid(),source:ids.get(l.source),target:ids.get(l.target)}))
  commit({nodes:out.filter(a=>!outside(a)),bank:out.filter(outside),links:[...links,...copies]})
  if(places)select(out.at(-1).id);else go(out.at(-1))
 }
 function move(i,j){
  const a=bankTab?bank:nodes
  if(i===j||i<0||j<0||j>=a.length)return
  const copy=[...a];copy.splice(j,0,...copy.splice(i,1));commit({[bankTab?'bank':'nodes']:copy})
 }
 function fold(g){collapse(prev=>prev.includes(g)?prev.filter(v=>v!==g):[...prev,g])}
 function arrangeAll(vertical){
  commit(arrangeSections(p,vertical))
  if(view==='script')changeView('map')
  close();frame(v=>v+1)
 }
 async function read(ev){
  const f=ev.target.files[0];ev.target.value=''
  if(!f)return
  try{
   const result=unpack(await f.text())
   if(result.length===1&&result[0].base){receive(result[0]);open('review');return}
   const batch=result.map(({project})=>({...project,id:uid(),deleted:false,name:project.name+' (copia)'}))
   if(!batch.length)throw Error()
   switchTo(batch[0],[...batch.slice(1),...all]);notify('Importado como copia independiente')
  }catch{notify('El archivo no contiene un proyecto compatible.')}
 }
 function run(id){
  close()
  if(['script','map','both'].includes(id))return changeView(id)
  if(id==='save'||id==='json')return download(p.name+(id==='save'?'.scriptflow':'.json'),JSON.stringify(transfer(p)))
  if(id==='txt')return download(p.name+'.txt',nodes.map(v=>plain(v.html)).join('\r\n\r\n'),'text/plain;charset=utf-8')
  if(id==='pdf'){
   if(!nodes.length)return notify('El guion está vacío.')
   select(null);changeView('script')
   setTimeout(()=>native?native.postMessage('print'):window.print(),350);return
  }
  if(id==='undo'||id==='redo')return undo(id==='redo')
  if(id==='remove')return remove()
  if(id==='duplicate')return duplicate(chosen.length?list.filter(v=>chosen.includes(v.id)):n?[n]:[])
  if(id==='add')return add()
  if(id==='layout')return arrangeAll(true)
  if(id==='toggle'&&n)return transition(n,outside(n)?'Borrador':'Idea')
  if(id==='split'){
   if(!n||outside(n))return notify('Coloca el cursor dentro de la narración.')
   const pair=splitAt(live.current,n)
   if(!pair){go(n,'',true);return notify('Coloca el cursor entre dos fragmentos, fuera de una marca, y pulsa Dividir.')}
   const result=splitProject(p,n,pair);commit(result);go(result.nodes[nodes.indexOf(n)+1]);return
  }
  if(id==='join'){
   const next=n&&nodes.includes(n)&&nodes[nodes.indexOf(n)+1]
   if(!next)return notify('Selecciona un capítulo que tenga otro a continuación.')
   snapshotSafe(p,'Antes de fusionar capítulos').then(()=>commit(joinProject(p,n,next)));return
  }
  open(id)
 }
 useEffect(()=>{
  if(session||home)return
  function keys(ev){
   if(ev.target.closest(".helpGuide,.workspacePrefs"))return
   const typing=ev.target.closest('input,select,textarea,[contenteditable]')
   if(panel||context||menu){if(ev.key==='Escape'){ev.stopPropagation();close()}return}
   if(ev.key==='Escape'&&dock){setDock(null);return}
   if(ev.key==='Escape'&&avOrigin){toggleAV();return}
   if(ev.key==='Escape'){if(quiet)setQuiet(false);else if(view==='map')select(null);return}
   const key=ev.key.toLowerCase()
   if(ev.ctrlKey||ev.metaKey){
    if(ev.target.closest('input,textarea,select')&&['z','y','c','v'].includes(key))return
    const actions={k:'commands',f:'find',h:'replace',s:ev.shiftKey?'history':'save',d:'duplicate',enter:'add','/':'keys',z:ev.shiftKey?'redo':'undo',y:'redo'}
    const action=shortcut(ev,key==='i'&&ev.shiftKey?'ideas':actions[key])
    if(action){ev.preventDefault();ev.stopPropagation();run(action)}
    else if(view!=='script'&&!typing&&key==='c'){
     ev.preventDefault();copied.current=list.filter(v=>chosen.includes(v.id)||v===n);notify('Nodos copiados · '+copied.current.length)
    }else if(view!=='script'&&!typing&&key==='v'&&copied.current.length){/* paste event distinguishes images */}
   }else if(!typing&&view!=='script'&&['Delete','Backspace'].includes(ev.key)){ev.preventDefault();remove()}
  }
  function paste(e){
   if(view!=='script'&&!panel&&!e.clipboardData?.files.length&&!e.target.closest('input,select,textarea,[contenteditable],dialog')&&copied.current.length){e.preventDefault();duplicate(copied.current)}
  }
  window.addEventListener('paste',paste)
  window.addEventListener('keydown',keys,true)
  return()=>{window.removeEventListener('keydown',keys,true);window.removeEventListener('paste',paste)}
 })
 function toggleAV(entry){
  if(avOrigin){changeView(avOrigin.view);toggle(avOrigin.panelLeft);return}
  changeView(view==='map'?'both':view)
  setAV({view,panelLeft,entry:entry?.id?entry:null})
 }
 const avButton=<button className="avShortcut" title="Vista audiovisual" aria-label="Vista audiovisual" aria-pressed={!!avOrigin} onClick={toggleAV}>A/V</button>
 const scriptControls=<><Btn icon={PanelLeft} label="Mostrar u ocultar orden" onClick={()=>toggle(!panelLeft)}/><em/><Btn label="Deshacer" icon={Undo2} disabled={!history.back.length} onClick={()=>undo()}/><Btn label="Rehacer" icon={Redo2} disabled={!history.next.length} onClick={()=>undo(true)}/></>
 const controls=<>{scriptControls}{avButton}</>
 const a={production,picture,duplicate,add,rename:(id,title)=>edit(id,{title}),p,n,e,all,reading,open,close,ctx,edit,commit,remove,go,run,view,split,board,controls,choose,select,report,openStory,folded,fold,arrangeAll,chosen,setChosen,fitToken,nav,transition,notify,quote,panel,incoming,addIdea,switchTo,removeProject,live,requestFile:()=>file.current.click()}
 if(session)return <LiveSession session={session} saved={ok}
  store={draft=>set(prev=>[draft,...prev.filter(v=>v.id!==draft.id)])}
  exit={()=>{startRoom(null);if(!home)switchTo(p)}}/>
 if(home)return <div className="mapping homeShell">
 <Home {...{all,open,switchTo,measure,requestFile:a.requestFile,status:ok}}/>
 <input hidden ref={file} type="file" accept=".json,.scriptflow,.sfshare,.anterior" onChange={read}/>
 {panel&&<Panels {...a} startRoom={s=>{close();startRoom(s)}}/>}
 {message&&<div className="toast" role="status">{message}</div>}
 </div>
 const rows=bankTab?bank:nodes
 return <div className={(quiet?'quiet ':'')+(script?'writing':'mapping')+(split?' dual':'')} data-paper={reading.settings.paper}
 data-font={reading.settings.font} style={{'--reading-size':reading.settings.size+'px','--leading':reading.settings.height}}>
 <FontLicenses/><TopBar>
 <button className="brand" title="Volver al inicio" onClick={backHome}><img src={logo} alt="" width="39" height="39"/>ScriptFlow</button>
 <Btn className="project" label="Proyectos" title={p.name} onClick={()=>show(!menu)}><b>{p.name}</b><ChevronDown size={16}/></Btn>
 <nav>
 <Btn title="Mapa" icon={Network} aria-pressed={view==='map'} onClick={()=>changeView('map')}>Mapa</Btn>
 <Btn title="Guion" icon={Feather} aria-pressed={view==='script'} onClick={()=>changeView('script')}>Guion</Btn>
 <Btn icon={Columns2} label="Pantalla dividida" aria-pressed={split} onClick={()=>changeView('both')}>Dividir</Btn>
 </nav>
 {menu&&<div className="menu"><Btn icon={FolderOpen} onClick={backHome}>Volver al inicio</Btn><strong>Mis proyectos</strong>{all.filter(v=>!v.deleted).map(v=><Btn key={v.id} icon={v===p?Check:FileText} onClick={()=>switchTo(v)}>{v.name}</Btn>)}
 <hr/><Btn data-action="add" icon={Plus} onClick={()=>open('project')}>Nuevo proyecto</Btn><Btn icon={Pencil} onClick={()=>open('rename')}>Renombrar actual</Btn>
 <Btn icon={FolderOpen} onClick={()=>open('files')}>Archivos y exportación</Btn>
 <Btn icon={Keyboard} onClick={()=>open('commands')}>Todos los comandos</Btn>
 <Btn data-action="remove" icon={Trash2} onClick={()=>open('delete')}>Mover a la papelera</Btn></div>}
 <span className={ok.includes('Error')||ok.startsWith('Sin')?'error':'saved'}>{ok==='Guardado local'?'✓ ':''}{ok}</span>
 <HostIndicator open={()=>open('share')}/>
 <Btn label="Importar proyecto" icon={Upload} onClick={()=>file.current.click()}/>
 <input hidden ref={file} type="file" accept=".json,.scriptflow,.sfshare,.anterior" onChange={read}/>
 <Btn label="Archivos y exportación" icon={Download} onClick={()=>open('files')}/>
 <Workspace/><Btn className="keycircle" label="Atajos de teclado" icon={Keyboard} onClick={()=>open('keys')}/>
 <Btn className="shareButton" title="Compartir" icon={Users} label="Compartir" onClick={()=>open("share")}>Compartir</Btn>
 <Btn className="primary" data-action="add" icon={Plus} onClick={add}>{script?'Nuevo capítulo':'Nuevo nodo'}</Btn></TopBar>
 <main>
 {!quiet&&<Rail {...a}/>}
 {panelLeft&&!quiet&&<aside className="outline"><Divider side="left"/>
 <div className="row"><h2>{bankTab?'Banco de ideas':script?'Capítulos':'Orden narrativo'}</h2><small>{rows.length}</small></div>
 <div className="tabs"><button aria-pressed={!bankTab} onClick={()=>tab(false)}>Guion · {nodes.length}</button><button aria-pressed={bankTab} onClick={()=>tab(true)}>Ideas · {bank.length}</button></div>
 <div className="scroll">{rows.map((v,i)=><React.Fragment key={v.id}>
 {v.group&&rows[i-1]?.group!==v.group&&<button className="actLabel" onClick={()=>{select(v.id);open('groups')}}>{v.group}</button>}
 <div className={'item '+(n===v?'current':'')} style={{'--tone':tone(v)}} draggable onDragStart={ev=>{drag.current=i;ev.dataTransfer.setData('application/x-scriptflow',v.id)}} onDragEnd={()=>drag.current=null} onDragOver={ev=>ev.preventDefault()} onDrop={()=>{if(drag.current!=null){move(drag.current,i);drag.current=null}}} onContextMenu={ev=>ctx(ev,v.id)} onClick={()=>go(v)}>
 <GripVertical size={15}/><i/><div><small>{bankTab?v.status:num(i)+' · '+v.kind}{v.alts?.length>0?' ◫':''}{v.status==='Confirmado'?' ✓':''}</small><b>{v.title||'Sin título'}</b></div>
 <section><Btn icon={MoreHorizontal} label="Opciones del nodo" onClick={ev=>{ev.stopPropagation();ctx(ev,v.id)}}/>{[ChevronUp,ChevronDown].map((I,j)=><Btn key={j} label={j?'Bajar':'Subir'} icon={I} onClick={ev=>{ev.stopPropagation();move(i,i+(j?1:-1))}}/>)}</section></div></React.Fragment>)}
 <Btn className="new" data-action="add" icon={Plus} onClick={()=>bankTab?open('ideas'):add()}>{bankTab?'Nueva idea':'Añadir capítulo'}</Btn></div>
 {p.goal>0&&<button className="goal" onClick={()=>open('goal')}><span>Objetivo manual · {stamp(p.goal)}</span></button>}
 <footer><FileText size={16}/>{total} palabras · {links.length} enlaces</footer>
 </aside>}
 {view!=='script'&&!quiet&&<Board {...a}/>}
 {writing?<Script avProps={{...a,entry:avOrigin?.entry}} key={p.id} reading={reading} project={p} stats={stats} selected={n?.id} select={select} commit={commit} nav={nav} report={report} request={request}
 production={<ProductionTabs n={n||nodes[0]} show={production} compact/>} openVisual={id=>production('visuals',nodes.find(v=>v.id===id),true)}
 live={live} onMenu={ctx} onQuote={onQuote} onSource={()=>open('library')}
 quiet={quiet} setQuiet={setQuiet} controls={scriptControls} remove={remove}/>:
 script&&<div className="canvas"><div className="bar top">{controls}</div><div className="empty"><FileText size={40}/><h2>Tu guion</h2><Btn className="primary" data-action="add" icon={Plus} onClick={add}>Crear primer capítulo</Btn><button onClick={()=>open('ideas')}>Abrir banco de ideas</button></div></div>}
 {inspector&&!quiet&&<aside style={{"--tone":tone(n)}} className="editor" key={n.id}><Divider side="right"/><div className="row"><h2>{outside(n)?'Banco de ideas':'Nodo '+num(nodes.indexOf(n))}</h2>{avButton}<Appearance reading={reading}/><Btn icon={X} label="Cerrar" onClick={()=>select(null)}/></div>
 <div className="line">
 <select aria-label="Tipo" value={n.kind} onChange={ev=>edit(n.id,{kind:ev.target.value,color:colors[kinds.indexOf(ev.target.value)]})}>{kinds.map(k=><option key={k}>{k}</option>)}</select>
 <select aria-label="Estado del nodo" value={n.status} onChange={ev=>transition(n,ev.target.value)}>{states.map(k=><option key={k}>{k}</option>)}</select>
 <Btn label="Opciones del nodo" icon={MoreHorizontal} onClick={()=>open('node')}/></div>
 <input aria-label="Título" placeholder="Título del nodo" value={n.title} onChange={ev=>edit(n.id,{title:ev.target.value},'title')}/>
 <div className="line"><ProductionTabs n={n} show={production}/><Btn icon={BookOpen} onClick={()=>open('library')}>Fuentes</Btn></div>
 <Writer writer={writer} node={n} change={(d,g)=>edit(n.id,d,g)}/>
 {outside(n)&&<button className="primary" data-action="add" onClick={()=>transition(n,'Borrador')}><Plus size={16}/>Incluir en guion</button>}
 <footer><small>{measure(n).count} palabras</small><Btn data-action="duplicate" icon={Copy} label="Duplicar nodo" onClick={()=>duplicate([n])}/><Btn data-action="remove" icon={Trash2} label="Eliminar nodo" onClick={remove}/></footer></aside>}
 </main>
 {dock&&n&&dock.id===n.id&&!quiet&&<Production openAV={entry=>{if(avOrigin){setDock(null);setAV({...avOrigin,entry})}else toggleAV(entry)}} key={n.id} {...a} dock={dock} setDock={setDock}/>}
 {quote&&!quiet&&!panel&&!dock&&script&&<button className="quoteStats" onClick={()=>open('selection')} title="Guardar selección en el banco"><Lightbulb size={14}/>{quote.split(/\s+/).length} {quote.split(/\s+/).length===1?'palabra':'palabras'}</button>}
 {context&&<Context {...a} ctx={context}/>}
 {panel&&<Panels {...a} startRoom={s=>{close();startRoom({...s,view,avOrigin,panelLeft,selected,offset:document.querySelector(".folio")?.scrollLeft,scroll:document.querySelector(".paper")?.scrollTop})}}/>}
 {message&&<div className="toast" role="status">{message}{undoTarget.current&&history.back.at(-1)===undoTarget.current&&<button onClick={()=>{undo();say("")}}>Deshacer</button>}</div>}
 </div>
}
document.head.append(Object.assign(document.createElement('link'),{rel:'icon',type:'image/jpeg',href:logo}))
const root=createRoot(document.getElementById('root'))
if(location.hash.startsWith('#sala='))root.render(<Guest/>)
else
load().then(initial=>root.render(<ReactFlowProvider><App initial={initial.length?initial:[normalize(demo())]}/></ReactFlowProvider>)).catch(err=>root.render(<div style={{padding:36}}>No se pudo leer el espacio local. No se sobrescribió ningún proyecto. {err.message} {native&&<button onClick={()=>native.postMessage('folder')}>Abrir copias</button>}</div>))
