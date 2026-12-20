import assert from 'node:assert/strict'
import {createWorld,spawn} from './simulation.mjs'
import {houses,gear,indoors} from './world.mjs'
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
for(const i of [3,6]){
 const [x,z]=houses[i],capacity=i===3?12:8,ticks=i===3?35:50
 const a={...spawn(1),x,z:z-.6},b={...spawn(2),x:x+1,z:z-.6}
 const sim=createWorld(new Map([[1,a],[2,b]]))
 sim.tick(a,{e:true})
 assert.equal(a.mag,capacity)
 a.x=b.x
 sim.tick(a,{e:true});sim.tick(b,{e:true})
 assert.equal(a.reserve,12);assert.equal(b.reserve,0)
 assert.equal(sim.snapshot().ammo[i],true)
 sim.tick(a,{f:true})
 assert.equal(a.mag,capacity-1)
 sim.tick(a,{r:true})
 assert.equal(a.reload,ticks)
 for(let n=0;n<ticks;n++)sim.tick(a,{f:true})
 assert.equal(a.mag,capacity);assert.equal(a.reserve,11)
 for(let n=0;n<capacity+2;n++){
 sim.tick(a,{f:true})
 for(let k=0;k<20;k++)sim.tick(a,{})
 }
 assert.equal(a.mag,0)
 assert.equal(sim.snapshot().events.length,capacity+1)
 a.reserve=3
 sim.tick(a,{r:true})
 for(let n=0;n<ticks;n++)sim.tick(a,{})
 assert.equal(a.mag,3);assert.equal(a.reserve,0)
 for(let n=0;n<500;n++)sim.update()
 assert.equal(sim.snapshot().ammo[i],false)
}
console.log('OK: pistol, carbine, ammo contention, reload lock, partial refill, dry fire, respawn')
