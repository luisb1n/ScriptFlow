import React,{useState} from 'react'
import {ArrowRight,ChevronRight,Plus,Search,Upload,Users,FileText} from 'lucide-react'
import {HelpButton} from './Help'
import logo from './scriptflow.jpg'
import {tone} from './schemes'
import './home.css'

function Project({project,measure,open}){
 const {nodes,name,bank}=project
 const count=nodes.reduce((s,n)=>s+measure(n).count,0)
 const first=nodes.find(n=>measure(n).text)
 return <button className="homeProject" onClick={()=>open(project)}>
 <span className="homeCover"><FileText size={23} strokeWidth={1.5}/><span>{nodes.slice(0,6).map(n=><i key={n.id} style={{background:tone(n)}}/>)}</span></span>
 <span className="homeSummary"><strong>{name}</strong>
 <span>{first?measure(first).text.slice(0,165):nodes.find(n=>n.title)?.title||'Sin texto todavía'}</span></span>
 <span className="homeMeta">{nodes.length} {nodes.length===1?'capítulo':'capítulos'} · {count.toLocaleString('es-MX')} {count===1?'palabra':'palabras'}
 {!!bank.length&&<small>{bank.length} {bank.length===1?'idea':'ideas'}</small>}</span>
 <ChevronRight size={19}/></button>
}
export function Home({all,open,switchTo,measure,requestFile,status}){
 const [q,search]=useState('')
 const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
 const projects=all.filter(v=>!v.deleted)
 const visible=projects.filter(p=>clean(p.name).includes(clean(q)))
 return <div className="startPage">
 <div className="homeBar">
 <div className="homeLogo"><img src={logo} alt="" width="37" height="37"/>ScriptFlow</div>
 <button onClick={requestFile} title="Importar proyecto"><Upload size={16}/>Importar</button>
 <HelpButton/>
 </div>
 <div className="homeContent">
 <h1>Mis guiones</h1>
 <div className="homeActions">
 <button className="homeNew" onClick={()=>open('project')}><Plus size={22}/><span><strong>Nuevo proyecto</strong><small>En blanco o desde una plantilla</small></span><ArrowRight size={19}/></button>
 <button className="homeJoin" onClick={()=>open('join')}><Users size={22}/><span><strong>Unirme a una sala</strong><small>Entrar con un enlace de invitación</small></span><ArrowRight size={19}/></button>
 </div>
 <div className="homeTools"><h2>Proyectos <span>{projects.length}</span></h2>
 <label><Search size={16}/><input type="search" placeholder="Buscar proyecto" aria-label="Buscar proyecto" value={q} onChange={e=>search(e.target.value)}/></label></div>
 {visible.length?<div className="projectList">{visible.map(project=><Project key={project.id} project={project} measure={measure} open={switchTo}/>)}</div>:
 <p>{projects.length?'No hay proyectos con ese nombre.':'Crea o importa tu primer proyecto.'}</p>}
 {status.match(/Error|Sin guardar/)&&<p role="alert">{status}</p>}
 </div></div>
}
