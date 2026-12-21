export const houses=[[-11,-10],[12,-12],[16,10],[-24,9],[-30,-14],[31,-8],[9,-32],[-15,28],[30,25]]
export const gear=[1,2,4,3,1,3,4,5,1]
export const guns={
 3:{capacity:6,ticks:35,damage:34,delay:9},
 4:{capacity:8,ticks:50,damage:65,delay:3,auto:true},
 5:{capacity:20,ticks:55,damage:41,delay:4,auto:true},
 11:{capacity:7,ticks:33,damage:37,delay:6},
 12:{capacity:25,ticks:42,damage:19,delay:2,auto:true},
 13:{capacity:6,ticks:19,damage:13,delay:21,pellets:8,spread:.055},
 14:{capacity:2,ticks:53,damage:14,delay:7,pellets:9,spread:.105},
 15:{capacity:10,ticks:62,damage:83,delay:15}
}
export const weaponIds=[1,2,...Object.keys(guns).map(Number)]
export const isWeapon=k=>weaponIds.includes(k)
export const treatment=['','Аптечка','Бинт']
export const supplies=[2,1,2,1,2,1,2,1,2]
export const ammoAmount=12,maxReserve=72
// Inventory IDs 8 and 16–21 are loose rounds. 22–26 and 27–31 are spare slots.
export const calibers={8:'.357 Magnum',16:'5,45×39',17:'7,62×39',18:'.45 ACP',19:'9×19',20:'12 кал.',21:'7,62×54R'}
export const magWeapons=[4,5,11,12,15]
export const magGun=k=>k>=22&&k<=31?magWeapons[(k-22)%5]:undefined
export function magSlots(w){
 const i=magWeapons.indexOf(w)
 return i<0?[]:[22+i,27+i]
}
// Balance masses in grams. bag[w] already includes the loaded round count.
const weaponMass={1:240,2:720,3:950,4:2750,5:3850,11:1120,12:2050,13:3500,14:2350,15:4500}
const ammoMass={8:16,16:11,17:17,18:21,19:12,20:44,21:23}
export function loadout(p){
 let grams=p.med[1]*650+p.med[2]*110+(p.protection[0]?1450:0)+(p.protection[1]?8500:0)
 for(const w of weaponIds)if(p.bag[w]!=null){
  grams+=weaponMass[w]
  if(guns[w])grams+=p.bag[w]*ammoMass[guns[w].ammo]
 }
 for(const k in p.rounds)grams+=p.rounds[k]*ammoMass[k]
 for(const k in p.mags)grams+=180+p.mags[k]*ammoMass[guns[magGun(Number(k))].ammo]
 const kg=grams/1000
 return {kg,mobility:1-Math.min(.38,kg*.009)}
}

export function footSurface(p){
 for(const [x,z,w,d,h,,kind] of solids){
  if(Math.abs(p.y-h)<.025&&Math.abs(p.x-x)<w/2+.33&&Math.abs(p.z-z)<d/2+.33)
   return kind==='wood'||kind==='water'?kind:'stone'
 }
 if(indoors(p))return 'tile'
 return Math.min(Math.abs(p.x),Math.abs(p.z))<4&&Math.max(Math.abs(p.x),Math.abs(p.z))<107?'road':'sand'
}
export const freeMag=(p,w)=>magSlots(w).find(k=>p.mags[k]==null)
export const bestMag=p=>magSlots(p.w).filter(k=>p.mags[k]>p.mag).sort((a,b)=>p.mags[b]-p.mags[a])[0]
export const houseAmmo=[18,19,16,8,20,8,16,17,21]
// Game balance values: ammo ID, full damage range, minimum multiplier, penetration.
for(const [w,ammo,near,minimum,pen] of [
 [3,8,9,.49,.18],[4,16,15,.53,.62],[5,17,19,.61,.74],
 [11,18,8,.38,.15],[12,19,6,.29,.12],[13,20,5,.12,.08],
 [14,20,3,.08,.05],[15,21,36,.69,.94]
])Object.assign(guns[w],{ammo,near,minimum,pen})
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
 if(!ammo[i]&&p.rounds[houseAmmo[i]]<maxReserve&&b<best){best=b;result={i,box:true}}
 const m=Math.hypot(p.x-x+1.08,p.z-z+1.6)
 if(!medical[i]&&m<best){best=m;result={i,med:supplies[i]}}
 })
 return result
}
export const names=['Кулаки','Нож «Звезда»','Мачете','Револьвер','АКСУ','Золотой АК',,,,,,'Colt M1911','Micro Uzi','Remington 870','Обрез','СВД']
export const stockLimit=[0,1,1,1,1,1,3,4,72,1,1,1,1,1,1,1,72,72,72,72,72,72,2,2,2,2,2]
export const depot=[7,6]
export const captureRadius=2.8,captureTicks=250
export function inZone(p,v){
 const [x,z]=v.point(0,6.6)
 return !p.dead&&p.y<1.6&&Math.hypot(p.x-x,p.z-z)<=captureRadius
}
export function station(p){
 if(p.dead||p.y>1.3)return null
 if(Math.hypot(p.x-depot[0],p.z-depot[1])<2.25)return 0
 const v=villas.find(v=>(v.owner??v.id)===p.id&&inArmory(p,v))
 if(v)return v.id
 return null
}
function inArmory(p,v){
 const [x,z]=v.point(-8.5,2.5)
 return Math.abs(p.x-x)<2.4&&Math.abs(p.z-z)<2.4
}
export const indoors=p=>p.y<2.8&&(villas.some(v=>inArmory(p,v))||villas.some(v=>{const [x,z]=v.point(0,-5.5);return Math.abs(p.x-x)<(v.angle%Math.PI?3.5:8)&&Math.abs(p.z-z)<(v.angle%Math.PI?8:3.5)})||houses.some(([x,z])=>Math.abs(p.x-x)<4&&Math.abs(p.z-z)<3.35))
// Shared YXZ body transform, including the offset from feet to crawl centre.
export function posture(p){
 const flat=p.flat||0,duck=p.duck??(p.c?1:0)
 const scale=1-.32*duck,x=1.46*flat,z=.29*(p.lean||0)
 const back=.87*Math.sin(x),lift=.29*flat
 const s=Math.sin(p.a),c=Math.cos(p.a)
 const head=1.72*scale,forward=head*Math.cos(z)*Math.sin(x)-back,right=head*Math.sin(z)
 return {scale,x,z,lift,dx:-back*s,dz:-back*c,
  ex:forward*s-right*c,ez:forward*c+right*s,ey:lift+head*Math.cos(z)*Math.cos(x)}
}
export const eye=p=>p.y+posture(p).ey
export const solids=[[...depot,1.2,3,.94]]
for(const [i,[x,z]] of houses.entries()){
 if(i%2)solids.push([x+2,z,1.52,1.52,5.9,4.1])
 solids.push([x,z-2.9,8,.2,4,0,'plaster'],[x,z-1.6,2.7,.8,.94,0,'wood'],[x+2.5,z+4.85,.78,.78,.79,0,'wood'],[x+1.65,z+4.85,.78,.78,1.58,0,'wood'],[x-2.14,z+4.95,.85,.85,.6,0,'wood'])
 solids.push([x,z,8.6,6.6,4.2,3.88],[x,z+3.68,6.86,1.36,2.96,2.67],[x,z+2.9,2.08,.2,3.9,2.7])
 for(const s of [-1,1])solids.push([x+s*3.9,z,.2,6,4,0,'plaster'],[x+s*2.52,z+2.9,2.96,.2,4,0,'plaster'],[x+s*3.35,z+4.26,.14,.14,2.8,0,'wood'],[x+s*3.27,z,1,3,1.8,0,'wood'])
}
for(const x of [-5,5])for(const z of [-6,7,-24,25])solids.push([x,z,.2,.2,5.7])
let seed=712
function random(){seed=seed*16807%2147483647;return seed/2147483647}
export const cacti=Array.from({length:110},()=>[random()*112-56,random()*112-56,.55+random()])
export const edge=96
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
export const villas=[]
export const onLot=(x,z,r=0)=>villas.some(v=>Math.max(Math.abs(x-v.x),Math.abs(z-v.z))<=14+r)
function hill(x,z){
 if(onLot(x,z,1))return 0
 const a=Math.abs(x),b=Math.abs(z)
 let slope=1
 for(const v of villas)slope=Math.min(slope,smooth((Math.max(Math.abs(x-v.x),Math.abs(z-v.z))-15)/11))
 return slope*smooth((Math.max(a,b)-48)/26)*smooth((Math.min(a,b)-5)/17)*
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
const rawRocks=[]
export const rocks=[]
for(let i=0;i<180;i++){
 const x=random()*192-96,z=random()*192-96
 if(Math.max(Math.abs(x),Math.abs(z))<50||Math.min(Math.abs(x),Math.abs(z))<6)continue
 const w=1.1+random()*3,d=w*(.65+random()*.45),h=w*(.36+random()*.38),y=elevation(x,z)
 rawRocks.push([x,z,w,d,h])
}
const townSize=solids.length
const sites=[[-22,-76],[22,-76],[65,-54],[78,-17],[65,54],[22,76],[-22,76],[-65,54],[-78,17],[-65,-54]]
export function configure(ids){
 solids.length=townSize;rocks.length=0;villas.length=0
 ids.forEach((id,i)=>{
  const site=Math.floor(i*10/ids.length),[x,z]=sites[site]
  const angle=Math.abs(x)>Math.abs(z)?-Math.sign(x)*Math.PI/2:z>0?Math.PI:0
  const dx=Math.round(Math.sin(angle)),dz=Math.round(Math.cos(angle))
  const point=(u,v)=>[x+u*dz+v*dx,z+v*dz-u*dx]
  const parts=[]
  function add(u,v,w,d,h,kind,b=0,solid=true){
   const [a,c]=point(u,v),W=dx?d:w,D=dx?w:d
   parts.push([a,c,W,D,h,kind,b])
   if(solid)solids.push([a,c,W,D,h+b,b,kind])
  }
  villas.push({id,owner:id,x,z,site,point,angle,parts})
  add(0,-11,26,.36,2.2,'wall')
  for(const s of [-1,1]){
   add(s*13,0,.36,22,2.2,'wall')
   add(s*7.5,11,11,.36,2.2,'wall')
   add(s*2.2,11,.55,.65,3.2,'wall')
   add(s*11.4,9.4,3,3,3.5,'wall')
   add(s*11.4,9.4,3.4,3.4,.28,'roof',3.5)
   add(s*8,-5.5,.28,7,4,'wall')
   add(s*4.55,-2,6.9,.26,4,'wall')
   for(const [v,l] of [[-7,4],[-2.7,1.4]])add(s*3,v,.2,l,4,'wall')
   for(const u of [2,5,7.8])add(s*u,-.25,.25,.25,3,'wood')
   add(s*5,-1,1.2,.3,1.4,'accent',1,false)
   add(s*5,-1.84,1.7,.1,1.4,'wood',1,false)
  }
  add(0,-9,16,.3,4,'wall')
  add(0,-2,2.2,.26,1.35,'wall',2.65)
  add(0,-5.5,16.7,7.7,.4,'roof',4)
  add(0,-1,16.5,2.1,.2,'accent',3)
  add(0,11,5,.7,.25,'roof',3.2)
  add(0,3,3,3,.52,'wall');add(0,3,2.7,2.7,.04,'water',.52)
  add(0,3,.42,.42,1.4,'wall')
  add(-8.5,0,5,.22,3,'wall')
  for(const s of [-1,1]){
   add(-8.5+s*2.39,2.5,.22,5,3,'wall')
   add(-8.5+s*1.75,5,1.5,.22,3,'wall')
  }
  add(-8.5,5,2,.22,.65,'wall',2.35)
  add(-8.5,2.5,5.4,5.4,.28,'roof',3)
  add(-8.5,.64,4.2,.88,.92,'wood')
  add(-5.5,-7,3,1.6,.6,'wood');add(5.5,-7,3,1,.95,'wood')
 })
 for(const [x,z,w,d,h] of rawRocks){
  if(onLot(x,z,3))continue
  const y=elevation(x,z)
  rocks.push([x,z,w,d,h,y])
  solids.push([x,z,w*.76,d*.76,y+h*.91,Math.max(0,y-1.6)])
 }
 for(const [x,z,s] of cacti){
 if(onLot(x,z))continue
 if(Math.min(Math.abs(x),Math.abs(z))<4.2||houses.some(([u,v])=>Math.abs(x-u)<5&&Math.abs(z-v)<5.6))continue
 solids.push([x,z,.52*s,.52*s,elevation(x,z)+3.2*s,Math.max(0,elevation(x,z)-.4)])
}
}
configure([])
