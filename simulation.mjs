import {loadout,calibers,houseAmmo,magGun,magSlots,freeMag,bestMag,isWeapon,captureTicks,inZone,stockLimit,station,villas,edge,elevation,houses,solids,gear,posture,eye,guns,pickup,ammoAmount,maxReserve,supplies,withinReach} from './world.mjs'
import {Box3,Vector3,Ray} from 'three'
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
// 25 Hz. Wait before regenerating and require a reserve to resume after exhaustion.
function exert(p,cost){
 if(cost){
  p.stamina=Math.max(0,p.stamina-cost)
  p.rest=25
  if(!p.stamina){p.exhausted=true;p.steady=p.sprint=false}
 }else if(p.rest)p.rest--
 else{
  p.stamina=Math.min(100,p.stamina+(p.c?.68:.52))
  if(p.stamina>=25)p.exhausted=false
 }
}
export function spawn(id){
 const home=villas.find(v=>v.id===id)
 const [x,z]=home?home.point(0,-4):[((id-1)%5-2)*1.6,Math.floor((id-1)/5)*2]
 return {id,x,z,a:home?.angle??Math.PI,y:0,v:0,c:false,stamina:100,rest:0,exhausted:false,sprint:false,steady:false,flat:0,lean:0,duck:0,hp:100,protection:[0,0],worn:[false,false],w:0,inspect:0,swap:0,stowing:false,queued:null,delay:0,dead:0,mag:0,rounds:Object.fromEntries(Object.keys(calibers).map(k=>[k,0])),mags:{},packing:0,packTicks:0,exchange:0,reload:0,leg:0,arm:0,wounds:0,bag:[0,...Array(15).fill(null)],med:[0,0,0],use:0,time:0,gesture:0,cuts:0,holes:0,bleed:0,side:1,hitZone:0}
}
function starterMag(p,w){
 const [a,b]=magSlots(w)
 if(a&&p.mags[a]==null&&p.mags[b]==null)p.mags[a]=0
}
function draw(p,w){
 p.bag[p.w]=p.mag
 p.w=w;p.mag=p.bag[w];p.reload=0;p.gesture=0
 p.swap=w?14:0;p.stowing=false
}
function equip(p,w){
 if(p.swap){p.queued=w;return}
 if(p.w===w)return
 if(!p.w){draw(p,w);return}
 p.reload=p.gesture=0;p.swap=14;p.stowing=true;p.queued=w
}
const overlaps=(p,[x,z,w,d],r)=>Math.abs(p.x-x)<w/2+r&&Math.abs(p.z-z)<d/2+r
const approach=(a,b,d)=>a+Math.max(-d,Math.min(d,b-a))
function blockedPose(p){
 const {dx,dz,ex,ez,ey}=posture(p)
 return solids.some(b=>p.y<b[4]&&p.y+ey+.2>(b[5]||0)&&(
  overlaps({x:p.x+ex,z:p.z+ez},b,.25)||p.flat&&overlaps({x:p.x+dx,z:p.z+dz},b,.24)))
}
function floor(p){
 let top=elevation(p.x,p.z)
 for(const b of solids)if(b[4]<=p.y+.001&&b[4]>top&&overlaps(p,b,.33))top=b[4]
 return top
}
export function move(p,dx,dz,r=.33){
 for(const axis of ['x','z']){
 const old=p[axis]
 p[axis]+=axis==='x'?dx:dz
 if(p.id&&(p.flat||p.lean)&&blockedPose(p)||Math.abs(p[axis])>edge||solids.some(b=>(p.y||0)<b[4]&&(p.y||0)+(p.id?(p.c?1.38:2):.9)>(b[5]||0)&&overlaps(p,b,r)))p[axis]=old
 }
}
let obstacles=[]
const buildObstacles=()=>solids.map(([x,z,w,d,h,b=0,kind])=>{
 const box=new Box3(new Vector3(x-w/2,b,z-d/2),new Vector3(x+w/2,h,z+d/2))
 box.surface=kind||'stone'
 box.resistance=kind==='wood'?.41:kind==='plaster'?2.9:Infinity
 return box
})
const zones=[
 [1,0,1.61,0,.49,.5,.5],[2,0,1.03,0,.65,.68,.44],
 ...[-1,1].flatMap(s=>[[4,s*.41,1,0,.21,.69,.32],[8,s*.17,.35,0,.29,.7,.34]])
]
function trace(p,a,pitch,targets){
 const {ex,ez}=posture(p)
 const ray=new Ray(new Vector3(p.x+ex,eye(p),p.z+ez),new Vector3(Math.sin(a),-Math.tan(pitch),Math.cos(a)).normalize())
 const point=new Vector3(),box=new Box3(),up=new Vector3(0,1,0)
 let range=p.w===15?110:45,target,zone=0,side=1,stop
 const spec=guns[p.w],cover=[]
 for(const b of obstacles){
  if(!ray.intersectBox(b,point))continue
  const entry=b.containsPoint(ray.origin)?0:point.distanceTo(ray.origin)
  if(entry>=range)continue
  if(!spec||!Number.isFinite(b.resistance)){range=entry;stop=b;continue}
  let exit=Infinity
  for(const key of ['x','y','z']){
   const dir=ray.direction[key]
   if(dir)exit=Math.min(exit,((dir>0?b.max:b.min)[key]-ray.origin[key])/dir)
  }
  cover.push({entry,box:b,cost:.08+b.resistance*(exit-entry)})
 }
 for(let d=.2;d<range;d+=.2){
 ray.at(d,point)
 if(point.y<elevation(point.x,point.z)){
  let low=d-.2
  range=d;stop='sand'
  for(let i=0;i<7;i++){
   const mid=(low+range)/2;ray.at(mid,point)
   if(point.y<elevation(point.x,point.z))range=mid
   else low=mid
  }
  break
 }
 }
 for(const q of targets){
 if(q===p||q.dead||dist(p,q)>range+1)continue
 const local=ray.clone(),body=posture(q),scale=body.scale
 local.origin.sub(new Vector3(q.x,q.y||0,q.z)).applyAxisAngle(up,-q.a)
 local.direction.applyAxisAngle(up,-q.a)
 local.origin.sub(new Vector3(0,body.lift,-.87*Math.sin(body.x)))
 if(body.x||body.z)for(const v of [local.origin,local.direction]){
  v.applyAxisAngle(new Vector3(1,0,0),-body.x).applyAxisAngle(new Vector3(0,0,1),-body.z)
 }
 for(const [part,x,y,z,w,h,d] of q.id?zones:[[0,0,.47,0,.63,.94,.82]]){
 box.min.set(x-w/2,(y-h/2)*scale,z-d/2)
 box.max.set(x+w/2,(y+h/2)*scale,z+d/2)
 if(!local.intersectBox(box,point))continue
 const distance=point.distanceTo(local.origin)
 if(distance<range){range=distance;target=q;zone=part;side=Math.sign(x||point.x)||1}
 }
 }
 let scale=1,pen=spec?.pen||0
 const marks=[]
 function contact(distance,b){
  if(distance<.01||marks.length>=4)return
  ray.at(distance,point)
  let axis=2
  if(b!=='sand'){
   let best=Infinity
   for(let i=0;i<3;i++)for(const sign of [-1,1]){
    const gap=Math.abs(point.getComponent(i)-(sign>0?b.max:b.min).getComponent(i))
    if(gap<best){best=gap;axis=sign*(i+1)}
   }
  }
  marks.push([Math.round(point.x*1000),Math.round(point.y*1000),Math.round(point.z*1000),axis,b.surface||'sand'])
 }
 if(spec){
  const falloff=d=>1-(1-spec.minimum)*Math.min(1,Math.max(0,d-spec.near)/((p.w===15?110:45)-spec.near))
  for(const {entry,cost,box} of cover.sort((a,b)=>a.entry-b.entry)){
   if(entry>=range)break
   contact(entry,box)
   if(cost>=pen*falloff(entry)){target=undefined;range=entry;stop=null;break}
   scale*=1-.72*cost/pen
   pen-=cost
  }
  if(!target&&stop)contact(range,stop)
  scale*=falloff(range)
  pen*=falloff(range)
 }
 return {range:range*Math.cos(pitch),target,zone,side,scale,pen,marks}
}
// Routes use villa-local metres. Each civilian can retrace the route home.
function household(v){
 const routes=[
  [[-6,-4.2],[0,-4.2],[0,.8],[-3,1],[-3,3]],
  [[-4,-4.2],[0,-4.2],[0,.8],[3,1],[3,5],[5,5]],
  [[6,-4.2],[0,-4.2],[0,.8],[-3.8,1],[-3.8,5],[2.5,5]],
  [[4,-4.2],[0,-4.2],[0,.8],[6,1],[8,3],[6,5]],
  [[1.8,-6],[0,-4.2],[0,.8],[-4.8,1],[-4.8,6],[-8,6]],
  [[-8,8],[0,8],[8,8],[8,6],[4,6],[-4,6],[-8,6]],
  [[4,1],[4,7],[9,7],[11,6],[11,-8],[9,-8],[9,1]]
 ]
 const people=routes.map((path,role)=>{
  const route=path.map(([u,l])=>v.point(u,l))
  const index=role<5?route.length-1:0
  const [x,z]=route[index]
  return {x,z,y:0,a:v.angle,role,route,index,dir:-1,wait:role<5?30+role*13:0,
   id:role>=5?-(v.id*10+role):0,guard:role>=5,hp:80,dead:0,cool:0,state:0}
 })
 return {v,people,alert:false}
}
function walk(n,x,z,speed){
 const dx=x-n.x,dz=z-n.z,d=Math.hypot(dx,dz)
 if(d>.001){
  n.a=Math.atan2(dx,dz)
  n.x+=dx*Math.min(1,speed/d);n.z+=dz*Math.min(1,speed/d)
 }
 return d<=speed
}
export function createWorld(players){
 obstacles=buildObstacles()
 const homes=villas.map(household)
 const competitive=homes.length>1
 const clans=new Map(homes.map(h=>[h.v.id,{id:h.v.id,owner:h.v.id,out:'',by:0,guards:2,attacker:0,progress:0,blocked:false,offline:0}]))
 let result=null
 function eliminate(c,reason,by=0){
  if(c.out)return
  c.out=reason;c.by=by;c.attacker=c.progress=c.guards=0;c.blocked=false
  const p=players.get(c.id)
  if(p){
   if(!p.dead)release(p)
   p.hp=0;p.dead=1;p.time=p.use=p.reload=0
  }
  for(const h of homes){
   const territory=clans.get(h.v.id)
   if(territory.owner!==c.id)continue
   h.v.owner=territory.owner=by
   h.alert=false
   for(const n of h.people)if(n.guard){n.dead=-1;n.state=5}
  }
 }
 function surrender(id){
  const c=clans.get(id)
  if(c&&!result&&!c.out)eliminate(c,'surrender')
 }
 function resolve(){
  const claims=[]
  for(const h of homes){
   const c=clans.get(h.v.id),p=players.get(c.id)
   if(c.out)continue
   c.offline=p?0:c.offline+1
   c.guards=h.people.filter(n=>n.guard&&!n.dead).length
   if(c.offline>=750){eliminate(c,'left');continue}
   if(!competitive)continue
   if(p?.dead&&!c.guards){eliminate(c,'defeat');continue}
   const inside=[...players.values()].filter(q=>inZone(q,h.v)&&!clans.get(q.id)?.out)
   c.blocked=inside.length>1
   const leader=inside.length===1&&inside[0].id!==c.id?inside[0].id:0
   if(leader!==c.attacker)c.progress=0
   c.attacker=leader
   if(leader&&++c.progress>=captureTicks)claims.push([c,leader])
  }
  // Apply simultaneous captures together, including mutual defeats.
  const lost=new Set(claims.map(([c])=>c.id))
  for(const [c,leader] of claims){
   eliminate(c,'capture',lost.has(leader)?0:leader)
   c.by=leader
  }
  const active=[...clans.values()].filter(c=>!c.out)
  if(homes.length&&(competitive?active.length===0||active.length===1&&players.has(active[0].id):!active.length))
   result={winner:active[0]?.id||0,training:!competitive}
 }
 const guards=homes.flatMap(h=>h.people.filter(n=>n.guard))
 const stock=Object.fromEntries([0,...villas.map(v=>v.id)].map(k=>[k,[...stockLimit]]))
 let refill=500
 function supply(p,k,ship){
  const at=station(p)
  if(at===null||!stock[p.id]||k<1||k>=stockLimit.length||p.reload||!stock[at][k])return
  const source=stock[at],home=stock[p.id]
  let amount=Math.min(source[k],calibers[k]?ammoAmount:1)
  if(ship){
   if(at!==0)return
   amount=Math.min(amount,stockLimit[k]-home[k])
   home[k]+=amount
  }else if(k===9||k===10){
   if(p.protection[k-9])return
   p.protection[k-9]=100
  }else if(isWeapon(k)){
   if(p.bag[k]!=null)return
   starterMag(p,k)
   p.bag[k]=guns[k]?.capacity||0
   equip(p,k)
  }else if(calibers[k]){
   amount=Math.min(amount,maxReserve-p.rounds[k])
   p.rounds[k]+=amount
  }else if(magGun(k)){
   const slot=freeMag(p,magGun(k))
   if(!slot)return
   p.mags[slot]=guns[magGun(k)].capacity
  }else p.med[k-5]++
  source[k]-=amount
  if(amount)p.gesture=10
 }
 const drops=new Map()
 let serial=0
 function release(p,slot=0){
 const items=[]
 for(let k=1;k<=31;k++){
 if(slot&&slot!==k)continue
 if(isWeapon(k)){
 if(p.bag[k]==null&&p.w!==k)continue
 items.push([k,p.w===k?p.mag:p.bag[k]])
 if(p.w===k){draw(p,0);p.queued=null}
 p.bag[k]=null
 }else if(calibers[k]){
 const n=slot?Math.min(ammoAmount,p.rounds[k]):p.rounds[k]
 if(n){items.push([k,n]);p.rounds[k]-=n}
 }else if(magGun(k)){
 if(p.mags[k]!=null){items.push([k,p.mags[k]]);delete p.mags[k]}
 }else if(k===9||k===10){
 const i=k-9
 if(p.protection[i])items.push([k,p.protection[i]])
 p.protection[i]=0;p.worn[i]=false
 }else if(p.med[k-5]){
 const n=slot?1:p.med[k-5]
 items.push([k,n]);p.med[k-5]-=n
 }
 }
 if(!items.length)return
 const d={id:++serial,x:p.x,z:p.z,y:p.y,pack:!slot,items,owner:slot?null:p.id}
 if(slot){
 for(let n=0;n<6;n++)move(d,Math.sin(p.a)*.16,Math.cos(p.a)*.16,.19)
 p.gesture=10
 }
 d.y=floor(d)
 drops.set(d.id,{data:d,ttl:4500})
 }
 function takeItems(p,{take,slot}){
 const d=drops.get(take)?.data
 if(!d||!withinReach(p,d))return
 d.items=d.items.filter(([k,n],index)=>{
 if(slot!==0&&slot!==k)return true
 if(isWeapon(k)){
 if(p.bag[k]!=null)return true
 p.bag[k]=n
 if(!d.pack||!p.w)equip(p,k)
 }else if(magGun(k)){
 const dest=freeMag(p,magGun(k))
 if(!dest)return true
 p.mags[dest]=n
 }else if(calibers[k]){
 const count=Math.min(maxReserve-p.rounds[k],n)
 p.rounds[k]+=count
 if(n>count){d.items[index][1]-=count;return true}
 }else if(k===9||k===10){
 if(p.protection[k-9])return true
 p.protection[k-9]=n
 }else p.med[k-5]+=n
 p.gesture=10
 return false
 })
 if(!d.items.length)drops.delete(d.id)
 }
 const loot=houses.map(()=>0),ammo=houses.map(()=>0),medical=houses.map(()=>0),events=[]
 const objects=Array.from({length:18},(_,i)=>({x:(i%6-2.5)*1.5,z:i<12?-4-i*1.35:3+(i-12)*3,a:i*2.4,dead:0,vx:0,vz:0}))
 function hurt(p,damage,zone,pen=0){
 const i=zone-1
 if((zone===1||zone===2)&&p.worn[i]){
 const bypass=Math.max(0,Math.min(.9,(pen-.18)*1.12))
 const absorbed=Math.min(p.protection[i],Math.round(damage*.5*(1-bypass)))
 damage-=absorbed
 p.protection[i]=Math.max(0,p.protection[i]-absorbed-Math.round(damage*bypass*.28))
 if(!p.protection[i])p.worn[i]=false
 }
 p.hp=Math.max(0,p.hp-damage)
 }
 function packRound(p){
 const slot=Math.abs(p.packing),spec=guns[magGun(slot)],dir=Math.sign(p.packing)
 if(!spec||p.mags[slot]==null)return false
 const loose=p.rounds[spec.ammo]
 if(dir>0?(!loose||p.mags[slot]>=spec.capacity):(!p.mags[slot]||loose>=maxReserve))return false
 p.rounds[spec.ammo]-=dir;p.mags[slot]+=dir;p.gesture=5
 return true
 }
 function tick(p,input){
 if(clans.get(p.id)?.out){p.dead=1;p.hp=0;return}
 if(result)return
 if(p.dead){if(!--p.dead)Object.assign(p,spawn(p.id));return}
 if(p.delay)p.delay--
 if(p.inspect)p.inspect--
 if(input.ads||input.f||input.hold||input.e||input.r||input.transfer||input.cmd!=null&&input.cmd!==800)p.inspect=0
 if(input.cmd===800&&p.w&&!p.swap&&!p.time&&!p.reload&&!p.packing&&!input.ads&&!input.f&&!input.hold)p.inspect=p.inspect?0:75
 if(p.swap&&!--p.swap){
 const next=p.queued
 p.queued=null
 if(p.stowing)draw(p,p.bag[next]!=null?next:0)
 else if(next!=null&&p.bag[next]!=null)equip(p,next)
 }
 p.aiming=!!input.ads&&!p.swap&&!p.use&&!p.reload&&!!p.w
 p.pitch=input.pitch||0
 if(p.gesture)p.gesture--
 if(p.arm)p.arm--
 if(p.leg)p.leg--
 if(p.bleed)p.bleed--
 const {x=0,z=0,a=p.a,pitch=0,c,j,e,f,r}=input
 p.a=a
 const prone=input.prone&&!p.v&&!blockedPose({...p,flat:1,lean:0,duck:0})
 p.flat=approach(p.flat||0,prone?1:0,.085)
 p.duck=approach(p.duck||0,c&&!prone?1:0,.16)
 p.lean=approach(p.lean||0,p.flat?0:Math.sign(input.lean||0),.2)
 while(p.lean&&blockedPose(p))p.lean=approach(p.lean,0,.1)
 if(p.flat&&blockedPose(p))p.flat=0
 p.c=!!(p.duck||p.flat)
 const {kg,mobility}=loadout(p)
 const exerting=input.run&&!p.exhausted&&!p.packing
 p.steady=!!(exerting&&p.aiming&&guns[p.w]&&!p.v&&!j&&!r&&Math.hypot(x,z)<.01)
 p.sprint=!!(exerting&&!p.c&&!p.lean&&!p.leg&&!p.v&&!input.ads&&!f&&!input.hold&&!r&&!p.reload&&!p.use&&!p.swap&&!p.inspect&&x*Math.sin(a)+z*Math.cos(a)>.35)
 const base=floor(p)
 const jump=j&&p.y===base&&!p.c&&!p.exhausted&&p.stamina>=12
 if(jump){p.v=7.15;p.sprint=false}
 p.y=Math.max(base,p.y+p.v*.04)
 p.v=p.y>base?p.v-.72:0
 for(const b of solids)if(b[5]&&p.y<b[5]&&overlaps(p,b,.23)){
 const limit=b[5]-(p.c?1.38:2)
 if(p.y>limit&&base<=limit){p.y=limit;p.v=Math.min(p.v,0)}
 }
 const speed=mobility*(p.flat?.055:p.c?.093:p.sprint?.34:.218)*(p.leg?.48:1)/Math.max(1,Math.hypot(x,z))
 const walking=p.v===0&&p.y===elevation(p.x,p.z)
 const oldX=p.x,oldZ=p.z
 move(p,x*speed,z*speed)
 if(oldX===p.x&&oldZ===p.z)p.sprint=false
 const sprintCost=.44+Math.min(kg,45)*.008
 exert(p,jump ? 12 : p.steady ? .8 : p.sprint ? sprintCost : 0)
 if(walking)p.y=elevation(p.x,p.z)
 if(p.v<=0&&p.y-floor(p)<.001){p.y=floor(p);p.v=0}
 if(p.time){
 if(!--p.time){
 if(p.use===1)p.hp=Math.min(100,p.hp+45)
 else p.leg=p.arm=p.wounds=p.cuts=p.holes=p.bleed=0
 p.med[p.use]--;p.use=0
 }
 return
 }
 const cmd=input.cmd
 if(p.packing){
 if(cmd===500||f||r){p.packing=0;return}
 if(!--p.packTicks){
 const slot=Math.abs(p.packing),spec=guns[magGun(slot)]
 if(!packRound(p)||(p.packing>0?(p.mags[slot]===spec.capacity||!p.rounds[spec.ammo]):(!p.mags[slot]||p.rounds[spec.ammo]===maxReserve)))p.packing=0
 p.packTicks=4
 }
 return
 }
 if(Number.isInteger(cmd)&&cmd>=500&&cmd<800){
 const k=cmd%100,w=magGun(k)
 if(!w||p.reload||p.swap||p.mags[k]==null)return
 if(cmd>=700){
 if(p.w===w&&p.mags[k]>0){p.exchange=k;p.reload=guns[w].ticks}
 }else{p.packing=cmd<600?k:-k;p.packTicks=4}
 return
 }
 if(Number.isInteger(cmd)&&cmd>=111&&cmd<=426){
 const action=Math.floor(cmd/100),k=cmd%100
 if(k<11||k>31)return
 if(!isWeapon(k)){
 if(!calibers[k]&&!magGun(k))return
 if(action===2&&!p.reload)release(p,k)
 if(action===3||action===4)supply(p,k,action===4)
 return
 }
 if(action===1&&p.bag[k]!=null)equip(p,k)
 if(action===2)release(p,k)
 if(action===3||action===4)supply(p,k,action===4)
 return
 }
 if(Number.isInteger(cmd)&&cmd>=21&&cmd<=40){supply(p,cmd-(cmd>30?30:20),cmd>30);return}
 if(input.transfer){takeItems(p,input.transfer);return}
 if(Number.isInteger(cmd)&&cmd>=11&&cmd<=20){release(p,cmd-10);return}
 if(cmd===9||cmd===10){
 const i=cmd-9
 if(p.protection[i]&&!p.reload){p.worn[i]=!p.worn[i];p.gesture=10}
 return
 }
 if(cmd===6||cmd===7){
 if(p.swap)return
 const type=cmd-5
 if(p.med[type]&&(type===1?p.hp<100:p.wounds||p.arm||p.leg)){
 p.reload=0;p.use=type;p.time=type===1?40:23
 }
 return
 }
 if(Number.isInteger(cmd)&&cmd>=0&&cmd<=5&&p.bag[cmd]!=null){
 equip(p,cmd);return
 }
 if(e){
 const item=pickup(p,loot,ammo,medical)
 if(item)p.gesture=10
 if(item?.med){
 p.med[supplies[item.i]]++;medical[item.i]=500
 }else if(item?.box){
 const k=houseAmmo[item.i]
 p.rounds[k]=Math.min(maxReserve,p.rounds[k]+ammoAmount)
 ammo[item.i]=500
 }else if(item){
 const w=gear[item.i];loot[item.i]=500
 starterMag(p,w)
 p.bag[p.w]=p.mag
 p.bag[w]=guns[w]?.capacity||0
 if(w===p.w){p.mag=p.bag[w];p.reload=0}
 else equip(p,w)
 }
 }
 if(p.swap)return
 const spec=guns[p.w]
 if(p.reload&&p.w===13&&p.mag&&f&&!p.delay)p.reload=0
 if(p.reload){
 if(!--p.reload){
 if(magSlots(p.w).length){
 const slot=p.exchange
 if(magGun(slot)===p.w&&p.mags[slot]!=null)[p.mag,p.mags[slot]]=[p.mags[slot],p.mag]
 p.exchange=0
 }else{
 const count=Math.min(p.w===13?1:spec.capacity-p.mag,p.rounds[spec.ammo])
 p.mag+=count;p.rounds[spec.ammo]-=count
 if(p.w===13&&p.mag<spec.capacity&&p.rounds[spec.ammo])p.reload=spec.ticks
 }
 p.bag[p.w]=p.mag
 }
 return
 }
 if(r&&spec&&p.mag<spec.capacity){
 p.exchange=bestMag(p)||0
 if(magSlots(p.w).length?p.exchange:p.rounds[spec.ammo])p.reload=spec.ticks
 return
 }
 if((!f&&!(input.hold&&spec?.auto))||p.delay)return
 const gun=p.w>=3
 if(gun){if(!p.mag)return;p.mag--;p.bag[p.w]=p.mag}
 p.delay=(spec?.delay??12)+(p.arm?7:0)
 const targets=[...players.values(),...objects.slice(0,12),...guards.filter(n=>Math.floor(-n.id/10)!==p.id&&dist(n,p)<46)]
 let range=p.w?2.45:1.55,target,zone=2,side=1
 let damage=spec?.damage??[15,40,55][p.w]
 if(spec?.pellets){
 const hits=new Map(),marks=[]
 for(let j=0;j<spec.pellets;j++){
 const radius=spec.spread*Math.sqrt(j/spec.pellets)*(p.aiming?.8:1)
 const hit=trace(p,a+radius*Math.cos(j*2.4),pitch+radius*Math.sin(j*2.4),targets)
 marks.push(...hit.marks)
 if(!j)range=hit.range
 if(!hit.target)continue
 if(!hits.has(hit.target))hits.set(hit.target,{...hit,damage:0})
 hits.get(hit.target).damage+=spec.damage*hit.scale
 }
 for(const hit of hits.values())resolveHit({...hit,marks:marks.splice(0)})
 if(!hits.size)resolveHit({range,zone,side,marks})
 return
 }
 if(gun){
 const hit=trace(p,a,pitch,targets)
 resolveHit({...hit,damage:damage*hit.scale})
 return
 }
 else for(const q of targets){
 if(q===p||q.dead)continue
 const dx=q.x-p.x,dz=q.z-p.z,d=dist(p,q)
 const along=dx*Math.sin(a)+dz*Math.cos(a)
 const lateral=Math.abs(dx*Math.cos(a)-dz*Math.sin(a))
 if(d>range||along<0||lateral>.96||Math.abs(p.y-(q.y||0))>1.25)continue
 const height=q.id?q.y+(q.flat?.38:q.c?.68:1):(q.y||0)+.42
 const line=trace(p,Math.atan2(dx,dz),Math.atan2(eye(p)-height,d),[q])
 if(!line.target)continue
 const aimed=trace(p,a,pitch,[q])
 zone=p.w&&aimed.target?aimed.zone:2;side=aimed.side
 target=q;range=d
 }
 resolveHit({range,target,zone,side,damage})
 function resolveHit({range,target,zone,side,damage,pen,marks}){
 if(target?.guard){
  target.hp-=Math.round(damage*(zone===1?1.8:1))
  if(target.hp<=0)target.dead=competitive?-1:750
 }else if(target?.id){
 hurt(target,Math.round(damage*({1:1.8,2:1,4:.65,8:.7}[zone])),zone,pen)
 target.wounds|=zone
 if(p.w){
 if(gun)target.holes|=zone
 else target.cuts|=zone
 target.bleed=gun?100:160
 target.side=side;target.hitZone=zone
 }
 if(zone===8)target.leg=125
 if(zone===4)target.arm=100
 if(!target.hp){
 release(target);target.dead=75;target.time=target.use=target.reload=0
 }
 }else if(target)target.dead=300
 events.push([p.id,gun,!!target,range,pitch,target?.id||0,zone,p.w,!!target?.dead,side,marks])
 }
 }
 function residents({v,people},intruders){
  const alarm=intruders.length>0
  for(const n of people){
   if(n.dead){
    n.state=5
    if(n.dead>0&&!--n.dead){n.hp=80;n.state=0;n.cool=0}
    continue
   }
   if(n.cool)n.cool--
   if(n.guard&&alarm){
    // Stop on the patrol path so a guard never shortcuts through a wall.
    const candidates=intruders.filter(p=>dist(n,p)<17).sort((a,b)=>dist(n,a)-dist(n,b))
    let seen=false
    for(const p of candidates){
     const a=Math.atan2(p.x-n.x,p.z-n.z),pitch=Math.atan2(eye(n)-p.y-(p.flat?.38:p.c?.72:1.04),dist(n,p))
     if(p.dead||trace(n,a,pitch,candidates).target!==p)continue
     n.a=a;seen=true
     if(n.state!==3&&n.state!==4)n.cool=Math.max(30,n.cool)
     n.state=3
     if(!n.cool){
      n.cool=38;n.state=4
      hurt(p,12,2)
      if(!p.hp){release(p);p.dead=75;p.time=p.use=p.reload=0}
      events.push([n.id,true,true,dist(n,p),pitch,p.id,2,3,!!p.dead,1])
     }
     break
    }
    if(seen)continue
   }
   if(!n.guard&&alarm){
    n.wait=0;n.dir=-1
    // First return to the last reached waypoint when walking outward.
    if(n.state!==2&&n.state!==6&&n.outward)n.index=Math.max(0,n.index-1)
    n.outward=false;n.state=2
    if(walk(n,...n.route[n.index],.133)){
     if(n.index)n.index--
     else n.state=6
    }
    continue
   }
   if(n.wait){n.wait--;n.state=1;continue}
   n.state=0
   if(!walk(n,...n.route[n.index],n.guard?(alarm ? .137 : .069):([1,2].includes(n.role) ? .083 : .048)))continue
   if(n.guard)n.index=(n.index+1)%n.route.length
   else{
    if(n.index===0||n.index===n.route.length-1){
     n.dir=n.index===0?1:-1
     n.wait=n.role===1||n.role===2?32:130
     n.a=v.angle+(n.index?Math.PI:0)
    }
    n.index+=n.dir;n.outward=n.dir===1
   }
  }
 }
 function update(){
 if(result)return
 if(!--refill){stock[0]=[...stockLimit];refill=500}
 for(const home of homes){
  const {v}=home
  const intruders=[...players.values()].filter(p=>{
   const dx=Math.abs(p.x-v.x),dz=Math.abs(p.z-v.z)
   return !clans.get(v.id).out&&p.id!==v.id&&!p.dead&&(v.angle%Math.PI?dx<11&&dz<13:dx<13&&dz<11)
  })
  home.alert=!!intruders.length
  residents(home,intruders)
 }
 resolve()
 for(const [id,d] of drops)if(!--d.ttl)drops.delete(id)
 loot.forEach((v,i)=>{if(v)loot[i]--})
 ammo.forEach((v,i)=>{if(v)ammo[i]--})
 medical.forEach((v,i)=>{if(v)medical[i]--})
 objects.forEach((o,i)=>{
 if(o.dead){if(!--o.dead){o.x=i%6*2-5;o.z=-4;o.y=0}return}
 const bird=i<12
 if(Math.random()<.035)o.a+=Math.random()*3-1.5
 let dx=bird?Math.sin(o.a)*.032:.058+.025*Math.cos(o.a)
 let dz=bird?Math.cos(o.a)*.032:.032*Math.sin(o.a)
 for(const p of players.values()){
 const d=dist(o,p)
 if(p.dead||d>(bird?2.8:1)||p.y-(o.y||0)>.85)continue
 if(bird){o.a=Math.atan2(o.x-p.x,o.z-p.z);dx=Math.sin(o.a)*.12;dz=Math.cos(o.a)*.12}
 else{o.vx=(o.x-p.x)*.42;o.vz=(o.z-p.z)*.42}
 }
 const x=o.x,z=o.z
 move(o,dx+o.vx,dz+o.vz,bird?.23:.43)
 o.vx*=.93;o.vz*=.93
 if(o.x===x||o.z===z){o.a+=1.7;if(!bird){if(o.x===x)o.vx=-.27;if(o.z===z)o.vz=-Math.sign(dz||1)*.22}}
 if(!bird&&o.x>edge-1){o.x=2-edge;o.z=0}
 o.y=elevation(o.x,o.z)
 })
 }
 function snapshot(){
 return {clans:[...clans.values()].map(c=>({...c})),result,stock,refill,homes:homes.map(h=>[h.alert,h.people.map(n=>[Math.round(n.x*100),Math.round(n.z*100),Math.round(n.a*100),n.state])]),players:[...players.values()],drops:Array.from(drops.values(),entry=>entry.data),loot:loot.map(Boolean),ammo:ammo.map(Boolean),medical:medical.map(Boolean),objects:objects.map(o=>[+o.x.toFixed(2),+o.z.toFixed(2),+o.a.toFixed(2),o.dead]),events:events.splice(0)}
 }
 return {tick,update,snapshot,objects,surrender}
}
