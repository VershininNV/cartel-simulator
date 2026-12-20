import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {WebSocketServer} from 'ws'
import {createWorld,spawn} from './simulation.mjs'
const files={'/sky.mjs':'sky.mjs','/':'index.html','/game.mjs':'game.mjs','/world.mjs':'world.mjs','/models.mjs':'models.mjs'}
for(const f of ['three.module.js','three.core.js']) files['/'+f]='node_modules/three/build/'+f
const server=http.createServer(async(req,res)=>{
 const file=Object.hasOwn(files,req.url)&&files[req.url]
 if(!file)return res.writeHead(404).end()
 try{const data=await readFile(new URL(file,import.meta.url))
 res.writeHead(200,{'Content-Type':file.endsWith('html')?'text/html; charset=utf-8':'text/javascript'}).end(data)}
 catch{res.writeHead(500).end()}
})
const sockets=new WebSocketServer({server,maxPayload:512})
const players=new Map()
const world=createWorld(players)
sockets.on('connection',(s,req)=>{
 const origin=req.headers.origin
 if(origin && !['http://','https://'].some(prefix=>origin===prefix+req.headers.host))return s.close(4003)
 if(players.size>=10)return s.close(4001,'Full')
 let id=1
 while(players.has(id))id++
 const p=spawn(id)
 players.set(id,p)
 s.send(JSON.stringify({id,serverTime:Date.now()}))
 let input={},last=0
 s.on('message',data=>{
 try{
 const {x,z,a=p.a,pitch=0,c,j,e,f,r,cmd,hold,take,slot}=JSON.parse(data)
 if(![x,z,a,pitch].every(Number.isFinite)||Math.abs(pitch)>1.5)return
 const transfer=Number.isSafeInteger(take)&&Number.isInteger(slot)?{take,slot}:input.transfer
 input={x,z,a,pitch,c,j:j||input.j,e:e||input.e,f:f||input.f,r:r||input.r,cmd:Number.isInteger(cmd)?cmd:input.cmd,hold:hold===true,transfer};last=Date.now()
 }catch{}
 })
 s.on('close',()=>players.delete(id))
 s.step=()=>{
 world.tick(p,Date.now()-last>1000?{}:input)
 input.j=input.e=input.f=input.r=false
 delete input.cmd
 delete input.transfer
 }
 s.alive=true;s.on('pong',()=>s.alive=true)
})
setInterval(()=>{
 for(const s of sockets.clients)s.step?.()
 if(!players.size)return
 world.update()
 const state=JSON.stringify(world.snapshot())
 for(const s of sockets.clients)if(s.readyState===1&&s.bufferedAmount<16384)s.send(state)
},40)
setInterval(()=>{for(const s of sockets.clients){
 if(!s.alive)s.terminate()
 else{s.alive=false;s.ping()}
}},15000)
server.listen(process.env.PORT||3000,process.env.HOST||'127.0.0.1')
