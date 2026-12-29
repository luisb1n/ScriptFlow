import {ProductionTabs,Production} from './Production'
import {Rail} from './Panels'
import {changeCues} from './live-model'
import {TopBar} from './TopBar'
import {tone} from './schemes'
import {Workspace,Divider} from './Workspace'
import logo from './scriptflow.jpg'
import {HelpButton} from './Help'
import React,{useEffect,useRef,useState} from 'react'
import * as Y from 'yjs'
import {HocuspocusProvider} from '@hocuspocus/provider'
import {PanelLeft,Columns2,Plus,FileText,Users,GripVertical,Keyboard,Search,Command,Link2,Download,Undo2,Redo2,X,History,Feather,Network,Eye,LogOut,Trash2} from 'lucide-react'
import {Script} from './Script'
import {appendChapter,seed,projectView,savedRooms,rememberRoom} from './live-model'
import {LiveHistory} from './LiveHistory'
import {LiveTools} from './LiveTools'
import {LiveMap} from './LiveMap'
import {showPosition} from './Pages'
import {ServerPanel,useHost,startHost} from './DesktopHost'
import {useReading,FontLicenses} from './Reading'
import {study} from './narrative'
import {uid,native,transfer,words,download,snapshot} from './vault'

function endpoint(value){
 const u=new URL(value)
 if(u.username||u.password||u.pathname!=='/'||u.search||
   !(u.protocol==='https:'||u.protocol==='http:'&&['localhost','127.0.0.1'].includes(u.hostname)))
  throw Error('Usa la dirección HTTPS del servidor de ScriptFlow.')
 return u
}
function invitation(link){
 const u=endpoint(link)
 const m=/^#sala=([a-f0-9-]{36})\.([a-zA-Z0-9_-]{43})$/.exec(u.hash)
 if(!m)throw Error('Comprueba que el enlace de invitación esté completo.')
 return {origin:u.origin,id:m[1],guest:m[2]}
}
const localSite=!native&&/^https?:$/.test(location.protocol)
export function LiveForm({project,projects,start,link,joinOnly=false}){
 const service=useHost()
 const desktop=native&&service.phase!=='unsupported'
 const [manual,configure]=useState(false),[copied,copiedRoom]=useState('')
 const integrated=desktop&&!manual
 const isLocal=r=>desktop&&(service.rooms?.includes(r.id)||r.managed)
 const [joining,join]=useState(joinOnly||!!link),[name,rename]=useState(localStorage.getItem('sf-author')||(desktop&&!link?'Autor':''))
 const [server,host]=useState(localSite?location.origin:''),[key,secret]=useState(''),[invite,paste]=useState(link||'')
 const [error,warn]=useState(''),[busy,wait]=useState(false)
 const [rooms,reload]=useState(savedRooms)

 async function resume(r,autoCopy=false){
  if(busy)return
  wait(true)
  try{
   const original=projects.find(p=>p.id===r.draftId&&!p.deleted)
   if(original)await snapshot(original,'Antes de volver a la sala')
   const draft=original||{id:uid(),name:r.name,nodes:[],links:[],bank:[],comments:[],resources:[]}
   const session={...r,autoCopy,draft,doc:new Y.Doc(),user:{...r.user,name:name.trim()||r.user.name}}
   if(isLocal(r)){
    session.origin=(await startHost(autoCopy)).local;session.managed=true
    rememberRoom(session)
   }
   start(session)
  }catch(e){wait(false);warn(e.message||'No se pudo volver a la sala.')}
 }
 async function shareAgain(r){
  const url=service.publicUrl+'/#sala='+r.id+'.'+r.guest
  try{await navigator.clipboard.writeText(url);copiedRoom(r.id);setTimeout(()=>copiedRoom(''),1800)}
  catch{prompt('Copia el enlace de invitación',url)}
 }
 function relocate(r){
  const address=prompt('Dirección del mismo servidor tras reiniciar el túnel. Usa solo la dirección que muestra tu terminal.',r.origin)
  if(!address)return
  try{
   const {origin}=endpoint(address)
   if(origin!==r.origin&&confirm('¿Enviar las credenciales de esta sala al servidor de confianza '+origin+' al volver a entrar?')){
    rememberRoom({...r,managed:false,origin,draft:{id:r.draftId,name:r.name}});reload(savedRooms())
   }
  }catch{warn('Dirección de servidor no válida.')}
 }
 async function submit(ev,local=false){
  ev.preventDefault()
  if(!name.trim()||busy)return
  localStorage.setItem('sf-author',name.trim())
  const existing=integrated&&!joining&&rooms.find(r=>isLocal(r)&&r.draftId===project.id)
  if(existing)return resume(existing,!local)
  wait(true);warn('')
  try{
   const user={name:name.trim().slice(0,32),color:joining?'#087969':'#7943ca'}
   if(joining)return start({...invitation(invite.trim()),user,doc:new Y.Doc()})
   const doc=seed(project)
   if(Y.encodeStateAsUpdate(doc).length>2*1024*1024)throw Error('El guion supera el límite de 2 MB de esta beta.')
   const running=integrated?await startHost(!local):null
   const {origin,hash}=endpoint(integrated?running.local:server.trim())
   const access=integrated?running.key:key
   if(hash)throw Error('Para abrir una invitación, selecciona «Unirme».')
   const res=await fetch(origin+'/rooms',{method:'POST',headers:access?{Authorization:'Bearer '+access}:{},
    credentials:'omit',redirect:'error',signal:AbortSignal.timeout(9000)})
   if(!res.ok)throw Error(res.status===403?'Revisa la clave de creación y la dirección del servidor.':'El servidor no pudo crear la sala.')
   const room=await res.json()
   const draft={...project,id:uid(),name:project.name+' · En vivo'}
   const session={...room,autoCopy:integrated&&!local,managed:!!integrated,origin,user,doc,draft}
   rememberRoom(session)
   start(session)
  }catch(e){warn(e instanceof TypeError?'Comprueba la dirección y que el servidor esté disponible.':e.message);wait(false)}
 }
 return <form className="unit liveForm" onSubmit={submit}>
 {!link&&!joinOnly&&<div className="line">{['Compartir guion','Unirme'].map((s,i)=><button key={s} type="button" aria-pressed={joining===!!i}
  disabled={busy} onClick={()=>{join(!!i);warn('')}}>{s}</button>)}
</div>}
 {joining?<p>Se verán tu nombre, cursor, vista y ediciones.</p>:<div className="shareOverview"><strong>{project.name}</strong><small>Se comparten guion, mapa, imágenes insertadas e indicaciones A/V con sus enlaces. El banco y la biblioteca son privados.</small></div>}
 <label>Tu nombre<input required placeholder="Nombre visible" value={name} maxLength={32} onChange={ev=>rename(ev.target.value)}/></label>
 {joining?(!link&&<label>Invitación<input type="url" required value={invite} placeholder="Pega el enlace completo" onChange={ev=>paste(ev.target.value)}/></label>):<>
 {integrated&&<p>Mantén el equipo encendido y ScriptFlow abierto. El enlace usa Cloudflare.</p>}
 <details open={manual||!desktop&&!localSite||undefined}><summary>Opciones avanzadas</summary>{desktop&&<><ServerPanel/>
 {integrated&&<button type="button" data-local disabled={busy||!name.trim()||!project.nodes.length} onClick={ev=>submit(ev,true)}>Trabajar solo en este equipo</button>}
 <label className="check"><input type="checkbox" checked={manual} onChange={ev=>configure(ev.target.checked)}/> Usar un servidor externo</label></>}
 {!integrated&&<><label>Servidor de confianza<input type="url" required value={server} placeholder="https://…" onChange={ev=>host(ev.target.value)}/></label>
 <label>Clave de creación<input type="password" autoComplete="off" placeholder="La proporciona quien administra el servidor" value={key} onChange={ev=>secret(ev.target.value)}/></label></>}</details>
 {!project.nodes.length&&<p>Añade un capítulo al guion para compartirlo.</p>}</>}
 <p>Cualquiera con el enlace puede editar, restaurar y descargar el guion hasta que se elimine la sala.</p>
 {error&&<p role="alert">{error}</p>}
 <button type="submit" className="primary" disabled={busy||!name.trim()||!joining&&(!project.nodes.length||integrated&&service.phase==="loading")}>{busy?'Conectando…':joining?'Entrar en la sala':integrated?'Crear enlace y copiar':'Iniciar sesión en vivo'}</button>
 {!link&&!joinOnly&&rooms.length>0&&<details className="roomList" ><summary>Mis salas · {rooms.length}</summary>
 {rooms.map(r=><div className="savedRoom" key={r.id}>
 <strong>{r.name}</strong><small>{isLocal(r)?'En este equipo':r.origin}</small><div className="line">
 <button type="button" className="soft" disabled={busy} onClick={()=>resume(r)}>Volver a la sala</button>
 {isLocal(r)?service.publicUrl&&service.rooms.includes(r.id)&&<button type="button" onClick={()=>shareAgain(r)}>{copied===r.id?'Enlace copiado':'Copiar invitación'}</button>:
 <button type="button" onClick={()=>relocate(r)}>Cambiar servidor</button>}
 </div></div>)}</details>}
 </form>
}
export function Guest(){
 const [session,start]=useState(null),[link]=useState(location.href)
 useEffect(()=>{history.replaceState(null,'',location.pathname)},[])
 if(session)return <LiveSession session={session} exit={()=>location.replace('/')}/>
 return <div className="liveLobby"><div className="pane"><div className="paneBody">
 <h1><img src={logo} alt="" width="45" height="45"/>ScriptFlow</h1><h2>Te invitaron a escribir un guion</h2>
 <LiveForm start={start} link={link}/></div></div></div>
}
export function LiveSession({session:s,store,saved,exit}){
 const service=useHost(),[hosting,toggleHost]=useState(false)
 const managed=!!(native&&s.owner&&s.managed)
 const localOnly=managed&&!service.publicUrl
 const [room,connect]=useState(null),[draft,setDraft]=useState(null),[online,status]=useState(false)
 const [pending,queue]=useState(true),[blocked,block]=useState(''),[users,list]=useState([])
 const [copied,copy]=useState(false),[fallback,show]=useState(false),[error,warn]=useState('')
 const [mode,view]=useState(s.view||'script'),[following,follow]=useState(null),[history,inspect]=useState(false)
 const [quiet,setQuiet]=useState(false)
 const [avOrigin,setAV]=useState(s.avOrigin||null),[dock,setDock]=useState(null)
 const av=!!avOrigin&&!blocked
 const [outline,toggle]=useState(s.panelLeft??innerWidth>950),[notice,tell]=useState('')
 const notified=useRef(new Set()),shared=useRef(false)
 useEffect(()=>{
  const peers=users.filter(v=>v.clientId!==s.doc.clientID)
  const newcomers=peers.filter(v=>!notified.current.has(v.clientId))
  notified.current=new Set(peers.map(v=>v.clientId))
  if(newcomers.length)tell(newcomers.map(v=>v.user.name).join(', ')+(newcomers.length===1?' se unió al guion':' se unieron al guion'))
 },[users])
 useEffect(()=>{if(notice){const timer=setTimeout(()=>tell(''),3000);return()=>clearTimeout(timer)}},[notice])
 useEffect(()=>{
  if(!room)return
  const frame=requestAnimationFrame(()=>{
   const el=document.querySelector('.folio'),paper=document.querySelector('.paper')
   if(el&&s.offset)el.scrollLeft=s.offset
   if(paper&&s.scroll)paper.scrollTop=s.scroll
  })
  return()=>cancelAnimationFrame(frame)
 },[room])
 useEffect(()=>{
  if(room&&s.autoCopy&&online&&!pending&&!blocked&&!shared.current&&!localOnly){shared.current=true;invite()}
 },[room,online,pending,blocked,localOnly])
 const [request,ask]=useState(null)
 const actions=useRef(),tools=useRef()
 const dispatch=(key,id)=>!blocked&&tools.current?.run(key,id)
 const menu=(ev,id)=>{if(!blocked)tools.current?.menu(ev,id)}
 const reading=useReading(),live=useRef(),nav=useRef(),[selected,select]=useState(s.selected||null)
 const url=(managed&&service.publicUrl||s.origin)+'/#sala='+s.id+'.'+s.guest
 useEffect(()=>{copy(false);show(false)},[url])
 useEffect(()=>{if(room)document.title='ScriptFlow · '+s.doc.getMap('info').get('script').name},[room,s.doc])
 const target=users.find(v=>v.clientId===following)
 const focus=target?.focus
 const map=mode==='map'&&!blocked,split=mode==='both'&&!blocked
 useEffect(()=>{
  let mounted=true,ready=false,stopped=false,latest
  function stop(reason){
   if(stopped||!mounted)return
   stopped=true
   block(reason);status(false);list([])
   live.current?.setEditable(false,false)
   provider.configuration.websocketProvider.disconnect()
  }
  function render(_update,_origin,_doc,tr){
   if(!mounted||stopped)return
   try{
    latest=projectView(s,latest,!tr||tr.changedParentTypes.has(s.doc.getXmlFragment('default')))
    setDraft(latest)
    if(s.owner)store(latest)
   }catch{stop('El guion recibido es incompatible. Comprueba la versión de ScriptFlow.')}
  }
  const provider=new HocuspocusProvider({
   url:s.origin.replace(/^http/,'ws'),name:s.id,document:s.doc,
   token:JSON.stringify({access:s.owner||s.guest,author:s.user.name}),
   onSynced(){
    if(!mounted||stopped)return
    status(true)
    if(ready)return
    // Older rooms kept visual instructions only in the owner's local draft.
    if(s.owner&&!s.doc.getMap('info').has('av')){
     const chapters=new Set(s.doc.getXmlFragment('default').toArray().map(v=>v.getAttribute('key')))
     const local=s.draft?.nodes.filter(n=>chapters.has(n.id)&&n.visuals?.length)||[]
     if(local.length&&!confirm('Esta sala anterior tiene indicaciones A/V locales. ¿Compartirlas con la sala, incluidos los enlaces de material? Cancelar vuelve al proyecto sin modificarlo.')){
      stopped=true;exit();return
     }
     s.doc.transact(()=>{
      for(const n of local)changeCues(s.doc,n.id,[],n.visuals)
      s.doc.getMap('info').set('av',true)
     })
    }
    render()
    if(stopped)return
    ready=true
    s.doc.on('update',render)
    provider.setAwarenessField('host',!!s.owner)
    provider.setAwarenessField('focus',{view:'script',id:latest.nodes[0]?.id,offset:2})
    connect({...s,provider,point:pos=>provider.setAwarenessField('focus',{...pos,view:'script'})})
   },
   onUnsyncedChanges:({number})=>queue(number>0),
   onDisconnect:()=>{status(false);list([])},
   onClose:({event})=>{
    if(event.reason==='Reset Connection')stop('Sala cerrada · Solo lectura')
   },
   onAwarenessChange:({states})=>list(states.filter(v=>typeof v.user?.name==='string')),
   onAuthenticationFailed(){stop('Sala cerrada o invitación incorrecta.')}
  })
  const guard=ev=>{if(provider.hasUnsyncedChanges||(!s.owner&&ready&&!provider.synced)){ev.preventDefault();ev.returnValue=true}}
  window.addEventListener('beforeunload',guard)
  return ()=>{mounted=false;window.removeEventListener('beforeunload',guard);s.doc.off('update',render);provider.destroy();s.doc.destroy()}
 },[s])
 function saveCopy(){
  try{download(draft.name+'.scriptflow',JSON.stringify(transfer(draft)))}
  catch{warn('No se pudo generar la copia. Conserva el texto antes de salir.')}
 }
 useEffect(()=>{
  if(!draft)return
  function key(e){
   if(e.target.closest(".helpGuide"))return
   if(e.key==='Escape'&&(dock||av)&&!document.querySelector('.shade,.context,.workspacePrefs')){
    e.stopImmediatePropagation()
    if(dock)setDock(null);else toggleAV()
    return
   }
   if(e.key==='Escape'){setQuiet(false);toggleHost(false);follow(null);inspect(false)}
  }
  window.addEventListener('keydown',key,true)
  return()=>window.removeEventListener('keydown',key,true)
 },[draft,av,dock,mode,selected])
 useEffect(()=>{
  if(following&&!target){follow(null);return}
  if(!focus||blocked)return
  setAV(null);setDock(null);setQuiet(false);view(focus.view==='map'?'map':'script')
  if(focus.view==='map')return
  const frame=requestAnimationFrame(()=>{
   const editor=live.current
   if(!editor||editor.isDestroyed)return
   editor.state.doc.forEach((node,pos)=>{
    if(node.attrs.key!==focus.id)return
    const el=editor.view.nodeDOM(pos)
    const paper=el?.closest('.paper')
    if(!paper)return
    const delta=Number.isInteger(focus.offset)?focus.offset:2
    const at=pos+Math.max(1,Math.min(delta,node.nodeSize-1))
    if(showPosition(editor,at))return
    const coords=editor.view.coordsAtPos(at)
    const y=coords.top-paper.getBoundingClientRect().top
    if(y<60||y>paper.clientHeight-70||!focus.offset)paper.scrollTop+=y-paper.clientHeight*.4
   })
  })
  return()=>cancelAnimationFrame(frame)
 },[following,focus,blocked])
 async function leave(remove=false){
  if(remove){
   if(!confirm('¿Eliminar la sala y su historial del servidor para todos? El enlace dejará de funcionar. La copia local se conserva.'))return
   try{
    const r=await fetch(s.origin+'/rooms/'+s.id,{method:'DELETE',headers:{Authorization:'Bearer '+s.owner},
     credentials:'omit',redirect:'error',signal:AbortSignal.timeout(6500)})
    if(!r.ok)throw Error()
    rememberRoom(s,true)
   }catch{warn('No se pudo confirmar la eliminación. Revisa el servidor.');return}
  }else if(!blocked&&draft&&(pending||!online)&&!confirm('Hay cambios sin sincronizar. ¿Salir de todos modos?'))return
  exit()
 }
 const report=React.useMemo(()=>draft&&study(draft.nodes),[draft?.nodes])
 const stats=React.useMemo(()=>draft?.nodes.map(n=>({count:words(n.html)})),[draft?.nodes])
 const message=blocked||(online?pending?'Sincronizando…':'Sincronizado':room?'Sin conexión · Reintentando…':'Conectando…')
 if(!room)return <div className="liveLobby"><div><h2>{message}</h2><button onClick={()=>leave()}>Volver</button></div></div>
 const {settings}=reading
 const total=stats.reduce((sum,v)=>sum+v.count,0)
 async function invite(){
  try{await navigator.clipboard.writeText(url);toggleHost(false);copy(true);setTimeout(()=>copy(false),2000)}
  catch{toggleHost(true);show(true)}
 }
 function point(id,viewport){
  follow(null)
  room.provider.setAwarenessField('focus',{view:'map',id,viewport})
 }
 function change(mode,id=selected){
  setAV(null);setDock(null)
  follow(null);setQuiet(false);view(mode);if(mode==="both")toggle(false)
  if(mode==='map')point(id)
  else{
   const key=id||draft.nodes[0].id
   room.point({id:key})
   requestAnimationFrame(()=>nav.current?.(key))
  }
 }
 function go(v){select(v.id);if(av){point(v.id);return}change(split?'both':'script',v.id)}
 function story(id){change('script');ask({id})}
 function selectHistory(id){select(id);change('script',id)}
 const self=s.doc.clientID
 const title=s.doc.getMap('info').get('script').name
 function add(){
  const name=prompt('Título del nuevo capítulo','Nuevo capítulo')?.trim()
  if(name)go({id:appendChapter(room.doc,{x:300,y:300},name.slice(0,160),draft.nodes)})
 }
 const chapter=draft.nodes.find(v=>v.id===selected)
 const current=chapter||draft.nodes[0]
 function production(tab,v=current,review=false){
  if(!v||blocked||tab!=='visuals')return
  const ed=live.current,sel=ed?.state.selection
  const excerpt=!map&&!review&&sel&&!sel.empty&&sel.$from.sameParent(sel.$to)&&sel.$from.node(1)?.attrs.key===v.id&&sel.$from.parent.type.name!=='chapterTitle'?ed.state.doc.textBetween(sel.from,sel.to,' ').trim():''
  select(v.id);setDock({tab,id:v.id,excerpt})
 }
 function toggleAV(entry){
  if(avOrigin){change(avOrigin.view);toggle(avOrigin.panelLeft);return}
  follow(null);setQuiet(false);setDock(null);inspect(false)
  setAV({view:mode,panelLeft:outline,entry:entry?.id?entry:null})
  if(map){toggle(false);view('both')}
 }
 const avButton=<button className="avShortcut" title="Vista audiovisual" aria-label="Vista audiovisual" disabled={!!blocked} aria-pressed={av} onClick={toggleAV}>A/V</button>
 const avProps={shared:true,p:draft,n:chapter,edit:(id,diff)=>{
  const v=draft.nodes.find(n=>n.id===id)
  if(v&&!blocked)changeCues(s.doc,id,v.visuals||[],diff.visuals)
 }}
 const openRail=id=>{
  if(id==='share')return toggleHost(true)
  if(id==='history'){follow(null);inspect(!history);return}
  if(['ideas','library','variants','goal'].includes(id))return tell('Esta opción es privada. Está disponible en tu proyecto local.')
  dispatch(id==='groups'?'group':id)
 }
 const toggleOutline=<button title="Mostrar u ocultar orden" onClick={()=>toggle(!outline)}><PanelLeft size={17}/></button>
 return <div className={'liveStudio '+(map?'mapping liveMapping':'writing')+(split?' dual':'')+(quiet?' quiet':'')} data-paper={settings.paper} data-font={settings.font}
 style={{'--reading-size':settings.size+'px','--leading':settings.height}}>
 <FontLicenses/>
 <TopBar>
 <div className="brand"><img src={logo} alt="" width="39" height="39"/>ScriptFlow</div>
 <button className="project" title={title} onClick={()=>toggleHost(!hosting)}><b>{title}</b></button>
 <nav>
 <button title="Mapa" disabled={!!blocked} aria-pressed={map} onClick={()=>change('map')}><Network size={17}/>Mapa</button>
 <button title="Guion" aria-pressed={!map&&!split} onClick={()=>change('script')}><Feather size={17}/>Guion</button>
 <button disabled={!!blocked} aria-pressed={split} title="Pantalla dividida" onClick={()=>change('both')}><Columns2 size={17}/>Dividir</button>
 </nav>
 <strong role="status" title={message} className={online?'online':'offline'}>{message}</strong>
 <div className="participants">{users.map(({clientId,user:u})=><button key={clientId} disabled={clientId===self}
  aria-pressed={clientId===following} title={clientId===self?'Tú':(clientId===following?'Dejar de seguir a ':'Seguir a ')+u.name}
  onClick={()=>{inspect(false);follow(clientId===following?null:clientId)}}
  style={{background:/^#[a-f0-9]{6}$/i.test(u.color)?u.color:'#555'}}>{clientId===following?<Eye size={15}/>:u.name.slice(0,1).toUpperCase()}</button>)}</div>
 <button title="Descargar copia" onClick={saveCopy}><Download size={17}/></button>
 <Workspace/><button className="keycircle" disabled={!!blocked} title="Atajos de teclado" onClick={()=>dispatch('keys')}><Keyboard size={17}/></button>
 <button title="Compartir" className="shareButton hostToggle" aria-expanded={hosting} onClick={()=>toggleHost(!hosting)}><Users size={17}/>Compartir</button>
 <button className="primary" data-action="add" title={map?'Nuevo nodo':'Nuevo capítulo'} disabled={!!blocked} onClick={()=>map?dispatch('add'):add()}><Plus size={17}/>{map?'Nuevo nodo':'Nuevo capítulo'}</button>
 </TopBar>
 {hosting&&<div className="hostPopup">
 <div className="row"><b>Compartir guion</b><button title="Cerrar" onClick={()=>toggleHost(false)}><X size={16}/></button></div>
 <small>En línea · {users.length}</small>
 <div className="personList">{users.map(v=><div key={v.clientId}><i style={{background:/^#[a-f0-9]{6}$/i.test(v.user.color)?v.user.color:'#465bdd'}}>{v.user.name.slice(0,1)}</i><b>{v.user.name}{v.clientId===self?' (tú)':''}</b><small>{v.host?'Anfitrión':'Editor'}</small></div>)}</div>
 <p>Quien tenga el enlace puede editar, restaurar y descargar el guion.</p>
 {s.owner&&<>
 {localOnly&&<p>Este enlace solo funciona en tu equipo. Activa internet para invitar a otra persona.</p>}
 <button className="primary" onClick={invite} disabled={!online||pending||!!blocked}><Link2 size={16}/>{localOnly?'Copiar enlace local':'Copiar invitación'}</button>
 {fallback&&<input aria-label="Enlace de invitación" readOnly value={url} autoFocus onFocus={e=>e.target.select()}/>}
 {managed&&<p>La colaboración requiere mantener ScriptFlow abierto en este equipo.</p>}</>}
 <div className="row"><button data-action="leave" data-leave onClick={()=>leave()}><LogOut size={16}/>Salir</button>
 </div>{s.owner&&<details><summary>Opciones avanzadas</summary>{managed&&<ServerPanel inRoom/>}<button className="endRoom" data-action="remove" disabled={!online||pending} onClick={()=>leave(true)}><Trash2 size={14}/>Eliminar sala</button></details>}
 </div>}
 {error?<div className="toast" role="alert" onClick={()=>warn('')}>{error}</div>:
 (notice||copied)&&<div className="toast" role="status">{copied?'Enlace copiado':notice}</div>}
 <main onPointerDownCapture={()=>{follow(null);toggleHost(false)}} onKeyDownCapture={()=>follow(null)} onWheelCapture={()=>follow(null)}>
 {!quiet&&<Rail p={draft} open={openRail} room/>}
 {outline&&<aside className="outline"><Divider side="left"/>
 <div className="row"><h2>{map?'Orden narrativo':'Capítulos'}</h2><small>{draft.nodes.length}</small></div>
 <div className="tabs"><button aria-pressed={true} onClick={()=>select(draft.nodes[0]?.id)}>Guion · {draft.nodes.length}</button><button aria-pressed={false} title="Banco de ideas privado" onClick={()=>openRail('ideas')}>Ideas · {draft.bank.length}</button></div>
 <div className="scroll">{draft.nodes.map((v,i)=><React.Fragment key={v.id}>
 {v.group&&draft.nodes[i-1]?.group!==v.group&&<div className="actLabel">{v.group}</div>}
 <div className={'item '+(selected===v.id?'current':'')} style={{'--tone':tone(v)}} onContextMenu={ev=>menu(ev,v.id)} onClick={()=>map?actions.current?.pick(v.id):go(v)}>
 <GripVertical size={15}/><i/><div><small>{String(i+1).padStart(2,'0')} · {v.kind}</small><b>{v.title||'Sin título'}</b></div></div>
 </React.Fragment>)}
 <button className="new" data-action="add" disabled={!!blocked} onClick={add}><Plus size={17}/>Añadir capítulo</button></div>
 <footer><FileText size={16}/>{total} palabras · {draft.links.length} enlaces</footer>
 </aside>}
 {(map||split)&&<LiveMap {...{actions,menu,dispatch,nav,split,toggleOutline,reading,avButton,production}} room={room} project={draft} selected={selected} select={select} go={go} point={point}
  target={target} peers={users.filter(v=>v.clientId!==self)} report={report} history={()=>inspect(true)} story={story}/>}
 <Script avProps={!blocked&&!map&&{...avProps,entry:avOrigin?.entry,actions:<span><button title="Deshacer mi cambio" onClick={()=>dispatch('undoVisual')}><Undo2 size={16}/></button><button title="Rehacer mi cambio" onClick={()=>dispatch('redoVisual')}><Redo2 size={16}/></button></span>}} production={!blocked&&<ProductionTabs shared n={current} compact show={production}/>} openVisual={id=>production('visuals',draft.nodes.find(v=>v.id===id),true)} quiet={quiet} setQuiet={split?undefined:value=>{inspect(false);follow(null);setQuiet(value)}} room={room} project={{...draft,name:title}} stats={stats} selected={selected} select={select}
 nav={nav} live={live} report={report} request={request}
 onMenu={menu} onSource={()=>{}} onQuote={()=>{}} reading={reading}
 controls={<>{toggleOutline}<em/><button disabled={!!blocked} title="Deshacer mi cambio" onClick={()=>live.current?.commands.undo()}><Undo2 size={16}/></button>
 <button disabled={!!blocked} title="Rehacer mi cambio" onClick={()=>live.current?.commands.redo()}><Redo2 size={16}/></button></>}
 saveStatus={<small>{s.owner?saved:'Sala persistente'}</small>}/>
 {history&&!blocked&&<LiveHistory room={room} draft={draft} live={live} id={selected} select={selectHistory} close={()=>inspect(false)} online={online}/>}
 </main>
 {!blocked&&dock&&current?.id===dock.id&&<Production openAV={entry=>{if(av){setDock(null);setAV({...avOrigin,entry})}else toggleAV(entry)}} {...avProps} n={current} dock={dock} setDock={setDock}/>}
 {!blocked&&<LiveTools av={av} api={tools} board={map||split} {...{actions,room,draft,selected,select,go,change,add,live,saveCopy,inspect,tell}}/>}
 </div>
}
