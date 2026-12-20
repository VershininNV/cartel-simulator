import {houses,solids,gear,eye,guns,pickup,ammoAmount,maxReserve,supplies} from './world.mjs'
import {Box3,Vector3,Ray} from 'three'
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function spawn(id){
 return {id,x:((id-1)%5-2)*1.6,z:Math.floor((id-1)/5)*2,a:Math.PI,y:0,v:0,c:false,hp:100,w:0,delay:0,dead:0,mag:0,reserve:0,reload:0,leg:0,arm:0,wounds:0,bag:[0,null,null,null,null,null],med:[0,0,0],use:0,time:0,gesture:0}
}
function equip(p,w){
 p.bag[p.w]=p.mag
 p.w=w;p.mag=p.bag[w];p.reload=0;p.gesture=10
}
const overlaps=(p,[x,z,w,d],r)=>Math.abs(p.x-x)<w/2+r&&Math.abs(p.z-z)<d/2+r
function floor(p){
 let top=0
 for(const b of solids)if(b[4]<=p.y+.001&&b[4]>top&&overlaps(p,b,.33))top=b[4]
 return top
}
export function move(p,dx,dz,r=.33){
 for(const axis of ['x','z']){
 const old=p[axis]
 p[axis]+=axis==='x'?dx:dz
 if(Math.abs(p[axis])>48||solids.some(b=>(p.y||0)<b[4]&&(p.y||0)+(p.id?(p.c?1.38:2):.9)>(b[5]||0)&&overlaps(p,b,r)))p[axis]=old
 }
}
const obstacles=solids.map(([x,z,w,d,h,b=0])=>new Box3(new Vector3(x-w/2,b,z-d/2),new Vector3(x+w/2,h,z+d/2)))
const zones=[
 [1,0,1.61,0,.49,.5,.5],[2,0,1.03,0,.65,.68,.44],
 ...[-1,1].flatMap(s=>[[4,s*.41,1,0,.21,.69,.32],[8,s*.17,.35,0,.29,.7,.34]])
]
function trace(p,a,pitch,targets){
 const ray=new Ray(new Vector3(p.x,eye(p),p.z),new Vector3(Math.sin(a),-Math.tan(pitch),Math.cos(a)).normalize())
 const point=new Vector3(),box=new Box3(),up=new Vector3(0,1,0)
 let range=45,target,zone=0
 for(const b of obstacles)if(ray.intersectBox(b,point))range=Math.min(range,point.distanceTo(ray.origin))
 for(const q of targets){
 if(q===p||q.dead||dist(p,q)>range+1)continue
 const local=ray.clone(),scale=q.c?.68:1
 local.origin.sub(new Vector3(q.x,q.y||0,q.z)).applyAxisAngle(up,-q.a)
 local.direction.applyAxisAngle(up,-q.a)
 for(const [part,x,y,z,w,h,d] of q.id?zones:[[0,0,.47,0,.63,.94,.82]]){
 box.min.set(x-w/2,(y-h/2)*scale,z-d/2)
 box.max.set(x+w/2,(y+h/2)*scale,z+d/2)
 if(!local.intersectBox(box,point))continue
 const distance=point.distanceTo(local.origin)
 if(distance<range){range=distance;target=q;zone=part}
 }
 }
 return {range:range*Math.cos(pitch),target,zone}
}
export function createWorld(players){
 const loot=houses.map(()=>0),ammo=houses.map(()=>0),medical=houses.map(()=>0),events=[]
 const objects=Array.from({length:18},(_,i)=>({x:(i%6-2.5)*1.5,z:i<12?-4-i*1.35:3+(i-12)*3,a:i*2.4,dead:0,vx:0,vz:0}))
 function tick(p,input){
 if(p.dead){if(!--p.dead)Object.assign(p,spawn(p.id));return}
 if(p.delay)p.delay--
 if(p.gesture)p.gesture--
 if(p.arm)p.arm--
 if(p.leg)p.leg--
 const {x=0,z=0,a=p.a,pitch=0,c,j,e,f,r}=input
 p.a=a;p.c=!!c
 const base=floor(p)
 if(j&&p.y===base&&!p.c)p.v=7.15
 p.y=Math.max(base,p.y+p.v*.04)
 p.v=p.y>base?p.v-.72:0
 for(const b of solids)if(b[5]&&p.y<b[5]&&overlaps(p,b,.23)){
 const limit=b[5]-(p.c?1.38:2)
 if(p.y>limit&&base<=limit){p.y=limit;p.v=Math.min(p.v,0)}
 }
 const speed=(p.c?.093:.218)*(p.leg?.48:1)/Math.max(1,Math.hypot(x,z))
 move(p,x*speed,z*speed)
 if(p.v<=0&&p.y-floor(p)<.001){p.y=floor(p);p.v=0}
 if(p.time){
 if(!--p.time){
 if(p.use===1)p.hp=Math.min(100,p.hp+45)
 else p.leg=p.arm=p.wounds=0
 p.med[p.use]--;p.use=0
 }
 return
 }
 const cmd=input.cmd
 if(cmd===6||cmd===7){
 const type=cmd-5
 if(p.med[type]&&(type===1?p.hp<100:p.wounds||p.arm||p.leg)){
 p.reload=0;p.use=type;p.time=type===1?40:23
 }
 return
 }
 if(Number.isInteger(cmd)&&cmd>=0&&cmd<=5&&p.bag[cmd]!=null&&p.w!==cmd){
 equip(p,cmd);return
 }
 if(e){
 const item=pickup(p,loot,ammo,medical)
 if(item)p.gesture=10
 if(item?.med){
 p.med[supplies[item.i]]++;medical[item.i]=500
 }else if(item?.box){
 p.reserve=Math.min(maxReserve,p.reserve+ammoAmount)
 ammo[item.i]=500
 }else if(item){
 const w=gear[item.i];loot[item.i]=500
 p.bag[p.w]=p.mag
 p.bag[w]=guns[w]?.capacity||0
 if(w===p.w){p.mag=p.bag[w];p.reload=0}
 else equip(p,w)
 }
 }
 const spec=guns[p.w]
 if(p.reload){
 if(!--p.reload){
 const count=Math.min(spec.capacity-p.mag,p.reserve)
 p.mag+=count;p.reserve-=count;p.bag[p.w]=p.mag
 }
 return
 }
 if(r&&spec&&p.mag<spec.capacity&&p.reserve){p.reload=spec.ticks;return}
 if(!f||p.delay)return
 const gun=p.w>=3
 if(gun){if(!p.mag)return;p.mag--;p.bag[p.w]=p.mag}
 p.delay=(gun?(p.w===4?20:9):12)+(p.arm?7:0)
 const targets=[...players.values(),...objects.slice(0,12)]
 let range=p.w?2.45:1.55,target,zone=2
 if(gun)({range,target,zone}=trace(p,a,pitch,targets))
 else for(const q of targets){
 if(q===p||q.dead)continue
 const dx=q.x-p.x,dz=q.z-p.z,d=dist(p,q)
 const along=dx*Math.sin(a)+dz*Math.cos(a)
 const side=Math.abs(dx*Math.cos(a)-dz*Math.sin(a))
 if(d>range||along<0||side>.96||Math.abs(p.y-(q.y||0))>1.25)continue
 const line=trace(p,Math.atan2(dx,dz),Math.atan2(eye(p)-(q.id?q.y+1:.42),d),[q])
 if(!line.target)continue
 target=q;range=d
 }
 if(target?.id){
 target.hp=Math.max(0,target.hp-Math.round([15,40,55,34,65,41][p.w]*({1:1.8,2:1,4:.65,8:.7}[zone])))
 target.wounds|=zone
 if(zone===8)target.leg=125
 if(zone===4)target.arm=100
 if(!target.hp)target.dead=75
 }else if(target)target.dead=300
 events.push([p.id,gun,!!target,range,pitch,target?.id||0,zone])
 }
 function update(){
 loot.forEach((v,i)=>{if(v)loot[i]--})
 ammo.forEach((v,i)=>{if(v)ammo[i]--})
 medical.forEach((v,i)=>{if(v)medical[i]--})
 objects.forEach((o,i)=>{
 if(o.dead){if(!--o.dead){o.x=i%6*2-5;o.z=-4}return}
 const bird=i<12
 if(Math.random()<.035)o.a+=Math.random()*3-1.5
 let dx=bird?Math.sin(o.a)*.032:.058+.025*Math.cos(o.a)
 let dz=bird?Math.cos(o.a)*.032:.032*Math.sin(o.a)
 for(const p of players.values()){
 const d=dist(o,p)
 if(p.dead||d>(bird?2.8:1)||p.y>.85)continue
 if(bird){o.a=Math.atan2(o.x-p.x,o.z-p.z);dx=Math.sin(o.a)*.12;dz=Math.cos(o.a)*.12}
 else{o.vx=(o.x-p.x)*.42;o.vz=(o.z-p.z)*.42}
 }
 const x=o.x,z=o.z
 move(o,dx+o.vx,dz+o.vz,bird?.23:.43)
 o.vx*=.93;o.vz*=.93
 if(o.x===x||o.z===z){o.a+=1.7;if(!bird){if(o.x===x)o.vx=-.27;if(o.z===z)o.vz=-Math.sign(dz||1)*.22}}
 if(!bird&&o.x>47){o.x=-46;o.z=0}
 })
 }
 function snapshot(){
 return {players:[...players.values()],loot:loot.map(Boolean),ammo:ammo.map(Boolean),medical:medical.map(Boolean),objects:objects.map(o=>[+o.x.toFixed(2),+o.z.toFixed(2),+o.a.toFixed(2),o.dead]),events:events.splice(0)}
 }
 return {tick,update,snapshot,objects}
}
