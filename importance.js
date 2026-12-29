// Project positions use the original 278 × 166 card as a reference. Keep the
// same center when the role changes, including on maps saved before sizing.
export const levels={
 compact:{width:206,height:112,label:'Apoyo'},
 normal:{width:278,height:166,label:'Normal'},
 key:{width:336,height:200,label:'Clave'}
}
export const preference=value=>typeof value==='string'&&Object.hasOwn(levels,value)?value:'auto'
export function automatic(n){
 if(n.kind==='Idea'||n.status==='Idea'||n.status==='Nota')return 'compact'
 return ['Gancho','Giro','Cierre'].includes(n.kind)?'key':'normal'
}
export const importance=automatic
export const sizeOf=n=>levels[importance(n)]
export const centerOf=n=>({x:n.x+levels.normal.width/2,y:n.y+levels.normal.height/2})
export const atCenter=({x,y})=>({x:x-levels.normal.width/2,y:y-levels.normal.height/2})
export function bounds(n){
 const {width,height}=sizeOf(n),c=centerOf(n)
 return {x:c.x-width/2,y:c.y-height/2,width,height}
}
export function fromTopLeft(n,pos){
 const {width,height}=sizeOf(n)
 return atCenter({x:pos.x+width/2,y:pos.y+height/2})
}
export function freePosition(others,candidate,gapX=36,gapY=34){
 const {width,height}=sizeOf(candidate)
 const x=candidate.x
 let y=candidate.y
 // Sorting lets a single pass find a free spot below the proposed center.
 const obstacles=others.map(v=>({x:v.x,y:v.y,...sizeOf(v)}))
  .filter(v=>Math.abs(v.x-x)<(v.width+width)/2+gapX)
  .sort((a,b)=>(a.y-a.height/2)-(b.y-b.height/2))
 for(const v of obstacles){
  const distance=(v.height+height)/2+gapY
  if(y<=v.y-distance)break
  y=Math.max(y,v.y+distance)
 }
 return {x,y}
}

