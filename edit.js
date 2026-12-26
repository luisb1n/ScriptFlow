import {DOMSerializer} from '@tiptap/pm/model'
import {plain,uid,block,allNodes} from './vault'
export function alternative(editor,node,text){
 const {state}=editor,{$from,$to,empty}=state.selection
 if(empty||!$from.sameParent($to)||$from.node(1).attrs.key!==node.id||$from.node(2).type.name==='chapterTitle')return
 const tr=state.tr.insertText(text)
 const ch=tr.doc.child($from.index(0)),box=document.createElement('div')
 box.append(DOMSerializer.fromSchema(state.schema).serializeFragment(ch.content.cut(ch.firstChild.nodeSize)))
 return box.innerHTML
}
export function splitAt(editor,node){
 if(!editor)return
 const {state}=editor,{$from}=state.selection
 if($from.depth<2||$from.node(1).attrs.key!==node.id||$from.node(2).type.name==='chapterTitle')return
 const chapter=$from.node(1),pos=$from.pos-$from.start(1)
 const serialize=part=>{
  const box=document.createElement('div')
  box.append(DOMSerializer.fromSchema(state.schema).serializeFragment(part))
  return box.innerHTML
 }
 const a=serialize(chapter.content.cut(chapter.firstChild.nodeSize,pos))
 const b=serialize(chapter.content.cut(pos))
 if(!plain(a)||!plain(b))return
 const ids=s=>[...s.matchAll(/data-story="([^"]+)" data-role="([^"]+)"/g)].map(m=>m[1]+m[2])
 if(ids(a).some(id=>ids(b).includes(id)))return
 return [a,b]
}
export function fresh(nodes,v){
 while(nodes.some(a=>Math.abs(a.x-v.x)<325&&Math.abs(a.y-v.y)<208))v.y+=232
 return v
}
export function splitProject(p,n,parts){
 const i=p.nodes.indexOf(n),second=fresh(allNodes(p),{...n,id:uid(),title:n.title+' · 2',html:parts[1],alts:[],variant:'',x:n.x+380})
 const nodes=p.nodes.slice()
 nodes.splice(i,1,{...n,html:parts[0]},second)
 const links=p.links.map(l=>l.source===n.id?{...l,source:second.id}:l)
 links.push({id:uid(),source:n.id,target:second.id,sourceHandle:'r',targetHandle:'l'})
 const resources=p.resources.map(r=>r.node===n.id&&r.quote&&plain(second.html).includes(r.quote)?{...r,node:second.id}:r)
 return {nodes,links,resources}
}
export function joinProject(p,n,next){
 const map=id=>id===next.id?n.id:id
 const links=p.links.map(l=>({...l,source:map(l.source),target:map(l.target)})).filter(l=>l.source!==l.target)
 const alts=[...(n.alts||[]).map(a=>({...a,html:a.html+next.html})),...(next.alts||[]).map(a=>({...a,html:n.html+a.html}))]
 const node={...n,html:n.html+next.html,alts}
 return {links,nodes:p.nodes.filter(v=>v!==next).map(v=>v===n?node:v),resources:p.resources.map(r=>({...r,node:map(r.node)})),comments:p.comments.map(c=>({...c,node:map(c.node)}))}
}
export function replaceText(html,q,value){
 const template=document.createElement('template');template.innerHTML=html
 const re=new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'giu')
 const walker=document.createTreeWalker(template.content,NodeFilter.SHOW_TEXT)
 while(walker.nextNode())walker.currentNode.nodeValue=walker.currentNode.nodeValue.replace(re,()=>value)
 return template.innerHTML
}
export function template(name,which){
 const steps=[[],['Gancho','Contexto','Desarrollo','Giro','Cierre'],['Pregunta central','Antecedentes','Evidencia','Contrapunto','Conclusión'],['Resultado','Materiales','Paso 1','Paso 2','Resumen']][which]
 const nodes=steps.map((title,i)=>({...block(title,[0,1,2,2,4][i],i%2*390,Math.floor(i/2)*260),group:i===2||i===3?'Desarrollo':''}))
 const links=nodes.slice(1).map((n,i)=>({id:uid(),source:nodes[i].id,target:n.id,sourceHandle:i%2?'b':'r',targetHandle:i%2?'t':'l'}))
 return {name,nodes,links,id:uid()}
}
export function arrange(list,vertical){
 let x=0,y=0
 const pos=new Map(),blocks=new Map()
 for(const n of list){const k=n.group||'';if(!blocks.has(k))blocks.set(k,[]);blocks.get(k).push(n)}
 for(const group of blocks.values()){
  const width=Math.min(4,Math.ceil(Math.sqrt(group.length)))
  group.forEach((n,i)=>{
   const row=Math.floor(i/width),col=row%2?width-1-i%width:i%width
   pos.set(n.id,{x:x+(vertical?col:row)*380,y:y+(vertical?row:col)*235})
  })
  if(vertical)y+=Math.ceil(group.length/width)*235+120
  else x+=Math.ceil(group.length/width)*380+100
 }
 return n=>n.locked?n:{...n,...pos.get(n.id)}
}
