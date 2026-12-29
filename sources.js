import {Extension} from '@tiptap/core'
import {Plugin} from '@tiptap/pm/state'
import {Decoration,DecorationSet} from '@tiptap/pm/view'
export const Sources=Extension.create({
 name:'sourceNotes',
 addProseMirrorPlugins(){
  let sources=[]
  return [new Plugin({state:{
   init:()=>DecorationSet.empty,
   apply(tr,old){
    const value=tr.getMeta('scriptSources')
    if(!value&&!tr.docChanged)return old
    if(value)sources=value
    const items=[]
    tr.doc.forEach((ch,pos)=>{
     const linked=sources.filter(s=>s.node===ch.attrs.key&&s.quote)
     if(!linked.length)return
     ch.descendants((n,offset)=>{
      if(!n.isTextblock||n.type.name==='chapterTitle')return
      const text=n.textBetween(0,n.content.size,'',' ')
      for(const r of linked){
       const i=text.indexOf(r.quote)
       if(i<0)continue
       const from=pos+offset+2+i
       items.push(Decoration.inline(from,from+r.quote.length,{class:r.cue?'visualRef':'sourceRef',title:r.cue?r.name+' · Doble clic para ver indicaciones':r.name+' · Doble clic para ver fuentes'}))
      }
     })
    })
    return DecorationSet.create(tr.doc,items)
   }
  },props:{decorations(state){return this.getState(state)}}})]
 }
})
