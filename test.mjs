import assert from 'node:assert/strict'
import {WebSocket} from 'ws'
import {once} from 'node:events'
const open=()=>new WebSocket('ws://127.0.0.1:'+(process.env.PORT||3000))
const timeout=setTimeout(()=>process.exit(1),6000)
const clients=[]
for(let i=1;i<=10;i++){
 const c=open();clients.push(c)
 const hello=JSON.parse((await once(c,'message'))[0])
 assert.equal(hello.id,i)
 assert.ok(Math.abs(hello.serverTime-Date.now())<1000)
}
assert.equal((await once(open(),'close'))[0],4001)
clients[0].send(JSON.stringify({x:1,z:0}))
await new Promise(r=>setTimeout(r,350))
const state=JSON.parse((await once(clients[1],'message'))[0]).players
assert.equal(state.length,10)
assert.ok(state[0].x>-3.2)
clients[0].close()
await once(clients[0],'close')
const replacement=open()
assert.equal(JSON.parse((await once(replacement,'message'))[0]).id,1)
for(const c of [...clients,replacement])c.close()
clearTimeout(timeout)
console.log('OK: 10 players, full map, movement, slot reuse')
