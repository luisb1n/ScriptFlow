import {VisualTrack} from './Production'
import {tone} from './schemes'
import {writingExtensions,WritingTools} from './WritingTools'
import React,{useEffect,useLayoutEffect,useRef,useState} from 'react'
import {EditorContent,useEditor,useEditorState} from '@tiptap/react'
import {Node} from '@tiptap/core'
import {Decoration,DecorationSet} from '@tiptap/pm/view'
import {Plugin,TextSelection} from '@tiptap/pm/state'
import {DOMSerializer} from '@tiptap/pm/model'
import StarterKit from '@tiptap/starter-kit'
import {Collaboration,isChangeOrigin} from '@tiptap/extension-collaboration'
import {CollaborationCaret} from '@tiptap/extension-collaboration-caret'
import {generateJSON,getSchema} from '@tiptap/core'
import {prosemirrorJSONToYDoc,yXmlFragmentToProseMirrorRootNode} from '@tiptap/y-tiptap'
import {Story} from './narrative'
import {Connections} from './Connections'
import {Pages} from './Pages'
import {Appearance} from './Reading'
import {Bold,Italic,Underline,List,ListOrdered,Quote,Scan,Minimize,Copy,Check,Trash2} from 'lucide-react'

export function stamp(sec){
 const pad=x=>String(x).padStart(2,'0')
 return (sec>=3600?Math.floor(sec/3600)+':':'')+pad(Math.floor(sec/60)%60)+':'+pad(sec%60)
}
// Separate chapter boundaries keep the graph intact when editing across sections.
const Document=Node.create({
 name:'doc',topNode:true,content:'chapter+',
 addProseMirrorPlugins(){
  return [new Plugin({
   filterTransaction(tr,state){
    if(!tr.docChanged||tr.getMeta('preventUpdate')||isChangeOrigin(tr))return true
    if(tr.doc.childCount!==state.doc.childCount)return false
    for(let i=0;i<tr.doc.childCount;i++){
     if(tr.doc.child(i).attrs.key!==state.doc.child(i).attrs.key)return false
    }
    return true
   }
  })]
 }
})
// Widgets stay out of the document, clipboard, word count and shared text.
const Chapter=Node.create({
 addProseMirrorPlugins(){
  return [new Plugin({props:{decorations(state){
   const widgets=[]
   state.doc.forEach((node,pos)=>{
    const id=node.attrs.key
    if(!id||!node.firstChild)return
    for(const audio of [false,true]){
    widgets.push(Decoration.widget(audio?pos+node.nodeSize-1:pos+1+node.firstChild.nodeSize,()=>{
     const el=document.createElement('div')
     el.className=audio?'soundSlot':'shotSlot'
     el.dataset.slot=id
     el.contentEditable='false'
     return el
    },{key:(audio?'sound-':'shot-')+id,side:audio?1:-1,stopEvent:()=>true,ignoreSelection:true}))
    }
   })
   return DecorationSet.create(state.doc,widgets)
  }}})]
 },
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
const extensions=[...writingExtensions,Document,Chapter,Title,Story,Sources,StarterKit.configure({document:false,undoRedo:false,link:false,trailingNode:false})]
function content(nodes){
 const safe=document.createElement('div')
 return nodes.map(n=>{
  safe.textContent=n.title
  return '<section data-chapter="'+n.id+'"><h2 data-chapter-title>'+safe.innerHTML+'</h2>'+n.html+'</section>'
 }).join('')
}
// Seed the manuscript just once, before the host connects. Guests always start empty.
export function sharedManuscript(nodes){
 return prosemirrorJSONToYDoc(getSchema(extensions),generateJSON(content(nodes),extensions),'default')
}
function chapters(doc,nodes,before){
 const serializer=DOMSerializer.fromSchema(doc.type.schema)
 return nodes.map((n,i)=>{
  const section=doc.child(i)
  if(section===before?.maybeChild(i))return n
  const box=document.createElement('div')
  box.append(serializer.serializeFragment(section.content.cut(section.firstChild.nodeSize)))
  return {...n,title:section.firstChild.textContent,html:box.innerHTML}
 })
}
const sharedSchema=getSchema(extensions)
export function readManuscript(ydoc,nodes){
 const doc=yXmlFragmentToProseMirrorRootNode(ydoc.getXmlFragment('default'),sharedSchema)
 doc.check()
 if(doc.childCount!==nodes.length||nodes.some((n,i)=>doc.child(i).attrs.key!==n.id))throw Error('Estructura incompatible')
 return chapters(doc,nodes)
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

export function Script({project,stats,selected,select,commit,nav,quiet,setQuiet,controls,saveStatus,remove,report,request,reading,live,onMenu,onQuote,onSource,room,production,openVisual,avProps}){
 const {nodes}=project
 const synced=useRef(nodes),loading=useRef(false),[copied,setCopied]=useState(false)
 const [initial]=useState(()=>room?{
  extensions:[...extensions,Collaboration.configure({document:room.doc}),CollaborationCaret.configure({provider:room.provider,user:room.user})]
 }:{extensions,content:content(nodes)})
 function track(editor){
  if(loading.current)return
  if(room&&!editor.isFocused)return
  const {from,to}=editor.state.selection
  onQuote(editor.state.doc.textBetween(from,to,' ').trim())
  const id=location(editor.state)?.id
  if(room&&id)room.point(location(editor.state))
  if(id&&id!==selected)select(id)
 }
 const editor=useEditor({
  ...initial,editorProps:{attributes:{'aria-label':'Texto del guion',spellcheck:'true'}},
  onSelectionUpdate:({editor})=>track(editor),onFocus:({editor})=>track(editor),
  onUpdate:({editor,transaction})=>{
   if(room)return // The Y.Doc observer projects text and map changes together.
   const {doc}=editor.state
   const next=chapters(doc,nodes,transaction.before)
   synced.current=next
   commit({nodes:next},transaction.getMeta('storyAction')?null:'script'+location(editor.state)?.id)
  }
 })
 useLayoutEffect(()=>{
  if(room||!editor||nodes===synced.current)return
  // Only external edits, reordering and undo replace the document.
  const before=location(editor.state)
  loading.current=true
  editor.commands.setContent(content(nodes),{emitUpdate:false})
  if(before)jump(editor,before.id,before.offset,false)
  synced.current=nodes;loading.current=false
 },[nodes,editor])
 useEffect(()=>{
  if(editor&&!editor.isDestroyed)editor.view.dispatch(editor.state.tr.setMeta('scriptSources',[...project.resources,...(quiet?[]:nodes.flatMap(n=>(n.visuals||[]).map(c=>({node:n.id,quote:c.quote,cue:true,name:c.type+' · '+c.text}))))]))
 },[editor,project.resources,nodes,quiet,!!room])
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
 <WritingTools editor={editor} reading={reading}/><Tools editor={editor}/></div>
 const right=<div className="end">
 {!quiet&&production}
 {!room&&!quiet&&selected&&<button data-action="remove" title="Eliminar capítulo seleccionado" onClick={remove}><Trash2 size={16}/></button>}
 {!quiet&&<button title="Copiar solo la narración" onClick={copy}>{copied?<Check size={16}/>:<Copy size={16}/>}<span>{copied?'Copiado':'Copiar texto'}</span></button>}
 {setQuiet&&<button title={quiet?'Salir de concentración (Esc)':'Modo concentración'} onClick={()=>setQuiet(!quiet)}><Icon size={17}/><span>{quiet?'Salir · Esc':'Concentración'}</span></button>}
 </div>
 return <div className={'script'+(reading.settings.pages?' paged':'')}>
 <div className="draft">
 <Connections editor={editor} report={report} request={request} nodes={nodes} quiet={quiet} left={left} right={right}/>
 <div className="paper" onDoubleClick={e=>{if(e.target.closest('.visualRef'))openVisual?.(e.target.closest('section[data-chapter]')?.dataset.chapter);else if(e.target.closest('.sourceRef'))onSource()}} onContextMenu={e=>onMenu(e,e.target.closest("section[data-chapter]")?.dataset.chapter||location(editor.state)?.id)}>
 <Pages enabled={reading.settings.pages} editor={editor} settings={reading.settings} name={project.name}>
 <div className="docTitle"><small>Guion de video</small><h1>{project.name}</h1></div>
 <style>{nodes.map((v,i)=>{
 const t=stats[i]
 return '.paper .tiptap>section:nth-of-type('+(i+1)+'){--tone:'+tone(v)+';--label:"'+String(i+1).padStart(2,'0')+'   /   '+v.kind+'";--time:"'+t.count+(t.count===1?' palabra':' palabras')+'"}'
 }).join('\n')}</style>
 <EditorContent editor={editor}/>
 {!quiet&&avProps&&editor&&<VisualTrack {...avProps} editor={editor}/>}
 </Pages></div></div>
 <footer className="status"><span>{nodes.length} {nodes.length===1?'capítulo':'capítulos'} <b>·</b> {stats.reduce((s,t)=>s+t.count,0)} palabras</span>{saveStatus}</footer>
 </div>
}
