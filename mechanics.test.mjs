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
Object.assign(p,{x:-11,z:-10,w:4})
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
