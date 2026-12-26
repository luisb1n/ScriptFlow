import React,{useEffect,useLayoutEffect,useRef,useState} from 'react'
import {EditorContent,useEditor,useEditorState} from '@tiptap/react'
import {Node} from '@tiptap/core'
import {Plugin,TextSelection} from '@tiptap/pm/state'
import {DOMSerializer} from '@tiptap/pm/model'
import StarterKit from '@tiptap/starter-kit'
import {Story} from './narrative'
import {Connections} from './Connections'
import {Appearance} from './Reading'
import {Bold,Italic,Underline,List,ListOrdered,Quote,Scan,Minimize,Copy,Check,Clock3,SlidersHorizontal,Trash2} from 'lucide-react'

export function stamp(sec){
 const pad=x=>String(x).padStart(2,'0')
 return (sec>=3600?Math.floor(sec/3600)+':':'')+pad(Math.floor(sec/60)%60)+':'+pad(sec%60)
}
export function rateOf(x){return Number.isInteger(x)&&x>=60&&x<=300?x:150}

export function Pace({total,rate,update}){
 const [open,setOpen]=useState(false),ref=useRef()
 useEffect(()=>{
  if(!open)return
  function close(e){if(!ref.current?.contains(e.target))setOpen(false)}
  function key(e){if(e.key==='Escape')setOpen(false)}
  document.addEventListener('pointerdown',close);document.addEventListener('keydown',key)
  return ()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',key)}
 },[open])
 return <div className="pace" ref={ref}>
 <button title="Ajustar velocidad de locución" onClick={()=>setOpen(!open)} aria-expanded={open}>
 <Clock3 size={16}/><strong>{stamp(Math.round(total*60/rate))}</strong> estimados <span>{rate} ppm</span><SlidersHorizontal size={15}/></button>
 {open&&<div className="speed">
 <b>Velocidad de locución</b><p>{rate} palabras por minuto</p>
 <input aria-label="Palabras por minuto" type="range" min="60" max="300" value={rate} onChange={e=>update(Number(e.target.value))}/>
 <div>{[120,150,180,210].map(v=><button key={v} aria-pressed={v===rate} onClick={()=>update(v)}>{v}</button>)}</div>
 <small>Se cuenta solo la narración, sin títulos ni pausas.</small>
 </div>}
 </div>
}

// Separate chapter boundaries keep the graph intact when editing across sections.
const Document=Node.create({
 name:'doc',topNode:true,content:'chapter+',
 addProseMirrorPlugins(){
  return [new Plugin({
   filterTransaction(tr,state){
    if(!tr.docChanged||tr.getMeta('preventUpdate'))return true
    if(tr.doc.childCount!==state.doc.childCount)return false
    for(let i=0;i<tr.doc.childCount;i++){
     if(tr.doc.child(i).attrs.key!==state.doc.child(i).attrs.key)return false
    }
    return true
   }
  })]
 }
})
const Chapter=Node.create({
 name:'chapter',content:'chapterTitle block+',isolating:true,defining:true,selectable:false,
 addAttributes(){return {key:{default:'',parseHTML:el=>el.dataset.chapter,renderHTML:a=>({'data-chapter':a.key})}}},
 parseHTML(){return [{tag:'section[data-chapter]'}]},
 renderHTML({HTMLAttributes}){return ['section',HTMLAttributes,0]}
})
const Title=Node.create({
 name:'chapterTitle',content:'text*',marks:'',defining:true,isolating:true,
 parseHTML(){return [{tag:'h2[data-chapter-title]',priority:100}]},
 renderHTML(){return ['h2',{'data-chapter-title':''},0]},
 addKeyboardShortcuts(){
  return {Enter:()=>{
   const {state,view}=this.editor,{$from}=state.selection
   if($from.parent.type.name!=='chapterTitle')return false
   view.dispatch(state.tr.setSelection(TextSelection.near(state.doc.resolve($from.after()))).scrollIntoView())
   return true
  }}
 }
})
import {Sources} from './sources'
const extensions=[Document,Chapter,Title,Story,Sources,StarterKit.configure({document:false,undoRedo:false,link:false,trailingNode:false})]
function content(nodes){
 const safe=document.createElement('div')
 return nodes.map(n=>{
  safe.textContent=n.title
  return '<section data-chapter="'+n.id+'"><h2 data-chapter-title>'+safe.innerHTML+'</h2>'+n.html+'</section>'
 }).join('')
}
function location(state){
 const pos=state.selection.$from
 return pos.depth?{id:pos.node(1).attrs.key,offset:pos.pos-pos.before(1)}:null
}
function jump(editor,id,offset=2,scroll=true){
 if(!editor||editor.isDestroyed)return
 const {state,view}=editor
 state.doc.forEach((chapter,pos)=>{
  if(chapter.attrs.key!==id)return
  const at=Math.min(pos+chapter.nodeSize-2,pos+offset)
  const selection=TextSelection.near(state.doc.resolve(at),-1)
  view.dispatch(state.tr.setSelection(selection))
  if(scroll){
   view.focus()
   view.nodeDOM(pos)?.scrollIntoView({block:'start'})
  }
 })
}
const actions=[
 [Bold,'Negrita','bold','toggleBold'],[Italic,'Cursiva','italic','toggleItalic'],
 [Underline,'Subrayado','underline','toggleUnderline'],[List,'Viñetas','bulletList','toggleBulletList'],
 [ListOrdered,'Lista numerada','orderedList','toggleOrderedList'],[Quote,'Cita','blockquote','toggleBlockquote']
]
function Tools({editor}){
 const active=useEditorState({editor,selector:({editor:e})=>e?actions.map(a=>e.isActive(a[2])):[]})
 const title=useEditorState({editor,selector:({editor:e})=>e?.isActive('chapterTitle')})
 return <div className="format">{actions.map(([I,label,,cmd],i)=>
  <button title={label} key={cmd} disabled={title} aria-pressed={!!active?.[i]} onMouseDown={ev=>ev.preventDefault()} onClick={()=>editor.chain().focus()[cmd]().run()}><I size={16}/></button>
 )}</div>
}

export function Script({project,stats,selected,select,commit,nav,quiet,setQuiet,controls,pace,remove,report,request,reading,live,onMenu,onQuote,onSource}){
 const {nodes}=project
 const synced=useRef(nodes),loading=useRef(false),[copied,setCopied]=useState(false)
 const [initial]=useState(()=>content(nodes))
 function track(editor){
  if(loading.current)return
  const {from,to}=editor.state.selection
  onQuote(editor.state.doc.textBetween(from,to,' ').trim())
  const id=location(editor.state)?.id
  if(id&&id!==selected)select(id)
 }
 const editor=useEditor({
  extensions,content:initial,editorProps:{attributes:{'aria-label':'Texto del guion',spellcheck:'true'}},
  onSelectionUpdate:({editor})=>track(editor),onFocus:({editor})=>track(editor),
  onUpdate:({editor,transaction})=>{
   const {doc,schema}=editor.state,serializer=DOMSerializer.fromSchema(schema)
   const next=nodes.map((n,i)=>{
    const section=doc.child(i)
    if(section===transaction.before.maybeChild(i))return n
    const box=document.createElement('div')
    const body=section.content.cut(section.firstChild.nodeSize)
    box.append(serializer.serializeFragment(body))
    return {...n,title:section.firstChild.textContent,html:box.innerHTML}
   })
   synced.current=next
   commit({nodes:next},transaction.getMeta('storyAction')?null:'script'+location(editor.state)?.id)
  }
 })
 useLayoutEffect(()=>{
  if(!editor||nodes===synced.current)return
  // Only external edits, reordering and undo replace the document.
  const before=location(editor.state)
  loading.current=true
  editor.commands.setContent(content(nodes),{emitUpdate:false})
  if(before)jump(editor,before.id,before.offset,false)
  synced.current=nodes;loading.current=false
 },[nodes,editor])
 useEffect(()=>{
  if(editor&&!editor.isDestroyed)editor.view.dispatch(editor.state.tr.setMeta('scriptSources',project.resources))
 },[editor,project.resources])
 useEffect(()=>{
  if(!editor)return
  live.current=editor
  nav.current=id=>jump(editor,id)
  if(selected)jump(editor,selected)
  return ()=>{nav.current=null;live.current=null;onQuote('')}
 },[editor])
 async function copy(){
  const text=nodes.map(n=>{
   const el=document.createElement('template')
   el.innerHTML=n.html
   for(const br of el.content.querySelectorAll('br'))br.replaceWith('\n')
   for(const p of el.content.querySelectorAll('p,h1,h2,h3,h4,h5,h6,pre'))p.append('\n')
   return el.content.textContent.trim()
  }).filter(Boolean).join('\n\n')
  try{await navigator.clipboard.writeText(text);setCopied(true);setTimeout(()=>setCopied(false),1800)}
  catch{alert('El navegador bloqueó el portapapeles. Selecciona el texto y usa Ctrl+C.')}
 }
 const Icon=quiet?Minimize:Scan
 const left=<div className="leftTools">
 {!quiet&&controls}
 <Appearance reading={reading}/>
 <Tools editor={editor}/></div>
 const right=<div className="end">
 {!quiet&&selected&&<button title="Eliminar capítulo seleccionado" onClick={remove}><Trash2 size={16}/></button>}
 {!quiet&&<button title="Copiar solo la narración" onClick={copy}>{copied?<Check size={16}/>:<Copy size={16}/>}<span>{copied?'Copiado':'Copiar texto'}</span></button>}
 <button title={quiet?'Salir de concentración (Esc)':'Modo concentración'} onClick={()=>setQuiet(!quiet)}><Icon size={17}/><span>{quiet?'Salir · Esc':'Concentración'}</span></button>
 </div>
 return <div className="script">
 <div className="draft">
 <Connections editor={editor} report={report} request={request} nodes={nodes} quiet={quiet} left={left} right={right}/>
 <div className="paper" onDoubleClick={e=>{if(e.target.closest('.sourceRef'))onSource()}} onContextMenu={e=>onMenu(e,location(editor.state)?.id)}>
 <div className="column">
 <div className="docTitle"><small>Guion de video</small><h1>{project.name}</h1></div>
 <style>{nodes.map((v,i)=>{
 const t=stats[i]
 return '.paper .tiptap>section:nth-of-type('+(i+1)+'){--tone:'+v.color+';--label:"'+String(i+1).padStart(2,'0')+'   /   '+v.kind+'";--time:"'+stamp(t.start)+'   ·   '+t.count+(t.count===1?' palabra':' palabras')+'"}'
 }).join('\n')}</style>
 <EditorContent editor={editor}/>
 </div></div></div>
 <footer className="status"><span>{nodes.length} {nodes.length===1?'capítulo':'capítulos'} <b>·</b> {stats.reduce((s,t)=>s+t.count,0)} palabras</span>{pace}</footer>
 </div>
}
