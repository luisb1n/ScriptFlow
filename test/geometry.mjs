import assert from 'node:assert/strict'
import {routeAround,align} from '../geometry.js'
const obstacle={l:100,r:160,t:-40,b:80}
const path=routeAround([0,0],[240,0],[obstacle])
assert.equal(path.length,4)
assert.equal(path[1][1],-40)
const boxes=[obstacle,{l:190,r:225,t:-80,b:25},{l:270,r:310,t:-90,b:0}]
for(let y=-35;y<=60;y+=5){
 const points=routeAround([0,y],[360,10],boxes)
 assert(points)
 for(let i=1;i<points.length;i++){
  const [x,a]=points[i-1],[u,b]=points[i]
  assert(x===u||a===b)
  for(const v of boxes)assert(Math.max(x,u)<=v.l||Math.min(x,u)>=v.r||Math.max(a,b)<=v.t||Math.min(a,b)>=v.b)
 }
}
const rect=x=>({x,y:10,width:100,height:60})
const snapped=align({...rect(198),y:14},[rect(0),rect(400)],{},1)
assert.deepEqual(snapped.position,{x:200,y:10})
assert.equal(snapped.guides.length,3)
assert.deepEqual(align(rect(198),[],{snap:true,gap:24},1).position,{x:192,y:0})
console.log('Routing, alignment, equal gaps and grid OK')
