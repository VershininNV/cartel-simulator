import * as T from './three.module.js'
import {houses} from './world.mjs'
const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.1,220)
scene.background=new T.Color(0x97d6de)
scene.fog=new T.FogExp2(0xffddb4,.013)
const renderer=new T.WebGLRenderer({antialias:true})
document.body.append(renderer.domElement)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
onresize=()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(1.6,devicePixelRatio));renderer.setSize(innerWidth,innerHeight)}
onresize()
scene.add(new T.HemisphereLight(0xfffaff,0xffccb3,1.65))
const sun=new T.DirectionalLight(0xffe2ad,2.25)
sun.position.set(-38,49,26);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-70,right:70,top:70,bottom:-70,far:170})
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.035
scene.add(sun)
const box=new T.BoxGeometry(),stone=new T.DodecahedronGeometry(.5),tube=new T.CylinderGeometry(.45,.5,1,7)
const batches=new Map(),materials=new Map()
function part(parent,color,x,y,z,w,h,d,geo=box,roll=0,yaw=0){
 if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,flatShading:true}))
 const o=new T.Mesh(geo,materials.get(color))
 o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,yaw,roll)
 o.castShadow=o.receiveShadow=true
 if(parent)parent.add(o)
 else{
 if(!batches.has(geo))batches.set(geo,[])
 batches.get(geo).push(o)
 }
 return o
}
let seed=87
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const wood=0x774632,teal=0x277274,roof=0xb34b32
part(null,0xd99759,0,-.12,0,360,.22,360)
for(const a of [0,Math.PI/2]){
 part(null,0xeab577,0,0,0,110,.012,8,box,0,a)
 for(const i of [-2,2])part(null,0xd9a069,a?i:0,.009,a?0:i,109,.008,.28,box,0,a)
}
houses.forEach(([x,z],i)=>{
 const facade=[0xffd49a,0xe98850,0x68ada0][i%3]
 const b=(c,u,y,v,w,h,d)=>part(null,c,x+u,y,z+v,w,h,d)
 b(facade,0,2,0,8,4,6);b(roof,0,.32,0,8.05,.64,6.05)
 b(roof,0,4,0,8.6,.24,6.6)
 for(let j=-4;j<=4;j+=.4)b(0xd76b40,j,4.14,0,.14,.12,6.6)
 b(wood,0,1.26,3,1.5,2.52,.14)
 for(const u of [-2.5,2.5]){
 b(teal,u,1.95,3,1.8,1.6,.16);b(0x25363b,u,1.95,3.1,1.25,1.32,.08)
 for(let j=-.5;j<=.5;j+=.25)b(wood,u+j,1.95,3.17,.045,1.34,.04)
 b(wood,u,1.24,3.16,1.65,.12,.32)
 }
 for(const u of [-4,4])b(teal,u,2,0,.12,1.6,2)
 if(i%2)part(null,0x364747,x+2,5,z,1.65,1.8,1.65,tube)
})
for(let i=0;i<78;i++){
 const a=i*2.4,r=74+rand()*40,h=9+rand()*34
 part(null,[0xaa5441,0xc96a43,0x974737][i%3],Math.sin(a)*r,h*.27,Math.cos(a)*r,24,h,24,stone,rand()*.45,a)
}
for(let i=0;i<1900;i++){
 const x=rand()*112-56,z=rand()*112-56,s=.55+rand()
 if(Math.min(Math.abs(x),Math.abs(z))<4.2)continue
 if(i<110){
 const green=i%2?0x397252:0x53804b
 part(null,green,x,1.6*s,z,.6*s,3.2*s,.6*s,tube)
 for(const u of [-1,1]){
 const y=(1.35+.32*u)*s
 part(null,green,x+u*.36*s,y,z,.39*s,s,.39*s,tube,1.57)
 part(null,green,x+u*.72*s,y+.43*s,z,.4*s,1.2*s,.4*s,tube)
 }
 }else if(i<430){
 for(let j=0;j<9;j++){
 const a=j*2.4
 part(null,j%2?0x95602c:0xe6b244,x+.22*Math.cos(a),.22*s,z-.22*Math.sin(a),.055,.66*s,.07,box,-rand()*1.25,a)
 }
 }else part(null,i%3?0xba7748:0xf2bd79,x,.025,z,.48*s,rand()*.36,.32*s,stone,0,i)
}
for(const [geo,list] of batches){
 const m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({flatShading:true}),list.length)
 list.forEach((o,i)=>{o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,o.material.color)})
 m.castShadow=m.receiveShadow=true;scene.add(m)
}
batches.clear()
const actors=new Map()
function actor(p){
 const g=new T.Group(),skin=0xb96e47,jeans=0x293d53
 const shirt=[teal,roof,0xeca72e,0x434881,0x992d54,0x417747,0xf5ebca,0x403539,0x3689c7,0x963acf][p.id-1]
 part(g,shirt,0,1,0,.64,.78,.4)
 part(g,wood,0,.72,0,.67,.12,.43)
 part(g,skin,0,1.6,0,.46,.48,.43)
 part(g,0x28272a,0,1.65,.22,.48,.105,.05)
 part(g,0xd69343,0,1.85,0,1.05,.08,1.05,tube)
 part(g,0xe7ab55,0,1.98,0,.62,.25,.62,tube)
 part(g,wood,0,1.91,0,.64,.085,.64,tube)
 g.limbs=[]
 for(const side of [-1,1]){
 for(const leg of [true,false]){
 const pivot=new T.Group();g.add(pivot);g.limbs.push(pivot)
 pivot.position.set(side*(leg?.17:.41),leg?.7:1.32,0)
 part(pivot,leg?jeans:shirt,0,-.24,0,leg?.27:.2,.49,.28)
 part(pivot,leg?0x382828:skin,0,-.58,.04,.235,.22,.34)
 }
 }
 g.position.set(p.x,0,p.z);scene.add(g);actors.set(p.id,g)
 return g
}
const menu=document.querySelector('section'),button=document.querySelector('button'),hud=document.querySelector('aside')
let socket,id,yaw=0,pitch=.38,keys=new Set()
function send(){
 if(socket?.readyState!==1||!id)return
 const down=(a,b)=>Number(keys.has(a)||keys.has(b))
 const x=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),z=down('KeyS','ArrowDown')-down('KeyW','ArrowUp')
 const c=Math.cos(yaw),s=Math.sin(yaw)
 socket.send(JSON.stringify({x:x*c+z*s,z:z*c-x*s}))
}
setInterval(send,200)
onkeydown=e=>{if(!e.repeat){keys.add(e.code);send()}}
onkeyup=e=>{keys.delete(e.code);send()}
onblur=()=>{keys.clear();send()}
renderer.domElement.onpointermove=e=>{
 if(!e.buttons||!id)return
 yaw-=e.movementX*.006;pitch=T.MathUtils.clamp(pitch+e.movementY*.005,.08,1.26)
 send()
}
button.disabled=false;button.textContent='Войти на карту  →'
button.onclick=()=>{
 button.disabled=true;button.textContent='Подключение…'
 socket=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host)
 socket.onmessage=e=>{
 const data=JSON.parse(e.data)
 if(data.id){id=data.id;return}
 menu.hidden=true;hud.hidden=false
 hud.querySelector('span').textContent=data.length+' / 10　·　Вы №'+id
 for(const p of data)(actors.get(p.id)||actor(p)).target=p
 for(const [key,g] of actors)if(!data.some(p=>p.id===key)){scene.remove(g);actors.delete(key)}
 }
 socket.onclose=e=>{
 id=null;keys.clear();menu.hidden=false;hud.hidden=true
 for(const g of actors.values())scene.remove(g)
 actors.clear();button.disabled=false
 button.textContent=e.code===4001?'Карта заполнена · Повторить':'Подключиться снова'
 }
}
let last=0
const ray=new T.Ray(),bounds=houses.map(([x,z])=>new T.Box3(new T.Vector3(x-4.35,0,z-3.35),new T.Vector3(x+4.35,4.4,z+3.35)))
renderer.setAnimationLoop(t=>{
 const blend=1-Math.exp(-18*(t-last)/1000);last=t
 for(const g of actors.values()){
 const p=g.target,dx=p.x-g.position.x,dz=p.z-g.position.z
 g.position.x+=dx*blend;g.position.z+=dz*blend;g.rotation.y=p.a
 const swing=Math.min(.65,Math.hypot(dx,dz)*2)*Math.sin(t*.015)
 g.limbs.forEach((l,i)=>l.rotation.x=(i===0||i===3?1:-1)*swing)
 }
 const me=actors.get(id)
 if(me){
 ray.origin.copy(me.position);ray.origin.y=1.48
 ray.direction.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
 let distance=6
 for(const b of bounds){
 const hit=ray.intersectBox(b,new T.Vector3())
 if(hit)distance=Math.min(distance,Math.max(.15,hit.distanceTo(ray.origin)-.18))
 }
 ray.at(distance,camera.position);camera.lookAt(ray.origin)
 }else{
 camera.position.set(6+Math.sin(t*.00015)*4,5,14);camera.lookAt(-3,1,-9)
 }
 renderer.render(scene,camera)
})
