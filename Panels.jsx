import React,{useEffect,useState} from 'react'
import {X,Plus,Check,Download,FileText,Trash2,Search,CornerDownLeft,ArrowRight,FolderOpen,Lightbulb,BookOpen,History,Users,Layers,GitBranch,Keyboard,Command,Target,Scissors,Merge,Copy,Link2,FilePlus,Replace,Archive,Lock,RefreshCw,LayoutGrid,ChevronRight,PanelLeft,StickyNote} from 'lucide-react'
import {uid,allNodes,block,plain,words,states,outside,download,versions,forget,transfer,differences,merge,native,safeLink} from './vault'
import {fresh,replaceText,template,alternative} from './edit'
import {stamp} from './Script'
export const sections=[
 ['ideas','Banco de ideas',Lightbulb],['library','Biblioteca',BookOpen],['variants','Alternativas',GitBranch],['groups','Actos y grupos',Layers],['goal','Duración objetivo',Target],
 ['history','Historial y papelera',History],['share','Colaborar',Users],['find','Buscar y reemplazar',Search],['commands','Comandos',Command],['keys','Atajos de teclado',Keyboard]]
const options={project:'Nuevo proyecto',rename:'Renombrar proyecto',files:'Archivos y exportación',review:'Revisar cambios',replace:'Buscar y reemplazar',node:'Opciones del nodo',edge:'Conexión del mapa',delete:'Mover a la papelera',restore:'Restaurar versión',selection:'Nuevo nodo desde la selección'}
export const shortcuts=[
 ['Ctrl + K','Comandos','commands'],['Ctrl + F','Buscar en el proyecto','find'],['Ctrl + H','Reemplazar texto','replace'],
 ['Ctrl + S','Guardar archivo .scriptflow','save'],['Ctrl + D','Duplicar nodo','duplicate'],['Ctrl + Enter','Nuevo capítulo','add'],
 ['Ctrl + Shift + I','Nueva idea','ideas'],['Ctrl + Shift + S','Guardar versión','history'],['Ctrl + /','Atajos de teclado','keys'],
 ['Ctrl + Z','Deshacer','undo'],['Ctrl + Y','Rehacer','redo'],['Ctrl + B','Negrita'],['Ctrl + I','Cursiva'],['Ctrl + U','Subrayado'],
 ['Shift + clic','Seleccionar varios nodos'],['Shift + arrastrar','Selección de área en el mapa'],['Ctrl + C / V','Copiar y pegar nodos del mapa'],['Supr','Eliminar nodo o enlace del mapa'],['Esc','Cerrar panel o salir de concentración']]
export function Rail({open,p}){
 return <aside className="rail">{sections.map(([id,title,I])=><button key={id} onClick={()=>open(id)} title={title} aria-label={title}><I size={19}/>{id==='ideas'&&p.bank.length>0&&<sup>{p.bank.length}</sup>}</button>)}</aside>
}
export function Context({ctx,run,n,quote}){
 const rows=n?[['node','Opciones del nodo'],['variants','Alternativas'],['library','Vincular recurso'],['groups','Asignar acto'],['duplicate','Duplicar'],['split','Dividir en el cursor'],['join','Fusionar con el siguiente'],['toggle',outside(n)?'Incluir en el guion':'Mover al banco'],['remove','Eliminar']]:[['add','Nuevo capítulo'],['ideas','Banco de ideas'],['groups','Actos y grupos'],['commands','Comandos']]
 if(quote)rows.unshift(['selection','Crear nodo con la selección'])
 return <div className="context" style={{left:Math.max(2,Math.min(ctx.x,innerWidth-252)),top:Math.max(2,Math.min(ctx.y,innerHeight-420))}} onPointerDown={e=>e.stopPropagation()}>
 {rows.map(([k,v])=><button key={k} onClick={()=>run(k)}>{v}</button>)}</div>
}
const date=t=>new Date(t).toLocaleString('es',{dateStyle:'medium',timeStyle:'short'})
const filename=s=>s||'Sin título'
const match=(s,q)=>s.toLocaleLowerCase().includes(q.trim().toLocaleLowerCase())
function Picker({list,value,change,optional=false}){
 return <select aria-label="Elegir nodo" value={value||''} onChange={e=>change(e.target.value)}>
 <option value="">{optional?'Todo el proyecto':'Elegir un nodo…'}</option>
 {list.map((v,i)=><option key={v.id} value={v.id}>{outside(v)?'Idea':i+1} · {filename(v.title)}</option>)}</select>
}
function Stats({n,rate}){
 const count=words(n.html)
 return <small>{count} palabras · {stamp(Math.round(count*60/rate))}</small>
}
function Variants({p,n,edit,rate,quote,live,notify}){
 const [name,label]=useState(''),[blank,empty]=useState(false)
 const [fragment,write]=useState('')
 const available=quote&&live.current?.state.selection.$from.node(1)?.attrs.key===n.id
 const active={name:n.variant||'Original',html:n.html,title:n.title}
 const others=n.alts||[]
 return <>
 <p>Cada alternativa guarda el título, el texto y sus marcas. Solo la activa cuenta para la narración.</p>
 <form onSubmit={e=>{e.preventDefault()
 let html=blank?'<p></p>':n.html
 if(available&&fragment.trim()&&!blank){
  html=alternative(live.current,n,fragment)
  if(!html)return notify('Selecciona texto dentro de un solo párrafo.')
 }
 edit(n.id,{variant:name.trim()||'Versión '+(others.length+2),html,alts:[...others,active]});label('');write('')
 }}>
 {available&&!blank&&<><blockquote>{quote}</blockquote><textarea placeholder="Redacción alternativa de la selección" value={fragment} onChange={e=>write(e.target.value)}/></>}
 <div className="line"><input placeholder="Nombre de la alternativa" value={name} onChange={e=>label(e.target.value)}/><button className="primary">Crear y activar</button></div>
 <label className="check"><input type="checkbox" checked={blank} onChange={e=>empty(e.target.checked)}/>Empezar con el texto en blanco</label></form>
 <div className="compare">{[active,...others].map((a,i)=><div key={i} className={'unit '+(!i?'picked':'')}>
 <div className="line"><strong>{a.name}</strong>{i===0?<small>ACTIVA</small>:<button onClick={()=>edit(n.id,{alts:others.filter((_,j)=>j!==i-1)})} title="Eliminar alternativa"><Trash2 size={15}/></button>}</div>
 <b>{a.title}</b><Stats n={a} rate={rate}/><p>{plain(a.html)||'Sin texto'}</p>
 {i>0&&<button className="soft" onClick={()=>edit(n.id,{title:a.title,html:a.html,variant:a.name,alts:others.map((v,j)=>j===i-1?active:v)})}>Activar esta versión</button>}</div>)}</div></>
}
function Library({p,n,quote,commit,go}){
 const list=allNodes(p)
 const fresh=()=>({id:uid(),name:'',url:'',notes:'',status:'Pendiente',node:n?.id||'',quote:quote||'',file:'',data:''})
 const [r,set]=useState(fresh),[q,search]=useState(''),[busy,wait]=useState(false)
 const field=k=>({value:r[k],onChange:e=>set({...r,[k]:e.target.value})})
 const [error,fail]=useState('')
 const active=p.resources.some(x=>x.id===r.id)
 return <><p>Guarda notas, enlaces con marcas de tiempo, citas, imágenes y PDF. Para asociar un fragmento, selecciónalo en el guion antes de abrir la biblioteca.</p>
 <form className="unit" onSubmit={e=>{
 e.preventDefault()
 if(!r.name.trim()||r.url&&!safeLink(r.url))return fail('Indica un nombre y, si añades un enlace, usa http o https.')
 commit({resources:[r,...p.resources.filter(x=>x.id!==r.id)]});set(fresh());fail('')
 }}>
 <div className="line"><input required placeholder="Nombre de la fuente" {...field('name')}/><select {...field('status')}>{['Pendiente','Verificado','Sin fuente','Opinión','Recurso visual'].map(x=><option key={x}>{x}</option>)}</select></div>
 <input placeholder="https://…  (opcional)" {...field('url')}/>
 <textarea placeholder="Notas, cita o transcripción" {...field('notes')}/>
 <div className="line"><Picker list={list} value={r.node} change={node=>set({...r,node})} optional/><input placeholder="Fragmento del guion" {...field('quote')}/></div>
 <div className="line"><label className="filepick">Adjuntar imagen o PDF<input hidden type="file" accept="image/png,image/jpeg,image/gif,image/webp,application/pdf" onChange={e=>{
 const file=e.target.files[0];e.target.value=''
 if(!file)return
 if(file.size>8*1024*1024||!['image/png','image/jpeg','image/webp','image/gif','application/pdf'].includes(file.type))return fail('Elige una imagen o PDF de hasta 8 MB.')
 const reader=new FileReader();wait(true)
 reader.onload=()=>{set(prev=>({...prev,data:reader.result,file:file.name,name:prev.name||file.name}));wait(false);fail('')}
 reader.onerror=()=>{wait(false);fail('No se pudo abrir el archivo.')}
 reader.readAsDataURL(file)
 }}/></label>{r.file&&<button type="button" onClick={()=>set({...r,data:'',file:''})}>{r.file} ×</button>}
 {active&&<button type="button" onClick={()=>set(fresh())}>Cancelar</button>}
 <button className="primary" disabled={busy}>{active?'Actualizar':'Guardar recurso'}</button></div>
 {error&&<p className="alert">{error}</p>}</form>
 <input placeholder="Buscar en la biblioteca" value={q} onChange={e=>search(e.target.value)}/>
 {p.resources.filter(x=>match([x.name,x.url,x.notes,x.status,x.quote].join(' '),q)).map(x=>{
 const v=list.find(v=>v.id===x.node)
 return <div className="unit" key={x.id}>
 <div className="line"><b>{x.name}</b><small>{x.status}</small><button onClick={e=>{set(x);e.currentTarget.closest('.paneBody').scrollTop=0}}>Editar</button><button title="Quitar recurso" onClick={()=>commit({resources:p.resources.filter(y=>y!==x)})}><Trash2 size={15}/></button></div>
 {x.url&&<a href={x.url} target="_blank" rel="noopener noreferrer">{x.url}</a>}
 {x.notes&&<p>{x.notes}</p>}
 {x.quote&&<blockquote>{x.quote}</blockquote>}
 {x.data&&<a href={x.data} download={(x.file||'Adjunto').replace(/\.[^.]*$/,'')+'.'+x.data.split(';')[0].split('/')[1]}>{x.data.startsWith('data:image/')&&<img src={x.data} alt={x.name}/>}{x.file}</a>}
 {v&&<button className="soft" onClick={()=>go(v,x.quote)}>{filename(v.title)} <ArrowRight size={14}/></button>}</div>
 })}
 </>
}
function HistoryView({p,all,switchTo,commit,close,notify}){
 const [items,set]=useState([]),[label,name]=useState(''),[selected,pick]=useState(null)
 const refresh=()=>versions(p).then(set)
 useEffect(()=>{refresh()},[p.id])
 const restore=async v=>{await snapshotSafe(p,'Antes de restaurar');commit({...v.value,id:p.id,deleted:false});close();notify('Versión restaurada')}
 const lost=new Map(),present=new Set(allNodes(p).map(v=>v.id))
 for(const snap of items.filter(s=>s.label.startsWith('Antes de eliminar')))for(const node of allNodes(snap.value)){
  if(!present.has(node.id)&&!lost.has(node.id))lost.set(node.id,{node,prev:snap.value})
 }
 function recover({node,prev}){
  const key=outside(node)?'bank':'nodes',next=p[key].slice()
  next.splice(prev[key].findIndex(v=>v.id===node.id),0,fresh(allNodes(p),{...node}))
  const valid=new Set([...present,node.id])
  const restored=prev.links.filter(l=>(l.source===node.id||l.target===node.id)&&valid.has(l.source)&&valid.has(l.target)&&!p.links.some(x=>x.id===l.id))
  commit({[key]:next,links:[...p.links,...restored]});notify('Nodo recuperado')
 }
 return <><p>Se guardan hasta 20 versiones automáticas por proyecto. Las versiones con nombre se conservan hasta que las elimines.</p>
 <form className="line" onSubmit={async e=>{e.preventDefault();await snapshotSafe(p,label.trim()||'Versión manual');name('');refresh()}}>
 <input placeholder="Nombre de la versión" value={label} onChange={e=>name(e.target.value)}/><button className="primary">Guardar versión</button></form>
 {native&&<button className="soft" onClick={()=>native.postMessage('folder')}><FolderOpen size={16}/>Ver copias en disco</button>}
 {[...lost.values()].map(item=><div className="unit line" key={item.node.id}><span>Papelera · {filename(item.node.title)}</span><button onClick={()=>recover(item)}>Recuperar nodo</button></div>)}
 {all.filter(v=>v.deleted).map(v=><div className="unit line" key={v.id}><span>Papelera · {v.name}</span><button onClick={()=>{switchTo({...v,deleted:false});close()}}>Recuperar proyecto</button></div>)}
 {items.map(v=><div className="unit" key={v.id}><div className="line"><b>{v.label}</b><small>{date(v.date)}</small><button onClick={()=>pick(selected===v?null:v)}>Comparar</button>
 <button onClick={()=>restore(v)}>Restaurar</button><button title="Eliminar versión" onClick={async()=>{if(confirm('¿Eliminar esta versión guardada?')){await forget(v.id);refresh()}}}><Trash2 size={15}/></button></div>
 {selected===v&&<div className="compare">{[p,v.value].map((a,i)=><div key={i}><h3>{i?'Versión guardada':'Actual'}</h3>{allNodes(a).map(n=><div key={n.id}><b>{n.title} · {n.status}</b><p>{plain(n.html)}</p></div>)}</div>)}</div>}</div>)}
 </>
}
import {snapshot} from './vault'
export async function snapshotSafe(p,label){
 try{await snapshot(p,label)}catch{alert('No se pudo crear la copia. Exporta el proyecto antes de seguir.');throw Error('Sin copia')}
}
function Share({p,n,commit,requestFile,notify}){
 const [author,set]=useState(()=>localStorage.getItem('sf-author')||''),[note,write]=useState(''),[id,pick]=useState(n?.id||'')
 const list=allNodes(p)
 return <><p>Intercambio por archivos · ScriptFlow 1</p>
 <div className="unit"><b>1. Prepara una copia para revisión</b>
 <p>Indica tu nombre y crea el paquete. Compártelo por el canal que prefieras. Incluye ideas, alternativas, comentarios y adjuntos.</p>
 <input placeholder="Tu nombre" value={author} onChange={e=>{set(e.target.value);localStorage.setItem('sf-author',e.target.value)}}/>
 <Picker optional list={list} value={id} change={pick}/>
 <textarea placeholder="Nota de envío o comentario de revisión" value={note} onChange={e=>write(e.target.value)}/>
 <div className="line"><button className="soft" disabled={!author.trim()||!note.trim()} onClick={()=>{
 commit({comments:[{author,text:note,id:uid(),node:id,date:Date.now(),done:false},...p.comments]});write('')
 }}>Añadir comentario</button>
 <button className="primary" disabled={!author.trim()} onClick={()=>{
 const project=transfer(p)
 download(p.name+' - '+author+'.sfshare',JSON.stringify({protocol:'scriptflow/1',author,note,project,base:p.base||project}))
 notify('Paquete preparado para guardar')
 }}>{p.base?'Devolver revisión':'Crear paquete'}</button></div></div>
 <div className="unit"><b>2. Recibir y revisar</b>
 <p>Quien recibe el archivo abre una copia, edita y devuelve su revisión. En el proyecto original podrás aceptar cada cambio. Los nombres los escribe cada participante.</p>
 <button className="soft" onClick={requestFile}>Abrir paquete o revisión</button></div>
 {p.comments.map(c=><div className="unit" key={c.id}><small>{c.author} · {date(c.date)} · {list.find(v=>v.id===c.node)?.title||'Proyecto'}</small><p>{c.text}</p><button onClick={()=>commit({comments:p.comments.map(v=>v===c?{...v,done:!c.done}:v)})}>{c.done?'Reabrir':'Marcar resuelto'}</button></div>)}</>
}
function Review({incoming,p,switchTo,commit,close,notify}){
 const {project,base,author,note}=incoming
 const same=p.lineage===project.lineage
 const rows=same?differences(transfer(p),project,base):[]
 const [chosen,set]=useState([])
 return <><h3>{project.name} · {author}</h3><p>{note}</p>
 <button className="soft" onClick={()=>{switchTo({...project,id:uid(),name:project.name,base:project});close()}}>Abrir como copia de trabajo</button>
 {!same?<p>Abre la copia o selecciona el proyecto original para comparar una devolución.</p>:<>
 <p>{rows.length} {rows.length===1?'cambio':'cambios'}. Los conflictos requieren revisión manual. Solo se aplicarán los elementos seleccionados. Aceptar un nodo sustituye también sus alternativas, grupo y posición.</p>
 {rows.map((r,i)=><div className="unit" key={i}>
 <label className="check"><input type="checkbox" checked={chosen.includes(i)} onChange={()=>set(chosen.includes(i)?chosen.filter(j=>j!==i):[...chosen,i])}/>{r.type} · {!r.b?'Eliminar':!r.a?'Añadir':'Actualizar'} {r.conflict&&<b className="alert">Conflicto</b>}</label>
 <div className="compare"><div><small>Local</small><p>{r.before}</p></div><div><small>Propuesta</small><p>{r.after}</p></div></div></div>)}
 <div className="line"><button onClick={()=>set(rows.flatMap((r,i)=>!r.conflict&&r.b?[i]:[]))}>Seleccionar sin conflictos ni bajas</button>
 <button disabled={!chosen.length} className="primary" onClick={async()=>{
 await snapshotSafe(p,'Antes de integrar la revisión')
 commit(merge(p,rows.filter((_,i)=>chosen.includes(i))));close();notify('Revisión integrada con copia previa')
 }}>Aplicar selección ({chosen.length})</button></div></>}
 </>
}
function Ideas({p,commit,go,transition}){
 const [title,set]=useState(''),[text,write]=useState(''),[q,find]=useState(''),[type,status]=useState('Idea')
 return <><p>Las ideas permanecen en el mapa sin sumar tiempo al guion. Arrástralas desde el banco lateral al lienzo para situarlas.</p>
 <form className="unit" onSubmit={e=>{
 e.preventDefault()
 if(!title.trim()&&!text.trim())return
 const n=fresh(allNodes(p),block(title.trim()||text.slice(0,46),5,Math.max(0,...p.nodes.map(n=>n.x))+410,0,text))
 commit({bank:[{...n,status:type},...p.bank]});set('');write('')
 }}>
 <div className="line"><input autoFocus placeholder="Título de la idea" value={title} onChange={e=>set(e.target.value)}/><select aria-label="Estado de la idea" value={type} onChange={ev=>status(ev.target.value)}>{states.slice(2).map(s=><option key={s}>{s}</option>)}</select></div>
 <textarea placeholder="Anota una pregunta, un ejemplo o una posible escena…" value={text} onChange={e=>write(e.target.value)}/>
 <button className="primary">Guardar idea</button></form>
 <input placeholder="Filtrar ideas" value={q} onChange={e=>find(e.target.value)}/>
 {p.bank.filter(v=>match(v.title+plain(v.html)+v.status,q)).map(v=><div className="unit" key={v.id}><div className="line"><b>{filename(v.title)}</b><small>{v.status}</small><button onClick={()=>go(v)}>Abrir en mapa</button><button className="soft" onClick={()=>transition(v,'Borrador')}>Incluir en guion</button></div><p>{plain(v.html)}</p></div>)}
 </>
}
function Find({p,go,commit,panel,notify}){
 const [q,set]=useState(''),[replace,write]=useState(''),[advanced,toggle]=useState(panel==='replace')
 const results=q.trim()?allNodes(p).filter(v=>match(v.title+' '+plain(v.html),q)):[]
 return <><div className="line"><input autoFocus placeholder="Buscar en guion y banco" value={q} onChange={e=>set(e.target.value)}/><button onClick={()=>toggle(!advanced)}>Reemplazar</button></div>
 {advanced&&<div className="line"><input placeholder="Texto nuevo" value={replace} onChange={e=>write(e.target.value)}/><button className="primary" disabled={!results.length} onClick={async()=>{
 await snapshotSafe(p,'Antes de reemplazar')
 const fn=n=>results.includes(n)?{...n,html:replaceText(n.html,q.trim(),replace),title:n.title.replaceAll(new RegExp(q.trim().replace(/[.*+?^\x24{}()|[\]\\]/g,'\\$&'),'gi'),()=>replace)}:n
 commit({nodes:p.nodes.map(fn),bank:p.bank.map(fn)});notify('Reemplazo guardado. Puedes deshacerlo.')
 }}>Reemplazar en todos</button></div>}
 <p>{results.length} coincidencias por nodo. El reemplazo respeta el formato y se aplica dentro de cada tramo de texto.</p>
 {results.map(n=><button className="result" key={n.id} onClick={()=>go(n,q)}><b>{filename(n.title)}</b><span>{plain(n.html).slice(0,140)}</span></button>)}</>
}
function Groups({p,n,chosen,applyGroup,arrangeAll,fold,folded,run}){
 const [name,set]=useState(n?.group||'')
 const list=allNodes(p)
 const groups=[...new Set(list.map(n=>n.group).filter(Boolean))]
 const [ids,select]=useState(chosen.length?chosen:n?[n.id]:[])
 return <>
 <p>Selecciona capítulos para agrupar el desarrollo por actos o temas. Un nodo puede pertenecer a un grupo. El orden de lectura se conserva.</p>
 <div className="line"><input placeholder="Nombre del acto" list="actos" value={name} onChange={e=>set(e.target.value)}/><datalist id="actos">{groups.map(g=><option key={g}>{g}</option>)}</datalist>
 <button className="primary" disabled={!ids.length} onClick={()=>applyGroup(ids,name.trim())}>{name.trim()?'Agrupar':'Desagrupar'}</button></div>
 <div className="groupList">{list.map(n=><label key={n.id} className="check"><input type="checkbox" checked={ids.includes(n.id)} onChange={()=>select(ids.includes(n.id)?ids.filter(id=>id!==n.id):[...ids,n.id])}/>{filename(n.title)}<small>{n.group||n.status}</small></label>)}</div>
 {groups.map(g=><div className="line unit" key={g}><b>{g}</b><small>{list.filter(v=>v.group===g).length} nodos</small><button onClick={()=>fold(g)}>{folded.includes(g)?'Expandir':'Contraer'}</button></div>)}
 <div className="line"><button className="soft" onClick={()=>arrangeAll(true)}>Distribuir en vertical</button><button className="soft" onClick={()=>arrangeAll(false)}>Distribuir en horizontal</button></div>
 </>
}
function Form({panel,p,close,switchTo,commit,run,removeProject,quote,addIdea}){
 const [name,set]=useState(panel==='goal'?String(p.goal/60||10):panel==='rename'?p.name:''),[which,choose]=useState(0)
 if(panel==='delete')return <><p>El proyecto «{p.name}» seguirá disponible en Historial y papelera.</p><button className="primary" onClick={removeProject}>Mover a la papelera</button></>
 return <form onSubmit={e=>{
 e.preventDefault()
 if(panel!=='selection'&&!name.trim())return
 if(panel==='project')switchTo(template(name,which))
 if(panel==='rename')commit({name})
 if(panel==='goal')commit({goal:Math.round(Number(name)*60)})
 if(panel==='selection')addIdea(name||'Fragmento',quote)
 close()
 }}>
 {panel==='project'&&<select value={which} onChange={e=>choose(Number(e.target.value))}>{['Página en blanco','Ensayo de YouTube','Documental','Tutorial'].map((v,i)=><option key={v} value={i}>{v}</option>)}</select>}
 {panel==='selection'&&<p>{quote} · Se copiará al banco sin quitar el texto del guion.</p>}
 {panel==='goal'?<><p>Duración en minutos. Usa 0 para desactivar el objetivo.</p><input type="number" min="0" step="any" max="1440" autoFocus value={name} onChange={e=>set(e.target.value)}/></>:<input autoFocus value={name} placeholder="Título" onChange={e=>set(e.target.value)}/>}
 <button className="primary">{panel==='project'?'Crear proyecto':'Guardar'}</button></form>
}
function Commands({run}){
 const [q,set]=useState('')
 const list=[...sections.map(([id,name])=>[id,name]),['project','Nuevo proyecto'],['save','Guardar archivo .scriptflow'],['files','Exportar PDF, TXT o JSON'],['add','Nuevo capítulo'],['duplicate','Duplicar nodo'],['split','Dividir en el cursor'],['join','Fusionar con el siguiente'],['toggle','Cambiar entre banco y guion'],['both','Pantalla dividida'],['map','Mapa'],['script','Guion'],['layout','Ordenar el mapa']].filter(([,v])=>match(v,q))
 return <><input placeholder="Escribe un comando…" autoFocus value={q} onChange={e=>set(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&list.length)run(list[0][0])}}/>
 {list.map(([id,v])=><button key={id} className="command" onClick={()=>run(id)}>{v}<small>{shortcuts.find(x=>x[2]===id)?.[0]}</small><ChevronRight size={15}/></button>)}</>
}
export function Panels(a){
 const {panel,p,run,close,n,select,edit,transition,commit,e,rate,requestFile}=a
 const list=allNodes(p)
 return <div className="shade" onMouseDown={ev=>{if(ev.target===ev.currentTarget)close()}}>
 <section className="pane" role="dialog" aria-modal="true">
 <div className="paneHead"><h2>{options[panel]||sections.find(s=>s[0]===panel)?.[1]}</h2><button title="Cerrar ventana" onClick={close}><X size={19}/></button></div>
 <div className="paneBody" key={panel}>
 {panel==='keys'&&shortcuts.map(([k,v])=><div key={k} className="keyrow"><span>{v}</span><kbd>{k}</kbd></div>)}
 {panel==='commands'&&<Commands {...a}/>}
 {['find','replace'].includes(panel)&&<Find {...a}/>}
 {panel==='ideas'&&<Ideas {...a}/>}
 {panel==='library'&&<Library {...a}/>}
 {panel==='history'&&<HistoryView {...a}/>}
 {panel==='share'&&<Share {...a}/>}
 {panel==='review'&&<Review {...a}/>}
 {panel==='groups'&&<Groups {...a}/>}
 {['goal','project','rename','delete','selection'].includes(panel)&&<Form {...a}/>}
 {['node','variants'].includes(panel)&&<Picker list={list} value={n?.id} change={select}/>}
 {panel==='variants'&&n&&<Variants key={n.id} {...a}/>}
 {panel==='node'&&n&&<>
 <label>Estado<select value={n.status} onChange={e=>transition(n,e.target.value)}>{states.map(s=><option key={s}>{s}</option>)}</select></label>
 <div className="line"><button className="soft" onClick={()=>edit(n.id,{locked:!n.locked})}>{n.locked?'Desbloquear posición':'Bloquear posición'}</button>
 <button onClick={()=>run('groups')}>Grupo · {n.group||'Asignar'}</button></div>
 {Object.entries({variants:'Alternativas',library:'Biblioteca y citas',duplicate:'Duplicar nodo',split:'Dividir en el cursor',join:'Fusionar con el siguiente',remove:'Enviar a la papelera'}).map(([k,v])=><button className="command" key={k} onClick={()=>run(k)}>{v}<ChevronRight size={16}/></button>)}
 </>}
 {panel==='edge'&&e&&<><input placeholder="Etiqueta de la conexión" value={e.label||''} onChange={ev=>commit({links:p.links.map(l=>l===e?{...l,label:ev.target.value}:l)},'label')}/><button className="primary" onClick={close}>Listo</button></>}
 {panel==='files'&&<>
 <p>El archivo del proyecto incluye sus ideas, alternativas, marcas y adjuntos. El historial se conserva en este equipo.</p>
 {Object.entries({save:'Guardar proyecto .scriptflow',json:'Exportar proyecto JSON',txt:'Descargar narración TXT',pdf:'Imprimir o guardar como PDF'}).map(([k,v])=><button key={k} className="command" onClick={()=>run(k)}>{v}<Download size={16}/></button>)}
 <button className="command" onClick={requestFile}>Abrir proyecto, copia o paquete de revisión<FolderOpen size={16}/></button>
 <button className="command" onClick={()=>download('Mis guiones.json',JSON.stringify(a.all.filter(v=>!v.deleted).map(transfer)))}>Exportar todos los proyectos activos<Download size={16}/></button>
 </>}
 </div></section></div>
}
