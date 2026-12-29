import {createPortal} from 'react-dom'
import React,{useState} from 'react'
import {GitBranch,Clapperboard,Plus,X,Pencil,Trash2,Check,BookOpen,StickyNote,Paperclip,Volume2,GripVertical} from 'lucide-react'
import {Variants} from './Panels'
import {plain,uid,safeLink} from './vault'
import './production.css'

export function ProductionTabs({n,show,card,compact,active,shared}){
 if(!n)return null
 const alts=n.alts?.length||0,count=n.visuals?.length||0
 return <div className={'productionTabs nodrag nopan '+(card?'cardTabs':compact?'compactTabs':'')} onDoubleClick={e=>e.stopPropagation()}>
 {[[GitBranch,'variants','Alternativas',alts?alts+1:0],[Clapperboard,'visuals','Visuales',count]].map(([Icon,key,label,total])=>shared&&key==='variants'||card&&!total?null:
 <button type="button" key={key} title={label+(key==='variants'&&n.variant?' · '+n.variant:'')} aria-label={label} aria-pressed={active===key}
 onMouseDown={e=>e.preventDefault()} onClick={e=>{e.stopPropagation();show(key)}}>
 <Icon size={card?13:16}/>{!compact&&!card&&label}{!!total&&<b>{total}</b>}</button>)}
 </div>
}
const types=['B-roll','Motion graphic','A cámara','Demostración','Texto en pantalla','Captura','Imagen','Otro']
function Visuals({p,n,edit,dock,open,done,initial,shared,transfer,pending}){
 const list=n.visuals||[]
 const fresh=()=>({id:uid(),type:types[0],sound:'',text:'',quote:dock.excerpt,note:'',resource:'',url:'',ready:false})
 const [draft,set]=useState(()=>pending||initial||(list.length&&!dock.excerpt&&!done?null:fresh()))
 const [base,baseSet]=useState(initial)
 const [conflict,flag]=useState('')
 const [links,showLinks]=useState(false),[audio,showAudio]=useState(false)
 const linked=[draft?.note,draft?.resource,draft?.url].filter(Boolean).length
 React.useLayoutEffect(()=>{if(transfer)transfer.current=draft?{pending:draft,c:base}:null},[draft,base])
 const save=visuals=>edit(n.id,{visuals})
 const field=k=>({value:draft[k]||'',onChange:e=>set({...draft,[k]:e.target.value})})
 const notes=p.bank.filter(v=>v.id!==n.id)
 return <>
 {!draft?<button className="cueAdd" onClick={()=>set(fresh())}><Plus size={16}/>Añadir indicación</button>:
 <form className="cueForm" onKeyDown={e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();e.currentTarget.requestSubmit()}}} onSubmit={e=>{
  e.preventDefault()
  if(!draft.text.trim()||draft.url&&!safeLink(draft.url))return
  let item={...draft,text:draft.text.trim()}
  if(shared&&base){
   const latest=list.find(c=>c.id===base.id)
   if(!latest)return flag('Otra persona eliminó esta indicación. Cancela para ver los cambios.')
   const changes=Object.keys(item).filter(k=>item[k]!==base[k])
   if(changes.some(k=>latest[k]!==base[k]&&latest[k]!==item[k]))return flag('La indicación cambió en otra ventana. Copia tu propuesta y vuelve a abrirla.')
   item={...latest,...Object.fromEntries(changes.map(k=>[k,item[k]]))}
  }
  flag('');baseSet(null)
  save(list.some(c=>c.id===draft.id)?list.map(c=>c.id===draft.id?item:c):[...list,item])
  showLinks(false);showAudio(false);set(null);done?.()
 }}>
 <div className="cueHeading"><Clapperboard size={16}/><select aria-label="Tipo de visual" {...field('type')}>{types.map(t=><option key={t}>{t}</option>)}</select>
 {base&&<small>{list.find(v=>v.id===base.id)?.ready?'Listo':'Provisional'}</small>}</div>
 {draft.quote&&<blockquote>«{draft.quote}» <button type="button" title="Desvincular frase" onClick={()=>set({...draft,quote:''})}><X size={14}/></button></blockquote>}
 {dock.excerpt&&dock.excerpt!==draft.quote&&<button type="button" onClick={()=>set({...draft,quote:dock.excerpt})}>Vincular a la selección actual</button>}
 <textarea autoFocus={!!done||dock.tab==='visuals'} aria-label="Qué se verá" required placeholder="Describe lo que se ve en pantalla…" {...field('text')}/>
 {done?<label className="inlineSound"><Volume2 size={14}/> Audio adicional<input placeholder="Música, efecto o pausa…" {...field('sound')}/></label>:
 (audio||draft.sound)?<input aria-label="Audio adicional" placeholder="Música, efecto o pausa…" {...field('sound')}/>:null}
 <div className="cueExtras">
 <button type="button" aria-expanded={links} onClick={()=>showLinks(!links)}><Paperclip size={14}/>{linked?'Vínculos · '+linked:'Vincular'}</button>
 {!done&&!audio&&!draft.sound&&<button type="button" onClick={()=>showAudio(true)}><Volume2 size={14}/>Audio</button>}
 </div>
 {links&&<div className="cueLinks">
 {!shared&&<><label>Nota o idea<select {...field('note')}><option value="">Sin vincular</option>{notes.map(v=><option key={v.id} value={v.id}>{v.title||plain(v.html).slice(0,60)||'Sin título'}</option>)}</select></label>
 <label>Referencia de la biblioteca<select {...field('resource')}><option value="">Sin vincular</option>{p.resources.map(r=><option value={r.id} key={r.id}>{r.name}</option>)}</select></label>
 </>}
 {shared&&<small>El enlace y las indicaciones se compartirán con la sala.</small>}

 <label>Enlace al material<input type="url" placeholder="https://…" {...field('url')}/></label>
 {draft.url&&!safeLink(draft.url)&&<small>Usa un enlace http o https.</small>}
 {!shared&&<button type="button" className="cueLibrary" onClick={()=>open('library')}><BookOpen size={15}/>Biblioteca de recursos</button>}
 </div>}
 {conflict&&<p role="alert">{conflict}</p>}
 <div className="cueActions"><button type="button" onClick={()=>{showLinks(false);showAudio(false);flag('');baseSet(null);done?done():set(null)}}>Cancelar</button><button className="cueAdd" disabled={!draft.text.trim()||!!draft.url&&!safeLink(draft.url)}><Check size={15}/>Guardar</button></div>
 </form>}
 {!done&&list.map(c=>{
  const note=notes.find(v=>v.id===c.note),r=p.resources.find(v=>v.id===c.resource)
  return <section key={c.id} className="cue" data-cue={c.id}>
  <div className="cueActions"><CueGrip {...{n,c,edit}}/><strong>{c.type}</strong><button aria-pressed={c.ready} title="Cambiar estado" onClick={()=>save(list.map(v=>v.id===c.id?{...c,ready:!c.ready}:v))}>{c.ready?'Listo':'Provisional'}</button>
  <button title="Editar indicación" onClick={()=>{baseSet(c);flag('');set(c)}}><Pencil size={14}/></button>
  <button title="Eliminar indicación" data-action="remove" onClick={()=>{save(list.filter(v=>v.id!==c.id));if(draft?.id===c.id)set(null)}}><Trash2 size={14}/></button></div>
  {c.quote&&<blockquote>«{c.quote}»{!plain(n.html).includes(c.quote)&&<small>Revisar frase en esta versión</small>}</blockquote>}
  <p>{c.text}</p>{c.sound&&<p className="cueAudio">Audio · {c.sound}</p>}
  {note?<div className="cueNote"><StickyNote size={14}/> <b>{note.title}</b><p>{plain(note.html)}</p></div>:c.note&&<small>Nota no disponible</small>}
  {r?<div className="cueSource"><BookOpen size={14}/> <b>{r.name}</b>
  {r.data?.startsWith('data:image/')&&<img alt={r.name} src={r.data}/>}
  {r.notes&&<p>{r.notes}</p>}
  {r.url&&<a href={r.url} target="_blank" rel="noreferrer">Abrir referencia</a>}
  {r.data&&<a href={r.data} download={r.file}>Descargar adjunto</a>}</div>:c.resource&&<small>Referencia no disponible</small>}
  {c.url&&<a href={c.url} target="_blank" rel="noreferrer">Abrir material ↗</a>}
  </section>
 })}

 </>
}
function CueGrip({n,c,edit,disabled}){
 const drag=React.useRef(null)
 const list=n.visuals,index=list.indexOf(c)
 function move(to){
  if(to===index||to<0||to>=list.length)return
  const visuals=list.slice()
  visuals.splice(index,1)
  visuals.splice(to,0,c)
  edit(n.id,{visuals})
 }
 function clear(){
  const d=drag.current
  if(!d)return
  cancelAnimationFrame(d.frame)
  d.item.classList.remove('cueMoving')
  if(d.target)delete d.target.dataset.insert
  drag.current=null
 }
 React.useEffect(()=>clear,[])
 function preview(){
  const d=drag.current
  if(!d)return
  const r=d.scroll.getBoundingClientRect()
  if(d.y<r.top+50)d.scroll.scrollTop-=10
  if(d.y>r.bottom-40)d.scroll.scrollTop+=10
  const target=document.elementFromPoint(d.x,d.y)?.closest('[data-cue]')
  if(d.target)delete d.target.dataset.insert
  d.target=null
  if(target&&target!==d.item&&d.group.contains(target)){
   const b=target.getBoundingClientRect()
   d.target=target
   target.dataset.insert=d.y<b.top+b.height/2?'before':'after'
  }
  d.frame=requestAnimationFrame(preview)
 }
 function begin(e){
  if(e.button!==0||drag.current)return
  const el=e.currentTarget,item=el.closest('[data-cue]')
  el.setPointerCapture(e.pointerId)
  drag.current={item,group:el.closest('.avChapter,.productionBody'),scroll:el.closest('.avScroll,.productionBody'),x:e.clientX,y:e.clientY}
  item.classList.add('cueMoving')
  preview()
 }
 function finish(e){
  const d=drag.current
  if(!d)return
  cancelAnimationFrame(d.frame)
  d.x=e.clientX;d.y=e.clientY;preview()
  if(d.target){
   const at=list.findIndex(v=>v.id===d.target.dataset.cue)
   if(at!==-1)move(at+(d.target.dataset.insert==='after'?1:0)-(at>index?1:0))
  }
  clear()
 }
 if(list.length<2)return null
 return <button className="cueGrip" type="button" disabled={disabled} title="Arrastra para reordenar o usa ↑ y ↓" aria-label={'Mover visual '+(index+1)+' de '+list.length}
  onPointerDown={begin} onPointerMove={e=>{if(drag.current){drag.current.x=e.clientX;drag.current.y=e.clientY}}}
  onLostPointerCapture={clear} onPointerCancel={clear} onPointerUp={finish}
  onKeyDown={e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();move(index+(e.key==='ArrowUp'?-1:1))}}}>
  <GripVertical size={15}/>{String(index+1).padStart(2,'0')}</button>
}
export function VisualTrack(a){
 const [form,setForm]=useState(null)
 const [slots,setSlots]=useState([])
 const {editor,p,entry}=a
 React.useLayoutEffect(()=>{if(entry)setForm(entry)},[entry])
 React.useLayoutEffect(()=>{
  const dom=editor.view.dom
  function sync(){
   const next=Array.from(dom.querySelectorAll('.shotSlot,.soundSlot'))
   setSlots(old=>old.length===next.length&&old.every((el,i)=>el===next[i])?old:next)
  }
  sync()
  const observer=new MutationObserver(records=>{
   if(records.some(r=>r.target===dom||r.target.matches?.('section[data-chapter]')))sync()
  })
  observer.observe(dom,{subtree:true,childList:true})
  return ()=>observer.disconnect()
 },[editor])
 React.useLayoutEffect(()=>{
  editor.view.dom.closest('.paper')?.dispatchEvent(new Event('visualLayout'))
 },[slots,p.nodes,form,editor])
 const nodes=new Map(p.nodes.map(n=>[n.id,n]))
 return slots.map(slot=>{
  const n=nodes.get(slot.dataset.slot)
  if(!n)return null
  if(slot.classList.contains('soundSlot'))return createPortal((n.visuals||[]).map((c,i)=>c.sound&&<div key={c.id} className="cueAudio"><Volume2 size={13}/> {n.visuals.length>1?String(i+1).padStart(2,'0')+' · ':''}{c.sound}</div>),slot,'sound-'+n.id)
  return createPortal(<div className="avWorkspace" onDoubleClick={e=>e.stopPropagation()} onContextMenu={e=>e.stopPropagation()}>
   <div className="avChapter avScroll" data-av-id={n.id} data-current={a.n?.id===n.id} aria-label={n.title}>
   <div className="shotHeader"><span>Video</span>{n.visuals?.length>1&&<small>{n.visuals.length} visuales</small>}{(a.n?.id||p.nodes[0]?.id)===n.id&&a.actions}</div>
   <AVRow {...a} n={n} items={n.visuals||[]} i={0} form={form} setForm={setForm}/>
   </div>
   <div className="audioLabel">Audio · Narración</div>
  </div>,slot,n.id)
 })
}
function AVRow(a){
 const {p,n,items,i,form,setForm,edit}=a
 const active=form?.id===n.id&&(form.c?items.some(c=>c.id===form.c.id):form.row===i)
 const editor=active&&createPortal(<div className="avPanel avWorkspace" role="dialog" aria-label="Indicación de video" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();setForm(null)}}}>
  <div className="avPanelTitle"><strong>{n.title||'Sin título'}</strong><button title="Cerrar indicación" onClick={()=>setForm(null)}><X size={16}/></button></div>
  <div className="avForm" key={form.c?.id||'new'}>
  <Visuals {...a} dock={{excerpt:form.quote}} pending={form.pending} initial={form.c} done={()=>{
   setForm(null)
   const dom=a.editor.view.dom
   requestAnimationFrame(()=>{
    const slot=dom.querySelector('[data-slot="'+CSS.escape(n.id)+'"]')
    const folio=slot?.closest('.paged .folio')
    if(!folio)return
    const x=slot.getBoundingClientRect().left-folio.getBoundingClientRect().left
    const step=folio.getBoundingClientRect().width+48
    folio.scrollLeft+=Math.round(x/step)*step
   })
  }}/>
 </div></div>,document.body)
 function add(e,c){
  const {selection:sel,doc}=a.editor.state
  const quote=!sel.empty&&sel.$from.sameParent(sel.$to)&&sel.$from.node(1)?.attrs.key===n.id&&sel.$from.parent.type.name!=='chapterTitle'?doc.textBetween(sel.from,sel.to,' ').trim():''
  setForm({id:n.id,row:i,c,quote})
 }
 return <div className="avRow">
 <div>{items.map(c=>{

  const ref=p.resources.find(r=>r.id===c.resource),note=p.bank.find(v=>v.id===c.note)
  return <div className="visualItem" key={c.id} data-cue={c.id}>
   <div className="cueActions"><CueGrip {...{n,c,edit}} disabled={form?.id===n.id}/><strong>{c.type}</strong>
    <button title="Cambiar estado" aria-pressed={c.ready} onClick={()=>edit(n.id,{visuals:n.visuals.map(v=>v.id===c.id?{...v,ready:!v.ready}:v)})}>{c.ready?'Listo':'Provisional'}</button>
    <button className="avEdit" title="Editar indicación" onMouseDown={e=>e.preventDefault()} onClick={e=>add(e,c)}><Pencil size={14}/></button>
    <button title="Eliminar indicación" data-action="remove" onClick={()=>edit(n.id,{visuals:n.visuals.filter(v=>v.id!==c.id)})}><Trash2 size={14}/></button>
   </div>
   {c.quote&&<small className="quoteTag" title={c.quote}>{plain(n.html).includes(c.quote)?'«'+c.quote+'»':'Revisar frase · '+c.quote}</small>}
   {ref?.data?.startsWith('data:image/')&&<img src={ref.data} alt={ref.name}/>}
   <div className="shotText">{c.text}</div>
   {note&&<div className="cueNote">{note.title} {plain(note.html)}</div>}
   {ref&&<small>{ref.name}</small>}
   {(c.url||ref?.url)&&<a href={c.url||ref.url} target="_blank" rel="noreferrer">Ver material ↗</a>}
  </div>
 })}
 {editor}
 {!active&&<button className="avEdit addVisual" onMouseDown={e=>e.preventDefault()} onClick={e=>add(e)}><Plus size={14}/>{items.length?'Añadir otro visual':'Añadir visual'}</button>}
 </div>
</div>
}
export function Production(a){
 const {n,dock,setDock}=a
 const transfer=React.useRef(null)
 function showAV(){
  const draft=transfer.current
  const entry=draft&&(draft.c||draft.pending.text||draft.pending.sound||draft.pending.quote||draft.pending.url||draft.pending.resource||draft.pending.note||draft.pending.type!==types[0])?{...draft,id:n.id,row:0,quote:dock.excerpt}:null
  a.openAV(entry)
 }
 return <aside className="productionDock" aria-label="Producción del nodo">
 <div className="productionHead"><strong>{n.title||'Sin título'}</strong><button title="Cerrar pestañas" onClick={()=>setDock(null)}><X size={18}/></button></div>
 <div className="productionNav"><ProductionTabs n={n} shared={a.shared} active={dock.tab} show={tab=>setDock({...dock,tab})}/><button onClick={showAV}>Ir al guion</button></div>
 <div className="productionBody">
 {!a.shared&&<div hidden={dock.tab!=='variants'}><Variants {...a}/></div>}
 <div hidden={dock.tab!=='visuals'}><Visuals {...a} transfer={transfer}/></div>
 </div></aside>
}
