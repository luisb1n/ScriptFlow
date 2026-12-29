import * as Y from 'yjs'
import {stripStories} from './narrative'
import {uid,normalize,colors,kinds} from './vault'
import {sharedManuscript,readManuscript} from './Script'
import {preference,atCenter,freePosition} from './importance'

const position=({x,y})=>({x,y})
const details=({kind,color,group,locked,status,layer})=>({kind,color,group,locked,status,layer})
const wire=({id,source,target,sourceHandle,targetHandle,label,auto,ref,lineWidth,lineColor,lineStyle})=>
 ({id,source,target,sourceHandle,targetHandle,label,auto,ref,lineWidth,lineColor,lineStyle})

// The library and notebook stay on the owner's device. Only the explicit
// production fields travel with the chapter, independently of its text.
const cueFields=['type','text','quote','sound','url','ready']
function insertCue(doc,node,c){
 const record=new Y.Map()
 record.set('node',node)
 record.set('id',c.id)
 for(const key of cueFields)record.set(key,c[key]??(key==='ready'?false:''))
 doc.getMap('visuals').set(node+':'+c.id,record)
}
export function changeCues(doc,node,previous,next){
 const records=doc.getMap('visuals')
 const before=new Map(previous.map(c=>[c.id,c]))
 doc.transact(()=>{
  for(const c of next){
   const prior=before.get(c.id)
   const record=records.get(node+':'+c.id)
   if(!prior&&!record)insertCue(doc,node,c)
   else if(prior&&record)for(const key of cueFields){
    if(c[key]!==prior[key])record.set(key,c[key]??(key==='ready'?false:''))
   }
   before.delete(c.id)
  }
  for(const id of before.keys())records.delete(node+':'+id)
  if(next.length!==previous.length||next.some((v,i)=>v.id!==previous[i].id)){
   doc.getMap('cueOrder').set(node,next.map(v=>v.id))
  }
 },'map')
}
export function seed(project){
 const doc=sharedManuscript(project.nodes)
 const shared=new Set(project.nodes.map(n=>n.id))
 doc.transact(()=>{
  doc.getMap('info').set('script',{name:project.name})
  doc.getMap('info').set('av',true)
  for(const n of project.nodes){
   for(const c of n.visuals||[])insertCue(doc,n.id,c)
   if(n.visuals?.length)doc.getMap('cueOrder').set(n.id,n.visuals.map(c=>c.id))
   doc.getMap('positions').set(n.id,position(n))
   doc.getMap('details').set(n.id,details(n))
   doc.getMap('importance').set(n.id,preference(n.importance))
  }
  for(const f of project.frames||[])doc.getMap("frames").set(f.id,f)
  for(const e of project.links)if(shared.has(e.source)&&shared.has(e.target))doc.getMap('links').set(e.id,wire(e))
 })
 return doc
}

export function projectView({doc,draft},previous,textChanged=true){
 const {name}=doc.getMap('info').get('script')
 const positions=doc.getMap('positions'),meta=doc.getMap('details')
 const ids=doc.getXmlFragment('default').toArray().map(el=>el.getAttribute('key'))
 const cues=new Map(ids.map(id=>[id,[]]))
 for(const [key,r] of doc.getMap('visuals')){
  if(!(r instanceof Y.Map))continue
  const node=r.get('node'),id=r.get('id')
  if(!cues.has(node)||key!==node+':'+id||!/^[a-z0-9_-]{1,90}$/i.test(id))continue
  cues.get(node).push({id,...Object.fromEntries(cueFields.map(k=>[k,r.get(k)]))})
 }
 for(const [node,list] of cues){
  const order=doc.getMap('cueOrder').get(node)
  if(!Array.isArray(order))continue
  const ranks=new Map(order.map((id,i)=>[id,i]))
  // Concurrent additions absent from the last order are retained at the end.
  list.sort((a,b)=>(ranks.get(a.id)??order.length)-(ranks.get(b.id)??order.length)||(a.id<b.id?-1:1))
 }
 const nodes=ids.map(id=>({id,visuals:cues.get(id),...details(meta.get(id)),...position(positions.get(id)),importance:doc.getMap('importance').get(id),title:'',html:'<p></p>'}))
 const shared=normalize({name,nodes,frames:[...doc.getMap("frames").values()],links:Array.from(doc.getMap('links').values(),wire).filter(l=>ids.includes(l.source)&&ids.includes(l.target))})
 const local=previous||draft
 const byId=new Map([...(draft?.nodes||[]),...(local?.nodes||[])].map(n=>[n.id,n]))
 const current=shared.nodes.map(n=>{
  const before=byId.get(n.id)
  const visuals=n.visuals.map(c=>{
   const local=before?.visuals?.find(v=>v.id===c.id)
   return local?{...c,note:local.note,resource:local.resource}:c
  })
  return {...n,visuals,alts:before?.alts||[],variant:before?.variant||'',title:before?.title||'',html:before?.html||'<p></p>'}
 })
 const result=textChanged?readManuscript(doc,current):current
 const bankIds=new Set(draft?.bank.map(v=>v.id))
 const privateLinks=draft?.links.filter(e=>(bankIds.has(e.source)||bankIds.has(e.target))&&
  [e.source,e.target].every(id=>bankIds.has(id)||ids.includes(id)))||[]
 return {...shared,...local,frames:shared.frames,nodes:result,links:[...shared.links,...privateLinks]}
}

export function appendChapter(doc,at,title,others,src){
 const id=uid()
 const chapter=new Y.XmlElement('chapter'),heading=new Y.XmlElement('chapterTitle')
 chapter.setAttribute('key',id)
 heading.insert(0,[new Y.XmlText(title)])
 const para=new Y.XmlElement('paragraph')
 if(src){const img=new Y.XmlElement('picture');img.setAttribute('src',src);para.insert(0,[img])}
 chapter.insert(0,[heading,para])
 doc.transact(()=>{
  doc.getMap('positions').set(id,freePosition(others,{...atCenter(at),kind:kinds[2]}))
  doc.getMap('details').set(id,{kind:kinds[2],color:colors[2],group:'',status:'Borrador',locked:false})
  doc.getXmlFragment('default').push([chapter])
 },'map')
 return id
}

// Publish only the entities changed by this gesture. A concurrent drag never rewrites text.
export function changeMap(doc,project,diff){
 doc.transact(()=>{
  if(diff.nodes){
   const prior=new Map(project.nodes.map(v=>[v.id,v]))
   for(const v of diff.nodes){
    const old=prior.get(v.id)
    if(!old||v===old)continue
    if(v.x!==old.x||v.y!==old.y)doc.getMap('positions').set(v.id,position(v))
    if(v.importance!==old.importance)doc.getMap('importance').set(v.id,preference(v.importance))
    if(JSON.stringify(details(old))!==JSON.stringify(details(v)))doc.getMap('details').set(v.id,details(v))
   }
  }
  if(diff.frames){
   const frames=doc.getMap('frames')
   for(const f of project.frames||[])if(!diff.frames.some(t=>t.id===f.id))frames.delete(f.id)
   for(const f of diff.frames)if(!project.frames?.includes(f))frames.set(f.id,f)
  }
  if(diff.links){
   const links=doc.getMap('links')
   const prior=new Map(project.links.map(l=>[l.id,l]))
   for(const e of diff.links){
    if(e!==prior.get(e.id))links.set(e.id,wire(e))
    prior.delete(e.id)
   }
   for(const id of prior.keys())links.delete(id)
  }
 },'map')
}

// Keep the undo stack local to this author. Remote changes never enter it.
export function mapHistory(doc){
 return new Y.UndoManager([doc.getXmlFragment('default'),...['positions','details','importance','links','frames','visuals','cueOrder'].map(key=>doc.getMap(key))],
  {trackedOrigins:new Set(['map']),captureTimeout:0})
}
export function duplicateChapters(doc,project,items,places){
 const existing=[...project.nodes],ids=new Map()
 const copies=items.map(item=>{
  const id=uid()
  ids.set(item.id,id)
  const v={...item,id,locked:false,title:item.title+' (copia)',html:stripStories(item.html)}
  Object.assign(v,places?.get(item.id)||freePosition(existing,{...v,x:v.x+390}))
  existing.push(v)
  return v
 })
 if(!copies.length)return
 const temp=sharedManuscript(copies)
 const chapters=temp.getXmlFragment('default').toArray().map(n=>n.clone())
 temp.destroy()
 doc.transact(()=>{
  for(const v of copies){
   for(const c of v.visuals||[])insertCue(doc,v.id,c)
   if(v.visuals?.length)doc.getMap('cueOrder').set(v.id,v.visuals.map(c=>c.id))
   doc.getMap('positions').set(v.id,position(v))
   doc.getMap('details').set(v.id,details(v))
   doc.getMap('importance').set(v.id,preference(v.importance))
  }
  for(const l of project.links){
   if(!ids.has(l.source)||!ids.has(l.target))continue
   const id=uid()
   doc.getMap('links').set(id,wire({...l,id,source:ids.get(l.source),target:ids.get(l.target)}))
  }
  doc.getXmlFragment('default').push(chapters)
 },'map')
 return copies.at(-1).id
}
export function removeChapters(doc,ids){
 const root=doc.getXmlFragment('default')
 const chapters=root.toArray()
 if(chapters.every(v=>ids.has(v.getAttribute('key'))))return false
 doc.transact(()=>{
  for(let i=chapters.length-1;i>=0;i--){
   const id=chapters[i].getAttribute('key')
   if(!ids.has(id))continue
   root.delete(i,1)
   const visuals=doc.getMap('visuals')
   for(const key of visuals.keys())if(key.startsWith(id+':'))visuals.delete(key)
   for(const k of ['positions','details','importance','cueOrder'])doc.getMap(k).delete(id)
  }
  const links=doc.getMap('links')
  for(const [id,l] of links)if(ids.has(l.source)||ids.has(l.target))links.delete(id)
 },'map')
 return true
}

const roomKey='scriptflow.live.owners'
export function savedRooms(){
 try{return JSON.parse(localStorage.getItem(roomKey)||'[]')}catch{return []}
}
export function rememberRoom(s,remove=false){
 const rooms=savedRooms().filter(v=>v.id!==s.id)
 if(!remove)rooms.unshift({id:s.id,owner:s.owner,guest:s.guest,origin:s.origin,managed:!!s.managed,name:s.draft.name,draftId:s.draft.id,user:s.user})
 localStorage.setItem(roomKey,JSON.stringify(rooms))
}
export function renameChapter(doc,id,title,old){
 const heading=doc.getXmlFragment('default').toArray().find(c=>c.getAttribute('key')===id)?.get(0)
 if(!heading||heading.toString().replace(/^<chaptertitle>|<\/chaptertitle>$/gi,'')!==old&&heading.toArray().map(t=>t.toString()).join('')!==old)return false
 doc.transact(()=>{
  heading.delete(0,heading.length)
  if(title)heading.insert(0,[new Y.XmlText(title)])
 },'map')
 return true
}

