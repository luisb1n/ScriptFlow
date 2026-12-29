import {Mark} from '@tiptap/core'
import {Plugin,TextSelection} from '@tiptap/pm/state'
import {sizeOf} from './importance'

export const validStory=(id,role)=>/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)
 && ['setup','payoff','from','to'].includes(role)

// The two marks share a UUID. Text, order and status come from the current document.
export const Story=Mark.create({
 name:'story',priority:110,inclusive:false,keepOnSplit:false,
 addAttributes(){return {
  id:{parseHTML:el=>el.dataset.story,renderHTML:a=>({'data-story':a.id})},
  role:{parseHTML:el=>el.dataset.role,renderHTML:a=>({'data-role':a.role})}
 }},
 parseHTML(){return [{tag:'mark[data-story][data-role]',getAttrs:el=>validStory(el.dataset.story,el.dataset.role)?{}:false}]},
 renderHTML({HTMLAttributes}){return ['mark',HTMLAttributes,0]},
 addProseMirrorPlugins(){
  return [new Plugin({props:{
   // A pasted sentence must not reuse the identity of its original.
   transformPastedHTML:stripStories
  }})]
 }
})
export function stripStories(html){
 if(!html.includes('data-story'))return html
 const tpl=document.createElement('template')
 tpl.innerHTML=html
 for(const m of tpl.content.querySelectorAll('mark[data-story]'))m.replaceWith(...m.childNodes)
 return tpl.innerHTML
}

const memo=new WeakMap()
function marksIn(n){
 if(memo.has(n))return memo.get(n)
 const tpl=document.createElement('template')
 if(n.html.includes('data-story'))tpl.innerHTML=n.html
 const marks=[...tpl.content.querySelectorAll('mark[data-story]')].map(el=>({
  id:el.dataset.story,role:el.dataset.role,text:el.textContent
 }))
 memo.set(n,marks)
 return marks
}

export function study(nodes){
 const lookup=new Map(),byNode=new Map()
 let order=0
 nodes.forEach((node,i)=>{
  for(const {id,role,text} of marksIn(node)){
   if(!validStory(id,role))continue
   if(!lookup.has(id))lookup.set(id,{id,ref:role==='from'||role==='to'})
   const t=lookup.get(id),part=role==='setup'||role==='from'?'a':'b'
   if(t[part]){
    if(node.id!==t[part].node.id||role!==t[part].role)t.conflict=true
    t[part].text+=text
   }else t[part]={text,node,index:i,order:order++,role}
  }
 })
 const items=[...lookup.values()].filter(t=>{
  for(const k of ['a','b'])if(t[k]&&!t[k].text.trim())delete t[k]
  return t.a||t.b
 }).sort((a,b)=>(a.a||a.b).order-(b.a||b.b).order)
 items.forEach((t,i)=>{
  t.num=String(i+1).padStart(2,'0')
  t.status=t.conflict?'Revisar marcas':!t.a?(t.ref?'Falta origen':'Falta setup'):
    !t.b?(t.ref?'Falta destino':'Sin payoff'):
    !t.ref&&t.b.order<t.a.order?'Orden invertido':null
  for(const point of [t.a,t.b]){
   if(!point)continue
   const key=point.node.id
   if(!byNode.has(key))byNode.set(key,new Set())
   byNode.get(key).add(t)
  }
 })
 return {items,byNode,issues:items.filter(t=>t.status).length}
}

export function storyEdges(items,nodes){
 const groups=new Map()
 for(const t of items){
  if(!t.a||!t.b)continue
  const s=t.a.node,d=t.b.node,key=s.id+'>'+d.id
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(t)
 }
 const center=nodes.reduce((p,n)=>({x:p.x+n.x/nodes.length,y:p.y+n.y/nodes.length}),{x:0,y:0})
 return [...groups.values()].map(group=>{
  const first=group[0],s=first.a.node,d=first.b.node
  const side=Math.abs(s.x-d.x)<Math.abs(s.y-d.y)?((s.x+d.x)/2<=center.x?'l':'r'):((s.y+d.y)/2<=center.y?'t':'b')
  const vertical=side==='t'||side==='b'
  const inLane=nodes.some(n=>{
   if(n===s||n===d)return false
   const within=(p,a,b,size)=>p>=Math.min(a,b)-size&&p<=Math.max(a,b)+size
   if(vertical){
    const dy=(n.y-s.y)*(side==='b'?1:-1)
     return within(n.x,s.x,d.x,sizeOf(n).width/2+115)&&dy>0&&dy<(sizeOf(s).height+sizeOf(n).height)/2+99
   }
   const dx=(n.x-s.x)*(side==='r'?1:-1)
    return within(n.y,s.y,d.y,sizeOf(n).height/2+67)&&dx>0&&dx<(sizeOf(s).width+sizeOf(n).width)/2+111
  })
  const problem=group.some(t=>t.status)
  const color=problem?'#bf590b':first.ref?'var(--role-7)':'#09836d'
  const label=group.length>1?group.length+' conexiones':problem?'Revisar '+first.num:(first.ref?'Ref. ':'S → P ')+first.num
  return {id:'story-'+first.id,source:s.id,target:d.id,sourceHandle:s===d?'r':side,targetHandle:s===d?'b':side,
   data:{story:first.id,bend:{offset:inLane?(vertical?30:44):60}},type:'arrow',interactionWidth:22,
   style:{stroke:color,strokeWidth:2.4,strokeDasharray:problem?'6 4':undefined},
   label,labelStyle:{fill:color,fontSize:11,fontWeight:700},labelBgStyle:{fill:'#ffffff',stroke:color,strokeWidth:1},
   labelBgPadding:[7,5],labelBgBorderRadius:5}
 })
}

function eachMark(doc,fn){
 doc.descendants((node,pos)=>{
  if(!node.isText)return
  const mark=node.marks.find(m=>m.type.name==='story')
  if(mark)fn(mark.attrs,pos,pos+node.nodeSize)
 })
}
export function findPoint(editor,id,role){
 let range
 eachMark(editor.state.doc,(a,from,to)=>{
  if(a.id!==id||a.role!==role)return
  if(!range)range={from,to}
  else if(range.to===from)range.to=to
 })
 if(range)reveal(editor,range)
}
export function reveal(editor,{from,to}){
 const {view,state}=editor
 view.dispatch(state.tr.setSelection(TextSelection.create(state.doc,from,to)).scrollIntoView())
 view.focus()
 const el=view.domAtPos(from).node
 const target=el.nodeType===3?el.parentElement:el
 target?.closest('p,li,h1,h2,h3,blockquote')?.scrollIntoView({block:'center'})
}
export function removeMarks(editor,id,role){
 const {state,view}=editor,{tr}=state
 state.doc.descendants((node,pos)=>{
  if(!node.isInline)return
  for(const m of node.marks){
   if(m.type.name==='story'&&m.attrs.id===id&&(!role||m.attrs.role===role))tr.removeMark(pos,pos+node.nodeSize,m)
  }
 })
 if(tr.docChanged)view.dispatch(tr.setMeta('storyAction',true))
}
export function selectionInfo(state){
 const {from,to,$from,$to,empty}=state.selection,doc=state.doc
 const type=state.schema.marks.story
 if(!empty&&(!$from.sameParent($to)||!$from.parent.type.allowsMarkType(type)))
  return {reason:'Selecciona una frase dentro de un solo párrafo de la narración.'}
 const mark=empty?$from.marks().find(m=>m.type===type):null
 let marked=mark?.attrs.id
 if(!empty)doc.nodesBetween(from,to,n=>{
  const m=n.marks.find(m=>m.type===type)
  if(m)marked=m.attrs.id
 })
 if(marked)return {marked,reason:'Esta frase ya forma parte de una conexión. Selecciona otra frase sin marcar.'}
 const text=doc.textBetween(from,to,' ',' ')
 if(!text.trim())return {reason:'Selecciona una frase del guion para marcarla.'}
 return {from:from+text.length-text.trimStart().length,to:to-(text.length-text.trimEnd().length),text:text.trim()}
}
export function setPoint(editor,id,role,range=selectionInfo(editor.state)){
 if(!range.text)return false
 const {state,view}=editor,{tr}=state
 const {from,to}=range
 tr.addMark(from,to,state.schema.marks.story.create({id,role}))
 if(!tr.docChanged)return false
 tr.setSelection(TextSelection.create(tr.doc,to))
 view.dispatch(tr.setMeta('storyAction',true))
 return true
}

// These are suggestions only. Paired or unpaired claims are never inferred from language.
const signal=/¿|\?|\b(?:al final(?: del (?:video|vídeo))?|más adelante|luego (?:te|les|os)|(?:te|les|os) (?:voy a|mostraré|enseñaré|explicaré|contaré|diré|revelaré)|vamos a (?:ver|descubrir|comprobar|averiguar)|veremos si|quédate hasta|la pregunta es|prometo que|pronto sabrás|un dato que|lo que (?:pasó|ocurrió) después)\b/iu
export function suggestions(doc){
 const list=[]
 doc.descendants((n,pos)=>{
  if(!n.isTextblock||n.type.name==='chapterTitle'||n.type.spec.code)return
  const text=n.textBetween(0,n.content.size,'','\n')
  for(const match of text.matchAll(/[^.!?…\n]+[.!?…]*/gu)){
   if(!signal.test(match[0]))continue
   const quote=match[0].trim(),from=pos+1+match.index+match[0].length-match[0].trimStart().length,to=from+quote.length
   if(!quote||doc.rangeHasMark(from,to,doc.type.schema.marks.story))continue
   const nodeId=doc.resolve(from).node(1).attrs.key
   list.push({from,to,text:quote,nodeId,reason:quote.includes('?')?'Pregunta':'Posible promesa'})
  }
 })
 return list
}
