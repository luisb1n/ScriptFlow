import {routeAround,rounded} from './geometry'
export const Obstacles=React.createContext([])
import React,{useId} from 'react'
import {BaseEdge,getBezierPath,getSmoothStepPath} from '@xyflow/react'

const direction={left:[-1,0],right:[1,0],top:[0,-1],bottom:[0,1]}
function Arrow({id,source,target,sourceX,sourceY,sourcePosition,targetX,targetY,targetPosition,
 style,label,labelStyle,labelBgStyle,labelBgPadding,labelBgBorderRadius,interactionWidth,data,selected}){
 const marker='arrow'+useId().replace(/[^a-zA-Z0-9_-]/g,'')
 const [dx,dy]=direction[targetPosition]
 const color=selected?'#315aff':style.stroke
 // Stop before the target socket so its white fill never covers the arrowhead.
 const route=data?.bend?getSmoothStepPath:getBezierPath
 let [path,labelX,labelY]=route({sourceX,sourceY,sourcePosition,targetPosition,
  targetX:targetX+dx*5,targetY:targetY+dy*5,curvature:.33,borderRadius:18,...data?.bend})
 const boxes=React.useContext(Obstacles)
 const [sx,sy]=direction[sourcePosition]
 const a=[sourceX+sx*18,sourceY+sy*18],b=[targetX+dx*18,targetY+dy*18]
 const behind=(a[0]-b[0])*sx+(a[1]-b[1])*sy>0||(b[0]-a[0])*dx+(b[1]-a[1])*dy>0
 if(behind||boxes.some(v=>v.id!==source&&v.id!==target&&v.l<Math.max(...[a[0],b[0]])+45&&v.r>Math.min(a[0],b[0])-45&&v.t<Math.max(a[1],b[1])+45&&v.b>Math.min(a[1],b[1])-45)){
  const points=routeAround(a,b,boxes)
  if(points){
   path=rounded([[sourceX,sourceY],...points,[targetX+dx*5,targetY+dy*5]])
   let longest=-1
   points.slice(1).forEach(([x,y],i)=>{const [u,v]=points[i],length=Math.hypot(x-u,y-v)
    if(length>longest){longest=length;labelX=(x+u)/2;labelY=(y+v)/2}})
  }
 }
 return <>
 <defs><marker id={marker} markerUnits="userSpaceOnUse" orient="auto" markerWidth="13" markerHeight="13" viewBox="0 0 13 13" refX="11" refY="6.5">
 <path d="M1 1.5 Q.5 .5 2 1 L12 6 Q13 6.5 12 7 L2 12 Q.5 12.5 1 11.5 L3 6.5 Z" fill={color}/>
 </marker></defs>
 <BaseEdge {...{id,path,label,labelX,labelY,labelStyle,labelBgStyle,labelBgPadding,labelBgBorderRadius,interactionWidth}}
 markerEnd={'url(#'+marker+')'} style={{...style,stroke:color,strokeWidth:selected?style.strokeWidth+0.5:style.strokeWidth,strokeLinecap:'round',strokeLinejoin:'round'}}/>
 </>
}
export const edgeTypes={arrow:Arrow}
