import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {WebSocketServer} from 'ws'
import {createWorld,spawn} from './simulation.mjs'
import {configure,villas} from './world.mjs'
import {randomUUID} from 'node:crypto'
const files={'/lobby.mjs':'lobby.mjs','/sky.mjs':'sky.mjs','/':'index.html','/game.mjs':'game.mjs','/world.mjs':'world.mjs','/models.mjs':'models.mjs'}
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
const members=new Map()
let world=null,deadline=0
function lobby(){
 const roster=Array.from(members.values(),m=>({id:m.id,ready:m.ready}))
 deadline=roster.length&&roster.every(m=>m.ready)?Date.now()+30000:0
 const msg=JSON.stringify({roster,deadline,serverTime:Date.now()})
 for(const m of members.values())m.socket.send(msg)
}
function enter(m){
 m.socket.send(JSON.stringify({start:true,ids:villas.map(v=>v.id),serverTime:Date.now(),a:m.player.a}))
}
function begin(){
 deadline=0
 configure([...members.keys()].sort((a,b)=>a-b))
 for(const m of members.values()){
  m.player=spawn(m.id);players.set(m.id,m.player)
 }
 world=createWorld(players)
 for(const m of members.values())enter(m)
}
sockets.on('connection',(s,req)=>{
 const origin=req.headers.origin
 if(origin && !['http://','https://'].some(prefix=>origin===prefix+req.headers.host))return s.close(4003)
 let m
 if(world){
  const token=new URL(req.url,'http://localhost').searchParams.get('resume')
  m=[...members.values()].find(v=>v.token===token&&!v.socket)
  if(!m)return s.close(4002,'In progress')
  players.set(m.id,m.player)
 }else{
  if(members.size>=10)return s.close(4001,'Full')
  let id=1
  while(members.has(id))id++
  m={id,token:randomUUID(),ready:false}
  members.set(id,m)
 }
 m.socket=s
 const {id,token}=m
 s.send(JSON.stringify({id,token,serverTime:Date.now()}))
 if(world)enter(m)
 else lobby()
 let input={},last=0
 s.on('message',data=>{
 try{
 const packet=JSON.parse(data)
 if(!world){
  if(typeof packet.ready==='boolean'&&packet.ready!==m.ready){m.ready=packet.ready;lobby()}
  return
 }
 const p=m.player
 const {x,z,a=p.a,pitch=0,c,j,e,f,r,cmd,hold,take,slot}=packet
 if(![x,z,a,pitch].every(Number.isFinite)||Math.abs(pitch)>1.5)return
 const transfer=Number.isSafeInteger(take)&&Number.isInteger(slot)?{take,slot}:input.transfer
 input={x,z,a,pitch,c,j:j||input.j,e:e||input.e,f:f||input.f,r:r||input.r,cmd:Number.isInteger(cmd)?cmd:input.cmd,hold:hold===true,transfer};last=Date.now()
 }catch{}
 })
 s.on('close',()=>{
  m.socket=null;players.delete(id)
  if(!world){members.delete(id);lobby()}
  else if(!players.size){members.clear();world=null;configure([])}
 })
 s.step=()=>{
 world.tick(m.player,Date.now()-last>1000?{}:input)
 input.j=input.e=input.f=input.r=false
 delete input.cmd
 delete input.transfer
 }
 s.alive=true;s.on('pong',()=>s.alive=true)
})
setInterval(()=>{
 if(!world){
  if(!deadline||Date.now()<deadline||[...members.values()].some(m=>m.socket.readyState!==1))return
  begin()
 }
 for(const s of sockets.clients)if(s.readyState===1)s.step?.()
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
