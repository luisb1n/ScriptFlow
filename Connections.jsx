import React,{useEffect,useState,useRef,useMemo} from 'react'
import {useEditorState} from '@tiptap/react'
import {Flag,CheckCheck,Link2,Unlink,X,ArrowDown,ArrowUp,Trash2,Search,Check,Plus,Lightbulb,ArrowUpDown} from 'lucide-react'
import {selectionInfo,setPoint,removeMarks,suggestions,findPoint,reveal} from './narrative'

const labels={setup:'Setup',payoff:'Payoff',from:'Origen',to:'Destino'}
const number=i=>String(i+1).padStart(2,'0')
const preserve=e=>e.preventDefault()
function Point({point,go}){
 return <button className={'quote '+point.role} onMouseDown={preserve} onClick={go} title="Ir al fragmento">
 <small><b>{labels[point.role]}</b> {number(point.index)} · {point.node.title||'Sin título'}</small>
 <span>{point.text}</span></button>
}

function Pair({item:t,active,go,attach,remove,canMark}){
 const missing=t.a?(t.ref?'to':'payoff'):(t.ref?'from':'setup')
 return <div data-pair={t.id} className={'pair '+(active?'chosen ':'')+(t.status?'issue':t.ref?'reference':'resolved')}>
 <div className="pairhead">
 <b>#{t.num}</b>
 {t.status?<span>{t.status}</span>:<span><Check size={13}/> {t.ref?'Referencia':'Resuelto'}</span>}
 <button data-action="remove" title="Eliminar marcas sin borrar texto" onMouseDown={preserve} onClick={()=>remove(t.id)}><Trash2 size={14}/></button>
 </div>
 {t.a&&<Point point={t.a} go={()=>go(t,t.a)}/>}
 {t.a&&t.b&&<div className="join">{t.status?<ArrowUpDown size={14}/>:t.a.order<t.b.order?<ArrowDown size={14}/>:<ArrowUp size={14}/>}
 <button data-action="remove" title={t.ref?'Quitar destino':'Quitar payoff'} onMouseDown={preserve} onClick={()=>remove(t.id,t.b.role)}><Unlink size={12}/>{t.ref?'Quitar destino':'Quitar payoff'}</button></div>}
 {t.b&&<Point point={t.b} go={()=>go(t,t.b)}/>}
 {(!t.a||!t.b)&&<button className={'attach '+(canMark?'ready':'')} onMouseDown={preserve}
 onClick={()=>attach(t.id,missing)}><Plus size={14}/>{canMark?'Usar selección como ':'Asignar '}{labels[missing]}</button>}
 {t.status==='Orden invertido'&&<p>El payoff aparece antes del setup. Revisa el orden del guion.</p>}
 {t.conflict&&<p>Las marcas están repartidas entre capítulos. Vuelve a marcar el fragmento.</p>}
 </div>
}

export function Connections({editor,report,request,nodes,quiet,left,right}){
 const [open,toggle]=useState(!!request),[tab,filter]=useState('all'),[active,focus]=useState(request?.id),
 [message,tell]=useState(''),[skip,ignore]=useState([]),[picking,choose]=useState(false)
 const box=useRef(),{items,issues}=report
 const info=useEditorState({editor,selector:({editor:e})=>e?selectionInfo(e.state):{}})
 const hints=useMemo(()=>editor&&!editor.isDestroyed?suggestions(editor.state.doc):[],[nodes,editor])
 const visible=hints.filter(h=>!skip.includes(h.nodeId+h.text))
 useEffect(()=>{
  if(!message)return
  const timer=setTimeout(()=>tell(''),4500)
  return()=>clearTimeout(timer)
 },[message])
 const show=id=>{
  choose(false);filter('all');toggle(true);focus(id);tell('')
  requestAnimationFrame(()=>box.current?.querySelector('[data-pair="'+id+'"]')?.scrollIntoView({block:'nearest'}))
 }
 useEffect(()=>{
  if(!editor)return
  if(request&&!request.id)toggle(true)
  if(request?.id){
   const t=items.find(x=>x.id===request.id)
   if(t){show(t.id);findPoint(editor,t.id,(t.a||t.b).role)}
  }
  let pending
  const onClick=e=>{
   clearTimeout(pending)
   if(e.target.closest('.visualRef'))return
   const el=e.target.closest('mark[data-story]')
   if(el&&e.detail<2)pending=setTimeout(()=>{if(editor.state.selection.empty)show(el.dataset.story)},260)
  }
  const dom=editor.view.dom
  dom.addEventListener('click',onClick)
  return()=>{clearTimeout(pending);dom.removeEventListener('click',onClick)}
 },[editor,request])
 useEffect(()=>{
  const clear=()=>{tell('');choose(false)}
  editor?.on('selectionUpdate',clear)
  return()=>{editor?.off('selectionUpdate',clear)}
 },[editor])
 useEffect(()=>{
  const close=e=>{if(e.key==='Escape'&&!quiet){toggle(false);choose(false);tell('')}}
  window.addEventListener('keydown',close)
  return()=>window.removeEventListener('keydown',close)
 },[quiet])
 if(quiet||!editor)return <div className="ribbon">{left}{right}</div>
 const pending=items.filter(t=>t.a&&!t.b&&!t.ref)
 function attach(id,role,range){
  const pick=range||selectionInfo(editor.state)
  if(!pick.text){
   if(pick.marked)show(pick.marked)
   tell(pick.reason||'Selecciona un fragmento de la narración.')
   return
  }
  if(!setPoint(editor,id,role,pick)){tell('No se pudo marcar este texto. Prueba con un párrafo de la narración.');return}
  show(id)
  tell(role==='setup'?'Selecciona la respuesta y pulsa Payoff.':role==='from'?'Selecciona otra frase y pulsa «Usar selección como Destino».':'Conexión guardada.')
 }
 function payoff(){
  const pick=selectionInfo(editor.state)
  if(!pick.text){tell(pick.reason);return}
  if(!pending.length){tell('Primero marca una frase como Setup.');return}
  if(pending.length===1){attach(pending[0].id,'payoff');return}
  toggle(true);choose(true);filter('pending');tell('')
  if(box.current)box.current.scrollTop=0
 }
 function go(t,point){
  focus(t.id);findPoint(editor,t.id,point.role)
  if(window.innerWidth<=760)toggle(false)
 }
 function remove(id,role){
  removeMarks(editor,id,role);choose(false);tell('Se quitaron las marcas. El texto se conserva.')
 }
 const rows=picking?pending:tab==='pending'?items.filter(t=>t.status):items
 const changeTab=t=>{choose(false);filter(t);tell('');if(box.current)box.current.scrollTop=0}
 return <>
 <div className="ribbon">{left}
 <div className="storytools">
 <button className="setup" title="Marcar planteamiento" onMouseDown={preserve} onClick={()=>attach(crypto.randomUUID(),'setup')}><Flag size={15}/>Setup</button>
 <button className="payoff" title="Vincular resolución" onMouseDown={preserve} onClick={payoff}><CheckCheck size={16}/>Payoff</button>
 <button className="from" title="Conectar dos frases en cualquier orden" onMouseDown={preserve} onClick={()=>attach(crypto.randomUUID(),'from')}><Link2 size={15}/>Referencia</button>
 <button className="inspect" aria-pressed={open} title="Revisar conexiones" onMouseDown={preserve} onClick={()=>{toggle(!open);choose(false);tell('')}}>
 <Link2 size={15}/><span>Conexiones</span><b className={issues?'warn':''}>{issues}</b></button>
 </div>{right}</div>
 {message&&<div className="storynote" role="status">{message}<button title="Cerrar aviso" onClick={()=>tell('')}><X size={14}/></button></div>}
 {open&&<aside className="connections">
 <div className="conhead"><h2>Conexiones</h2><button title="Cerrar conexiones" onMouseDown={preserve} onClick={()=>{toggle(false);tell('');choose(false)}}><X size={16}/></button></div>
 <div className="confilters">
 {[[ 'all','Todas',items.length],['pending','Pendientes',issues],['ideas','Sugerencias',visible.length]].map(([id,name,count])=>
 <button key={id} aria-pressed={tab===id} onMouseDown={preserve} onClick={()=>changeTab(id)}>{name} {count}</button>)}
 </div>
 <div className="pairs" ref={box}>
 {tab==='ideas'?<>
 <p className="guide">Posibles preguntas y promesas según las palabras del guion. Solo tú decides cuáles requieren respuesta.</p>
 {!visible.length&&<div className="noitems"><Search/>No hay más sugerencias.</div>}
 {visible.map(h=><div className="pair hint" key={h.from}>
 <button className="quote" onMouseDown={preserve} onClick={()=>{reveal(editor,h);if(window.innerWidth<=760)toggle(false)}}>
 <small><Lightbulb size={14}/>{h.reason} · {number(nodes.findIndex(n=>n.id===h.nodeId))}</small><span>{h.text}</span></button>
 <div className="hintbuttons"><button onClick={()=>ignore([...skip,h.nodeId+h.text])}>Omitir</button>
 <button className="setup" onMouseDown={preserve} onClick={()=>attach(crypto.randomUUID(),'setup',h)}><Flag size={13}/>Marcar setup</button></div>
 </div>)}
 {skip.length>0&&<button className="resetHints" onClick={()=>ignore([])}>Mostrar sugerencias omitidas</button>}
 </>:<>
 {picking?<p className="guide">Elige un setup para esta respuesta.</p>:info?.text?<p className="guide previewText">Selección · {info.text}</p>:
 <p className="guide">Selecciona una frase y pulsa <strong>Setup</strong>. Marca su respuesta con <strong>Payoff</strong>. Usa <strong>Referencia</strong> para enlazar ideas en cualquier orden.</p>}
 {!rows.length&&<div className="noitems">{tab==='pending'?<><CheckCheck/>Sin conexiones pendientes</>:<><Link2/>Aún no hay conexiones.<button onClick={()=>changeTab('ideas')}>Ver sugerencias</button></>}</div>}
 {rows.map(t=><Pair item={t} key={t.id} go={go} active={(info?.marked||active)===t.id} remove={remove} attach={attach} canMark={!!info?.text}/>)}
 </>}
 </div></aside>}
 </>
}
