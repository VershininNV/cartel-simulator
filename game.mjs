import * as T from './three.module.js'
import {houses,solids,gear,names,indoors,eye,cacti,guns,pickup,ammoAmount,maxReserve} from './world.mjs'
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
 for(const side of [-1,1])b(wood,side*1.04,1.36,3,.12,2.72,.34)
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
 b(facade,0,2,-2.9,8,4,.2)
 b(facade,0,3.42,2.9,2.1,1.16,.2)
 b(wood,0,2.8,3,2.28,.19,.35)
 for(const side of [-1,1]){
 b(facade,side*3.9,2,0,.2,4,6)
 b(facade,side*2.52,2,2.9,2.96,4,.2)
 b(roof,side*2.52,.32,2.91,2.96,.64,.22)
 b(roof,side*3.92,.32,0,.2,.64,6)
 }
 for(let j=0;j<20;j++)b(j%2?0xa5613c:0xb97846,j*.39-3.705,.025,0,.388,.04,5.8)
 b(accent,0,.055,.4,3.9,.02,2.5)
 for(const s of [-1,1]){
 b(cream,0,.07,.4+s*1.06,3.8,.01,.09)
 b(wood,s*1.12,.46,-1.6,.16,.9,.65)
 for(const v of [-1.4,1.4])b(wood,s*3.28,1,v,.86,2,.1)
 for(let k=0;k<3;k++){
 b(wood,s*3.28,.22+k*.77,0,.98,.12,2.9)
 for(let j=0;j<5;j++){
 const y=.28+k*.77,v=j*.51-1
 if([0,4,5].includes(i)){
 const color=[teal,cream,roof][(j+i+k)%3]
 part(null,color,x+s*3.26,y+.19,z+v,.23,.38,.23,tube)
 part(null,color,x+s*3.26,y+.44,z+v,.1,.15,.1,tube)
 }else if(i===2)part(null,ink,x+s*3.26,y+.24,z+v,.49,.26,.49,tube,1.57)
 else b([cream,accent,0xb36a40][(i+j+k)%3],s*3.26,y+.2,v,.67,.4,.45)
 }
 }
 }
 b(wood,0,.87,-1.6,2.7,.14,.8)
 b(cream,0,.958,-1.6,2.45,.025,.66)
 b(wood,0,2.28,-2.75,2.5,1.15,.09)
 b(accent,0,2.28,-2.68,2.3,.96,.08)
 for(let j=-2;j<=2;j++)b(gold,j*.35,2.28,-2.62,.16,.66-Math.abs(j)*.19,.06)
 b(ink,0,3.6,0,.045,.63,.045)
 part(null,gold,x,3.22,z,.79,.24,.79,tube)
 b(cream,0,3.04,0,.28,.2,.28)
 b(roof,0,4,0,8.6,.24,6.6)
 for(let j=-4;j<=4;j+=.4)b(0xd76b40,j,4.14,0,.14,.12,6.6)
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
 const [x,z,s]=cacti[i]||[rand()*112-56,rand()*112-56,.55+rand()]
 if(Math.min(Math.abs(x),Math.abs(z))<4.2||houses.some(([u,v])=>Math.abs(x-u)<5&&Math.abs(z-v)<5.6))continue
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
 if(Math.min(Math.abs(x),Math.abs(z))<4.4||houses.some(([u,v])=>Math.abs(x-u)<5&&Math.abs(z-v)<5.6))continue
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
const aim=document.querySelector('#aim'),hint=document.querySelector('output'),canvas=renderer.domElement
function weapon(w){
 const g=new T.Group()
 if(!w)return g
 const gun=w>=3,len=[0,.42,.8,.42,1.05][w]
 part(g,wood,0,-.09,0,.118,.28,.13,box,.1)
 part(g,gun?0x343b40:0xced4cc,0,.058,len/2,.095,.135,len)
 part(g,gold,0,.05,.07,.124,.2,.04)
 if(w===4){
 part(g,wood,0,.042,-.25,.126,.19,.46)
 part(g,ink,0,-.06,.28,.095,.27,.15)
 }
 return g
}
const pickups=houses.map(([x,z],i)=>{
 const g=weapon(gear[i]);scene.add(g);g.position.set(x,1.32,z-1.6);return g
})
const fauna=Array.from({length:18},(_,i)=>{
 const g=new T.Group();scene.add(g);g.visible=false
 if(i<12){
 const c=[0xfff4da,0xc45e2a,0xe9b46b][i%3]
 part(g,c,0,.35,0,.59,.56,.78,stone)
 part(g,c,0,.62,.24,.31,.38,.31)
 part(g,0xe53422,0,.86,.24,.09,.16,.28)
 part(g,gold,0,.61,.45,.17,.1,.18)
 part(g,ink,0,.54,-.35,.27,.47,.14,box,.23)
 for(const s of [-1,1]){
 part(g,ink,s*.16,.69,.3,.045,.065,.063)
 part(g,cream,s*.235,.38,0,.14,.29,.45,stone)
 part(g,gold,s*.12,.12,0,.05,.24,.06)
 }
 }else{
 for(let k=0;k<16;k++){
 const twig=part(g,k%2?0xa35e2c:0xc78740,0,0,0,.055,.92,.05,box,k*2.4,k)
 twig.rotation.x=k*.65
 }
 part(g,wood,0,0,0,.52,.52,.52,stone)
 }
 return g
})
const boxes=houses.map(([x,z])=>{
 const g=new T.Group();scene.add(g);g.position.set(x+1.08,1.12,z-1.6)
 part(g,0x405331,0,0,0,.46,.29,.34)
 part(g,0x6f803d,0,.15,0,.49,.065,.37)
 for(const side of [-1,1])part(g,gold,side*.14,0,0,.042,.32,.355)
 for(let i=-1;i<=1;i++)part(g,cream,i*.055,0,.177,.029,.12,.02)
 return g
})
const counter=document.querySelector('#ammo')
let effects,noise,ads=false,zoom=0,kick=0
function enableEffects(){
 if(!window.AudioContext)return
 if(!effects){
 effects=new AudioContext()
 noise=effects.createBuffer(1,Math.floor(effects.sampleRate*.55),effects.sampleRate)
 const samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 }
 effects.resume()
}
function sound(kind,volume=1){
 if(!effects||effects.state!=='running')return
 const t=effects.currentTime,rifle=kind===4,click=kind<3
 const duration=click?.065:rifle?.46:.28
 const source=effects.createBufferSource(),filter=effects.createBiquadFilter(),gain=effects.createGain()
 source.buffer=noise
 filter.type=click?'bandpass':'lowpass'
 filter.frequency.setValueAtTime(click?1900:rifle?7400:5300,t)
 filter.frequency.exponentialRampToValueAtTime(click?850:330,t+duration)
 gain.gain.setValueAtTime(volume*(click?.21:.58),t)
 gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
 source.connect(filter).connect(gain).connect(effects.destination)
 source.start(t);source.stop(t+duration)
 if(click)return
 const bass=effects.createOscillator(),level=effects.createGain()
 bass.frequency.setValueAtTime(rifle?145:210,t)
 bass.frequency.exponentialRampToValueAtTime(46,t+.13)
 level.gain.setValueAtTime(.36*volume,t);level.gain.exponentialRampToValueAtTime(.0001,t+.21)
 bass.connect(level).connect(effects.destination);bass.start(t);bass.stop(t+.22)
}
const firstWeapon=new T.Group();camera.add(firstWeapon);scene.add(camera)
firstWeapon.position.set(.31,-.28,-.61);firstWeapon.rotation.y=Math.PI
let socket,id,yaw=0,pitch=.18,keys=new Set(),free=false,locked=false,dirty=false,hitUntil=0
function send(action){
 if(socket?.readyState!==1||!id)return
 const down=(a,b)=>Number(keys.has(a)||keys.has(b))
 const x=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),z=down('KeyS','ArrowDown')-down('KeyW','ArrowUp')
 const c=Math.cos(yaw),s=Math.sin(yaw)
 socket.send(JSON.stringify({x:x*c+z*s,z:z*c-x*s,a:yaw+Math.PI,pitch:pitch-kick,c:!!down('KeyC','ControlLeft'),j:action==='Space',e:action==='KeyE',r:action==='KeyR',f:action==='attack'}))
 dirty=false
}
setInterval(()=>send(),200)
onkeydown=e=>{
 if(!id||e.repeat)return
 if(e.code==='KeyM'){music.click();return}
 if(e.code==='Escape'){free=true;return}
 if(e.code==='Space')e.preventDefault()
 keys.add(e.code);send(e.code)
}
onkeyup=e=>{keys.delete(e.code);send()}
onblur=()=>{ads=false;keys.clear();send()}
function capture(){
 free=false
 try{canvas.requestPointerLock?.()?.catch(()=>{})}catch{}
}
document.onpointerlockchange=()=>{
 if(locked&&!document.pointerLockElement){free=true;ads=false}
 locked=document.pointerLockElement===canvas
}
document.onmousemove=e=>{
 if(!id||free||(!locked&&e.target!==canvas))return
 const sensitivity=.0035*(1-.53*zoom)
 yaw-=e.movementX*sensitivity;pitch=T.MathUtils.clamp(pitch+e.movementY*sensitivity,-1.15,1.33)
 dirty=true
}
canvas.oncontextmenu=e=>e.preventDefault()
document.addEventListener('mouseup',e=>{if(e.button===2)ads=false})
canvas.onmousedown=e=>{
 if(!id||![0,2].includes(e.button))return
 if(free){capture();return}
 if(!locked)capture()
 const p=actors.get(id)?.target
 if(e.button===2){ads=true;return}
 if(p?.w>=3&&!p.mag&&!p.reload)sound(1)
 send('attack')
}
button.disabled=false;button.textContent='Войти на карту  →'
button.onclick=()=>{
 enableEffects()
 startMusic();capture()
 button.disabled=true;button.textContent='Подключение…'
 socket=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host)
 socket.onmessage=e=>{
 const packet=JSON.parse(e.data)
 if(packet.id){id=packet.id;return}
 const data=packet.players,me=data.find(p=>p.id===id)
 if(!me)return
 menu.hidden=true;hud.hidden=false;aim.hidden=false
 hud.querySelector('span').textContent=data.length+' / 10　·　♥ '+me.hp+'　·　'+names[me.w]
 const spec=guns[me.w],previous=actors.get(id)?.target
 counter.hidden=!spec||!!me.dead
 if(spec){
 const label=me.reload?'ПЕРЕЗАРЯДКА':!me.mag?(me.reserve?'R · ПЕРЕЗАРЯДИТЬ':'НЕТ ПАТРОНОВ'):names[me.w].toUpperCase()
 counter.firstElementChild.textContent=label
 counter.querySelector('strong').textContent=String(me.mag).padStart(2,'0')
 counter.querySelector('span').textContent='/ '+me.reserve
 counter.lastElementChild.firstElementChild.style.transform='scaleX('+(me.reload?1-me.reload/spec.ticks:me.mag/spec.capacity)+')'
 if(previous&&!!previous.reload!==!!me.reload)sound(1)
 }
 if(!spec||me.dead){ads=false;kick=0}
 const item=pickup(me,packet.loot,packet.ammo)
 const prompt=item?'E  ·  '+(item.box?'Патроны +'+Math.min(ammoAmount,maxReserve-me.reserve):names[gear[item.i]]):''
 pickups.forEach((g,i)=>{
 g.visible=!packet.loot[i]
 boxes[i].visible=!packet.ammo[i]
 })
 hint.textContent=me.dead?'Возрождение через '+Math.ceil(me.dead/25):free?'Кликните для возврата в игру':prompt
 packet.objects.forEach((o,i)=>{
 const g=fauna[i];g.visible=!!o
 if(!o){g.dest=null;return}
 if(!g.dest)g.position.set(o[0],i<12?0:.45,o[1])
 g.dest=o
 })
 for(const p of data){
 const g=actors.get(p.id)||actor(p)
 if(g.w!==p.w){
 g.w=p.w
 if(g.item)g.remove(g.item)
 g.item=weapon(p.w);g.item.position.set(-.42,1.22,.65);g.add(g.item)
 if(p.id===id){
 firstWeapon.clear();firstWeapon.add(weapon(p.w))
 part(firstWeapon,0xb96e47,0,-.12,-.025,.16,.17,.22)
 part(firstWeapon,wood,0,-.16,-.16,.17,.18,.065)
 }
 }
 g.target=p
 }
 for(const [key,g] of actors)if(!data.some(p=>p.id===key)){scene.remove(g);actors.delete(key)}
 for(const [who,gun,hit,range,angle] of packet.events){
 const g=actors.get(who)
 if(!g)continue
 g.attack=performance.now()+220
 if(who===id&&hit)hitUntil=g.attack
 if(gun){
 const shooter=g.target
 sound(shooter.w,1/(1+Math.hypot(me.x-shooter.x,me.z-shooter.z)*.12))
 if(who===id){
 kick=Math.min(.18,kick+(shooter.w===4?.108:.062)*(1-.42*zoom))
 pitch=Math.max(-1.15,pitch-kick*.13)
 dirty=true
 }
 const p=g.target,beam=part(scene,0xffcb53,p.x+Math.sin(p.a)*range/2,eye(p)-Math.tan(angle)*range/2,p.z+Math.cos(p.a)*range/2,.024,.024,range/Math.cos(angle))
 beam.rotation.set(angle,p.a,0,'YXZ')
 setTimeout(()=>scene.remove(beam),85)
 }
 }
 }
 socket.onclose=()=>{
 counter.hidden=true;ads=false;kick=zoom=0;camera.fov=58;camera.updateProjectionMatrix()
 document.exitPointerLock?.()
 id=null;keys.clear();menu.hidden=false;hud.hidden=aim.hidden=true;hint.textContent=''
 for(const g of actors.values())scene.remove(g)
 actors.clear();firstWeapon.visible=false;button.disabled=false
 button.textContent=e.code===4001?'Карта заполнена · Повторить':'Подключиться снова'
 }
}
let last=0
const ray=new T.Ray(),bounds=solids.map(([x,z,w,d,h])=>new T.Box3(new T.Vector3(x-w/2,0,z-d/2),new T.Vector3(x+w/2,h,z+d/2)))
renderer.setAnimationLoop(t=>{
 const dt=(t-last)/1000,blend=1-Math.exp(-18*dt);last=t
 if(kick>.0001){kick*=Math.exp(-10*dt);dirty=true}else kick=0
 if(dirty)send()
 aim.style.color=t<hitUntil?'#ff5429':'white'
 aim.textContent=t<hitUntil?'×':'+'
 pickups.forEach(g=>g.rotation.y=t*.0018)
 fauna.forEach((g,i)=>{
 if(!g.dest)return
 const [x,z,a]=g.dest,dx=x-g.position.x,dz=z-g.position.z
 g.position.x+=dx*blend;g.position.z+=dz*blend
 if(i<12){g.rotation.y=a;g.position.y=.045*Math.abs(Math.sin(t*.012+i))}
 else{g.rotation.z-=dx*blend*2;g.rotation.x+=dz*blend*2;g.position.y=.45+.075*Math.sin(t*.009+i)}
 })
 for(const g of actors.values()){
 const p=g.target,dx=p.x-g.position.x,dz=p.z-g.position.z
 g.visible=!p.dead
 g.position.x+=dx*blend;g.position.z+=dz*blend;g.rotation.y=p.id===id?yaw+Math.PI:p.a
 g.position.y+=(p.y-g.position.y)*blend
 g.scale.y=p.c?.68:1
 const swing=Math.min(.65,Math.hypot(dx,dz)*2)*Math.sin(t*.015)
 g.limbs.forEach((l,i)=>l.rotation.x=(i===0||i===3?1:-1)*swing)
 if(p.w||g.attack>t)g.limbs[1].rotation.x=-1.42
 g.item.rotation.x=g.attack>t?-.48:0
 }
 const me=actors.get(id)
 if(me){
 const p=me.target
 const aiming=ads&&!free&&!p.dead&&!p.reload&&p.w>=3
 zoom+=((aiming?1:0)-zoom)*blend
 const fov=58-zoom*(p.w===4?30:21)
 if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix()}
 aim.style.fontSize=(24-zoom*7)+'px'
 ray.origin.copy(me.position);ray.origin.y+=eye(p)-p.y
 ray.direction.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
 let distance=indoors(p)||p.w>=3?0:4.7
 if(distance){
 const shoulder=ray.origin.clone().add(new T.Vector3(.82*Math.cos(yaw),.15,-.82*Math.sin(yaw)))
 if(bounds.some(b=>b.distanceToPoint(shoulder)<.22))distance=0
 else ray.origin.copy(shoulder)
 }
 if(ray.direction.y<0)distance=Math.min(distance,(ray.origin.y-.25)/-ray.direction.y)
 for(const b of bounds){
 const hit=ray.intersectBox(b,new T.Vector3())
 if(hit)distance=Math.min(distance,Math.max(0,hit.distanceTo(ray.origin)-.18))
 }
 if(distance<1.4){distance=0;ray.origin.copy(me.position);ray.origin.y+=eye(p)-p.y}
 me.visible=!!distance&&!p.dead
 firstWeapon.visible=!distance&&!p.dead
 const strike=Math.max(0,((me.attack||0)-t)/220)
 const loading=p.reload?Math.sin(Math.PI*p.reload/guns[p.w].ticks):0
 firstWeapon.rotation.x=strike*(p.w>=3?.16:1.04)-loading*.48
 firstWeapon.rotation.z=loading*.73
 firstWeapon.position.set(.31*(1-zoom),-.28+.105*zoom-.14*loading,-.61-.14*zoom-(p.w<3?.28:0)*strike+kick*.8)
 ray.at(distance,camera.position)
 camera.rotation.set(-pitch+kick,yaw,0,'YXZ')
 }else{
 camera.position.set(6+Math.sin(t*.00015)*4,5,14);camera.lookAt(-3,1,-9)
 }
 renderer.render(scene,camera)
})
