import {houses,solids,gear,eye,guns,pickup,ammoAmount,maxReserve} from './world.mjs'
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function spawn(id){
 return {id,x:((id-1)%5-2)*1.6,z:Math.floor((id-1)/5)*2,a:Math.PI,y:0,v:0,c:false,hp:100,w:0,delay:0,dead:0,mag:0,reserve:0,reload:0}
}
export function move(p,dx,dz,r=.33){
 for(const axis of ['x','z']){
 const old=p[axis]
 p[axis]+=axis==='x'?dx:dz
 if(Math.abs(p[axis])>48||solids.some(([x,z,w,d,h])=>(p.y||0)<h&&Math.abs(p.x-x)<w/2+r&&Math.abs(p.z-z)<d/2+r))p[axis]=old
 }
}
function blocked(a,b){
 const length=dist(a,b)
 for(let i=1;i<length*8;i++){
 const t=i/(length*8),x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
 if(solids.some(([u,v,w,d,h])=>h>=2&&Math.abs(x-u)<=w/2&&Math.abs(z-v)<=d/2))return true
 }
 return false
}
export function createWorld(players){
 const loot=houses.map(()=>0),ammo=houses.map(()=>0),events=[]
 const objects=Array.from({length:18},(_,i)=>({x:(i%6-2.5)*1.5,z:i<12?-4-i*1.35:3+(i-12)*3,a:i*2.4,dead:0,vx:0,vz:0}))
 function tick(p,input){
 if(p.dead){if(!--p.dead)Object.assign(p,spawn(p.id));return}
 if(p.delay)p.delay--
 const {x=0,z=0,a=p.a,pitch=0,c,j,e,f,r}=input
 p.a=a;p.c=!!c
 if(j&&!p.y&&!p.c)p.v=6.7
 p.y=Math.max(0,p.y+p.v*.04);p.v=p.y?p.v-.72:0
 const speed=(p.c?.093:.218)/Math.max(1,Math.hypot(x,z))
 move(p,x*speed,z*speed)
 if(p.y>.52&&houses.some(([u,v])=>Math.abs(p.x-u)<1.4&&Math.abs(p.z-v-3.5)<1.1)){p.y=.52;p.v=Math.min(p.v,0)}
 if(e){
 const item=pickup(p,loot,ammo)
 if(item?.box){
 p.reserve=Math.min(maxReserve,p.reserve+ammoAmount)
 ammo[item.i]=500
 }else if(item){
 p.w=gear[item.i];loot[item.i]=500
 p.mag=guns[p.w]?.capacity||0
 p.reload=0
 }
 }
 const spec=guns[p.w]
 if(p.reload){
 if(!--p.reload){
 const count=Math.min(spec.capacity-p.mag,p.reserve)
 p.mag+=count;p.reserve-=count
 }
 return
 }
 if(r&&spec&&p.mag<spec.capacity&&p.reserve){p.reload=spec.ticks;return}
 if(!f||p.delay)return
 const gun=p.w>=3
 if(gun){if(!p.mag)return;p.mag--}
 p.delay=gun?(p.w===4?20:9):12
 let range=gun?45:p.w?2.45:1.55,target
 for(const q of [...players.values(),...objects.slice(0,12)]){
 if(q===p||q.dead)continue
 const dx=q.x-p.x,dz=q.z-p.z,d=dist(p,q)
 const along=dx*Math.sin(a)+dz*Math.cos(a)
 const side=Math.abs(dx*Math.cos(a)-dz*Math.sin(a))
 const y=eye(p)-along*Math.tan(pitch)
 if(d>range||along<0||side>(gun?.5+d*.012:.96))continue
 if(gun&&(y<(q.y||0)-.16||y>(q.id?q.y+(q.c?1.5:2.2):1)))continue
 if(blocked(p,q))continue
 target=q;range=d
 }
 if(target?.id){
 target.hp=Math.max(0,target.hp-[15,40,55,34,65][p.w])
 if(!target.hp)target.dead=75
 }else if(target)target.dead=300
 events.push([p.id,gun,!!target,range,pitch])
 }
 function update(){
 loot.forEach((v,i)=>{if(v)loot[i]--})
 ammo.forEach((v,i)=>{if(v)ammo[i]--})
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
 return {players:[...players.values()],loot:loot.map(Boolean),ammo:ammo.map(Boolean),objects:objects.map(o=>o.dead?null:[+o.x.toFixed(2),+o.z.toFixed(2),+o.a.toFixed(2)]),events:events.splice(0)}
 }
 return {tick,update,snapshot,objects}
}
