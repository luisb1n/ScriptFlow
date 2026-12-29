// Sparse orthogonal routing along the edges of inflated card bounds.
export function routeAround(a,b,boxes){
 const inside=(v,x,y)=>x>v.l&&x<v.r&&y>v.t&&y<v.b
 const near=boxes.filter(v=>!inside(v,...a)&&!inside(v,...b))
 const clear=([x,y],[u,w])=>!near.some(v=>x===u?
  x>v.l&&x<v.r&&Math.max(y,w)>v.t&&Math.min(y,w)<v.b:
  y>v.t&&y<v.b&&Math.max(x,u)>v.l&&Math.min(x,u)<v.r)
 if((a[0]===b[0]||a[1]===b[1])&&clear(a,b))return [a,b]
 const tracks=(i,s,e)=>[...new Set([a[i],b[i],(a[i]+b[i])/2,...near.flatMap(v=>[v[s],v[e]])])].sort((x,y)=>x-y)
 const xs=tracks(0,'l','r'),ys=tracks(1,'t','b')
 const queue=[],best=new Map()
 function push(i,j,axis,prev){
  if(xs[i]==null||ys[j]==null)return
  const point=[xs[i],ys[j]],key=[i,j,axis].join('/')
  const dist=([x,y])=>Math.abs(point[0]-x)+Math.abs(point[1]-y)
  const cost=prev?prev.cost+dist(prev.point)+(prev.axis&&prev.axis!==axis?28:0):0
  if(cost>=(best.get(key)??Infinity)||prev&&!clear(prev.point,point))return
  best.set(key,cost)
  const rank=cost+dist(b)
  let lo=0,hi=queue.length
  while(lo<hi){const m=(lo+hi)>>1;if(queue[m].rank>rank)lo=m+1;else hi=m}
  queue.splice(lo,0,{i,j,axis,point,cost,rank,prev,key})
 }
 push(xs.indexOf(a[0]),ys.indexOf(a[1]),0)
 while(queue.length){
  let node=queue.pop()
  if(node.cost>best.get(node.key))continue
  const {i,j,point}=node
  if(point[0]===b[0]&&point[1]===b[1]){
   const result=[point]
   while(node.prev){if(node.prev.axis!==node.axis)result.unshift(node.prev.point);node=node.prev}
   return result
  }
  push(i+1,j,1,node);push(i-1,j,1,node);push(i,j+1,2,node);push(i,j-1,2,node)
 }
}
export function rounded(points){
 const step=(a,b)=>{const k=Math.min(.5,8/(Math.hypot(a[0]-b[0],a[1]-b[1])||1));return a.map((v,i)=>v+(b[i]-v)*k)}
 let path='M'+points[0]
 for(let i=1;i<points.length-1;i++){
  const p=points[i]
  path+=' L'+step(p,points[i-1])+' Q'+p+' '+step(p,points[i+1])
 }
 return path+' L'+points.at(-1)
}
export function align(rect,others,grid,zoom){
 const position={},guides=[]
 for(const key of ['x','y']){
  const len=key==='x'?'width':'height',other=key==='x'?'y':'x',span=key==='x'?'height':'width'
  let min=6/zoom,chosen=[]
  position[key]=grid.snap?Math.round(rect[key]/grid.gap)*grid.gap:rect[key]
  if(grid.magnet!==false){
   function tryAt(value,lines){
    const dist=Math.abs(value-rect[key])
    if(dist<=min){min=dist;position[key]=value;chosen=lines}
   }
   let left,right
   for(const box of others){
    for(const t of [0,.5,1]){
     const v=box[key]+box[len]*t
     tryAt(v-rect[len]*t,[[key,v,Math.min(rect[other],box[other])-12,Math.max(rect[other]+rect[span],box[other]+box[span])+12]])
    }
    if(rect[other]+rect[span]<box[other]||box[other]+box[span]<rect[other])continue
    const end=box[key]+box[len]
    if(end<=rect[key]&&(!left||end>left))left=end
    if(box[key]>=rect[key]+rect[len]&&(right==null||box[key]<right))right=box[key]
   }
   if(left!=null&&right!=null){
    const mid=(left+right-rect[len])/2,c=rect[other]+rect[span]/2
    tryAt(mid,[[other,c,left,mid,true],[other,c,mid+rect[len],right,true]])
   }
  }
  guides.push(...chosen)
 }
 return {position,guides}
}
