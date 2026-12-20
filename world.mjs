export const houses=[[-11,-10],[12,-12],[16,10],[-24,9],[-30,-14],[31,-8],[9,-32],[-15,28],[30,25]]
export const gear=[1,2,2,3,1,3,4,3,1]
export const guns={3:{capacity:12,ticks:35},4:{capacity:8,ticks:50}}
export const ammoAmount=12,maxReserve=72
export function pickup(p,loot,ammo){
 let best=2,result
 houses.forEach(([x,z],i)=>{
 const d=Math.hypot(p.x-x,p.z-z+1.6)
 if(!loot[i]&&d<best){best=d;result={i,box:false}}
 const b=Math.hypot(p.x-x-1.08,p.z-z+1.6)
 if(!ammo[i]&&p.reserve<maxReserve&&b<best){best=b;result={i,box:true}}
 })
 return result
}
export const names=['Кулаки','Нож','Мачете','Пистолет','Карабин']
export const indoors=p=>houses.some(([x,z])=>Math.abs(p.x-x)<4&&Math.abs(p.z-z)<3.35)
export const eye=p=>p.y+(p.c?1.13:1.72)
export const solids=[]
for(const [x,z] of houses){
 solids.push([x,z-2.9,8,.2,4],[x,z-1.6,2.7,.8,.94],[x+2.42,z+4.85,2.46,.8,1.58],[x-2.14,z+4.95,.85,.85,.6])
 for(const s of [-1,1])solids.push([x+s*3.9,z,.2,6,4],[x+s*2.52,z+2.9,2.96,.2,4],[x+s*3.35,z+4.26,.14,.14,2.8],[x+s*3.27,z,1,3,1.8])
}
for(const x of [-5,5])for(const z of [-6,7,-24,25])solids.push([x,z,.2,.2,5.7])
let seed=712
function random(){seed=seed*16807%2147483647;return seed/2147483647}
export const cacti=Array.from({length:110},()=>[random()*112-56,random()*112-56,.55+random()])
for(const [x,z,s] of cacti){
 if(Math.min(Math.abs(x),Math.abs(z))<4.2||houses.some(([u,v])=>Math.abs(x-u)<5&&Math.abs(z-v)<5.6))continue
 solids.push([x,z,.52*s,.52*s,3.2*s])
}
