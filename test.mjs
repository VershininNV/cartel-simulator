import assert from 'node:assert/strict'
import {WebSocket} from 'ws'
import {once} from 'node:events'
import {configure,villas,indoors} from './world.mjs'
import {spawn} from './simulation.mjs'
for(let n=1;n<=10;n++){
 configure(Array.from({length:n},(_,i)=>i+1))
 assert.equal(villas.length,n)
 assert.equal(new Set(villas.map(v=>v.site)).size,n)
 for(const v of villas)assert.ok(indoors(spawn(v.id)))
}
configure([])
const url='ws://127.0.0.1:'+(process.env.PORT||3000)
const timeout=setTimeout(()=>process.exit(1),55000)
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
async function until(fn){
 while(!fn())await sleep(15)
}
async function join(token=''){
 const c=new WebSocket(url+'/?resume='+token)
 c.on('message',buf=>{
  const msg=JSON.parse(buf)
  if(msg.id)c.hello=msg
  if(msg.roster)c.room=msg
  if(msg.start)c.match=msg
  if(msg.players)c.state=msg.players
  if(msg.result)c.result=msg.result
 })
 await until(()=>c.hello)
 return c
}
const ready=(c,ready=true)=>c.send(JSON.stringify({ready}))
const a=await join()
ready(a)
await until(()=>a.room?.deadline)
const b=await join()
await until(()=>a.room.roster.length===2)
assert.equal(a.room.deadline,0)
ready(b)
await until(()=>a.room.deadline)
ready(a,false)
await until(()=>!a.room.deadline)
const others=[]
for(let i=3;i<=10;i++)others.push(await join())
assert.equal((await once(new WebSocket(url),'close'))[0],4001)
for(const c of others)c.close()
await until(()=>a.room.roster.length===2)
assert.ok(!a.state)
ready(a)
await until(()=>a.room.deadline&&b.room.deadline)
assert.equal(a.room.deadline,b.room.deadline)
assert.equal(a.room.deadline-a.room.serverTime,30000)
console.log('OK: 1–10 villas, capacity, join reset, unready, shared timer')
await until(()=>a.match&&b.state)
assert.ok(a.match.serverTime>=a.room.deadline)
assert.deepEqual(a.match.ids,[1,2])
assert.deepEqual(b.match.ids,a.match.ids)
assert.equal(b.state.length,2)
assert.equal((await once(new WebSocket(url),'close'))[0],4002)
const x=b.state[0].x
a.send(JSON.stringify({x:1,z:0}))
await until(()=>b.state[0].x>x)
a.close()
await until(()=>b.state.length===1)
const back=await join(a.hello.token)
await until(()=>back.state)
assert.equal(back.hello.id,1)
assert.ok(back.state.find(p=>p.id===1).x>x)
back.send(JSON.stringify({surrender:true}))
await until(()=>back.result&&b.result)
assert.equal(back.result.winner,2)
assert.deepEqual(back.result,b.result)
const codes=await Promise.all([once(back,'close'),once(b,'close')])
assert.deepEqual(codes.map(([code])=>code),[4011,4011])
const fresh=await join()
await until(()=>fresh.room)
assert.equal(fresh.room.deadline,0)
assert.equal(fresh.room.roster.length,1)
fresh.close()
clearTimeout(timeout)
console.log('OK: full countdown, two-player start, movement, late join, resume, new lobby')
