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
const cone=new T.ConeGeometry(.5,1,5)
const gold=0xffbc47, ink=0x392932,cream=0xffdf9a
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
 const accent=[teal,roof,0x325171][i%3]
 const sign=document.createElement('canvas')
 sign.width=512;sign.height=96
 const ctx=sign.getContext('2d')
 ctx.fillStyle='#542f25';ctx.fillRect(0,0,512,96)
 ctx.strokeStyle=ctx.fillStyle='#ffdd92';ctx.lineWidth=4;ctx.strokeRect(6,6,500,84)
 ctx.textAlign='center';ctx.font='bold 62px Georgia'
 ctx.fillText(['CANTINA','MERCADO','TALLER','POSADA','CAFÉ','BOTICA','CORREOS','HOTEL','PANADERÍA'][i],256,69,485)
 const map=new T.CanvasTexture(sign);map.colorSpace=T.SRGBColorSpace
 const panel=new T.Mesh(new T.PlaneGeometry(3.55,.67),new T.MeshStandardMaterial({map}))
 panel.position.set(x,3.54,z+3.06);scene.add(panel)
 for(let j=0;j<14;j++){
 const c=j%2?cream:accent,u=(j-6.5)*.49
 part(null,c,x+u,2.95,z+3.64,.49,.09,1.44).rotation.x=.26
 b(c,u,2.67,4.32,.49,.23,.09)
 }
 for(const side of [-1,1]){
 b(wood,side*3.35,1.37,4.26,.105,2.74,.105)
 b(wood,side*4.1,1.23,0,.24,.14,2.3)
 for(let j=-3;j<=3;j++)b(ink,side*4.09,2,j*.26,.08,1.6,.044)
 b(wood,side*2.35,2,-3.04,1.75,1.6,.14)
 for(let j=-3;j<=3;j++)b(accent,side*2.35,2+j*.2,-3.14,1.6,.14,.08)
 }
 b(gold,.49,1.13,3.12,.09,.19,.09)
 for(let j=0;j<3;j++){
 const u=1.65+j%2*.85,y=.4+Math.floor(j/2)*.79
 b(0xa8592c,u,y,4.85,.78,.78,.78)
 for(const dy of [-.32,.32])b(0xe4a45e,u,y+dy,5.25,.78,.1,.06)
 part(null,0xd78e47,x+u,y,z+5.27,.1,.94,.06,box,.78)
 }
 for(let j=0;j<7;j++){
 b(0xb96537,-2.14,.28,4.95,.85,.56,.85)
 part(null,j%2?0x44784c:0x79a456,x-2.14,.82,z+4.95,.21,1,.32,cone,.73,j*.9)
 }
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
for(const z of [-6,7,-24,25]){
 for(const x of [-5,5]){
 part(null,wood,x,2.85,z,.18,5.7,.18)
 part(null,wood,x,5.36,z,.23,.14,1.52)
 for(const v of [-.57,.57])part(null,teal,x,5.55,z+v,.15,.25,.15,tube)
 }
 const height=x=>4.35+.046*x*x
 for(let j=0;j<20;j++){
 const x=-4.75+j*.5,y=height(x)
 for(const v of [-.57,.57])part(null,ink,x,y,z+v,.56,.028,.028,box,Math.atan(.092*x))
 if(j%2)part(null,[roof,teal,gold,cream,0xbb3854][j%5],x,y-.31,z+.57,.71,.67,.06,cone,Math.PI)
 }
}
for(let i=0;i<130;i++){
 const x=rand()*96-48,z=rand()*96-48
 if(Math.min(Math.abs(x),Math.abs(z))<4.4)continue
 for(let j=0;j<11;j++){
 const a=j*2.4,r=j%2?.28:.15
 part(null,[0x417560,0x689455,0x789649][j%3],x+r*Math.cos(a),.31,z-r*Math.sin(a),.24,.95,.28,cone,-r*4,a)
 }
}
for(let i=0;i<220;i++){
 const x=rand()*90-45,z=rand()*7-3.5
 part(null,i%2?0xd59b63:0xffcb8b,i%3?x:z,.019,i%3?z:x,.09+rand()*.31,.018,.1,stone,0,i)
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
 const scarf=[0xc63224,0xffbb39,0x197c76][p.id%3]
 part(g,scarf,0,1.365,0,.64,.135,.48)
 part(g,scarf,0,1.22,.224,.24,.24,.046,box,.785)
 part(g,ink,0,1.65,-.2,.49,.32,.115)
 part(g,skin,0,1.56,.25,.09,.1,.09)
 part(g,ink,0,1.5,.24,.23,.043,.044)
 part(g,gold,0,1.65,.25,.45,.03,.025)
 for(const side of [-1,1]){
 part(g,ink,side*.124,1.64,.26,.18,.116,.04)
 part(g,skin,side*.24,1.59,0,.065,.13,.09)
 part(g,wood,0,1.04,side*.242,.101,.81,.053,box,-.68)
 part(g,ink,side*.17,.65,-.219,.22,.17,.045)
 }
 part(g,0x99512f,0,1.022,-.31,.53,.48,.19)
 part(g,wood,0,1.16,-.414,.56,.22,.06)
 part(g,gold,0,1.066,-.45,.085,.12,.02)
 part(g,gold,0,.72,.24,.16,.105,.045)
 part(g,wood,.33,.72,0,.15,.22,.34)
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
 if(leg){
 part(pivot,wood,0,-.442,0,.28,.13,.31)
 part(pivot,ink,0,-.664,.055,.26,.066,.38)
 }else{
 part(pivot,cream,0,-.35,0,.22,.075,.29)
 part(pivot,skin,0,-.45,0,.208,.15,.27)
 part(pivot,side===1?gold:ink,0,-.53,.04,.25,.056,.35)
 }
 }
 }
 g.position.set(p.x,0,p.z);scene.add(g);actors.set(p.id,g)
 return g
}
// Original 3/4 instrumental. Schedule against the audio clock to avoid frame jitter.
const music=document.querySelector('#music')
let audio,master,enabled=localStorage.getItem('music')!=='off'
function musicUI(){
 music.textContent=enabled?'♫ Музыка вкл.':'♫ Музыка выкл.'
 music.setAttribute('aria-pressed',String(enabled))
 if(master)master.gain.setTargetAtTime(enabled?.18:0,audio.currentTime,.045)
}
musicUI()
music.onclick=()=>{
 enabled=!enabled
 localStorage.setItem('music',enabled?'on':'off')
 musicUI()
 if(enabled)startMusic()
}
function startMusic(){
 if(!enabled||!window.AudioContext)return
 if(audio){audio.resume();return}
 audio=new AudioContext()
 master=audio.createGain();master.connect(audio.destination);musicUI()
 const echo=audio.createDelay(),wet=audio.createGain()
 echo.delayTime.value=.215;wet.gain.value=.12;echo.connect(wet).connect(master)
 function tone(n,t,d,v,type='triangle',reed=false){
 const o=audio.createOscillator(),g=audio.createGain()
 o.type=type;o.frequency.value=440*2**((n-69)/12)
 g.gain.setValueAtTime(.0001,t)
 g.gain.exponentialRampToValueAtTime(v,t+(reed?.043:.009))
 g.gain.exponentialRampToValueAtTime(reed?v*.65:v*.22,t+d*.72)
 g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g).connect(master)
 if(reed)g.connect(echo)
 o.start(t);o.stop(t+d+.02)
 }
 const chords=[[38,54,57,62],[43,55,59,62],[33,52,55,61],[35,54,59,62]]
 const progression=[0,0,1,1,2,2,0,0,3,3,1,0,2,2,0,2]
 const melody=[[66,69,74,73,71,69],[66,0,62,0,64,66],[67,71,74,0,76,74],[71,0,67,0,0,0],
 [64,67,69,73,76,0],[79,76,73,71,69,67],[66,69,74,0,69,66],[62,0,0,0,0,0],
 [71,74,78,0,76,74],[71,0,66,69,71,0],[74,71,67,0,71,74],[78,76,74,69,66,0],
 [64,69,73,0,76,79],[76,0,73,69,67,64],[66,69,74,0,0,0],[0,0,64,67,69,73]]
 let step=0,next=audio.currentTime+.08
 const tick=30/148
 function schedule(){
 if(next<audio.currentTime)next=audio.currentTime+.05
 while(next<audio.currentTime+.35){
 const bar=Math.floor(step/6)%16,k=step%6,c=chords[progression[bar]]
 if(enabled){
 if(!k)tone(c[0]+(bar%2?7:0),next,.38,.9,'sine')
 if(k===2||k===4)c.slice(1).forEach((n,j)=>{
 tone(n,next+j*.012,.21,.23)
 tone(n+12.03,next+j*.012,.14,.065)
 })
 const n=melody[bar][k]
 if(n){
 const d=melody[bar][k+1]===0?.37:.195
 tone(n,next,d,.25,'triangle',true)
 tone(n+.09,next,d,.055,'sawtooth',true)
 tone(n-12,next,d,.09,'triangle',true)
 }
 }
 next+=tick;step++
 }
 }
 schedule();setInterval(schedule,90)
}
const menu=document.querySelector('section'),button=document.querySelector('section button'),hud=document.querySelector('aside')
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
 startMusic()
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
