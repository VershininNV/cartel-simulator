import assert from 'node:assert/strict'
import {createWorld,spawn} from './simulation.mjs'
import {eye,posture,loadout,footSurface} from './world.mjs'
{
 const p={...spawn(1),x:0,z:0,w:4,mag:6}
 p.bag[4]=6
 const sim=createWorld(new Map([[1,p]]))
 sim.tick(p,{run:true,z:-1})
 const distance=-p.z,cost=100-p.stamina
 p.protection=[100,100];p.med[1]=2;p.mags[22]=0;p.rounds[16]=10
 const weight=loadout(p).kg
 p.mags[22]++;p.rounds[16]--
 assert.equal(loadout(p).kg,weight)
 p.z=0;p.stamina=100
 sim.tick(p,{run:true,z:-1})
 assert.ok(-p.z<distance&&100-p.stamina>cost)
 sim.tick(p,{run:true,ads:true,z:-1})
 assert.ok(!p.sprint&&!p.steady)
 sim.tick(p,{run:true,ads:true})
 assert.ok(p.steady)
 for(let i=0;i<125;i++)sim.tick(p,{run:true,ads:true})
 assert.ok(!p.steady&&p.exhausted&&p.stamina===0)
 sim.tick(p,{j:true})
 assert.equal(p.v,0)
 for(let i=0;i<90;i++)sim.tick(p,{})
 assert.ok(!p.exhausted&&p.stamina>25)
 const rested=p.stamina
 sim.tick(p,{j:true})
 assert.equal(p.stamina,rested-12)
 const [x,z]=houses[0]
 for(const [a,b,y,kind] of [[0,0,0,'road'],[6,6,0,'sand'],[x,z,0,'tile'],[x,z,4.2,'stone'],[x+2.5,z+4.85,.79,'wood']])
  assert.equal(footSurface({x:a,z:b,y}),kind)
 console.log('OK: stamina, breath control, exhaustion, mobility, magazine mass, foot surfaces')
}
{
 const p={...spawn(1),x:0,z:0},q={...spawn(2),x:0,z:-5,a:0}
 const sim=createWorld(new Map([[1,p],[2,q]]))
 sim.tick(p,{run:true,z:-1})
 assert.ok(p.sprint&&p.z<-.3)
 sim.tick(p,{c:true,run:true,z:-1})
 assert.ok(!p.sprint&&eye(p)>1.13&&eye(p)<1.72)
 for(let i=0;i<15;i++)sim.tick(q,{prone:true})
 assert.ok(eye(q)<.5&&posture(q).ez>.7)
 Object.assign(p,{w:3,mag:6})
 sim.tick(p,{f:true})
 assert.equal(q.hp,100)
 p.delay=0
 sim.tick(p,{f:true,pitch:Math.atan2(eye(p)-eye(q),p.z-q.z-posture(q).ez)})
 assert.ok(q.hp<100)
 for(let i=0;i<6;i++)sim.tick(p,{lean:1})
 assert.ok(posture(p).ex>.45)
 solids.push([.63,p.z,.25,2,2])
 sim.tick(p,{lean:1})
 assert.ok(posture(p).ex<.34)
 solids.pop()
 console.log('OK: sprint, crouch transition, prone hitboxes, leaning near wall')
}
import {edge,elevation,rocks,houses,gear,indoors,guns,magSlots,houseAmmo,solids} from './world.mjs'
{
 const shooter={...spawn(1),x:0,z:0,w:15,mag:5}
 const size=solids.length
 solids.push([0,-2,3,.6,3,0,'wood'],[0,-4,3,.4,3,0,'wall'])
 const sim=createWorld(new Map([[1,shooter]]))
 sim.tick(shooter,{cmd:800})
 assert.equal(sim.snapshot().players[0].inspect,75)
 sim.tick(shooter,{ads:true})
 assert.equal(shooter.inspect,0)
 sim.tick(shooter,{cmd:800})
 sim.tick(shooter,{a:Math.PI,f:true})
 assert.equal(shooter.inspect,0)
 const [wood,wall]=sim.snapshot().events[0][10]
 assert.deepEqual(wood.slice(2),[-1700,3,'wood'])
 assert.deepEqual(wall.slice(2),[-3800,3,'wall'])
 Object.assign(shooter,{delay:0,w:14,mag:2})
 sim.tick(shooter,{a:Math.PI,f:true})
 const pelletHits=sim.snapshot().events[0][10]
 assert.equal(pelletHits.length,guns[14].pellets)
 assert.ok(pelletHits.every(hit=>hit[4]==='wood'))
 Object.assign(shooter,{delay:0,w:11,mag:3})
 sim.tick(shooter,{a:0,pitch:1,f:true})
 const ground=sim.snapshot().events[0][10][0]
 assert.equal(ground[4],'sand')
 assert.ok(Math.abs(ground[1])<=2)
 sim.tick(shooter,{cmd:800})
 for(let i=0;i<75;i++)sim.tick(shooter,{})
 assert.equal(shooter.inspect,0)
 solids.length=size
}
console.log('OK: inspection, cancellation, cover impact positions, shotgun pattern and terrain')
{
 const shooter={...spawn(1),w:5,mag:20,x:0,z:1}
 const p={...spawn(2),w:11,mag:1,x:0,z:0,mags:{24:0,29:2}}
 p.bag[11]=1;p.rounds[19]=10
 const sim=createWorld(new Map([[1,shooter],[2,p]]))
 function run(cmd,ticks=0){
  sim.tick(p,{cmd})
  for(let i=0;i<ticks;i++)sim.tick(p,{})
 }
 run(524,4)
 assert.equal(p.mags[24],0);assert.equal(p.rounds[19],10)
 p.rounds[18]=7
 run(524,12);run(500)
 assert.equal(p.mags[24],3);assert.equal(p.rounds[18],4)
 run(624,4);run(500)
 assert.equal(p.mags[24],2);assert.equal(p.rounds[18],5)
 run(524,20)
 run(729,33)
 assert.equal(p.mag,2);assert.equal(p.mags[29],1)
 sim.tick(p,{r:true});run(undefined,33)
 assert.equal(p.mag,7);assert.equal(p.mags[24],2)
 run(224)
 let drop=sim.snapshot().drops[0]
 assert.deepEqual(drop.items,[[24,2]])
 sim.tick(p,{transfer:{take:drop.id,slot:24}})
 assert.equal(p.mags[24],2)
 for(let i=0;i<6;i++)sim.tick(shooter,{hold:true,a:Math.PI})
 assert.ok(p.dead)
 drop=sim.snapshot().drops.find(d=>d.pack)
 assert.deepEqual(drop.items,[[11,7],[19,10],[24,2],[29,1]])
 sim.tick(shooter,{transfer:{take:drop.id,slot:0}})
 assert.deepEqual(shooter.mags,{24:2,29:1})
 assert.equal(shooter.rounds[19],10)
}
{
 function loss(w,distance,armor=false,barriers=[]){
  const shooter={...spawn(1),x:0,z:distance,w,mag:1}
  const victim={...spawn(2),x:0,z:0,worn:[false,armor],protection:[0,100]}
  const size=solids.length
  for(const [z,depth,kind] of barriers)solids.push([0,z,2,depth,3,0,kind])
  const sim=createWorld(new Map([[1,shooter],[2,victim]]))
  sim.tick(shooter,{a:Math.PI,pitch:Math.atan2(.72,distance),f:true})
  solids.length=size
  return 100-victim.hp
 }
 const wood=[2,.78,'wood'],wall=[2,.2,'plaster']
 assert.equal(loss(11,5,false,[wood]),0)
 assert.equal(loss(15,5,false,[[2,.25,'wall']]),0)
 assert.equal(loss(15,5,false,[wall,[3,.2,'plaster']]),0)
 assert.ok(loss(15,5,false,[wall])>0)
 assert.ok(loss(5,5,false,[wood])>0&&loss(5,5,false,[wood])<loss(5,5))
 assert.ok(loss(5,5,true,[wood])<loss(5,5,false,[wood]))
 assert.ok(loss(15,5,true)/loss(15,5)>loss(11,5,true)/loss(11,5))
 assert.ok(loss(11,35)>0&&loss(11,35)<loss(11,5))
}
console.log('OK: caliber isolation, packing, swaps, loot conservation, armor, cover and range')
for(const w of [11,12,13,14,15]){
 const a={...spawn(1),w,mag:1,x:0,z:0}
 a.bag[w]=1
 const [slot]=magSlots(w)
 if(slot)a.mags[slot]=Math.min(12,guns[w].capacity)
 else a.rounds[guns[w].ammo]=12
 const sim=createWorld(new Map([[1,a]]))
 sim.tick(a,{f:true})
 assert.equal(a.mag,0)
 assert.equal(sim.snapshot().events[0][7],w)
 sim.tick(a,{r:true})
 for(let i=0;i<guns[w].ticks;i++)sim.tick(a,{})
 assert.equal(a.mag,w===13?1:Math.min(guns[w].capacity,12))
 if(w===13){
  sim.tick(a,{f:true});assert.equal(a.reload,0);assert.equal(a.mag,0)
 }
 sim.tick(a,{hold:true})
 if(w===12)assert.equal(a.mag,11)
 const left=a.mag
 sim.tick(a,{cmd:200+w})
 const loot=sim.snapshot().drops[0]
 assert.deepEqual(loot.items,[[w,left]])
 sim.tick(a,{transfer:{take:loot.id,slot:w}})
 assert.equal(a.bag[w],left)
}
console.log('OK: five new weapons, partial reload, interruptible pump, automatic Uzi, dropped magazines')
const p=spawn(1),q=spawn(2),world=createWorld(new Map([[1,p],[2,q]]))
for(const [i,[x,z]] of houses.entries()){
 Object.assign(p,{x,z:z+5,w:0})
 for(let n=0;n<24;n++)world.tick(p,{z:-1})
 assert.ok(indoors(p))
 world.tick(p,{e:true})
 assert.equal(p.w,gear[i])
 for(let n=0;n<25;n++)world.tick(p,{x:1})
 assert.ok(p.x<x+3)
}
Object.assign(p,spawn(1))
world.tick(p,{j:true})
assert.ok(p.y>0)
for(let n=0;n<30;n++)world.tick(p,{})
assert.equal(p.y,0)
world.tick(p,{c:true,j:true})
assert.equal(p.y,0)
assert.ok(p.c)
Object.assign(p,{x:-11,z:-10,w:4,mag:8})
Object.assign(q,{x:-11,z:-15})
world.tick(p,{f:true,a:Math.PI})
assert.equal(q.hp,100)
Object.assign(q,{z:-8})
for(let n=0;n<2;n++){p.delay=0;world.tick(p,{f:true,a:0})}
assert.equal(q.hp,0)
for(let n=0;n<75;n++)world.tick(q,{})
assert.equal(q.hp,100)
const bird=world.objects[0]
Object.assign(bird,{x:-11,z:-9})
Object.assign(p,{delay:0,w:1})
world.tick(p,{f:true,a:0})
assert.ok(bird.dead)
const tumble=world.objects[12]
Object.assign(tumble,{x:-10.5,z:-10})
world.update()
assert.ok(tumble.vx>.1)
for(let n=0;n<300;n++)world.update()
assert.equal(bird.dead,0)
console.log('OK: 9 interiors, pickups, jump, crouch, wall, combat, respawns, tumbleweed')
{
 const player={...spawn(1),bag:[0,0,0,4,7,18],w:5,mag:18}
 const sim=createWorld(new Map([[1,player]]))
 sim.tick(player,{cmd:3})
 assert.ok(player.stowing)
 sim.tick(player,{cmd:4})
 for(let i=0;i<12;i++)sim.tick(player,{f:true,ads:true})
 assert.equal(player.w,5);assert.equal(player.mag,18)
 sim.tick(player,{r:true})
 assert.equal(player.w,4);assert.equal(player.mag,7)
 assert.equal(player.reload,0);assert.equal(player.aiming,false)
 for(let i=0;i<14;i++)sim.tick(player,{ads:true})
 assert.equal(player.aiming,true)
 sim.tick(player,{cmd:0})
 for(let i=0;i<14;i++)sim.tick(player,{})
 assert.equal(player.w,0);assert.deepEqual(player.bag,[0,0,0,4,7,18])
}
for(const i of [3,6,7]){
 const [x,z]=houses[i],capacity=i===3?6:i===6?8:20,ticks=i===3?35:i===6?50:55
 const a={...spawn(1),x,z:z-.6},b={...spawn(2),x:x+1,z:z-.6}
 const sim=createWorld(new Map([[1,a],[2,b]]))
 sim.tick(a,{e:true})
 assert.equal(a.mag,capacity)
 sim.tick(a,{f:true});assert.equal(a.mag,capacity)
 while(a.swap)sim.tick(a,{})
 a.x=b.x
 sim.tick(a,{e:true});sim.tick(b,{e:true})
 const ammo=houseAmmo[i],[slot]=magSlots(a.w)
 assert.equal(a.rounds[ammo],12);assert.equal(b.rounds[ammo],0)
 assert.equal(sim.snapshot().ammo[i],true)
 sim.tick(a,{f:true})
 assert.equal(a.mag,capacity-1)
 if(slot){
  sim.tick(a,{r:true});assert.equal(a.reload,0)
  a.rounds[ammo]=capacity
  sim.tick(a,{cmd:500+slot});for(let j=0;j<capacity*4;j++)sim.tick(a,{})
  assert.equal(a.mags[slot],capacity);assert.equal(a.rounds[ammo],0)
 }
 sim.tick(a,{r:true})
 assert.equal(a.reload,ticks)
 for(let n=0;n<ticks;n++)sim.tick(a,{f:true})
 assert.equal(a.mag,capacity)
 if(slot)assert.equal(a.mags[slot],capacity-1)
 else assert.equal(a.rounds[ammo],11)
 for(let n=0;n<capacity+2;n++){
 sim.tick(a,{f:true})
 for(let k=0;k<20;k++)sim.tick(a,{})
 }
 assert.equal(a.mag,0)
 assert.equal(sim.snapshot().events.length,capacity+1)
 if(slot)a.mags[slot]=3
 else a.rounds[ammo]=3
 sim.tick(a,{r:true})
 for(let n=0;n<ticks;n++)sim.tick(a,{})
 assert.equal(a.mag,3);assert.equal(a.rounds[ammo],0)
 for(let n=0;n<500;n++)sim.update()
 assert.equal(sim.snapshot().ammo[i],false)
}
console.log('OK: pistol, carbine, ammo contention, reload lock, partial refill, dry fire, respawn')
for(const [x,z] of houses){
 const player={...spawn(1),x:x+2.5,z:z+6.05}
 const sim=createWorld(new Map([[1,player]]))
 function jump(dx,dz,steps,height){
 for(let i=0;i<32;i++)sim.tick(player,{j:i===0,x:i<steps?dx:0,z:i<steps?dz:0})
 assert.equal(player.y,height,JSON.stringify(player))
 }
 jump(0,-1,8,.79)
 jump(-1,0,6,1.58)
 jump(0,-1,12,2.96)
 jump(0,-1,12,4.2)
 // Cross the roof along the ridge, clear of the water tank.
 for(let i=0;i<7;i++)sim.tick(player,{x:-1})
 for(let i=0;i<60;i++)sim.tick(player,{z:-1})
 assert.equal(player.y,0)
}
console.log('OK: crate, stacked crate, awning, roof, fall at all houses')
for(const [zone,y,blocked] of [[1,1.65,31],[2,1,17],[8,.3,0]]){
 const shooter={...spawn(1),x:zone===8?.17:0,z:4,w:3,mag:6}
 const victim={...spawn(2),x:0,z:0,protection:[100,100]}
 const sim=createWorld(new Map([[1,shooter],[2,victim]]))
 for(const cmd of [9,10])sim.tick(victim,{cmd})
 sim.tick(shooter,{a:Math.PI,pitch:Math.atan2(1.72-y,4),f:true})
 assert.equal(victim.hp,100-({1:61,2:34,8:24}[zone])+blocked)
 assert.deepEqual(victim.protection,[zone===1?69:100,zone===2?83:100])
 sim.tick(victim,{cmd:20})
 assert.equal(victim.worn[1],false)
 const drop=sim.snapshot().drops[0]
 sim.tick(victim,{transfer:{take:drop.id,slot:10}})
 assert.equal(victim.protection[1],zone===2?83:100)
}
for(const [zone,x,y,hp] of [[1,0,1.65,39],[2,0,1,66],[4,.42,1,78],[8,.17,.3,76]]){
 const shooter={...spawn(1),x,z:4,w:3,mag:12}
 const victim={...spawn(2),x:0,z:0}
 const s=createWorld(new Map([[1,shooter],[2,victim]]))
 s.tick(shooter,{a:Math.PI,pitch:Math.atan2(1.72-y,4),f:true})
 assert.equal(victim.hp,hp)
 assert.equal(victim.wounds,zone)
 assert.equal(s.snapshot().events[0][5],2)
 s.tick(victim,{x:1,f:true})
 if(zone===8)assert.ok(victim.x<.11)
 if(zone===4)assert.ok(victim.delay>12)
 for(let n=0;n<125;n++)s.tick(victim,{})
 assert.equal(victim.arm+victim.leg,0)
}
console.log('OK: head, torso, arms, legs and recovery')
const hero=spawn(1),sim=createWorld(new Map([[1,hero]]))
function collect(i,offset=0){
 hero.x=houses[i][0]+offset;hero.z=houses[i][1]-.65
 sim.tick(hero,{e:true})
}
collect(3);while(hero.swap)sim.tick(hero,{})
sim.tick(hero,{f:true});collect(7)
assert.ok(hero.stowing);assert.equal(hero.w,3)
while(hero.swap)sim.tick(hero,{})
assert.equal(hero.mag,20)
sim.tick(hero,{cmd:3});while(hero.swap)sim.tick(hero,{})
assert.equal(hero.mag,5)
sim.tick(hero,{cmd:2});assert.equal(hero.w,3)
collect(1,-1.08);collect(0,-1.08)
assert.deepEqual(hero.med,[0,1,1])
sim.tick(hero,{cmd:6});assert.equal(hero.time,0)
Object.assign(hero,{hp:42,leg:125,arm:100,wounds:12})
sim.tick(hero,{cmd:7})
for(let n=0;n<23;n++)sim.tick(hero,{f:true})
assert.equal(hero.leg+hero.arm+hero.wounds,0)
assert.equal(hero.hp,42);assert.equal(hero.mag,5)
sim.tick(hero,{cmd:6})
for(let n=0;n<40;n++)sim.tick(hero,{})
assert.equal(hero.hp,87);assert.deepEqual(hero.med,[0,0,0])
console.log('OK: inventory, switching, medical items, treatment and magazine retention')
{
 const a={...spawn(1),x:0,z:0,w:4,mag:5,bag:[0,0,null,null,5,null],rounds:{...spawn(1).rounds,8:29},med:[0,2,1]}
 const b={...spawn(2),x:0,z:1.2,w:5,mag:20,bag:[0,null,null,null,null,20]}
 const c={...spawn(3),x:25,z:25}
 const game=createWorld(new Map([[1,a],[2,b],[3,c]]))
 const items=()=>game.snapshot().drops
 game.tick(a,{cmd:14})
 assert.equal(a.w,0);assert.equal(a.bag[4],null)
 const transfer={take:items()[0].id,slot:4}
 game.tick(c,{transfer});assert.equal(c.w,0)
 game.tick(a,{transfer});assert.equal(a.mag,5);assert.equal(items().length,0)
 game.tick(a,{cmd:18});assert.equal(a.rounds[8],17)
 game.tick(a,{transfer:{take:items()[0].id,slot:8}})
 assert.equal(a.rounds[8],29)
 for(let k=0;k<5;k++)game.tick(b,{a:Math.PI,hold:true})
 assert.equal(b.mag,18);assert.ok(a.dead);assert.equal(a.holes,1)
 const pack=items()[0];assert.ok(pack.pack)
 assert.deepEqual(pack.items,[[1,0],[4,5],[6,2],[7,1],[8,29]])
 Object.assign(c,{x:1,z:0})
 game.tick(b,{transfer:{take:pack.id,slot:6}})
 game.tick(c,{transfer:{take:pack.id,slot:6}})
 assert.equal(b.med[1],2);assert.equal(c.med[1],0)
 c.rounds[8]=70
 game.tick(c,{transfer:{take:pack.id,slot:0}})
 assert.equal(c.rounds[8],72);assert.equal(c.bag[4],5)
 assert.deepEqual(items()[0].items,[[8,27]])
 game.tick(b,{transfer:{take:pack.id,slot:0}})
 assert.equal(items().length,0)
 for(let n=0;n<75;n++)game.tick(a,{})
 assert.deepEqual(a.bag,spawn(1).bag);assert.equal(a.rounds[8],0)
 Object.assign(c,{w:3,mag:6})
 for(let n=0;n<15;n++)game.tick(c,{hold:true})
 assert.equal(c.mag,6)
 Object.assign(a,{w:2,a:0,x:0,z:0})
 game.tick(a,{f:true})
 assert.ok(b.cuts);assert.equal(b.holes,0)
}
console.log('OK: drops, death, contested loot, ammo overflow, automatic fire and cuts')
for(const [kit,expected] of [
 [{},[]],
 [{w:3,mag:0,bag:[0,null,null,0,null,null]},[[3,0]]],
 [{w:0,bag:[0,0,null,4,null,null]},[[1,0],[3,4]]],
 [{rounds:{...spawn(1).rounds,8:9},med:[0,0,1]},[[7,1],[8,9]]]
]){
 const a={...spawn(1),x:0,z:0,w:4,mag:8}
 const b={...spawn(2),x:0,z:-1.6,...kit}
 const game=createWorld(new Map([[1,a],[2,b]]))
 game.tick(a,{a:Math.PI,f:true})
 assert.ok(b.dead)
 for(let i=0;i<75;i++){game.tick(b,{});game.update()}
 const drops=game.snapshot().drops
 assert.equal(drops.length,expected.length?1:0)
 if(!expected.length)continue
 assert.equal(drops[0].owner,2)
 assert.deepEqual(drops[0].items,expected)
 game.tick(a,{transfer:{take:drops[0].id,slot:0}})
 assert.equal(game.snapshot().drops.length,0)
}
console.log('OK: no empty backpacks, unloaded and holstered weapons, supplies and post-respawn search')
{
 const hiker=spawn(1),sim=createWorld(new Map([[1,hiker]]))
 for(const [x,z] of houses)assert.equal(elevation(x,z),0)
 assert.ok(rocks.length>50)
 for(const sign of [-1,1])for(const axis of ['x','z']){
  Object.assign(hiker,spawn(1),{x:0,z:0})
  for(let i=0;i<510;i++)sim.tick(hiker,{[axis]:sign})
  assert.ok(Math.abs(hiker[axis]-sign*edge)<.22)
  assert.equal(hiker.y,0)
 }
 let walked=false
 for(let z=20;z<90&&!walked;z+=2){
  Object.assign(hiker,spawn(1),{x:48,z})
  for(let i=0;i<140;i++){
   sim.tick(hiker,{x:1})
   assert.equal(hiker.y,elevation(hiker.x,hiker.z))
  }
  if(hiker.x>77&&hiker.y>2)walked=true
 }
 assert.ok(walked)
 sim.tick(hiker,{j:true})
 assert.ok(hiker.y>elevation(hiker.x,hiker.z))
 for(let i=0;i<35;i++)sim.tick(hiker,{})
 assert.equal(hiker.y,elevation(hiker.x,hiker.z))
}
console.log('OK: town elevation, four roads, outer limits, slopes and landing')
{
 const {configure,villas}=await import('./world.mjs')
 configure(Array.from({length:10},(_,i)=>i+1))
 const owners=villas.map(v=>spawn(v.id))
 const sim=createWorld(new Map(owners.map(p=>[p.id,p])))
 const [owner,visitor]=owners
 const at=(u,l)=>{[visitor.x,visitor.z]=villas[0].point(u,l)}
 const step=n=>{for(let i=0;i<n;i++)sim.update();return sim.snapshot()}
 const initial=step(1)
 assert.equal(initial.homes.length,10)
 assert.ok(initial.homes.every(([danger,people])=>!danger&&people.length===7))
 const calm=step(180)
 for(let r=0;r<7;r++)assert.notDeepEqual(calm.homes[0][1][r],initial.homes[0][1][r])
 assert.equal(owner.hp,100)
 at(0,12)
 assert.equal(step(3).homes[0][0],false)
 at(-6,-4.3)
 const hidden=step(180)
 assert.equal(hidden.homes[0][0],true)
 assert.equal(visitor.hp,100)
 assert.ok(hidden.homes[0][1].slice(0,5).every(n=>n[3]===6))
 at(0,9)
 assert.equal(step(20).events.length,0)
 const attack=step(35)
 assert.ok(visitor.hp<100&&visitor.hp>0)
 assert.ok(attack.events.some(e=>e[0]<0&&e[5]===visitor.id))
 assert.equal(owner.hp,100)
 const hp=visitor.hp
 at(0,13)
 const safe=step(340)
 assert.equal(visitor.hp,hp)
 assert.ok(!safe.homes[0][0]&&safe.homes[0][1].every(n=>n[3]<2))
 configure([])
 console.log('OK: 70 residents, patrols, shelter, cover, warning delay, defence and stand-down')
}
{
 const {configure,villas,station,depot,stockLimit}=await import('./world.mjs')
 configure(Array.from({length:10},(_,i)=>i+1))
 const players=new Map(villas.map(v=>[v.id,spawn(v.id)]))
 const sim=createWorld(players)
 for(const v of villas){
  const p=players.get(v.id)
  const [x,z]=v.point(-8.5,6)
  Object.assign(p,{x,z})
  assert.equal(station(p),null)
  for(let i=0;i<15;i++)sim.tick(p,{x:-Math.sin(v.angle),z:-Math.cos(v.angle)})
  assert.equal(station(p),p.id)
  assert.ok(indoors(p))
  for(let k=1;k<=8;k++)sim.tick(p,{cmd:20+k})
  assert.deepEqual(p.bag.slice(1,6),[0,0,6,8,20])
  assert.deepEqual(p.med.slice(1),[1,1])
  assert.equal(p.rounds[8],12)
  assert.deepEqual(sim.snapshot().stock[p.id].slice(1,11),[0,0,0,0,0,2,3,60,1,1])
  for(let k=11;k<=15;k++){
   sim.tick(p,{cmd:300+k})
   assert.equal(p.bag[k],guns[k].capacity)
   assert.equal(sim.snapshot().stock[p.id][k],0)
  }
  for(const cmd of [29,30])sim.tick(p,{cmd})
  assert.deepEqual(p.protection,[100,100])
 }
 const a=players.get(1),b=players.get(2)
 Object.assign(b,{x:a.x,z:a.z})
 sim.tick(b,{cmd:27})
 assert.equal(b.med[2],1)
 a.rounds[8]=70
 sim.tick(a,{cmd:28})
 assert.equal(a.rounds[8],72)
 assert.equal(sim.snapshot().stock[1][8],58)
 for(const p of [a,b])Object.assign(p,{x:depot[0]-1.2,z:depot[1]})
 sim.tick(a,{cmd:35});sim.tick(b,{cmd:35})
 const stocks=sim.snapshot().stock
 assert.equal(stocks[0][5],0)
 assert.equal(stocks[1][5],1)
 assert.equal(stocks[2][5],0)
 sim.tick(a,{cmd:38});sim.tick(a,{cmd:38})
 assert.equal(stocks[0][8],58)
 assert.equal(stocks[1][8],72)
 sim.tick(a,{cmd:26})
 assert.equal(a.med[1],2)
 for(let i=0;i<500;i++)sim.update()
 assert.deepEqual(sim.snapshot().stock[0],stockLimit)
 assert.equal(sim.snapshot().stock[2][5],0)
 configure([])
 console.log('OK: 10 armories, equipment, ownership, ammo cap, contested delivery and city refill')
}
{
 const {configure,villas,station}=await import('./world.mjs')
 function match(ids){
  configure(ids)
  const roster=new Map(ids.map(i=>[i,spawn(i)])),sim=createWorld(roster)
  const advance=n=>{for(let i=0;i<n;i++)sim.update();return sim.snapshot()}
  return {sim,roster,advance}
 }
 const {sim,roster,advance}=match([1,2,3])
 const a=roster.get(1),b=roster.get(2)
 const place=(p,u,l)=>{[p.x,p.z]=villas[0].point(u,l)}
 function removeGuards(){
  for(const [u,l] of [[-8,8],[4,1]]){
   place(b,u,l+1)
   Object.assign(b,{w:5,mag:20})
   for(let i=0;i<2;i++){
    b.delay=0;sim.tick(b,{a:Math.PI,pitch:.1,f:true})
   }
  }
 }
 removeGuards()
 assert.equal(advance(1).clans[0].guards,0)
 place(b,0,6.6)
 assert.equal(advance(125).clans[0].progress,125)
 place(a,1,6.6)
 assert.equal(advance(1).clans[0].progress,0)
 place(a,0,-4)
 assert.equal(advance(249).clans[0].out,'')
 const captured=advance(1)
 assert.equal(captured.clans[0].owner,2)
 assert.equal(captured.clans[0].out,'capture')
 assert.equal(captured.result,null)
 place(b,-8.5,2.5)
 assert.equal(station(b),1)
 sim.tick(b,{cmd:26});assert.equal(b.med[1],1)
 for(let i=0;i<90;i++)sim.tick(a,{})
 assert.ok(a.dead)
 sim.surrender(3)
 assert.equal(advance(1).result.winner,2)
 const next=match([1,2])
 const victim=next.roster.get(1)
 victim.dead=1;next.sim.tick(victim,{})
 assert.equal(victim.hp,100)
 const attacker=next.roster.get(2)
 for(const [u,l] of [[-8,8],[4,1],[0,-4]]){
  place(attacker,u,l+1)
  Object.assign(attacker,{w:5,mag:20})
  for(let i=0;i<2;i++){attacker.delay=0;next.sim.tick(attacker,{a:Math.PI,pitch:.1,f:true})}
 }
 const defeated=next.advance(1)
 assert.equal(defeated.clans[0].out,'defeat')
 assert.equal(defeated.result.winner,2)
 const lost=match([1,2])
 lost.roster.delete(2)
 assert.equal(lost.advance(749).result,null)
 assert.equal(lost.advance(1).result.winner,1)
 const tie=match([1,2])
 tie.sim.surrender(1);tie.sim.surrender(2)
 assert.equal(tie.advance(1).result.winner,0)
 const solo=match([1])
 assert.equal(solo.advance(1).result,null)
 solo.sim.surrender(1)
 assert.ok(solo.advance(1).result.training)
 configure([])
 console.log('OK: contested capture, armory transfer, combat defeat, victory, timeout, draw and training')
}
