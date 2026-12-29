import React,{useEffect,useState,useRef} from 'react'
import {createPortal} from 'react-dom'
import {Node,Mark,Extension} from '@tiptap/core'
import {Plugin} from '@tiptap/pm/state'
import {Decoration,DecorationSet} from '@tiptap/pm/view'
import {PenLine,X} from 'lucide-react'
import {safeImage} from './vault'
import {showPosition} from './Pages'

export function readPicture(file,done){
 if(!/^image\/(png|webp|jpeg|gif)$/.test(file.type)||file.size>750000)return alert('Usa una imagen PNG, JPG, GIF o WebP de hasta 750 KB.')
 const reader=new FileReader()
 reader.onload=()=>{if(safeImage(reader.result))done(reader.result)}
 reader.readAsDataURL(file)
}
const picture=Node.create({
 name:'picture',inline:true,group:'inline',atom:true,draggable:true,
 addAttributes(){return {src:{default:''}}},
 parseHTML(){return [{tag:'img[src]',getAttrs:e=>safeImage(e.getAttribute('src'))?{}:false}]},
 renderHTML({node}){return ['img',{src:safeImage(node.attrs.src)?node.attrs.src:''}]},
 addProseMirrorPlugins(){
  const editor=this.editor
  function insert(e,files,pos){
   const file=files?.[0]
   if(!file?.type.startsWith('image/'))return false
   e.preventDefault()
   readPicture(file,src=>{
    if(editor.isDestroyed)return
    const at=Math.min(pos??editor.state.selection.from,editor.state.doc.content.size)
    if(editor.state.doc.resolve(at).parent.type.name==='chapterTitle')return alert('Inserta la imagen en el cuerpo del capítulo.')
    editor.chain().focus().insertContentAt(at,{type:'picture',attrs:{src}}).run()
   })
   return true
  }
  return [new Plugin({props:{handleDrop:(v,e)=>insert(e,e.dataTransfer?.files,v.posAtCoords({left:e.clientX,top:e.clientY})?.pos),handlePaste:(v,e)=>insert(e,e.clipboardData?.files)}})]
 }
})
const pageBreak=Node.create({name:'pageBreak',group:'block',atom:true,
 parseHTML(){return [{tag:'hr[data-page-break]',priority:100}]},
 renderHTML(){return ['hr',{'data-page-break':''}]}
})
function marker(name){
 const attr='data-'+name
 return Mark.create({name,inclusive:false,
  addAttributes(){return {value:{default:'',parseHTML:e=>e.getAttribute(attr)}}},
  parseHTML(){return [{tag:'span['+attr+']'}]},
  renderHTML({mark}){return ['span',{[attr]:mark.attrs.value},0]}
 })
}
const searchMarks=Extension.create({name:'matches',addProseMirrorPlugins(){
 let query=''
 return [new Plugin({state:{init:()=>DecorationSet.empty,apply(tr,old){
  const q=tr.getMeta('searchText')
  if(q===undefined&&!tr.docChanged)return old
  if(q!==undefined)query=q.trim().toLowerCase()
  if(!query)return DecorationSet.empty
  const found=[]
  tr.doc.descendants((n,pos)=>{
   if(!n.isText)return
   const s=n.text.toLowerCase()
   for(let i=s.indexOf(query);i!==-1;i=s.indexOf(query,i+query.length))found.push(Decoration.inline(pos+i,pos+i+query.length,{class:'searchHit'}))
  })
  return DecorationSet.create(tr.doc,found)
 }},props:{decorations(state){return this.getState(state)}}})]
}})
export const writingExtensions=[picture,pageBreak,marker('ink'),marker('bookmark'),searchMarks]
export function useMatches(live,query){
 useEffect(()=>{
  const editor=live?.current
  function set(q){if(editor&&!editor.isDestroyed)editor.view.dispatch(editor.state.tr.setMeta('searchText',q))}
  set(query);return()=>set('')
 },[query])
}
export function Highlight({text,query}){
 if(!query.trim())return text
 const out=[],q=query.trim().toLowerCase(),s=text.toLowerCase()
 let start=0
 for(let i=s.indexOf(q);i>=0;i=s.indexOf(q,start)){out.push(text.slice(start,i),<mark key={i}>{text.slice(i,i+q.length)}</mark>);start=i+q.length}
 return <>{out}{text.slice(start)}</>
}
const inks=['#ffe38a','#96ebd0','#ffc1de','#b9d7ff','#d4c0ff']
export function WritingTools({editor,reading}){
 const [open,toggle]=useState(false),ref=useRef(),{settings:s,set}=reading
 function change(diff){set({...s,...diff})}
 useEffect(()=>{
  if(!editor)return
  const dom=editor.view.dom,paper=dom.closest('.paper')
  dom.spellcheck=s.spelling!==false
  dom.lang='es'
  dom.classList.toggle('paraNumbers',!!s.numbered)
  if(!s.typewriter||s.pages||!paper)return
  let frame
  function center(){
   cancelAnimationFrame(frame)
   frame=requestAnimationFrame(()=>{
    if(editor.isDestroyed||!paper.clientHeight)return
    const r=editor.view.coordsAtPos(editor.state.selection.head)
    paper.scrollTop+=(r.top+r.bottom)/2-paper.getBoundingClientRect().top-paper.clientHeight/2
   })
  }
  paper.classList.add('typingMode')
  editor.on('transaction',center);center()
  return()=>{cancelAnimationFrame(frame);paper.classList.remove('typingMode');editor.off('transaction',center)}
 },[editor,s])
 useEffect(()=>{
  if(!open)return
  function close(e){if(e.key==='Escape'||e.type==='pointerdown'&&!ref.current?.contains(e.target)&&!e.target.closest('.penButton'))toggle(false)}
  document.addEventListener('pointerdown',close);document.addEventListener('keydown',close)
  return()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',close)}
 },[open])
 if(!editor)return null
 const marks=[]
 if(open)editor.state.doc.descendants((node,pos)=>{
  const b=node.marks.find(m=>m.type.name==='bookmark')
  if(b){const last=marks.at(-1);if(last?.to===pos&&last.name===b.attrs.value)last.to+=node.nodeSize
   else marks.push({name:b.attrs.value,from:pos,to:pos+node.nodeSize})}
 })
 function mark(){
  if(editor.state.selection.empty)return alert('Selecciona el texto que quieres recordar.')
  const value=prompt('Nombre del marcapáginas')?.trim().slice(0,90)
  if(value)editor.chain().focus().setMark('bookmark',{value}).run()
  toggle(false)
 }
 return <><button className="penButton" title="Herramientas de escritura" aria-pressed={open} onMouseDown={e=>e.preventDefault()} onClick={()=>toggle(!open)}><PenLine size={17}/></button>
 {open&&createPortal(<section className="penPanel" ref={ref} onMouseDown={e=>{if(e.target.closest('button'))e.preventDefault()}}>
 <div><strong>Escritura</strong><button title="Cerrar herramientas" onClick={()=>toggle(false)}><X size={16}/></button></div>
 <label><input type="checkbox" checked={!!s.numbered} onChange={()=>change({numbered:!s.numbered})}/> Numerar párrafos</label>
 <label><input type="checkbox" checked={s.spelling!==false} onChange={()=>change({spelling:s.spelling===false})}/> Corrector ortográfico</label>
 <label><input type="checkbox" checked={!!s.typewriter&&!s.pages} onChange={e=>change({typewriter:e.target.checked,pages:false})}/> Máquina de escribir · continua</label>
 <button disabled={editor.isActive('chapterTitle')} onClick={()=>{editor.chain().focus().setTextSelection(editor.state.selection.to).insertContent({type:'pageBreak'}).run();toggle(false)}}>Insertar salto de página</button>
 <strong>Resaltar selección</strong>
 <div>{inks.map(value=><button key={value} title={'Resaltar '+value} style={{background:value,width:28,height:28}} onClick={()=>{editor.chain().focus().setMark('ink',{value}).run();toggle(false)}}/>)}<button title="Quitar resaltado" onClick={()=>{editor.chain().focus().unsetMark('ink').run();toggle(false)}}><X size={16}/></button></div>
 <button onClick={mark}>+ Marcapáginas en la selección</button>
 {marks.map(({from,to,name})=><div key={from}><button onClick={()=>{editor.chain().focus().setTextSelection({from,to}).scrollIntoView().run();showPosition(editor,from);toggle(false)}}>{name}</button><button title="Quitar marcapáginas" onClick={()=>{editor.chain().focus().setTextSelection({from,to}).unsetMark('bookmark').run();toggle(false)}}><X size={16}/></button></div>)}
 </section>,document.body)}</>
}
