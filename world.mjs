export const houses=[[-11,-10],[12,-12],[16,10],[-24,9],[-30,-14],[31,-8],[9,-32],[-15,28],[30,25]]
export const gear=[1,2,4,3,1,3,4,5,1]
export const guns={3:{capacity:6,ticks:35},4:{capacity:8,ticks:50},5:{capacity:20,ticks:55}}
export const treatment=['','Аптечка','Бинт']
export const supplies=[2,1,2,1,2,1,2,1,2]
export const ammoAmount=12,maxReserve=72
export function withinReach(p,d){
 if(Math.hypot(p.x-d.x,p.z-d.z)>2||Math.abs(p.y-d.y)>1.3)return false
 for(let i=1;i<16;i++){
 const x=p.x+(d.x-p.x)*i/16,z=p.z+(d.z-p.z)*i/16
 if(solids.some(([u,v,w,h,top,base=0])=>top>p.y+1.35&&base<p.y+1.35&&Math.abs(x-u)<w/2&&Math.abs(z-v)<h/2))return false
 }
 return true
}
export function pickup(p,loot,ammo,medical=[]){
 if(p.y>1.3)return
 let best=2,result
 houses.forEach(([x,z],i)=>{
 const d=Math.hypot(p.x-x,p.z-z+1.6)
 if(!loot[i]&&d<best){best=d;result={i,box:false}}
 const b=Math.hypot(p.x-x-1.08,p.z-z+1.6)
 if(!ammo[i]&&p.reserve<maxReserve&&b<best){best=b;result={i,box:true}}
 const m=Math.hypot(p.x-x+1.08,p.z-z+1.6)
 if(!medical[i]&&m<best){best=m;result={i,med:supplies[i]}}
 })
 return result
}
export const names=['Кулаки','Нож «Звезда»','Мачете','Револьвер','АКСУ','Золотой АК']
export const indoors=p=>p.y<2.8&&houses.some(([x,z])=>Math.abs(p.x-x)<4&&Math.abs(p.z-z)<3.35)
export const eye=p=>p.y+(p.c?1.13:1.72)
export const solids=[]
for(const [i,[x,z]] of houses.entries()){
 if(i%2)solids.push([x+2,z,1.52,1.52,5.9,4.1])
 solids.push([x,z-2.9,8,.2,4],[x,z-1.6,2.7,.8,.94],[x+2.5,z+4.85,.78,.78,.79],[x+1.65,z+4.85,.78,.78,1.58],[x-2.14,z+4.95,.85,.85,.6])
 solids.push([x,z,8.6,6.6,4.2,3.88],[x,z+3.68,6.86,1.36,2.96,2.67],[x,z+2.9,2.08,.2,3.9,2.7])
 for(const s of [-1,1])solids.push([x+s*3.9,z,.2,6,4],[x+s*2.52,z+2.9,2.96,.2,4],[x+s*3.35,z+4.26,.14,.14,2.8],[x+s*3.27,z,1,3,1.8])
}
for(const x of [-5,5])for(const z of [-6,7,-24,25])solids.push([x,z,.2,.2,5.7])
let seed=712
function random(){seed=seed*16807%2147483647;return seed/2147483647}
export const cacti=Array.from({length:110},()=>[random()*112-56,random()*112-56,.55+random()])
export const edge=96
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
function hill(x,z){
 const a=Math.abs(x),b=Math.abs(z)
 return smooth((Math.max(a,b)-48)/26)*smooth((Math.min(a,b)-5)/17)*
 (5+2.6*Math.sin(x*.105+z*.06)+1.8*Math.cos(z*.16-x*.04)+.55*Math.sin(x*.32)*Math.cos(z*.28))
}
// Match the diagonal of each two-metre terrain cell.
export function elevation(x,z){
 const u=Math.floor(x/2)*2,v=Math.floor(z/2)*2,a=(x-u)/2,b=(z-v)/2
 if(a+b<=1)return hill(u,v)*(1-a-b)+hill(u+2,v)*a+hill(u,v+2)*b
 return hill(u+2,v+2)*(a+b-1)+hill(u+2,v)*(1-b)+hill(u,v+2)*(1-a)
}
for(let i=0;i<320;i++){
 const x=random()*202-101,z=random()*202-101
 if(Math.max(Math.abs(x),Math.abs(z))>55)cacti.push([x,z,.5+random()*1.25])
}
export const rocks=[]
for(let i=0;i<180;i++){
 const x=random()*192-96,z=random()*192-96
 if(Math.max(Math.abs(x),Math.abs(z))<50||Math.min(Math.abs(x),Math.abs(z))<6)continue
 const w=1.1+random()*3,d=w*(.65+random()*.45),h=w*(.36+random()*.38),y=elevation(x,z)
 rocks.push([x,z,w,d,h,y])
 solids.push([x,z,w*.76,d*.76,y+h*.91,Math.max(0,y-1.6)])
}
for(const [x,z,s] of cacti){
 if(Math.min(Math.abs(x),Math.abs(z))<4.2||houses.some(([u,v])=>Math.abs(x-u)<5&&Math.abs(z-v)<5.6))continue
 solids.push([x,z,.52*s,.52*s,elevation(x,z)+3.2*s,Math.max(0,elevation(x,z)-.4)])
}
