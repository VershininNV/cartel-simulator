import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {WebSocketServer} from 'ws'
import {houses} from './world.mjs'
const files={'/':'index.html','/game.mjs':'game.mjs','/world.mjs':'world.mjs'}
for(const f of ['three.module.js','three.core.js']) files['/'+f]='node_modules/three/build/'+f
const server=http.createServer(async(req,res)=>{
 const file=Object.hasOwn(files,req.url)&&files[req.url]
 if(!file)return res.writeHead(404).end()
 try{const data=await readFile(new URL(file,import.meta.url))
 res.writeHead(200,{'Content-Type':file.endsWith('html')?'text/html; charset=utf-8':'text/javascript'}).end(data)}
 catch{res.writeHead(500).end()}
})
const sockets=new WebSocketServer({server,maxPayload:128})
const players=new Map()
sockets.on('connection',(s,req)=>{
 const origin=req.headers.origin
 if(origin && !['http://','https://'].some(prefix=>origin===prefix+req.headers.host))return s.close(4003)
 if(players.size>=10)return s.close(4001,'Full')
 let id=1
 while(players.has(id))id++
 const p={id,x:((id-1)%5-2)*1.6,z:Math.floor((id-1)/5)*2,a:Math.PI}
 players.set(id,p)
 s.send(JSON.stringify({id}))
 let dx=0,dz=0,last=0
 s.on('message',data=>{
 try{
 const {x,z}=JSON.parse(data)
 if(!Number.isFinite(x)||!Number.isFinite(z))return
 const length=Math.max(1,Math.hypot(x,z))
 dx=x/length;dz=z/length;last=Date.now()
 }catch{}
 })
 s.on('close',()=>players.delete(id))
 s.step=()=>{
 if(Date.now()-last>1000)return
 if(dx||dz)p.a=Math.atan2(dx,dz)
 const clear=(x,z)=>Math.max(Math.abs(x),Math.abs(z))<48&&!houses.some(([u,v])=>Math.abs(x-u)<4.5&&Math.abs(z-v)<3.5)
 if(clear(p.x+dx*.24,p.z))p.x+=dx*.24
 if(clear(p.x,p.z+dz*.24))p.z+=dz*.24
 }
 s.alive=true;s.on('pong',()=>s.alive=true)
})
setInterval(()=>{
 for(const s of sockets.clients)s.step?.()
 const state=JSON.stringify([...players.values()])
 for(const s of sockets.clients)if(s.readyState===1&&s.bufferedAmount<16384)s.send(state)
},40)
setInterval(()=>{for(const s of sockets.clients){
 if(!s.alive)s.terminate()
 else{s.alive=false;s.ping()}
}},15000)
server.listen(process.env.PORT||3000,process.env.HOST||'127.0.0.1')
