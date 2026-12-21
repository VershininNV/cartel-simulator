import * as T from './three.module.js'
import {socket,id,start,origin} from './lobby.mjs'
import {footSurface,loadout,calibers,magGun,magSlots,freeMag,bestMag,houseAmmo,weaponIds,isWeapon,captureRadius,captureTicks,inZone,stockLimit,station,depot,villas,onLot,edge,elevation,rocks,houses,solids,gear,names,indoors,posture,eye,cacti,guns,pickup,ammoAmount,maxReserve,supplies,treatment,withinReach} from './world.mjs'
import {createSky} from './sky.mjs'
import {createGunFX} from './gunfx.mjs'
import {weapon,profile} from './models.mjs'
const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.1,220)
scene.background=new T.Color(0x97d6de)
scene.fog=new T.FogExp2(0xffddb4,.013)
const renderer=new T.WebGLRenderer({antialias:true})
document.body.append(renderer.domElement)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
onresize=()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(1.6,devicePixelRatio));renderer.setSize(innerWidth,innerHeight)}
onresize()
const ambient=new T.HemisphereLight(0xfffaff,0xffccb3,1.65)
scene.add(ambient)
const sun=new T.DirectionalLight(0xffe2ad,2.25)
sun.position.set(-114,147,78);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-145,right:145,top:145,bottom:-145,far:450})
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
const land=new T.PlaneGeometry(320,320,160,160).rotateX(-Math.PI/2)
const verts=land.attributes.position,tones=[]
for(let i=0;i<verts.count;i++){
 const x=verts.getX(i),z=verts.getZ(i),h=elevation(x,z)
 verts.setY(i,h-.01)
 const color=new T.Color(0xd99759).lerp(new T.Color(0xb05d39),h*.065)
 color.multiplyScalar(1+.045*Math.sin(x*.31)*Math.cos(z*.27))
 tones.push(color.r,color.g,color.b)
}
land.setAttribute('color',new T.Float32BufferAttribute(tones,3))
land.computeVertexNormals()
const earth=new T.Mesh(land,new T.MeshStandardMaterial({flatShading:true,vertexColors:true}))
earth.receiveShadow=earth.castShadow=true;scene.add(earth)
for(const [x,z,w,d,h,y] of rocks){
 part(null,rand()<.5?0x986047:0xaa7051,x,y+h*.21,z,w,h*1.52,d,stone)
 for(let j=0;j<3;j++){
 const u=x+Math.sin(j*2)*w*.51,v=z+Math.cos(j*2)*d*.51
 part(null,0x885341,u,elevation(u,v),v,w*.4,h*.58,d*.43,stone,.15,j)
 }
}
for(const a of [0,Math.PI/2]){
 part(null,0xeab577,0,.003,0,214,.012,8,box,0,a)
 for(const i of [-2,2])part(null,0xd9a069,a?i:0,.015,a?0:i,213,.008,.28,box,0,a)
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
 const a=i*2.4,r=153+rand()*23,h=9+rand()*34
 part(null,[0xaa5441,0xc96a43,0x974737][i%3],Math.sin(a)*r,h*.27,Math.cos(a)*r,24,h,24,stone,rand()*.45,a)
}
for(let i=0;i<4700;i++){
 const [x,z,s]=cacti[i]||[rand()*206-103,rand()*206-103,.55+rand()]
 if(onLot(x,z)||Math.min(Math.abs(x),Math.abs(z))<4.2||houses.some(([u,v])=>Math.abs(x-u)<5&&Math.abs(z-v)<5.6))continue
 const base=elevation(x,z)
 if(i<cacti.length){
 const green=i%2?0x397252:0x53804b
 part(null,green,x,base+1.6*s,z,.6*s,3.2*s,.6*s,tube)
 for(const u of [-1,1]){
 const y=base+(1.35+.32*u)*s
 part(null,green,x+u*.36*s,y,z,.39*s,s,.39*s,tube,1.57)
 part(null,green,x+u*.72*s,y+.43*s,z,.4*s,1.2*s,.4*s,tube)
 }
 }else if(i<1050){
 for(let j=0;j<9;j++){
 const a=j*2.4
 part(null,j%2?0x95602c:0xe6b244,x+.22*Math.cos(a),base+.22*s,z-.22*Math.sin(a),.055,.66*s,.07,box,-rand()*1.25,a)
 }
 }else part(null,i%3?0xba7748:0xf2bd79,x,base+.025,z,.48*s,rand()*.36,.32*s,stone,0,i)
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
for(let i=0;i<440;i++){
 const x=rand()*202-101,z=rand()*202-101
 if(onLot(x,z)||Math.min(Math.abs(x),Math.abs(z))<4.4||houses.some(([u,v])=>Math.abs(x-u)<5&&Math.abs(z-v)<5.6))continue
 for(let j=0;j<11;j++){
 const a=j*2.4,r=j%2?.28:.15
 part(null,[0x417560,0x689455,0x789649][j%3],x+r*Math.cos(a),elevation(x,z)+.31,z-r*Math.sin(a),.24,.95,.28,cone,-r*4,a)
 }
}
for(let i=0;i<220;i++){
 const x=rand()*90-45,z=rand()*7-3.5
 part(null,i%2?0xd59b63:0xffcb8b,i%3?x:z,.025,i%3?z:x,.09+rand()*.31,.018,.1,stone,0,i)
}
const colors=[0x147c79,0x4f65af,0xad5323,0x983434,0x468149,0xba4872,0x604387,0xb27a19,0x326060,0x2276a2]
for(const v of villas){
 const accent=colors[v.site],palette={wall:0xffd49a,wood,roof,accent,water:0x48bab7}
 for(const [x,z,w,d,h,kind,b] of v.parts){
  part(null,palette[kind],x,b+h/2,z,w,h,d)
  if(kind==='wall'&&h>=2)part(null,roof,x,b+.16,z,w+.02,.32,d+.02)
 }
 const detail=(u,l,y,w,h,d,color,geo=box)=>{const [x,z]=v.point(u,l);return part(null,color,x,y,z,w,h,d,geo,0,v.angle)}
 for(let j=0;j<32;j++){
  detail(-7.75+j*.5,-1,3.12,.5,.08,2.1,j%2?accent:cream)
  detail(-7.75+j*.5,-5.5,4.42,.09,.08,7.7,0xda7240)
 }
 for(const s of [-1,1]){
  detail(s*5,-1.75,1.7,1.5,1.25,.1,teal)
  for(let j=-2;j<=2;j++)detail(s*5+j*.29,-1.67,1.7,.045,1.35,.05,ink)
  detail(s*11.4,10.94,2.7,2.1,.48,.06,ink)
 }
 detail(2.2,11,4.6,.09,3,.09,wood)
 const [fx,fz]=v.point(3.35,11)
 v.flag=part(scene,accent,fx,5.48,fz,2.3,1.18,.08,box,0,v.angle)
 v.flag.material=v.flag.material.clone()
 const [cx,cz]=v.point(0,6.6)
 v.ring=new T.Mesh(new T.RingGeometry(captureRadius-.14,captureRadius,48),new T.MeshBasicMaterial({color:gold,side:T.DoubleSide}))
 v.ring.rotation.x=-Math.PI/2;v.ring.position.set(cx,.045,cz)
 v.ring.visible=false;scene.add(v.ring)
 detail(3.35,11,5.48,.61,.62,.1,cream).rotation.z=.785
 for(const [u,l] of [[-10,-6],[10,-5],[9,4],[6,6]]){
  detail(u,l,1.9,.38,3.8,.38,wood,tube)
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4
   detail(u+Math.sin(a),l+Math.cos(a),3.7,.82,.38,2.6,j%2?0x4b874a:0x739f4b,stone).rotation.y+=a
  }
 }
}
for(const [geo,list] of batches){
 const m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({flatShading:true}),list.length)
 list.forEach((o,i)=>{o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,o.material.color)})
 m.castShadow=m.receiveShadow=true;scene.add(m)
}
batches.clear()
const actors=new Map()
// Shared low-poly silhouettes; keep pivots aligned with the server hit zones.
const anatomy={
 torso:profile([[-.39,.27,.18],[-.29,.29,.2],[-.17,.25,.17],[.15,.324,.213],[.27,.356,.187],[.34,.27,.154],[.38,.13,.115]]),
 face:profile([[-.23,.093,.11,.054],[-.168,.165,.173,.035],[-.05,.212,.211,.014],[.054,.218,.221],[.17,.202,.203,-.01],[.23,.142,.16,-.02],[.25,.075,.09,-.02]],12),
 hair:profile([[-.06,.213,.212],[.035,.224,.233],[.104,.164,.182],[.12,.06,.085]]),
 vest:profile([[-.265,.267,.208],[-.222,.311,.223],[.064,.332,.244],[.195,.318,.218],[.254,.23,.186]],12),
 plate:profile([[-.5,.4,.4],[-.4,.5,.5],[.23,.49,.5],[.5,.34,.39]],8),
 sleeve:profile([[-.345,.1,.11],[-.277,.112,.12],[-.15,.124,.139],[-.043,.132,.137],[.052,.09,.095],[.07,.045,.055]],9),
 forearm:profile([[-.585,.067,.077,.034],[-.49,.08,.083,.024],[-.395,.102,.107],[-.31,.092,.097],[-.28,.071,.081]],9),
 leg:profile([[-.62,.092,.1],[-.5,.108,.122,-.012],[-.395,.109,.114],[-.318,.114,.132,.014],[-.228,.126,.133],[-.04,.146,.159],[.059,.124,.145]],9),
 boot:profile([[-.09,.124,.208,.053],[-.034,.13,.21,.057],[.024,.12,.19,.037],[.09,.115,.119],[.143,.106,.114]],10),
 brim:profile([[-.034,.46,.43],[0,.538,.488],[.035,.536,.49],[.054,.32,.306]],16),
 crown:profile([[0,.311,.296],[.17,.263,.246],[.22,.222,.21],[.225,.175,.164],[.195,.13,.12]],12)
}
function face(g,skin,hair){
 part(g,skin,0,1.39,0,.235,.22,.22,tube)
 part(g,skin,0,1.61,0,1,1,1,anatomy.face)
 part(g,hair,0,1.767,-.015,1,1,1,anatomy.hair)
 part(g,hair,0,1.644,-.157,.388,.312,.176,stone)
 part(g,skin,0,1.574,.218,.081,.114,.105,stone)
 for(const s of [-1,1])part(g,skin,.211*s,1.596,0,.091,.143,.093,stone)
}
function armor(g,accent){
 const shell=0x303c3c,trim=0x53615a
 part(g,shell,0,1.074,0,1,1,1,anatomy.vest)
 part(g,0x414f4b,0,1.116,.2,.506,.396,.127,anatomy.plate)
 for(const s of [-1,1]){
  part(g,trim,s*.204,1.299,.022,.114,.153,.437,anatomy.plate,-s*.13)
  part(g,ink,s*.208,1.247,.187,.1,.078,.057,anatomy.plate)
  part(g,trim,s*.214,1.22,-.191,.094,.291,.071,anatomy.plate)
 }
 part(g,accent,0,1.209,.265,.255,.05,.023,anatomy.plate)
 for(let i=-1;i<=1;i++){
  part(g,0x202c2e,i*.151,.968,.228,.143,.228,.129,anatomy.plate)
  part(g,trim,i*.151,1.026,.251,.14,.088,.101,anatomy.plate)
  part(g,0xa09262,i*.151,1.011,.301,.036,.034,.018,stone)
 }
}
function limbs(g,shirt,pants,skin,equipped){
 g.limbs=[]
 for(const s of [-1,1]){
  const leg=new T.Group(),arm=new T.Group()
  g.add(leg,arm);g.limbs.push(leg,arm)
  leg.position.set(s*.149,.715,0);arm.position.set(s*.379,1.286,0)
  part(leg,pants,0,0,0,1,1,1,anatomy.leg)
  part(leg,0x3e302b,0,-.619,0,1,1,1,anatomy.boot)
  part(arm,shirt,0,0,0,1,1,1,anatomy.sleeve)
  part(arm,skin,0,0,0,1,1,1,anatomy.forearm)
  part(arm,skin,0,-.604,.044,.177,.212,.19,stone)
  if(equipped){
   part(arm,0x333333,0,-.541,.03,.177,.075,.193,tube)
   part(arm,0x47382f,0,-.603,.042,.19,.147,.207,anatomy.plate)
   part(arm,cream,0,-.303,0,.236,.05,.258,tube)
   part(leg,ink,0,-.667,.05,.274,.085,.444,anatomy.plate)
   part(leg,0x424846,0,-.326,.115,.184,.198,.077,anatomy.plate)
   part(leg,0x384554,s*.109,-.155,.008,.102,.188,.212,anatomy.plate)
  }
 }
}
function protectionModel(k,accent=teal){
 const g=new T.Group()
 if(k===10){armor(g,accent);g.children.forEach(m=>m.position.y-=1.1)}
 else{
 part(g,0x44554b,0,0,0,.64,.41,.62,stone)
 part(g,0x253933,0,-.055,.052,.654,.07,.69,tube)
 part(g,0x607264,0,.021,.276,.179,.104,.062,anatomy.plate)
 for(const s of [-1,1])part(g,0x364238,s*.25,-.136,0,.099,.213,.24,anatomy.plate)
 }
 return g
}
// Bind each weapon to a rest point in body or thigh coordinates.
const sidearm=w=>w===3||w===11
const armorId=k=>k===9||k===10
const mounts=[
 null,[0,-.116,-.074,.208,.64],[0,-.151,-.043,-.188,.68],
 [0,-.196,-.057,0,.81],[-1,-.314,1.278,-.32,.9],[-1,-.114,1.26,-.475,.9],null,null,null,null,null,
 [2,.19,-.06,.02,.84],[-1,.32,1.22,-.29,.89],[-1,.093,1.29,-.492,.87],[-1,.261,1.18,-.432,.85],[-1,-.265,1.38,-.544,.79]
]
function rigActor(g){
 g.mounts=mounts.map((row,k)=>{
  if(!row)return
  const [leg,x,y,z,size]=row,slot=new T.Group()
  ;(leg<0?g:g.limbs[leg]).add(slot)
  slot.position.set(x,y,z);slot.rotation.set(Math.PI/2,0,sidearm(k)?Math.PI:k===5?-.38:k===4?.38:0)
  slot.scale.setScalar(size)
  if(k<=3||k===11){
   const depth=k===11?.31:[0,.6,.79,.45][k]
   part(slot,wood,0,0,.121+depth/2,sidearm(k)?.18:.105,sidearm(k)?.32:.194,depth,anatomy.plate)
   part(slot,0x523528,0,k===2?.041:0,.085+depth,sidearm(k)?.134:.09,.157,.102,anatomy.plate)
   part(slot,0x523528,0,0,.168,sidearm(k)?.19:.115,sidearm(k)?.337:.18,.061,anatomy.plate)
  }else{
   part(slot,wood,0,.041,.19,.175,.21,.084,anatomy.plate)
   part(slot,gold,0,.144,.19,.109,.024,.056)
  }
  return slot
 })
 for(const i of [1,3]){
  const arm=g.limbs[i],joint=new T.Group()
  joint.position.y=-.31
  for(const m of arm.children.slice(1,5)){
   joint.add(m);m.position.y+=.31
  }
  arm.add(joint);arm.joint=joint
  for(let n=0;n<4;n++)part(joint,0x685040,(i===1?1:-1)*.063,-.25-.03*n,.073,.064,.043,.115,stone)
 }
 g.raise=0
}
function syncMounts(g,p){
 for(const k of weaponIds){
  const slot=g.mounts[k]
  slot.visible=p.bag[k]!=null&&!p.dead
  if(!slot.visible)continue
  if(!slot.model){
   slot.model=weapon(k);slot.add(slot.model)
   if(g===source)source=null
  }
  slot.model.visible=g.w!==k
 }
}
// Two bone solve with an outward elbow pole and fixed segment lengths.
const downAxis=new T.Vector3(0,-1,0)
function bend(arm,target,side){
 const axis=target.sub(arm.position)
 const d=Math.min(.616,Math.max(.05,axis.length()))
 axis.normalize()
 const pole=new T.Vector3(side*.62,-1,-.58)
 pole.addScaledVector(axis,-pole.dot(axis)).normalize().multiplyScalar(Math.sqrt(.31**2-d*d/4))
 const upper=axis.multiplyScalar(d/2).clone().add(pole).normalize()
 arm.quaternion.setFromUnitVectors(downAxis,upper)
 const lower=axis.sub(pole).normalize().applyQuaternion(arm.quaternion.clone().invert())
 arm.joint.quaternion.setFromUnitVectors(downAxis,lower)
}
// All targets are in weapon space (+Z forward, +X towards the support hand).
function ramp(t,start,end){
 const v=T.MathUtils.clamp((t-start)/(end-start),0,1)
 return v*v*(3-2*v)
}
function reloadPose(model,w,t){
 const revolver=w===3
 const lift=ramp(t,0,.15)-ramp(t,.87,1)
 const wrist=new T.Vector3(.05,-.03,.403)
 if(w>=11){
  const piece=name=>model.getObjectByName(name)
  const pulse=(a,b,c,d)=>ramp(t,a,b)-ramp(t,c,d)
  const grip=pulse(.015,.14,.86,.992)
  const target=new T.Vector3()
  let roll=0
  if(w===13){
   // Each server cycle loads one shell. The fore-end cycles after firing.
   wrist.set(.05,-.015,.596)
   const shell=piece('shell'),push=ramp(t,.42,.78)
   shell.visible=t>.14&&t<.79
   shell.position.set(-.112*(1-push),-.26*(1-ramp(t,.14,.48))+.072*push,-.085*(1-push))
   target.set(.064-shell.position.z,-.113+shell.position.y,.197+shell.position.x)
   roll=.42*grip
  }else if(w===14){
   const angle=-.8*pulse(.06,.27,.76,.939)
   const hinge=piece('hinge'),shells=piece('shells')
   hinge.rotation.z=angle
   hinge.position.set(.23-.23*Math.cos(angle)+.04*Math.sin(angle),.04-.23*Math.sin(angle)-.04*Math.cos(angle),0)
   const pull=ramp(t,.25,.388)-ramp(t,.54,.75)
   const away=pulse(.35,.443,.49,.59)
   shells.visible=t<.436||t>.49
   shells.rotation.z=angle
   shells.position.set(-.196*pull,0,-.196*away).applyQuaternion(hinge.quaternion).add(hinge.position)
   target.set(.227,.096,0).applyQuaternion(hinge.quaternion).add(shells.position)
   target.set(.09-target.z,target.y,target.x)
   wrist.set(.047,-.029,.44)
   roll=.19*grip
  }else{
   const colt=w===11,uzi=w===12
   const magazine=piece('magazine')
   const away=pulse(.14,.37,.45,.646)
   const handle=pulse(.64,.758,.866,.975)
   const pull=pulse(.75,.828,.833,.89)
   magazine.visible=t<.365||t>.45
   magazine.position.set(colt||uzi?-.042*away:.06*away,-(uzi?.436:.349)*away,-.08*away)
   magazine.rotation.z=w===15?.12*away:0
   const bolt=piece(colt?'slide':'bolt')
   bolt.position.x=-(colt?.101:uzi?.152:.136)*pull
   const handlePoint=colt?new T.Vector3(.071,.117,-.038):uzi?new T.Vector3(.032,.246,.13):new T.Vector3(.137,.088,.226)
   handlePoint.z+=bolt.position.x
   target.set(.074-magazine.position.z,(colt?-.239:uzi?-.313:-.161)+magazine.position.y,(w===15?.248:-.053)+magazine.position.x)
   target.lerp(handlePoint,handle)
   target.x+=.105*Math.sin(Math.PI*handle)
   wrist.set(.055,-.035,colt?.012:uzi?.218:.482)
   roll=(colt?.32:uzi?-.25:.16)*handle
  }
  wrist.lerp(target,grip)
  return {wrist,lift,roll,grip}
 }
 if(revolver){
  const swing=ramp(t,.09,.25)-ramp(t,.76,.9)
  const angle=swing*1.36
  const side=.136*Math.sin(angle)
  const drop=.136*(1-Math.cos(angle))
  const crane=model.getObjectByName('crane')
  crane.rotation.x=-angle;crane.position.set(0,-.07*(1-Math.cos(angle)),-.07*Math.sin(angle))
  const barrel=model.getObjectByName('cylinder')
  barrel.position.set(0,-drop,-side)
  const rounds=model.getObjectByName('rounds')
  const eject=ramp(t,.25,.405),insert=ramp(t,.54,.71)
  const offset=-.24*eject+.05*ramp(t,.41,.47)+.19*insert
  const away=t<.44?ramp(t,.34,.44):1-ramp(t,.45,.58)
  rounds.position.set(offset,-drop-.34*away,-side-.08*away)
  rounds.visible=t<.42||t>.46
  wrist.set(.29,-.49,.08).lerp(new T.Vector3(side+.074,-drop+.04,.07+offset),ramp(t,.01,.23)-ramp(t,.9,1))
  wrist.y-=away*.34;wrist.x+=away*.08
  return {wrist,lift,roll:swing*.48,grip:swing}
 }
 const old=model.getObjectByName('magazine')
 if(!model.spare)model.spare=model.getObjectByName('replacement')
 if(!model.spare){
  model.spare=old.clone();model.spare.name='replacement'
  old.parent.add(model.spare)
 }
 const release=ramp(t,.13,.26),seat=ramp(t,.53,.655)
 const away=t<.4?ramp(t,.255,.38):1-ramp(t,.43,.535)
 const out=t<.4?release:1-seat
 const twist=out*(w===5?.24:.16)
 const x=.038*out+.035*away,y=-.135*out-.305*away,z=-.048*out-.105*away
 old.visible=t<.38||t>=.66
 model.spare.visible=t>=.43&&t<.66
 const mag=old.visible?old:model.spare
 mag.position.set(x,y,z);mag.rotation.z=twist
 const pull=ramp(t,.753,.84)-ramp(t,.84,.89)
 const bolt=model.getObjectByName('bolt')
 bolt.position.x=-(w===5?.155:.13)*pull
 const grip=ramp(t,.018,.13)-ramp(t,.88,.983)
 const handle=ramp(t,.65,.76)-ramp(t,.87,.976)
 const target=new T.Vector3(.075-z,-.164,.307)
 // Follow the curved magazine through the same rotation as its mesh.
 target.y=y-.164*Math.cos(twist)+.307*Math.sin(twist)
 target.z=x+.307*Math.cos(twist)+.164*Math.sin(twist)
 target.lerp(new T.Vector3(.153,.108,.24+bolt.position.x),handle)
 target.x+=.094*Math.sin(handle*Math.PI)+.055*away*Math.sin(Math.PI*ramp(t,.38,.43))
 wrist.lerp(target,grip)
 return {wrist,lift,roll:out*.12+handle*.33,grip}
}
function pumpCycle(model,pose,delay,reload){
 const t=1-delay/21
 const shift=reload?0:-.161*(ramp(t,.16,.45)-ramp(t,.5,.77))
 model.getObjectByName("pump").position.x=shift
 model.getObjectByName("bolt").position.x=shift*.69
 pose.wrist.z+=shift
}
function animateMovement(g,p,dt,t,blend,speed){
 const flat=p.flat||0
 g.run=(g.run||0)+(+!!p.sprint-(g.run||0))*blend
 g.walk=(g.walk||0)+(Math.min(1,speed*2)-(g.walk||0))*blend
 g.phase=(g.phase||0)+Math.min(.06,dt)*(13+6*g.run-5*flat)*g.walk
 g.bob=Math.sin(g.phase)*g.walk*(1+g.run)
 g.focus=(g.focus||0)+(+!!p.steady-(g.focus||0))*blend
 g.breath=Math.sin(t*.0028+p.id)*.008*(1-g.focus)*(p.exhausted?2:1)+Math.cos(2*g.phase)*.012*g.walk*(1+g.run)
 let obstruction=0
 if(p.w&&!p.dead){
  const {ex,ey,ez}=posture(p),a=g.rotation.y
  const probe=new T.Ray(new T.Vector3(p.x+ex,p.y+ey-.14,p.z+ez),new T.Vector3(Math.sin(a),-Math.tan(p.pitch||0),Math.cos(a)).normalize())
  const hit=new T.Vector3(),length=sidearm(p.w)?.69:p.w===15?1.34:1.04
  const sphere=new T.Sphere(probe.origin,length)
  for(const box of bounds)if(box.intersectsSphere(sphere)&&probe.intersectBox(box,hit))
   obstruction=Math.max(obstruction,1-ramp(hit.distanceTo(probe.origin),.32,length))
 }
 g.wall=(g.wall||0)+(obstruction-(g.wall||0))*blend
 return (.57+.25*g.run)*g.bob/(1+g.run)*(1-.77*flat)
}
function bladeMotion(w,remaining,reverse){
 const t=1-remaining,arc=Math.sin(Math.PI*t),cut=Math.sin((t-.45)*5)*arc*(reverse?-1:1)
 return w===1?{sweep:cut*.19,lift:arc*.08,thrust:arc**3*.31,roll:cut*.46}
 :{sweep:cut*.48,lift:arc*.19-cut*.13,thrust:arc*.14,roll:cut*1.14}
}
function carryPose(g,p,blend,swing,attack,aid,reload,reach){
 const w=g.w,gun=!!guns[w],long=gun&&!sidearm(w),blade=w===1||w===2
 const item=g.item,slot=g.mounts[w]
 const pose=gun?reloadPose(item,w,reload):null
 if(w===13)pumpCycle(item,pose,p.delay,reload)
 g.reloadProgress=reload
 const up=p.id===id?ads:p.aiming
 g.raise+=((up&&!p.swap&&!p.reload&&!p.use&&w?1:0)-g.raise)*blend
 const a=g.raise
 const swap=p.swap?Math.max(0,p.swap-T.MathUtils.clamp((performance.now()-g.swapStamp)/40,0,1)):0
 const travel=p.swap?(p.stowing?1-swap/14:swap/14):0
 const motion=Math.min(1,travel/.73)
 const f=motion*motion*(3-2*motion)
 const contact=Math.min(1,(1-travel)/.27)
 g.travel=f
 const arc=Math.sin(f*Math.PI)
 const wave=Math.sin(attack*Math.PI)
 const tilt=(p.id===id?pitch:p.pitch||0)*a
 item.scale.setScalar(mounts[w]?.[4]||1)
 if(gun){
  item.position.set(long?-.217:-.336+.145*a,1.03+.35*a+.135*pose.lift,.335+.112*a+.055*pose.lift)
  item.rotation.set(.57*(1-a-pose.lift)+tilt-.135*attack,(long?.71:.21)*(1-a)+.25*pose.lift,-.13*(1-a)-.24*pose.lift-pose.roll,'YXZ')
 }else if(blade){
  item.position.set(-.42+.204*wave,.803+.362*a+.31*wave,.238+.17*a+.23*wave)
  item.rotation.set(.89*(1-a)-.38*a-1.6*wave+tilt,-.36+.32*a+.72*wave,.37-.68*wave,'YXZ')
 }else{
  item.position.set(-.075,1.1+.2*aid,.405)
  item.rotation.set(0,.35,aid*.45)
 }
 const lower=Math.max(g.run,g.wall)*(1-reload)
 item.position.y+=g.breath-.11*lower
 item.position.x+=g.bob*.021
 item.position.z-=lower*.14
 item.rotation.x+=lower*.79
 item.rotation.y+=lower*.41
 if(blade&&attack){
  const m=bladeMotion(w,attack,g.reverse)
  item.position.x-=m.sweep
  item.position.y+=m.lift
  item.position.z+=m.thrust*.55
  item.rotation.y-=m.roll
  item.rotation.z+=m.roll
 }
 if(p.flat){
  item.position.y+=.36*p.flat
  item.position.z-=.46*p.flat
  item.rotation.x-=1.46*p.flat
 }
 if(g.inspect){
  item.position.lerp(new T.Vector3(-.2,1.272,.38),g.inspect)
  item.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(-.26,long?1.23:.86,g.turn*.79,'YXZ')),g.inspect)
 }
 if(slot&&f){
  const pos=slot.position.clone()
  if(slot.parent!==g)pos.applyQuaternion(slot.parent.quaternion).add(slot.parent.position)
  item.position.lerp(pos,f)
  item.position.x-=(long?.37:.115)*arc
  item.position.y+=(long?.32:.18)*arc
  item.quaternion.slerp(slot.parent===g?slot.quaternion:slot.parent.quaternion.clone().multiply(slot.quaternion),f)
 }
 const hand=(x,y,z)=>new T.Vector3(x,y,z).multiplyScalar(item.scale.x).applyQuaternion(item.quaternion).add(item.position)
 const right=new T.Vector3(-.415,.713,.105+.22*swing+.46*wave+.245*reach)
 const left=new T.Vector3(.415,.713,.105-.22*swing)
 if(w){
  const grip=hand(-.012,gun?-.095:-.02,sidearm(w)?-.069:-.02)
  const assist=long||reload?hand(...pose.wrist.toArray()):hand(.067,-.076,.016)
  // Move the gun with both hands instead of stretching the forearms.
  if(gun&&!f){
   const constrain=(point,shoulder,weight)=>{
    const delta=shoulder.clone().sub(point),d=delta.length()
    if(d<=.602)return
    delta.multiplyScalar(weight*(1-.602/d))
    item.position.add(delta);grip.add(delta);assist.add(delta)
   }
   for(let pass=0;pass<3;pass++){
    constrain(assist,g.limbs[3].position,long?1:Math.max(a,pose.lift))
    constrain(grip,g.limbs[1].position,1)
   }
  }
  right.lerp(grip,contact)
  if(long||w>=6||w===3)left.lerp(assist,(sidearm(w)?Math.max(a,pose.lift):1)*(1-ramp(f,0,.38)))
 }
 bend(g.limbs[1],right,-1);bend(g.limbs[3],left,1)
}
function actor(p){
 const g=new T.Group(),skin=0xb96e47,jeans=0x293d53
 const shirt=[teal,roof,0xeca72e,0x434881,0x992d54,0x417747,0xf5ebca,0x403539,0x3689c7,0x963acf][p.id-1]
 part(g,shirt,0,1,0,1,1,1,anatomy.torso)
 face(g,skin,ink)
 g.vest=protectionModel(10,shirt);g.vest.position.y=1.1;g.add(g.vest)
 g.helmet=protectionModel(9);g.helmet.position.y=1.853;g.add(g.helmet)
 const scarf=[0xc63224,0xffbb39,0x197c76][p.id%3]
 part(g,scarf,0,1.361,0,.526,.132,.43,tube)
 part(g,scarf,0,1.293,.195,.205,.143,.1,stone)
 part(g,wood,0,.74,0,.639,.106,.462,tube)
 part(g,gold,0,.74,.213,.128,.077,.032,anatomy.plate)
 part(g,ink,0,1.493,.19,.215,.057,.063,stone)
 part(g,0x552d22,0,1.431,.155,.14,.081,.088,stone)
 part(g,gold,0,1.647,.223,.384,.02,.025)
 for(const s of [-1,1]){
  part(g,0x18202a,s*.104,1.636,.21,.185,.115,.071,anatomy.plate,0,s*.27)
  part(g,ink,s*.201,1.65,.093,.024,.027,.207)
  part(g,wood,s*.262,.754,-.078,.14,.204,.189,anatomy.plate)
 }
 const wornPack=new T.Group();wornPack.name='wornPack';g.add(wornPack)
 part(wornPack,0x8c4a2d,0,1.032,-.288,.53,.541,.287,anatomy.plate)
 part(wornPack,0xb46a3c,0,.99,-.386,.409,.294,.15,anatomy.plate)
 part(wornPack,0x653c2a,0,1.139,-.381,.484,.133,.154,anatomy.plate)
 for(const s of [-1,1]){
  part(wornPack,wood,s*.143,1.02,-.456,.053,.26,.033,anatomy.plate)
  part(wornPack,gold,s*.143,1.047,-.477,.065,.044,.021,anatomy.plate)
 }
 const hatStart=g.children.length
 part(g,0xd8953f,0,1.833,0,1,1,1,anatomy.brim)
 part(g,0xebb450,0,1.862,0,1,1,1,anatomy.crown)
 part(g,wood,0,1.921,0,.638,.082,.6,tube)
 part(g,cream,0,1.961,0,.614,.02,.581,tube)
 g.hat=g.children.slice(hatStart)
 g.headParts=g.children.filter(m=>m.position.y>1.41).map(m=>[m,m.position.clone(),m.rotation.x])
 limbs(g,shirt,jeans,skin,true)
 rigActor(g)
 g.marks=[]
 for(const [mask,parent,x,y,d,side] of [[1,g,.144,1.55,.227],[2,g,-.135,1.024,.25],[4,g.limbs[3],0,-.17,.146,1],[8,g.limbs[0],0,-.235,.143,-1],[4,g.limbs[1],0,-.17,.146,-1],[8,g.limbs[2],0,-.235,.143,1]]){
 for(const s of [-1,1]){
 const z=s===-1&&mask===2?-.426:s*d
 const mark=new T.Group();parent.add(mark);mark.position.set(x,y,z)
 part(mark,0x862b21,0,0,0,.152,.134,.03,stone,.27)
 part(mark,0x49191a,.015,.006,s*.014,.068,.071,.016,stone)
 part(mark,0x902821,-.027,-.068,0,.033,.098,.019,stone)
 const cut=new T.Group();parent.add(cut);cut.position.set(x,y,z);cut.rotation.z=.62
 part(cut,0x76201a,0,0,0,.2,.04,.027)
 part(cut,0xc3402a,.012,.008,s*.014,.149,.013,.008)
 part(cut,0x862b21,-.055,-.038,0,.019,.082,.021,stone,-.62)
 g.marks.push({mask,mark,cut,side})
 }
 }
 g.position.set(p.x,p.y,p.z);scene.add(g);actors.set(p.id,g)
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
const sentries=new Map(),locals=villas.map(()=>[])
const warning=document.createElement('div')
warning.style.cssText='position:fixed;top:15%;left:50%;transform:translateX(-50%);background:#8c3026ee;color:#fff4d6;padding:10px 18px;border-radius:7px;pointer-events:none;z-index:2;text-align:center'
warning.hidden=true;document.body.append(warning)
function resident(v,r){
 const g=new T.Group(),guard=r>=5,child=r===1||r===2
 const shirt=[0x9b344c,0x348ab2,0xf5ab39,0x59804f,0x307672,0x313d39,0x313d39][r]
 const skin=r%2?0xa35f3f:0xc88154,hair=0x392321
 const body=(color,x,y,z,w,h,d,geo)=>part(g,color,x,y,z,w,h,d,geo)
 g.limbs=[];g.scale.setScalar(child?(r===1?.71:.6):1)
 body(shirt,0,1,0,1,1,1,anatomy.torso)
 face(g,skin,hair)
 if(!r)body(hair,0,1.58,-.189,.468,.553,.226,anatomy.plate)
 for(const s of [-1,1])body(ink,s*.091,1.63,.211,.049,.058,.031,stone)
 limbs(g,shirt,guard?ink:0x314555,skin,guard)
 body(wood,0,1.49,.205,.123,.032,.031,stone)
 if(guard){
  body(ink,0,1.86,0,.564,.265,.549,anatomy.plate)
  body(ink,0,1.824,.2,.445,.049,.327,anatomy.plate)
  armor(g,colors[v.site])
  body(gold,0,1.88,.254,.096,.082,.034,stone)
  const gun=weapon(3);gun.position.set(0,-.63,.05);gun.rotation.x=1.57;g.limbs[1].add(gun);g.item=gun
  g.signal=body(0xff4029,0,2.4,0,.09,.38,.09)
  g.dot=body(gold,0,2.1,0,.1,.1,.1)
  sentries.set(-(v.id*10+r),g)
 }else if(!r){
  body(0xc4575d,0,.76,0,.86,.61,.8,tube)
  body(cream,0,1.32,.21,.38,.065,.04)
  body(0x71aa81,0,1,.48,.6,.11,.45)
  for(const s of [-1,1])body(gold,s*.16,1.16,.5,.16,.22,.16,tube)
 }else if(child){
  body(cream,0,1.1,0,.68,.093,.448,tube)
  if(r===1)body(teal,0,1.85,.055,.541,.17,.673,anatomy.plate)
  else for(const s of [-1,1])body(hair,s*.29,1.73,-.08,.23,.28,.26,stone)
 }else if(r===3){
  body(0xe4b365,0,1.88,0,.96,.08,.96,tube)
  body(0xd59f4f,0,2,0,.58,.21,.58,tube)
  const hand=g.limbs[1]
  part(hand,wood,0,-.57,.05,.058,1.44,.058)
  part(hand,0xb6b0a5,0,-1.23,.05,.68,.08,.1)
 }else{
  body(0xae6335,0,1.03,.56,.78,.55,.62)
  for(const s of [-1,1])body(0xf1ba75,s*.26,1.03,.88,.075,.55,.04)
 }
 scene.add(g);return g
}
function syncResidents(homes,me){
 let text=''
 homes.forEach(([alarm,people],i)=>{
  const v=villas[i],near=watching||Math.hypot(me.x-v.x,me.z-v.z)<52
  if(alarm&&v.id===id)text='⚠ Вторжение на вашу виллу'
  else if(alarm&&!text&&Math.abs(me.x-v.x)<(v.angle%Math.PI?11:13)&&Math.abs(me.z-v.z)<(v.angle%Math.PI?13:11))text='Чужая вилла · Охрана подняла тревогу'
  people.forEach(([x,z,a,state],r)=>{
   let g=locals[i][r]
   if(!near){if(g)g.visible=false;return}
   if(!g)g=locals[i][r]=resident(v,r)
   if(!g.visible||!g.target)g.position.set(x/100,0,z/100)
   g.visible=state!==5
   g.target={x:x/100,z:z/100,y:0,a:a/100,state,w:3}
  })
 })
 warning.hidden=!text||me.dead>0
 if(warning.textContent!==text)warning.textContent=text
}
function animateResidents(t,blend){
 for(const group of locals)group.forEach((g,r)=>{
  if(!g.visible)return
  const p=g.target,dx=p.x-g.position.x,dz=p.z-g.position.z
  const step=Math.sin(t*(p.state===2?.017:.01)+r),stride=Math.min(.58,Math.hypot(dx,dz)*3)*step
  g.position.x+=dx*blend;g.position.z+=dz*blend
  g.rotation.y+=Math.atan2(Math.sin(p.a-g.rotation.y),Math.cos(p.a-g.rotation.y))*blend
  g.position.y=Math.abs(stride)*.08
  g.limbs.forEach((l,i)=>l.rotation.x=(i===0||i===3?1:-1)*stride)
  const pose=a=>{g.limbs[1].rotation.x=a;g.limbs[3].rotation.x=a}
  if(r>=5){
   const aiming=p.state===3||p.state===4
   g.signal.visible=g.dot.visible=aiming
   if(aiming)pose(-1.57-Math.max(0,((g.attack||0)-t)/220)*.3)
   else g.limbs[1].rotation.x=-.5
  }else if(p.state===6){pose(-1.9);g.rotation.x=.22}
  else{
   g.rotation.x=0
   if(r===0||r===4)pose(-1.03+(p.state===1?.12*step:0))
   else if(r===3)g.limbs[1].rotation.x=p.state===1?-.3+.28*step:-.4
   else if(p.state===1){pose(-1.4+step);g.position.y=.2*Math.abs(step)}
  }
 })
}
const menu=document.querySelector('section'),button=document.querySelector('section button'),hud=document.querySelector('aside')
const aim=document.querySelector('#aim'),hint=document.querySelector('output'),canvas=renderer.domElement
function showHint(p,prompt){
 let label=nearest?.pack?'ОБЫСКАТЬ':'ПОДОБРАТЬ',title=prompt,key='E',progress=0
 if(p.dead){label='ВОЗРОЖДЕНИЕ';title=Math.ceil(p.dead/25)+' с';key='♥';progress=1-p.dead/75}
 else if(p.use){label='ПЕРВАЯ ПОМОЩЬ';title=p.use===1?'Лечение':'Перевязка';key='+';progress=1-p.time/(p.use===1?40:23)}
 else if(p.packing){label='МАГАЗИН';title=p.packing>0?'Снаряжение':'Разрядка';key='Tab';progress=p.mags[Math.abs(p.packing)]/guns[magGun(Math.abs(p.packing))].capacity}
 else if(free){label='ОБЗОР';title='Вернуться в игру';key='ЛКМ'}
 else if(station(p)!==null){label='СНАБЖЕНИЕ';key='F';title=(station(p)?'Оружейная':'Городской склад')+(nearest?' · E — вещи рядом':'')}
 else if(!prompt&&p.w>=3&&!p.mag&&!p.reload){label=calibers[guns[p.w].ammo];title=loadedReserve(p)?'Перезарядить':'Проверить боезапас';key=loadedReserve(p)?'R':'Tab'}
 hint.hidden=supply.open||!title||!bag.hidden||orbit
 if(hint.hidden)return
 if(hint.querySelector('b').textContent!==title||hint.querySelector('small').textContent!==label){
 hint.querySelector('kbd').textContent=key
 hint.querySelector('small').textContent=label
 hint.querySelector('b').textContent=title
 }
 hint.querySelector('i').style.transform='scaleX('+progress+')'
}
const meds=houses.map(([x,z],i)=>{
 const g=weapon(5+supplies[i]);scene.add(g);g.position.set(x-1.08,1.13,z-1.6);return g
})
const pickups=houses.map(([x,z],i)=>{
 const g=weapon(gear[i]);scene.add(g);g.position.set(x,1.32,z-1.6);return g
})
function dryBush(g){
 const vertices=[],colors=[]
 function twig(a,b,color){
 vertices.push(...a.toArray(),...b.toArray())
 colors.push(...color.toArray(),...color.toArray())
 }
 for(let n=0;n<36;n++){
 const axis=new T.Vector3(rand()-.5,rand()-.5,rand()-.5).normalize()
 const side=new T.Vector3().crossVectors(axis,new T.Vector3(0,1,0)).normalize()
 const tone=new T.Color([0x703919,0xb46a2c,0xe5a34d,0x935421][n%4])
 let prev=new T.Vector3()
 for(let k=1;k<=8;k++){
 const a=k*.36,r=.33+rand()*.16
 const v=axis.clone().multiplyScalar(Math.sin(a)*r).addScaledVector(side,(Math.cos(a)-.45)*r*.69)
 twig(prev,v,tone)
 if(k>3)twig(v,v.clone().addScaledVector(axis,rand()*.22-.11).addScaledVector(side,.09),tone)
 prev=v
 }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.add(new T.LineSegments(geometry,new T.LineBasicMaterial({vertexColors:true})))
 for(let k=0;k<12;k++)part(g,k%2?0xa35e2c:0xd08b41,0,0,0,.024,.65,.023,box,k*2.4,k).rotation.x=k*.65
}
function makePool(){
 const g=new T.Group();scene.add(g);g.visible=false
 const material=new T.MeshBasicMaterial({color:0x821b17,transparent:true,depthWrite:false})
 const surface=new T.CircleGeometry(1,32),points=surface.attributes.position
 for(let j=1;j<=33;j++){
 const a=(j-1)*Math.PI/16,r=.55+.07*Math.sin(5*a)+.035*Math.cos(9*a)
 points.setXYZ(j,r*Math.cos(a),r*.76*Math.sin(a),0)
 }
 const stain=new T.Mesh(surface,material);stain.rotation.x=-Math.PI/2;g.add(stain)
 const drops=Array.from({length:11},(_,j)=>{
 const m=new T.Mesh(stone,material);g.add(m)
 const a=j*2.4,speed=1+rand()*1.7
 return {m,vx:Math.cos(a)*speed,vz:Math.sin(a)*speed,vy:rand()*1.8}
 })
 g.flow=age=>{
 material.opacity=Math.min(1,(12-age)/2.5)
 stain.scale.setScalar(.05+.95*(1-Math.exp(-age*1.6)))
 for(const {m,vx,vz,vy} of drops){
 const land=(vy+Math.sqrt(vy*vy+6.86))/9.8,t=Math.min(age,land)
 m.position.set(vx*t,Math.max(0,.35+vy*t-4.9*t*t),vz*t)
 m.scale.set(.074,t===land?.009:.074,.074)
 }
 }
 return g
}
const fauna=Array.from({length:18},(_,i)=>{
 const g=new T.Group();scene.add(g);g.visible=false
 if(i<12){
 g.pool=makePool()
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
 dryBush(g)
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
function signBoard(x,y,z,angle,text,width){
 const label=document.createElement('canvas');label.width=512;label.height=96
 const ctx=label.getContext('2d')
 ctx.fillStyle='#153739';ctx.fillRect(0,0,512,96)
 ctx.fillStyle='#ffdc8c';ctx.font='bold 58px Arial';ctx.textAlign='center';ctx.fillText(text,256,69,485)
 const map=new T.CanvasTexture(label);map.colorSpace=T.SRGBColorSpace
 const panel=new T.Mesh(new T.PlaneGeometry(width,.57),new T.MeshBasicMaterial({map,side:T.DoubleSide}))
 panel.position.set(x,y,z);panel.rotation.y=angle;scene.add(panel)
}
const racks=villas.map(v=>{
 const [x,z]=v.point(-8.5,5.13)
 signBoard(x,2.68,z,v.angle,'ARMERÍA',3.75)
 const rack=new T.Group();scene.add(rack)
 const [u,l]=v.point(-8.5,0)
 rack.position.set(u,0,l);rack.rotation.y=v.angle
 part(rack,0x243638,0,1.81,.16,4.2,1.78,.09)
 for(let j=0;j<7;j++)part(rack,0x435454,0,1.13+j*.23,.22,4.12,.032,.04)
 const items=[]
 for(const k of [...weaponIds,6,7,8]){
  const model=k===8?boxes[0].clone():weapon(k)
  rack.add(model);items[k]=model
  model.rotation.y=isWeapon(k)?-Math.PI/2:0
  model.position.set(0,0,0)
  const index=weaponIds.indexOf(k)
  if(index>=0){
   const size=new T.Box3().setFromObject(model).getSize(new T.Vector3())
   model.scale.setScalar(Math.min(.96,.75/size.x,.41/size.y))
  }
  const center=new T.Box3().setFromObject(model).getCenter(new T.Vector3())
  const [a,b]=index>=0?[(index%5-2)*.817,index<5?2.36:1.81]:[(k-7)*1.3,1.15]
  model.position.set(a,b,index>=0?.36:.75).sub(center)
 }
 return {rack,items}
})
const market=new T.Group();scene.add(market)
market.position.set(depot[0],0,depot[1]);market.rotation.y=-Math.PI/2
part(market,wood,0,.47,0,3,.94,1.2)
for(let i=0;i<12;i++)part(market,i%2?teal:cream,(i-5.5)*.28,2.87,0,.28,.14,1.9)
for(const s of [-1,1])part(market,wood,s*1.41,1.83,-.48,.13,1.83,.13)
for(const k of [6,7,8]){
 const m=armorId(k)?protectionModel(k):calibers[k]||magGun(k)?ammoModel(k):weapon(k);m.position.set((k-7)*.85,1.15,0);market.add(m)
}
signBoard(depot[0]-.67,2.55,depot[1],-Math.PI/2,'SUMINISTROS',3.05)
const radar=document.querySelector('#radar'),mapCtx=radar.getContext('2d')
const hurt=document.querySelector('#hurt'),injury=document.querySelector('#injury')
let flash=0
// Bake the static town once. Live markers use the same camera projection.
const atlas=document.createElement('canvas'),lensMap=new T.OrthographicCamera(-144,144,144,-144,.1,550)
atlas.width=atlas.height=2048
function bakeTown(){
 lensMap.position.set(99,216,180);lensMap.lookAt(0,0,0)
 const fog=scene.fog,hidden=[...pickups,...meds,...boxes].filter(g=>g.visible)
 try{
  hidden.forEach(g=>g.visible=false);scene.fog=null
  renderer.setPixelRatio(1);renderer.setSize(atlas.width,atlas.height,false)
  renderer.render(scene,lensMap)
  atlas.getContext('2d').drawImage(canvas,0,0)
 }finally{
  hidden.forEach(g=>g.visible=true);scene.fog=fog;onresize()
 }
}
function mapPoint(x,z){
 const v=new T.Vector3(x,elevation(x,z),z).project(lensMap)
 return [(1+v.x)*atlas.width/2,(1-v.y)*atlas.height/2]
}
function bearing(angle){
 const [x,y]=mapPoint(-Math.sin(angle),-Math.cos(angle))
 return Math.atan2(x-atlas.width/2,atlas.height/2-y)
}
let mapBorder
function drawMap(p){
 if(!mapBorder){
  mapBorder=new Path2D()
  for(let side=0;side<4;side++)for(let n=-edge;n<edge;n+=2){
   const x=[n,edge,-n,-edge][side],z=[-edge,n,edge,-n][side]
   mapBorder.lineTo(...mapPoint(x,z))
  }
  mapBorder.closePath()
 }
 const ctx=mapCtx,[cx,cy]=mapPoint(p.x,p.z),zoom=1
 ctx.setTransform(1,0,0,1,180,180)
 ctx.fillStyle='#192928';ctx.fillRect(-180,-180,360,360)
 ctx.save()
 ctx.scale(zoom,zoom);ctx.translate(-cx,-cy)
 ctx.clip(mapBorder)
 ctx.drawImage(atlas,0,0)
 for(const v of villas){
  const [u,w]=mapPoint(v.x,v.z)
  ctx.fillStyle=v.owner===id?'#ffd36a':'#ffe6c1';ctx.beginPath();ctx.arc(u,w,14,0,Math.PI*2);ctx.fill()
  ctx.fillStyle='#192928';ctx.font='bold 18px Arial';ctx.textAlign='center';ctx.fillText(v.owner||"–",u,w+6)
 }
 for(const pos of [depot,...villas.filter(v=>v.owner===id).map(v=>v.point(-8.5,2.5))]){
  const [x,y]=mapPoint(...pos)
  ctx.fillStyle='#183d39';ctx.fillRect(x-11,y-11,22,22)
  ctx.fillStyle='#ffdb75';ctx.font='bold 18px Arial';ctx.textAlign='center';ctx.fillText('F',x,y+6)
 }
 for(const [x,z] of houses){
  const [u,v]=mapPoint(x,z+3.4)
  ctx.beginPath();ctx.arc(u,v,4,0,Math.PI*2);ctx.fillStyle='#69f4de';ctx.fill()
  ctx.strokeStyle='#183d39';ctx.lineWidth=2;ctx.stroke()
 }
 ctx.restore()
 for(const [key,g] of actors)if(key!==id&&!g.target.dead){
  const [u,v]=mapPoint(g.position.x,g.position.z)
  ctx.beginPath();ctx.arc((u-cx)*zoom,(v-cy)*zoom,6,0,Math.PI*2)
  ctx.fillStyle='#cf3c2a';ctx.fill();ctx.strokeStyle='#fff4d5';ctx.lineWidth=2;ctx.stroke()
 }
 ctx.beginPath();ctx.arc(0,0,175,0,Math.PI*2);ctx.strokeStyle='#182a29';ctx.lineWidth=12;ctx.stroke()
 ctx.save()
 const north=bearing(0)
 ctx.rotate(north);ctx.translate(0,-153);ctx.rotate(-north)
 ctx.fillStyle='#192928';ctx.beginPath();ctx.arc(0,0,18,0,Math.PI*2);ctx.fill()
 ctx.textAlign='center';ctx.fillStyle='#fff0c1';ctx.font='bold 22px Arial';ctx.fillText('N',0,8)
 ctx.restore();ctx.rotate(bearing(yaw))
 ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(13,13);ctx.lineTo(0,7);ctx.lineTo(-13,13);ctx.closePath()
 ctx.lineWidth=4;ctx.stroke();ctx.fillStyle='#ffcb48';ctx.fill()
}
const transient=[],lineUI=document.querySelector('#voiceLine')
let speechUntil=0,subtitleTimer
function react(g,dead,blade,volume){
 if(!effects||effects.state!=='running'||volume<.11)return
 const now=performance.now()
 if(!dead&&now<g.nextCry)return
 g.nextCry=now+850
 const t=effects.currentTime,duration=dead?1.15:.39
 const osc=effects.createOscillator(),gain=effects.createGain()
 osc.type='sawtooth'
 osc.frequency.setValueAtTime(dead?165:121,t)
 osc.frequency.exponentialRampToValueAtTime(dead?315:162,t+.075)
 osc.frequency.exponentialRampToValueAtTime(dead?65:78,t+duration)
 for(const hz of dead?[760,1200,2550]:[480,940,2100]){
 const filter=effects.createBiquadFilter();filter.type='bandpass'
 filter.frequency.value=hz;filter.Q.value=6
 osc.connect(filter).connect(gain)
 }
 gain.gain.setValueAtTime(.001,t)
 gain.gain.linearRampToValueAtTime(volume*(dead?.45:.31),t+.045)
 gain.gain.exponentialRampToValueAtTime(.001,t+duration)
 gain.connect(effects.destination);osc.start(t);osc.stop(t+duration)
 if(blade){
 const src=effects.createBufferSource(),hp=effects.createBiquadFilter(),level=effects.createGain()
 src.buffer=noise;hp.type='highpass';hp.frequency.value=3400
 level.gain.setValueAtTime(volume*.14,t);level.gain.exponentialRampToValueAtTime(.001,t+.18)
 src.connect(hp).connect(level).connect(effects.destination);src.start(t);src.stop(t+.18)
 }
 if(!dead&&now<speechUntil)return
 speechUntil=now+1550
 const lines=dead?['¡Nooo!','¡Ay, Dios mío!']:['¡Mierda!','¡Carajo!','¡Maldita sea!','¡Joder!']
 const phrase=lines[Math.floor(Math.random()*lines.length)]
 lineUI.textContent=phrase;lineUI.style.opacity=1
 clearTimeout(subtitleTimer);subtitleTimer=setTimeout(()=>lineUI.style.opacity=0,1400)
 if(window.speechSynthesis&&window.SpeechSynthesisUtterance){
 const voice=speechSynthesis.getVoices().find(v=>v.lang.startsWith('es'))
 const utterance=new SpeechSynthesisUtterance(phrase)
 if(voice)utterance.voice=voice
 utterance.lang=voice?.lang||'es-MX';utterance.volume=volume*.85
 utterance.pitch=dead?1.15:.78;utterance.rate=dead?.83:1.16
 if(dead)speechSynthesis.cancel()
 if(!speechSynthesis.speaking)speechSynthesis.speak(utterance)
 }
}
function terrain(x,y,z){
 let floor=indoors({x,y,z})?.084:elevation(x,z)+.034
 for(const [u,v,w,d,h] of solids)if(h<=y+.04&&Math.abs(x-u)<w/2&&Math.abs(z-v)<d/2)floor=Math.max(floor,h+.012)
 return floor
}
function animateFor(model,duration,step){
 scene.add(model);transient.push({model,duration,step,start:performance.now()})
}
function bleed(g,burst=false){
 const p=g.target,side=p.side||1
 const height=({1:1.59,2:1,4:.99,8:.4}[p.hitZone]||1)
 const lateral=side*(p.hitZone===4?.42:.16)
 const {x,y,z}=g.localToWorld(new T.Vector3(lateral,height,.23))
 const speed=burst?1.65:.35,vx=(Math.random()-.5)*speed,vz=(Math.random()-.5)*speed
 const floor=terrain(x,p.y,z),vy=burst?1.25:0
 const land=(vy+Math.sqrt(vy*vy+19.6*Math.max(0,y-floor)))/9.8
 const drop=part(scene,0x881e19,x,y,z,.046,.09,.046,stone)
 const radius=.07+Math.random()*.11
 animateFor(drop,6,(age)=>{
 const t=Math.min(land,age)
 drop.position.set(x+vx*t,Math.max(floor,y+vy*t-4.9*t*t),z+vz*t)
 if(age>=land){
 const r=radius*Math.min(1,(age-land)*9,6-age)
 drop.scale.set(r,.012,r*.74)
 }
 })
}
// Verlet particles in world coordinates. A braced torso carries the original meshes.
function ragdoll(g,corpse,limbs,side){
 const nodes=[],links=[],bones=[],step=1/90
 const V=T.Vector3,delta=new V(),closest=new V()
 const walls=bounds.filter(b=>b.distanceToPoint(corpse.position)<7)
 function particle(pos,r){
  const impulse=new V((side||1)*(.3+pos.y*.25),.25,-pos.y*1.35).applyAxisAngle(new V(0,1,0),g.rotation.y)
  const point=corpse.localToWorld(pos.clone())
  nodes.push({point,last:point.clone().addScaledVector(impulse,-step),r})
  return point
 }
 function link(a,b){links.push([a,b,a.distanceTo(b)])}
 const pelvis=particle(new V(0,.715,0),.21)
 const chest=particle(new V(0,1.286,0),.23)
 const head=particle(new V(0,1.66,0),.22)
 const frame=[pelvis,chest,head,...limbs.map(m=>particle(m.position,m.joint?.14:.16))]
 for(let i=1;i<frame.length;i++)for(let j=0;j<i;j++)link(frame[i],frame[j])
 limbs.forEach((m,i)=>{
  if(m.parent!==corpse)return
  let root=frame[i+3]
  for(const bone of m.joint?[m,m.joint]:[m]){
   const len=m.joint?.31:.67
   const end=particle(corpse.worldToLocal(bone.localToWorld(new V(0,-len,0))),.114)
   link(root,end)
   bones.push({bone,root,end})
   root=end
  }
 })
 function advance(){
  for(const {point,last} of nodes){
   delta.subVectors(point,last).multiplyScalar(.988)
   last.copy(point);point.add(delta);point.y-=12*step*step
  }
  for(let pass=0;pass<6;pass++){
   for(const [a,b,len] of links){
    delta.subVectors(b,a).multiplyScalar(.5*(1-len/Math.max(.0001,a.distanceTo(b))))
    a.add(delta);b.sub(delta)
   }
   for(const {point,last,r} of nodes){
    const floor=elevation(point.x,point.z)+r
    let friction=point.y<=floor
    point.y=Math.max(point.y,floor)
    for(const box of walls){
     box.clampPoint(point,closest)
     delta.subVectors(point,closest)
     if(delta.lengthSq()>=r*r)continue
     if(!delta.lengthSq())delta.subVectors(last,point)
     if(!delta.lengthSq())delta.y=1
     point.copy(closest).add(delta.normalize().multiplyScalar(r))
     friction=true
    }
    if(friction)last.lerp(point,.22)
   }
  }
 }
 const scale=corpse.scale.clone()
 let elapsed=0
 animateFor(corpse,6,age=>{
  while(elapsed+step<=Math.min(age,2.8)){advance();elapsed+=step}
  const up=chest.clone().sub(pelvis).normalize()
  const across=frame[6].clone().sub(frame[4]).normalize()
  const front=across.clone().cross(up).normalize()
  corpse.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(across.crossVectors(up,front),up,front))
  corpse.scale.copy(scale).multiplyScalar(Math.min(1,6-age))
  corpse.position.copy(pelvis).addScaledVector(up,-.715*corpse.scale.y)
  for(const {bone,root,end} of bones){
   const inv=bone.parent.getWorldQuaternion(new T.Quaternion()).invert()
   bone.quaternion.setFromUnitVectors(downAxis,delta.subVectors(end,root).normalize().applyQuaternion(inv))
  }
 })
}
function fall(g,zone,side,sever){
 const corpse=g.clone()
 const limbs=g.limbs.map(m=>{
  const copy=corpse.children[g.children.indexOf(m)]
  if(m.joint)copy.joint=copy.children[m.children.indexOf(m.joint)]
  return copy
 })
 corpse.getObjectByName('wornPack').visible=false
 corpse.visible=true;corpse.position.copy(g.position)
 const floor=terrain(g.position.x,g.position.y,g.position.z)
 const itemIndex=g.children.indexOf(g.item)
 if(itemIndex>=0)corpse.children[itemIndex].visible=false
 const limb=zone===8?(side>0?2:0):(side>0?3:1)
 if(sever&&[1,4,8].includes(zone)){
 const loose=new T.Group()
 const pieces=zone===1?g.headParts.map(([m])=>corpse.children[g.children.indexOf(m)]):[corpse.children[g.children.indexOf(g.limbs[limb])]]
 const center=zone===1?new T.Vector3(0,1.68,0):pieces[0].position.clone()
 const origin=corpse.localToWorld(center.clone())
 for(const m of pieces){m.position.sub(center);loose.add(m)}
 loose.position.copy(origin)
 animateFor(loose,6,age=>{
 const u=Math.min(1,age)
 loose.position.set(origin.x+side*u,Math.max(floor+.19,origin.y+2.6*u-5*u*u),origin.z+.53*u)
 loose.rotation.set(u*4.6,g.target.a+u*2,u*1.6)
 loose.scale.setScalar(Math.min(1,6-age))
 })
 }
 ragdoll(g,corpse,limbs,side)
}
// Cutoff, sole resonance, scuff length, balance between grit and heel.
const stepTones={
 sand:[2200,92,.21,.38],road:[1350,120,.125,.31],tile:[3900,245,.088,.18],
 stone:[2900,165,.103,.25],wood:[820,190,.19,.16],water:[5100,78,.24,.46]
}
function footstep(g,p,listener){
 const prev=g.target
 if(!prev||prev.dead||p.dead||p.v||watching){g.stride=0;return}
 const travel=Math.hypot(p.x-prev.x,p.z-prev.z)
 if(!travel||travel>2)return
 g.stride=(g.stride||0)+travel
 const length=p.flat?.79:p.c?1.14:p.sprint?2.45:1.9
 if(g.stride<length)return
 g.stride%=length
 if(!effects||effects.state!=='running')return
 const dx=p.x-listener.x,dz=p.z-listener.z,d=Math.hypot(dx,dz,p.y-listener.y)
 const level=(p.flat?.24:p.c?.4:p.sprint?1.24:.83)*Math.max(0,1-d/26)/(1+.16*d)
 if(level<.035)return
 const surface=footSurface(p),[cut,hz,time,grit]=stepTones[surface]
 const now=effects.currentTime,rate=.91+.18*Math.random()
 const out=effects.createStereoPanner()
 out.pan.value=(dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(1,d)
 out.connect(effects.destination)
 function envelope(node,delay,duration,amp){
  const gain=effects.createGain(),t=now+delay
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(level*amp,t+.006)
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
  node.connect(gain).connect(out)
 }
 const heel=effects.createOscillator()
 heel.frequency.setValueAtTime(hz*rate,now)
 heel.frequency.exponentialRampToValueAtTime(hz*.42,now+time)
 envelope(heel,0,time,p.flat?.025:.104)
 heel.start(now);heel.stop(now+time)
 for(const delay of [0,time*.39]){
  const src=effects.createBufferSource(),filter=effects.createBiquadFilter()
  src.buffer=noise
  filter.type='bandpass';filter.frequency.value=cut*rate*(delay?.58:1)
  src.connect(filter);envelope(filter,delay,time,grit*(delay?.56:1))
  src.start(now+delay,Math.random()*.23,time)
 }
}
function impact(local,head){
 if(!effects||effects.state!=='running')return
 const t=effects.currentTime
 const node=effects.createOscillator(),gain=effects.createGain()
 node.type=local?'triangle':'sine'
 node.frequency.setValueAtTime(local?176:head?1470:990,t)
 node.frequency.exponentialRampToValueAtTime(local?48:550,t+.085)
 gain.gain.setValueAtTime(local?.55:.23,t)
 gain.gain.exponentialRampToValueAtTime(.0001,t+.16)
 node.connect(gain).connect(effects.destination);node.start();node.stop(t+.17)
 sound(1,local?1.6:.8)
}
const staminaBar=document.querySelector('#stamina'),effort=document.querySelector('#effort')
function showStamina(p){
 const status=p.exhausted?'Восстановление':p.steady?'Дыхание задержано':p.sprint?'Спринт':p.aiming&&guns[p.w]?'Shift · задержать дыхание':'Выносливость'
 effort.textContent=status+'　'+Math.ceil(p.stamina)+'%'
 staminaBar.style.transform='scaleX('+p.stamina/100+')'
 staminaBar.style.background=p.exhausted?'#ff846b':p.steady?'#95dcff':p.stamina<30?'#ffcc75':'#7ce4bc'
}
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
// Attack pitch, low tail, noise cutoff, decay, delayed outdoor reflection.
const reports={
 11:[186,65,6200,.225,.064],
 12:[242,92,8500,.118,.038],
 13:[122,36,3730,.56,.11],
 14:[99,30,2850,.67,.085],
 15:[201,45,7550,.49,.185]
}
function gunReport(kind,volume){
 const [attack,tail,cut,decay,echo]=reports[kind],now=effects.currentTime
 for(const delay of [0,echo]){
  const start=now+delay,amp=volume*(delay?.135:.56)
  const source=effects.createBufferSource(),filter=effects.createBiquadFilter(),gain=effects.createGain()
  source.buffer=noise;source.loop=true
  filter.type='lowpass'
  filter.frequency.setValueAtTime(delay?cut*.43:cut,start)
  filter.frequency.exponentialRampToValueAtTime(310,start+decay)
  gain.gain.setValueAtTime(amp,start)
  gain.gain.exponentialRampToValueAtTime(.0001,start+decay)
  source.connect(filter).connect(gain).connect(effects.destination)
  source.start(start);source.stop(start+decay)
 }
 const osc=effects.createOscillator(),env=effects.createGain()
 osc.type=kind===12||kind===15?'triangle':'sine'
 osc.frequency.setValueAtTime(attack,now)
 osc.frequency.exponentialRampToValueAtTime(tail,now+decay*.38)
 env.gain.setValueAtTime(volume*.39,now)
 env.gain.exponentialRampToValueAtTime(.0001,now+decay*.62)
 osc.connect(env).connect(effects.destination);osc.start(now);osc.stop(now+decay)
}
function sound(kind,volume=1){
 if(!effects||effects.state!=='running')return
 if(reports[kind])return gunReport(kind,volume)
 const t=effects.currentTime,rifle=kind>=4,click=kind<3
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
const grips=new Map()
const wristShape=profile([[-.5,.087,.08],[-.23,.093,.083],[.36,.059,.055],[.5,.056,.053]])
function gripRig(w){
 if(grips.has(w))return grips.get(w)
 const rig=new T.Group(),leather=0x392f2a,skin=0xc17a50
 rig.weapon=weapon(w);rig.add(rig.weapon)
 rig.arms=[]
 for(const side of [-1,1]){
  const support=side===1,rifle=!!guns[w]&&!sidearm(w)
  if(support&&(w===1||w===2))continue
  const hand=new T.Group()
  rig.add(hand)
  if(support)rig.support=hand
  const palm=new T.Vector3(support?(rifle?.045:w?.11:.57):w===6||w===7?-.1:-.035,
   !w?0:w===6||w===7?-.07:support?-.025:w<3?-.034:-.1,support&&rifle?.455:sidearm(w)?-.077:-.025)
  const sections=[]
  function section(color,t,length,shape,width=1){
   const mesh=part(hand,color,0,0,0,width,1,width,shape)
   sections.push({mesh,t,length})
  }
  section(skin,.5,-1,wristShape)
  section(0x285451,.16,-.42,tube,.218)
  section(0x467772,.36,.056,tube,.216)
  section(leather,.83,.078,tube,.153)
  section(support?gold:ink,.85,.014,tube,.16)
  const fist=new T.Group()
  rig.arms.push({fist,palm,hand,sections,support,rifle})
  hand.add(fist);fist.position.copy(palm)
  if(support&&rifle)fist.rotation.z=-1.38
  else if(w===1||w===2)fist.rotation.x=Math.PI/2
  part(fist,leather,0,0,0,.135,.17,.157,anatomy.plate)
  part(fist,0x645042,side*.057,0,0,.04,.119,.124,stone)
  for(let i=0;i<4;i++){
   const y=.059-i*.039
   part(fist,0x504139,-side*.021,y,.065,.114,.044,.063,anatomy.plate)
   part(fist,skin,-side*.079,y,.045,.054,.041,.086,stone)
  }
  part(fist,skin,-side*.072,.044,-.035,.068,.075,.122,stone,side*.32)
 }
 grips.set(w,rig)
 return rig
}
// Keep elbows below and outside the camera, independent of weapon roll.
function viewArms(rig,w,pose,travel,raise){
 const inverse=firstWeapon.quaternion.clone().invert()
 for(const {fist,palm,hand,sections,support,rifle} of rig.arms){
  const elbow=new T.Vector3(support?-.48:.46,-.57,-.19)
  elbow.sub(firstWeapon.position).applyQuaternion(inverse)
  fist.position.copy(palm)
  if(support&&pose){
   fist.position.copy(pose.wrist)
   const retreat=rifle?ramp(travel,0,.4):1-Math.max(raise,pose.lift)
   if(!rifle&&!pose.lift)fist.position.set(.079,-.096,-.01)
   fist.position.lerp(elbow,retreat*.94)
   fist.rotation.z=rifle?-1.38+pose.grip*1.28:-.37
   hand.visible=retreat<.94
  }
  const dir=fist.position.clone().sub(elbow),distance=dir.length()
  dir.normalize()
  for(const {mesh,t,length} of sections){
   mesh.position.copy(elbow).lerp(fist.position,t)
   mesh.scale.y=length<0?-length*distance:length
   mesh.quaternion.setFromUnitVectors(T.Object3D.DEFAULT_UP,dir)
  }
 }
}
firstWeapon.position.set(.31,-.28,-.61);firstWeapon.rotation.y=Math.PI
let driftX=0,driftY=0,lastAimSend=0
let yaw=start.a-Math.PI,pitch=.18,keys=new Set(),free=true,locked=false,dirty=false,hitUntil=0
const bag=document.querySelector('#bag'),slots=document.querySelector('#slots'),modes=document.querySelector('#modes')
const views=['Смешанный','От первого лица','От третьего лица']
let view=Number(localStorage.getItem('cameraMode'))||0,orbit=false,orbitYaw=0,orbitPitch=0,camDistance=4.7
const previewImages=[]
function makeIcons(){
 const studio=new T.Scene(),lens=new T.OrthographicCamera(-1,1,.46,-.46,.01,20)
 studio.add(new T.HemisphereLight(0xfffaff,0xffd5ac,2))
 const lamp=new T.DirectionalLight(0xfff6d2,2.4);lamp.position.set(3,5,4);studio.add(lamp)
 renderer.setPixelRatio(1);renderer.setSize(400,184,false);renderer.setClearColor(0,0)
 for(let i=1;i<stockLimit.length;i++){
 const model=armorId(i)?protectionModel(i):calibers[i]||magGun(i)?ammoModel(i):weapon(i);model.position.set(0,0,0);studio.add(model);model.rotation.set(-.1,!isWeapon(i)?.35:-1.35,.1)
 const bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3())
 model.position.sub(bounds.getCenter(new T.Vector3()))
 lens.position.z=5;lens.zoom=Math.min(1.86/size.x,.84/size.y,3);lens.updateProjectionMatrix()
 renderer.render(studio,lens)
 previewImages[i]=canvas.toDataURL();studio.remove(model)
 }
 renderer.setClearColor(0,1);onresize()
}
makeIcons()
bakeTown()
const sky=createSky(scene,ambient,sun,part,stone,houses)
const clockOrigin=origin
const gunFX=createGunFX(scene)
const activeModel=g=>g===actors.get(id)&&firstWeapon.visible?firstWeapon.children[0]?.weapon:g.item
const slotButtons=Array.from({length:stockLimit.length},(_,i)=>{
 if(i>=8&&!isWeapon(i))return null
 const b=document.createElement('button');(isWeapon(i)?document.querySelector('#belt'):slots).append(b)
 b.innerHTML='<b>'+(i>=11?'⇧'+(i-10):i)+'　'+(names[i]||treatment[i-5])+'</b>'+(i?'<img alt="" src="'+previewImages[i]+'">':'<div style="font-size:38px;text-align:center;padding:12px">✊</div>')+'<span></span>'
 b.onclick=()=>choose(i)
 return b
})
const ammoPanel=document.querySelector('#ammoPanel')
let ammoKey=''
function loadedReserve(p){
 const slots=magSlots(p.w)
 return slots.length?slots.reduce((total,k)=>total+(p.mags[k]||0),0):p.rounds[guns[p.w]?.ammo]||0
}
function ammoModel(k){
 if(magGun(k)){
  const model=weapon(magGun(k)).getObjectByName('magazine').clone()
  const wrap=new T.Group()
  wrap.add(model)
  model.position.sub(new T.Box3().setFromObject(model).getCenter(new T.Vector3()))
  return wrap
 }
 return boxes[0].clone()
}
function renderAmmo(p){
 const key=JSON.stringify([p.w,p.mag,p.rounds,p.mags,p.packing,!!p.swap,!!p.dead,!!p.time,!!p.reload,dropping])
 if(key===ammoKey)return
 ammoKey=key
 ammoPanel.replaceChildren()
 const spec=guns[p.w],busy=p.dead||p.time||p.reload||p.swap
 function line(text){
  const el=document.createElement('div')
  const label=document.createElement('b');label.textContent=text;el.append(label)
  ammoPanel.append(el);return el
 }
 function action(el,text,cmd,disabled=false){
  const b=document.createElement('button');b.textContent=text;b.disabled=!!disabled
  b.onclick=()=>{send(cmd);if(dropping)setDrop(false)}
  el.append(b)
 }
 const title=line(spec?names[p.w]+' · '+calibers[spec.ammo]+' · '+p.mag+' / '+spec.capacity:'Патроны и магазины')
 if(p.packing)action(title,'Остановить',500)
 else if(spec&&!dropping)action(title,'Перезарядить · R','KeyR',busy||p.mag===spec.capacity||!loadedReserve(p)||magSlots(p.w).length&&!bestMag(p))
 const rounds=line('Россыпь')
 for(const [key,n] of Object.entries(p.rounds)){
  const k=Number(key)
  if(!n&&k!==spec?.ammo)continue
  const label=calibers[k]+' × '+n
  if(dropping)action(rounds,label,k===8?18:200+k,!n||busy||p.packing)
  else{
   const badge=document.createElement('span')
   badge.textContent=label;badge.classList.toggle('match',k===spec?.ammo);rounds.append(badge)
  }
 }
 if(rounds.children.length===1)rounds.append('Нет патронов')
 const ids=Object.keys(p.mags).map(Number).sort((a,b)=>Number(magGun(b)===p.w)-Number(magGun(a)===p.w)||a-b)
 for(const k of ids){
  const w=magGun(k),gun=guns[w],n=p.mags[k],loose=p.rounds[gun.ammo],active=Math.abs(p.packing)===k
  const row=line(names[w]+' · '+(k<27?'I':'II')+' · '+n+'/'+gun.capacity)
  const icon=document.createElement('img');icon.src=previewImages[k>26?k-5:k];icon.alt='';row.prepend(icon)
  const info=document.createElement('span')
  info.textContent=active?(p.packing>0?'Снаряжение…':'Разрядка…'):calibers[gun.ammo]
  row.append(info)
  const bar=document.createElement('progress');bar.max=gun.capacity;bar.value=n
  row.append(bar)
  if(dropping)action(row,'Выбросить',200+k,busy||p.packing)
  else if(!p.packing){
   action(row,'Снарядить',500+k,busy||!loose||n===gun.capacity)
   action(row,'Разрядить',600+k,busy||!n||loose===maxReserve)
   if(w===p.w)action(row,'Вставить',700+k,busy||!n)
  }
 }
 if(spec&&magSlots(p.w).length&&!magSlots(p.w).some(k=>p.mags[k]!=null))line('Нужен запасной магазин · F на складе')
 if(spec&&!magSlots(p.w).length)line('Встроенный магазин · R заряжает из россыпи')
}

let firing=false,dropping=false,nearest=null,nearKey=''
const nearby=document.querySelector('#nearby'),discard=document.querySelector('#discard')
const ground=new Map()
const itemName=k=>magGun(k)?"Маг. "+names[magGun(k)]:calibers[k]||({9:'Шлем',10:'Бронежилет'})[k]||names[k]||treatment[k-5]||'Патроны'
const supply=document.querySelector('#supply'),carry=document.querySelector('#carry'),ship=document.querySelector('#ship')
let supplyData,shipping=false
const stockTiles=Array.from({length:stockLimit.length-1},(_,i)=>{
 const k=i+1,b=document.createElement('button')
 b.innerHTML='<b>'+itemName(k)+'</b><img alt="" src="'+previewImages[k]+'"><span></span><span></span>'
 b.onclick=()=>{send((k>=11?(shipping?400:300):(shipping?30:20))+k);b.disabled=true}
 document.querySelector('#stockGrid').append(b)
 return b
})
function renderStock(){
 const {me,stock,at,refill}=supplyData
 if(at===null){supply.close();return}
 const city=at===0
 document.querySelector('#stockTitle').textContent=city?'Городской склад':'Оружейная · Вилла №'+at
 document.querySelector('#stockInfo').textContent=city?'Пополнение через '+Math.ceil(refill/25)+' с · Общий запас города':'Пополнение на городском складе у перекрёстка · Метка F'
 supply.querySelector('nav').hidden=!city
 carry.setAttribute('aria-pressed',String(!shipping));ship.setAttribute('aria-pressed',String(shipping))
 document.querySelector('#stockHelp').textContent=me.reload?'Идёт перезарядка':me.time?'Идёт лечение':shipping?'Выбери предмет для отправки на виллу.':'Выбери предмет, чтобы взять его. Россыпь по 12 шт. Магазины на складе полные.'
 stockTiles.forEach((b,i)=>{
  const k=i+1,n=stock[at][k],have=shipping?stock[id][k]:armorId(k)?Number(!!me.protection[k-9]):calibers[k]?me.rounds[k]:magGun(k)?magSlots(magGun(k)).filter(j=>me.mags[j]!=null).length:!isWeapon(k)?me.med[k-5]:Number(me.bag[k]!=null)
  const full=shipping?have>=stockLimit[k]:calibers[k]?have>=maxReserve:magGun(k)?have>=2:(isWeapon(k)||armorId(k))&&have>0
  b.disabled=!n||full||!!me.packing||!!me.time||!!me.reload
  const count='На складе · '+n,dest=(shipping?'На вилле · ':'С собой · ')+have
  if(b.children[2].textContent!==count)b.children[2].textContent=count
  if(b.lastChild.textContent!==dest)b.lastChild.textContent=dest
 })
}
carry.onclick=()=>{shipping=false;renderStock()}
ship.onclick=()=>{shipping=true;renderStock()}
document.querySelector('#leaveStock').onclick=()=>supply.close()
supply.onclose=()=>{if(!menu.hidden&&!finished)capture()}
function groundModel(d){
 const g=new T.Group()
 if(d.pack){
 part(g,0x874624,0,.32,0,.65,.6,.36)
 for(const side of [-1,1]){
 part(g,wood,0,.36,side*.195,.61,.35,.08)
 part(g,0xbe733d,0,.49,side*.22,.64,.19,.075)
 for(const x of [-.19,.19]){
 part(g,ink,x,.3,side*.26,.059,.43,.045)
 part(g,gold,x,.37,side*.29,.086,.07,.022)
 }
 }
 part(g,ink,0,.65,0,.28,.08,.08)
 }else{
 const k=d.items[0][0],m=armorId(k)?protectionModel(k):calibers[k]||magGun(k)?ammoModel(k):weapon(k)
 m.visible=true;m.position.set(0,.23,0);m.rotation.y=1.3;g.add(m)
 }
 const ring=new T.Mesh(new T.RingGeometry(.44,.475,24),groundRing)
 ring.rotation.x=-Math.PI/2;ring.position.y=.018;g.add(ring)
 g.base=d.y+.085;g.position.set(d.x,g.base,d.z);g.born=performance.now();scene.add(g)
 return g
}
const groundRing=new T.MeshBasicMaterial({color:0xffcb6b,transparent:true,opacity:.75})
function syncGround(list,p){
 const ids=new Set(list.map(d=>d.id))
 for(const [key,g] of ground)if(!ids.has(key)){
 scene.remove(g);g.children.at(-1).geometry.dispose();ground.delete(key)
 }
 const close=[]
 for(const d of list){
 if(!ground.has(d.id))ground.set(d.id,groundModel(d))
 if(Math.abs(p.x-d.x)<2.1&&Math.abs(p.z-d.z)<2.1&&withinReach(p,d))close.push(d)
 }
 close.sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))
 nearest=close[0]
 const key=JSON.stringify([close,p.bag,p.protection,p.rounds,p.mags,p.packing,!!p.dead,!!p.time])
 if(key===nearKey)return
 nearKey=key;nearby.replaceChildren()
 for(const d of close){
 const title=document.createElement('strong')
 title.textContent=d.pack?'Рюкзак игрока №'+d.owner+' · '+d.items.length+' поз.':'На земле'
 nearby.append(title)
 function take(k,label,disabled){
 const btn=document.createElement('button');btn.textContent=label;btn.disabled=disabled||!!p.time||!!p.dead||!!p.packing
 btn.onclick=()=>send({take:d.id,slot:k})
 nearby.append(btn)
 }
 for(const [k,n] of d.items){
 const duplicate=magGun(k)?!freeMag(p,magGun(k)):armorId(k)?!!p.protection[k-9]:isWeapon(k)&&p.bag[k]!=null
 take(k,itemName(k)+(armorId(k)?' · '+n+'%':magGun(k)?' · '+n+'/'+guns[magGun(k)].capacity:!isWeapon(k)?' × '+n:guns[k]?' · '+n+' / '+guns[k].capacity:'')+(duplicate?' · уже есть':calibers[k]&&p.rounds[k]>=maxReserve?' · запас полон':''),duplicate||(calibers[k]&&p.rounds[k]>=maxReserve))
 }
 if(d.items.length>1)take(0,'Забрать всё',!d.items.some(([k])=>magGun(k)?!!freeMag(p,magGun(k)):armorId(k)?!p.protection[k-9]:isWeapon(k)?p.bag[k]==null:!calibers[k]||p.rounds[k]<maxReserve))
 }
}
function setDrop(v){
 dropping=v;slots.classList.toggle('dropping',v)
 discard.setAttribute('aria-pressed',String(v));discard.textContent=v?'Отменить':'Выбросить предмет'
 document.querySelector('#dropHelp').textContent=v?'Выбери, что выбросить · патроны по 12':'Выбери предмет, чтобы использовать'
 if(actors.get(id))refreshBag(actors.get(id).target)
}
discard.onclick=()=>setDrop(!dropping)

function choose(i){
 if(!bag.hidden&&slotButtons[i]?.disabled)return
 if(dropping){send((i>=11?200:10)+i);setDrop(false);return}
 send(i>=11?100+i:i)
 if(!bag.hidden)toggleBag(false)
}
const portrait=document.querySelector('#portrait'),hands=document.querySelector('#hands')
const fitting=new T.Scene(),portraitCam=new T.OrthographicCamera(-1,1,1.22,-1.22,.01,12)
portraitCam.position.set(0,.94,5)
const keyLight=new T.DirectionalLight(0xffedcd,2.4)
keyLight.position.set(3,5,4)
fitting.add(keyLight,new T.HemisphereLight(0xfffaff,0xffd5ac,1.8))
let portraitRenderer,mannequin,source,angle=-.28,heldModel
portrait.onpointerdown=e=>portrait.setPointerCapture(e.pointerId)
portrait.onpointermove=e=>{if(portrait.hasPointerCapture(e.pointerId))angle+=e.movementX*.015}
function showOutfit(player){
 if(!portrait.clientHeight)return
 portraitRenderer??=new T.WebGLRenderer({canvas:portrait,alpha:true,antialias:true})
 const ratio=portrait.clientWidth/portrait.clientHeight
 if(source!==player||heldModel!==player.item){
  if(mannequin)fitting.remove(mannequin)
  source=player;heldModel=player.item
  mannequin=player.clone();fitting.add(mannequin)
  mannequin.position.set(0,0,0);mannequin.visible=true
  mannequin.scale.setScalar(1)
 }
 mannequin.rotation.set(0,angle,0)
 for(const slot of player.mounts.filter(Boolean)){
 const base=slot.parent===player?mannequin:mannequin.children[player.children.indexOf(slot.parent)]
 const part=base.children[slot.parent.children.indexOf(slot)]
 part.visible=slot.visible
 if(slot.model)part.children[slot.children.indexOf(slot.model)].visible=slot.model.visible
 }
 player.children.forEach((m,i)=>{
  const copy=mannequin.children[i]
 if(m.joint)copy.children[m.children.indexOf(m.joint)].quaternion.copy(m.joint.quaternion)
  copy.visible=m.visible;copy.position.copy(m.position);copy.quaternion.copy(m.quaternion);copy.scale.copy(m.scale)
 })
 if(guns[player.w])reloadPose(mannequin.children[player.children.indexOf(player.item)],player.w,player.reloadProgress||0)
 portraitCam.right=1.22*ratio;portraitCam.left=-portraitCam.right
 portraitCam.updateProjectionMatrix()
 if(portrait.width!==Math.round(620*ratio))portraitRenderer.setSize(Math.round(620*ratio),620,false)
 portraitRenderer.render(fitting,portraitCam)
}
const gearButtons=['helm','vest'].map((name,i)=>{
 const k=i+9,slot=document.getElementById(name),tile=document.createElement('button')
 slots.append(tile)
 for(const b of [slot,tile]){
  b.innerHTML='<b>'+itemName(k)+'</b><img alt="" src="'+previewImages[k]+'"><span></span>'
  b.onclick=()=>{send(dropping?10+k:k);setDrop(false)}
 }
 return {slot,tile}
})
hands.onclick=()=>{const w=actors.get(id)?.target.w;if(w)choose(dropping?w:0)}
function refreshBag(p){
 if(bag.hidden)return
 discard.disabled=!!p.packing
 gearButtons.forEach(({slot,tile},i)=>{
  const n=p.protection[i],on=p.worn[i]
  tile.hidden=!n||on
  slot.disabled=tile.disabled=!n||!!p.time||!!p.dead||!!p.reload||!!p.packing
  slot.setAttribute('aria-pressed',String(on))
  slot.lastElementChild.textContent=tile.lastElementChild.textContent=n?n+'% · '+(dropping?'Выбросить':on?'Снять':'Надеть'):'Пусто'
 })
 hands.disabled=!p.w||!!p.time||!!p.dead||!!p.packing
 const label=p.w?itemName(p.w):'Кулаки'
 if(hands.dataset.label!==label){
  hands.dataset.label=label
  hands.innerHTML='<b>В руках</b>'+(p.w?'<img alt="" src="'+previewImages[p.w]+'">':'<br>')+label
 }
 renderAmmo(p)
 const {kg,mobility}=loadout(p)
 document.querySelector('#stats').textContent='♥ '+p.hp+'　·　'+kg.toFixed(1)+' кг　·　Скорость '+Math.round(mobility*100)+'%'

 slotButtons.forEach((b,i)=>{
 if(!b)return
 const med=i===6||i===7,have=med?p.med[i-5]:p.bag[i]!=null
 b.hidden=i===0||(!med&&!have)||i===p.w
 b.disabled=!!p.dead||!!p.time||!!p.packing||!have||(dropping?i===0:(i===6&&p.hp===100)||(i===7&&!p.wounds&&!p.arm&&!p.leg))
 b.setAttribute('aria-pressed',String(i===p.w))
 const count=guns[i]&&have?' · '+p.bag[i]+' / '+guns[i].capacity:''
 b.lastElementChild.textContent=med?'× '+p.med[i-5]+' · '+(i===6?'+45 здоровья':'Снять ранения'):(!have?'Не найдено':i===p.w?'В руках':i<=2?'Ножны':sidearm(i)?'Кобура':'За спиной')+count
 if(dropping&&!b.disabled)b.lastElementChild.textContent='Выбросить'+count
 })
}
function setView(i){
 view=i;localStorage.setItem('cameraMode',String(i))
 Array.from(modes.children).forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)))
 document.querySelector('#viewLabel').textContent=views[i]
}
views.forEach((name,i)=>{
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>setView(i);modes.append(b)
})
setView(view)
function toggleBag(open){
 bag.hidden=!open;ads=orbit=firing=false;setDrop(false);keys.clear();send()
 if(open){free=true;document.exitPointerLock?.()}
 else capture()
}
document.querySelector('#closeBag').onclick=()=>toggleBag(false)
let prone=false,interactAt=0
function send(action){
 if(finished||socket?.readyState!==1||!id)return
 const down=(a,b)=>Number(keys.has(a)||keys.has(b))
 const x=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),z=down('KeyS','ArrowDown')-down('KeyW','ArrowUp')
 const c=Math.cos(yaw),s=Math.sin(yaw)
 socket.send(JSON.stringify({...(typeof action==='object'?action:{}),hold:firing,ads,run:!!down("ShiftLeft","ShiftRight"),prone,lean:down("KeyE")-down("KeyQ"),cmd:Number.isInteger(action)?action:undefined,x:x*c+z*s,z:z*c-x*s,a:yaw+Math.PI+(ads?driftX:0),pitch:pitch-kick+(ads?driftY:0),c:!!down('KeyC','ControlLeft'),j:action==='Space',e:action==='KeyE',r:action==='KeyR',f:action==='attack'}))
 dirty=false
}
setInterval(()=>send(),200)
onkeydown=e=>{
 if(finished)return
 if(supply.open){if(e.code==='KeyF'&&!e.repeat)supply.close();return}
 if(e.code==='KeyF'&&!e.repeat&&bag.hidden&&supplyData&&supplyData.at!==null){
  keys.clear();free=true;ads=orbit=firing=false;send();document.exitPointerLock?.()
  shipping=false;renderStock();supply.showModal();return
 }
 if(id&&e.code==='Tab')e.preventDefault()
 if(!id||e.repeat)return
 if(e.code==='Tab'||(!bag.hidden&&e.code==='Escape')){toggleBag(bag.hidden);return}
 if(e.code==='KeyV'){setView((view+1)%3);return}
 if(e.shiftKey&&/^Digit[1-5]$/.test(e.code)){choose(10+Number(e.code.slice(-1)));return}
 if(/^Digit[0-7]$/.test(e.code)){choose(Number(e.code.slice(-1)));return}
 if(!bag.hidden){if(e.code==='KeyR')send('KeyR');return}
 if(e.code==='KeyH'){if(!orbit&&!ads&&!firing)send(800);return}
 if(e.code==='KeyZ'){prone=!prone;send();return}
 if(['KeyC','ControlLeft','Space'].includes(e.code))prone=false
 if(e.code==='KeyE'){
  interactAt=performance.now()
  keys.add('interact')
  setTimeout(()=>{if(keys.has('interact')&&performance.now()-interactAt>=155){keys.add('KeyE');send()}},165)
  return
 }
 if(e.code==='KeyM'){music.click();return}
 if(e.code==='Escape'){free=true;ads=orbit=firing=false;send();return}
 if(e.code==='Space')e.preventDefault()
 keys.add(e.code);send(e.code)
}
function interact(e){
 if(nearest&&!e.shiftKey){
 if(nearest.pack||nearest.items.some(([k])=>armorId(k)&&actors.get(id)?.target.protection[k-9])||nearest.items.some(([k])=>isWeapon(k)&&actors.get(id)?.target.bag[k]!=null))toggleBag(true)
 else send({take:nearest.id,slot:0})
 return
 }
 send('KeyE')
}
onkeyup=e=>{
 if(e.code==='KeyE'&&keys.delete('interact')&&!keys.has('KeyE')&&bag.hidden&&!supply.open){interact(e);return}
 keys.delete(e.code);send()
}
onblur=()=>{ads=orbit=firing=false;keys.clear();send()}
function capture(){
 free=false
 try{canvas.requestPointerLock?.()?.catch(()=>{})}catch{}
}
document.onpointerlockchange=()=>{
 if(locked&&!document.pointerLockElement){free=true;ads=orbit=firing=false;send()}
 locked=document.pointerLockElement===canvas
}
document.onmousemove=e=>{
 if(!id||free||!bag.hidden||(!locked&&e.target!==canvas))return
 if(orbit){orbitYaw-=e.movementX*.006;orbitPitch=T.MathUtils.clamp(orbitPitch+e.movementY*.006,-.19,1.3);return}
 const sensitivity=.0035*(1-.53*zoom)
 yaw-=e.movementX*sensitivity;pitch=T.MathUtils.clamp(pitch+e.movementY*sensitivity,-1.15,1.33)
 dirty=true
}
canvas.oncontextmenu=e=>e.preventDefault()
document.addEventListener('mouseup',e=>{if(e.button===0){firing=false;send()}if(e.button===2){ads=false;send()}if(e.button===1)orbit=false})
canvas.onauxclick=e=>e.preventDefault()
canvas.onmousedown=e=>{
 if(finished)return
 if(!id||!bag.hidden)return
 if(e.button===1){e.preventDefault();orbit=true;ads=firing=false;send();orbitYaw=yaw;orbitPitch=.18;if(!locked)capture();return}
 if(orbit||![0,2].includes(e.button))return
 if(free){capture();return}
 if(!locked)capture()
 const p=actors.get(id)?.target
 if(e.button===2){ads=true;send();return}
 if(p?.w>=3&&!p.mag&&!p.reload)sound(1)
 firing=!!guns[p?.w]?.auto
 send('attack')
}
canvas.addEventListener('mousedown',()=>{enableEffects();startMusic()},{once:true})
window.addEventListener('keydown',enableEffects,{once:true})
const war=document.querySelector('#war'),claim=document.querySelector('#claim'),results=document.querySelector('#results')
const give=document.querySelector('#giveUp'),giveInfo=document.querySelector('#giveInfo')
const training=villas.length===1
let finished=false,confirmUntil=0,scoreKey=''
give.textContent=training?'Завершить тренировку':'Сдаться'
give.onclick=()=>{
 if(performance.now()<confirmUntil){socket.send(JSON.stringify({surrender:true}));give.disabled=true;return}
 confirmUntil=performance.now()+4000
 giveInfo.textContent='Нажми ещё раз для подтверждения'
 setTimeout(()=>{giveInfo.textContent=''},4000)
}
const watch=document.querySelector('#watch'),topView=new T.OrthographicCamera(-1,1,1,-1,.1,420)
topView.up.set(0,0,-1)
let watching=false,scaleView=1,centerX=0,centerZ=0,drag=null
const labels=new Map(),projected=new T.Vector3()
function overhead(t){
 const unit=212/Math.min(innerWidth,innerHeight)/scaleView
 const w=innerWidth*unit/2,h=innerHeight*unit/2
 centerX=T.MathUtils.clamp(centerX,Math.min(0,w-edge),Math.max(0,edge-w))
 centerZ=T.MathUtils.clamp(centerZ,Math.min(0,h-edge),Math.max(0,edge-h))
 Object.assign(topView,{left:-w,right:w,top:h,bottom:-h})
 topView.position.set(centerX,180,centerZ);topView.lookAt(centerX,0,centerZ)
 topView.updateProjectionMatrix();topView.updateMatrixWorld()
 for(const [key,tag] of labels){
  const g=actors.get(key)
  tag.hidden=!g||!!g.target.dead
  if(tag.hidden)continue
  projected.copy(g.position).project(topView)
  tag.style.transform='translate('+Math.round((1+projected.x)*innerWidth/2)+'px,'+Math.round((1-projected.y)*innerHeight/2-7)+'px) translate(-50%,-100%)'
 }
 sky(topView,(clockOrigin+t)/1000,true)
 const fog=scene.fog
 scene.fog=null
 renderer.render(scene,topView)
 scene.fog=fog
}
canvas.addEventListener('wheel',e=>{
 if(!watching)return
 e.preventDefault()
 const before=scaleView
 scaleView=T.MathUtils.clamp(before*Math.exp(-e.deltaY*.0015),1,8)
 const shift=212/Math.min(innerWidth,innerHeight)*(1/before-1/scaleView)
 centerX+=(e.clientX-innerWidth/2)*shift;centerZ+=(e.clientY-innerHeight/2)*shift
},{passive:false})
canvas.addEventListener('pointerdown',e=>{
 if(!watching||e.button!==0)return
 canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]
})
canvas.addEventListener('pointermove',e=>{
 if(!watching||!drag)return
 const unit=212/Math.min(innerWidth,innerHeight)/scaleView
 centerX+=(drag[0]-e.clientX)*unit;centerZ+=(drag[1]-e.clientY)*unit
 drag=[e.clientX,e.clientY]
})
canvas.addEventListener('lostpointercapture',()=>drag=null)
canvas.addEventListener('dblclick',()=>{if(watching){scaleView=1;centerX=centerZ=0}})
function observe(packet,mine){
 const live=packet.players.filter(p=>!p.dead&&p.hp>0&&!packet.clans.find(c=>c.id===p.id)?.out)
 watching=!!mine.out&&!packet.result&&packet.players.length>2
 watch.hidden=!watching;results.hidden=watching
 if(!watching){drag=null;return}
 watch.querySelector('header').textContent='Наблюдение · На сервере '+packet.players.length+' · В живых '+live.length
 for(const p of live){
  let tag=labels.get(p.id)
  if(!tag){
   tag=document.createElement('div');tag.className='tag'
   tag.innerHTML='<b>№'+p.id+'</b>　<span></span>'
   labels.set(p.id,tag);watch.append(tag)
  }
  tag.lastChild.textContent='♥ '+p.hp
 }
}
const reasons={left:'Отключение',defeat:'Боевой состав потерян',surrender:'Сдача',capture:'Вилла захвачена'}
function syncRound(packet,me){
 const {clans,result}=packet,mine=clans.find(c=>c.id===id)
 const active=clans.filter(c=>!c.out).length
 let focus=null
 for(const [i,c] of clans.entries()){
  const v=villas[i]
  if(v.owner!==c.owner){
   v.owner=c.owner
   const owner=villas.find(o=>o.id===v.owner)
   v.flag.material.color.set(owner?colors[owner.site]:0x777777)
  }
  v.ring.visible=!training&&!c.out
  v.ring.material.color.set(c.blocked?0xff753d:c.id===id?0x71ebcc:gold)
  if(!c.out&&(inZone(me,v)||c.id===id&&c.attacker))focus=c
 }
 if(mine.out||result){
  if(!finished){
   finished=true;document.exitPointerLock?.();free=true;keys.clear();ads=firing=orbit=false
   bag.hidden=true;supply.close();menu.hidden=true;results.hidden=false
   war.hidden=claim.hidden=hint.hidden=warning.hidden=aim.hidden=true
   hud.hidden=radar.hidden=counter.hidden=true;injury.textContent="";firstWeapon.visible=false
  }
  observe(packet,mine)
  if(watching)return
  const key=JSON.stringify(clans.map(c=>[c.out,c.guards,c.by,!!c.offline]))+String(result?.winner)
  if(key!==scoreKey){
   scoreKey=key
   results.querySelector('h2').textContent=training?'Тренировка окончена':result?.winner===id?'Победа':result?.winner===0?'Ничья':'Поражение'
   results.querySelector('p').textContent=training?'До встречи в Санта-Лусии':(mine.out?reasons[mine.out]+(mine.by?' · Игрок №'+mine.by:'')+' · ':'')+(result?(result.winner?'Победил клан №'+result.winner:'Нет уцелевших кланов'):'В игре осталось кланов · '+active)
   document.querySelector('#standings').replaceChildren(...clans.map(c=>{
    const row=document.createElement('div'),detail=document.createElement('b')
    row.textContent='Клан №'+c.id+(c.id===id?' · Вы':'')
    detail.textContent=training?'Тренировка':c.out?reasons[c.out]:result?.winner===c.id?'Победитель':c.offline?'Нет связи':'Охрана · '+c.guards+'/2'
    row.append(detail);return row
   }))
  }
  document.querySelector('#returnInfo').textContent=result?'Возврат в лобби через '+packet.seconds+' с':'Результаты обновляются до конца матча'
  return
 }
 war.hidden=false
 war.textContent=training?'Тренировка · Tab — завершить':'Клан №'+id+'  ·  Охрана '+mine.guards+'/2  ·  В игре '+active
 claim.hidden=training||!focus
 if(!claim.hidden){
  const progress=claim.querySelector('progress')
  progress.max=captureTicks;progress.value=focus.progress
  progress.style.display=focus.attacker?'block':'none'
  claim.querySelector('span').textContent=focus.blocked?'Захват прерван · Круг оспаривается':focus.attacker?
   (focus.id===id?'Ваша вилла под захватом':'Захват виллы №'+focus.id)+' · '+Math.ceil((captureTicks-focus.progress)/25)+' с':'Ваша зона защиты'
 }
}
button.onclick=()=>location.reload()
socket.onmessage=e=>{
 const packet=JSON.parse(e.data)
 const data=packet.players,me=data.find(p=>p.id===id)
 if(!me)return
 syncRound(packet,me)
 if(finished&&!watching)return
 supplyData={me,at:station(me),stock:packet.stock,refill:packet.refill}
 if(supply.open)renderStock()
 racks.forEach(({rack,items},i)=>{
  rack.visible=watching||Math.hypot(me.x-rack.position.x,me.z-rack.position.z)<23
  if(rack.visible)items.forEach((m,k)=>m.visible=packet.stock[villas[i].id][k]>0)
 })
 syncResidents(packet.homes,me)
 syncGround(packet.drops,me)
 let prompt=""
 if(!watching){
 if(me.dead||me.time||me.reload||me.packing||!guns[me.w]?.auto)firing=false
 menu.hidden=true;hud.hidden=false;aim.hidden=orbit||!bag.hidden||!!me.inspect
 refreshBag(me)
 showStamina(me)
 radar.hidden=false
 injury.textContent=me.dead?'':[me.leg?'Нога · скорость снижена '+Math.ceil(me.leg/25)+' с':'',me.arm?'Рука · атаки медленнее '+Math.ceil(me.arm/25)+' с':''].filter(Boolean).join('   /   ')
 hud.querySelector('span').textContent=data.length+' / 10　·　♥ '+me.hp+'　·　'+names[me.w]
 const spec=guns[me.w],previous=actors.get(id)?.target
 if(previous?.packing){
  const k=Math.abs(previous.packing)
  if(me.mags[k]!=null&&previous.mags[k]!==me.mags[k])sound(1,.32)
 }
 counter.hidden=!spec||!!me.dead
 if(spec){
 const label=me.swap?(me.stowing?'УБИРАЮ':'ДОСТАЮ'):me.reload?'ПЕРЕЗАРЯДКА':!me.mag?(loadedReserve(me)?'R · ПЕРЕЗАРЯДИТЬ':'TAB · '+calibers[spec.ammo]):names[me.w].toUpperCase()+(spec.auto?' · АВТО':' · ОДИН.')
 counter.firstElementChild.textContent=label
 counter.querySelector('strong').textContent=String(me.mag).padStart(2,'0')
 counter.querySelector('span').textContent='/ '+loadedReserve(me)+' · '+calibers[spec.ammo]
 counter.lastElementChild.firstElementChild.style.transform='scaleX('+(me.reload?1-me.reload/spec.ticks:me.mag/spec.capacity)+')'
 if(me.reload){
  const ticks=guns[me.w].ticks
  const from=previous?.w===me.w&&previous.reload&&previous.reload>=me.reload?1-previous.reload/ticks:-1
  const to=1-me.reload/ticks
  const cues=me.w===13?[.41,.77]:me.w===14?[.17,.37,.64,.85]:me.w===3?[.12,.31,.59,.69,.86]:[.14,.26,.54,.65,.76,.88]
  for(const cue of cues)if(from<cue&&to>=cue)sound(1, cue>.6?.88:.51)
 }
 }
 if(!me.w||me.dead){ads=false;kick=0}
 const item=pickup(me,packet.loot,packet.ammo,packet.medical)
 prompt=item?(item.med?treatment[item.med]:item.box?calibers[houseAmmo[item.i]]+' +'+Math.min(ammoAmount,maxReserve-me.rounds[houseAmmo[item.i]]):names[gear[item.i]]):''
 }
 pickups.forEach((g,i)=>{
 g.visible=!packet.loot[i]
 boxes[i].visible=!packet.ammo[i]
 meds[i].visible=!packet.medical[i]
 })
 if(!watching)showHint(me,nearest?(nearest.pack?'Рюкзак №'+nearest.owner+' · '+nearest.items.length+' поз.':itemName(nearest.items[0][0]))+(prompt?' · Shift+E — '+prompt:''):prompt)
 packet.objects.forEach((o,i)=>{
 const g=fauna[i];g.visible=!!o
 if(!o){g.dest=null;return}
 if(!g.dest||g.dest[3]&&!o[3]||Math.abs(g.position.x-o[0])>30)g.position.set(o[0],i<12?0:.45,o[1])
 if(i<12){
 g.pool.visible=!!o[3]
 if(o[3]){
 g.pool.position.set(o[0],indoors({x:o[0],z:o[1],y:0})?.083:elevation(o[0],o[1])+.034,o[1])
 g.pool.flow((300-o[3])*.04)
 }
 }
 g.dest=o
 })
 for(const p of data){
 const g=actors.get(p.id)||actor(p)
 footstep(g,p,me)
 g.vest.visible=p.worn[1];g.helmet.visible=p.worn[0]
 g.hat.forEach(m=>m.visible=!p.worn[0])
 const held=p.use?p.use+5:p.w
 if(g.w!==held){
 g.w=held
 if(g.item)g.remove(g.item)
 g.item=weapon(held);g.item.position.set(-.42,1.22,.65);g.add(g.item)
 if(p.id===id){
 firstWeapon.clear();firstWeapon.add(gripRig(held))
 }
 }
 syncMounts(g,p)
 if(g.target?.inspect!==p.inspect)g.inspectStamp=performance.now()
 if((p.w===3||p.w===14)&&p.reload){
  const at=Math.round(guns[p.w].ticks*.67)
  if(p.reload<=at&&g.target?.reload>at)g.eject=guns[p.w].capacity-p.mag
 }
 if(g.target?.reload!==p.reload)g.reloadStamp=performance.now()
 if(g.target?.swap!==p.swap||g.target?.stowing!==p.stowing)g.swapStamp=performance.now()
 g.target=p
 for(const {mask,mark,cut,side} of g.marks){
 const match=!side||side===p.side
 mark.visible=match&&!!(p.holes&mask)
 cut.visible=match&&!!(p.cuts&mask)
 }
 }
 for(const [key,g] of actors)if(!data.some(p=>p.id===key)){scene.remove(g);actors.delete(key)}
 const shotReports=new Set()
 for(const [who,gun,hit,range,angle,victim,zone,weaponId,fatal,side,marks] of packet.events){
 const struck=actors.get(victim)
 if(struck){
 const v=struck.target,volume=1/(1+Math.hypot(me.x-v.x,me.z-v.z)*.19)
 react(struck,fatal,weaponId===1||weaponId===2,volume)
 if(weaponId)for(let k=0;k<6;k++)bleed(struck,true)
 if(fatal&&victim===id)prone=false
 if(fatal)fall(struck,zone,side,weaponId>=2)
 }
 if(victim&&actors.has(victim))actors.get(victim).flinch=performance.now()+360
 if(victim===id){flash=1;impact(true,zone===1)}
 if(who===id&&hit)impact(false,zone===1)
 const g=actors.get(who)||sentries.get(who)
 if(!g||who<0&&!g.visible)continue
 g.reverse=!g.reverse
 g.duration=weaponId===2?410:weaponId===1?295:220
 g.attack=performance.now()+g.duration
 if(who===id&&hit)hitUntil=g.attack
 if(gun){
 if(marks)for(const contact of marks)gunFX.impact(contact,!!guns[weaponId]?.pellets)
 if(guns[weaponId]?.pellets){
  if(shotReports.has(who))continue
  shotReports.add(who)
 }
 const shooter=g.target
 const model=activeModel(g)
 let muzzle
 if(model&&guns[weaponId]&&(g.w===weaponId||who<0)){
  muzzle=gunFX.fire(model,weaponId,T.MathUtils.clamp((1.64-ambient.intensity)/1.05,0,1))
  if(weaponId===13)g.pumpAt=performance.now()+262
 }
 sound(weaponId,1/(1+Math.hypot(me.x-shooter.x,me.z-shooter.z)*.12))
 if(who===id){
 kick=Math.min(.18,kick+(guns[weaponId]?.pellets?.151:weaponId===12?.042:weaponId===15?.13:shooter.w===4?.108:.062)*(1-.42*zoom))
 pitch=Math.max(-1.15,pitch-kick*.13)
 dirty=true
 }
 const p=g.target
 const {ex,ez}=posture(p)
 const from=muzzle||new T.Vector3(p.x+ex,eye(p),p.z+ez)
 const end=new T.Vector3(p.x+ex+Math.sin(p.a)*range,eye(p)-Math.tan(angle)*range,p.z+ez+Math.cos(p.a)*range)
 const beam=part(scene,0xffcb53,0,0,0,.009,.009,from.distanceTo(end))
 beam.position.lerpVectors(from,end,.5);beam.lookAt(end)
 setTimeout(()=>scene.remove(beam),48)
 }
 }
 }
socket.addEventListener('close',()=>{watching=false;watch.hidden=results.hidden=claim.hidden=war.hidden=true;document.exitPointerLock?.();warning.hidden=true;menu.hidden=false;supply.close();hud.hidden=radar.hidden=bag.hidden=aim.hidden=true})
let last=0
const ray=new T.Ray(),bounds=solids.map(([x,z,w,d,h,b=0])=>new T.Box3(new T.Vector3(x-w/2,b,z-d/2),new T.Vector3(x+w/2,h,z+d/2)))
renderer.setAnimationLoop(t=>{
 const dt=(t-last)/1000,blend=1-Math.exp(-18*dt);last=t
 gunFX.update(dt)
 flash*=Math.exp(-5*dt);hurt.style.opacity=flash
 if(kick>.0001){kick*=Math.exp(-10*dt);dirty=true}else kick=0
 if(dirty)send()
 aim.style.color=t<hitUntil?'#ff5429':'white'
 aim.textContent=t<hitUntil?'×':'+'
 pickups.forEach(g=>g.rotation.y=t*.0018)
 for(const g of ground.values()){
 const u=Math.min(1,Math.max(0,(t-g.born)/420))
 g.scale.setScalar(.2+.8*u);g.rotation.y=(1-u)*1.6
 g.position.y=g.base+Math.sin(u*Math.PI)*.23
 }
 for(let i=transient.length-1;i>=0;i--){
 const fx=transient[i],age=Math.max(0,(t-fx.start)/1000)
 if(age>=fx.duration){scene.remove(fx.model);transient.splice(i,1)}
 else fx.step(age)
 }
 fauna.forEach((g,i)=>{
 if(!g.dest)return
 const [x,z,a]=g.dest,dx=x-g.position.x,dz=z-g.position.z
 g.position.x+=dx*blend;g.position.z+=dz*blend
 if(i<12){
 const dead=g.dest[3],fall=dead?Math.min(1,(300-dead)/7):0
 g.rotation.order='YXZ';g.rotation.y=a;g.rotation.z=fall*1.52
 g.position.y=dead?.27*fall:.045*Math.abs(Math.sin(t*.012+i))
 g.scale.setScalar(dead?Math.max(.001,Math.min(1,(dead-50)/30)):1)
 g.visible=!dead||dead>50
 }
 else{g.rotation.z-=dx*blend*2;g.rotation.x+=dz*blend*2;g.position.y=.45+.075*Math.sin(t*.009+i)}
 g.position.y+=elevation(g.position.x,g.position.z)
 })
 animateResidents(t,blend)
 for(const g of actors.values()){
 const p=g.target,base=g.base??=g.position.clone(),dx=p.x-base.x,dz=p.z-base.z
 g.visible=!p.dead
 if(p.bleed&&!p.dead&&(!g.nextDrop||g.nextDrop<t)){bleed(g);g.nextDrop=t+230}
 const flinch=Math.max(0,((g.flinch||0)-t)/360)
 g.rotation.order='YXZ';g.rotation.x=-.24*Math.sin(flinch*Math.PI)
 g.rotation.z=p.leg?.065*Math.sin(t*.016):0
 base.x+=dx*blend;base.z+=dz*blend;g.rotation.y=p.id===id?yaw+Math.PI:p.a
 base.y+=(p.y-base.y)*blend
 const pose=g.stance??={duck:0,flat:0,lean:0}
 for(const k of ['duck','flat','lean'])pose[k]+=((p[k]||0)-pose[k])*blend
 pose.a=g.rotation.y
 const body=posture(pose)
 g.position.set(base.x+body.dx,base.y+body.lift,base.z+body.dz)
 g.rotation.x+=body.x;g.rotation.z+=body.z
 const swing=animateMovement(g,p,dt,t,blend,Math.hypot(dx,dz))
 g.limbs.forEach((l,i)=>l.rotation.x=(i===0||i===3?1:-1)*swing)
 const reach=Math.sin((p.gesture||0)*Math.PI/10)
 const aid=p.use?Math.sin(Math.PI*p.time/(p.use===1?40:23)):0
 const reload=p.reload?1-(p.reload-T.MathUtils.clamp((t-g.reloadStamp)/40,0,1))/guns[p.w].ticks:0
 const attack=T.MathUtils.clamp(((g.attack||0)-t)/(g.duration||220),0,1)
 const progress=p.inspect?1-(p.inspect-T.MathUtils.clamp((t-g.inspectStamp)/40,0,1))/75:0
 g.inspect=ramp(progress,0,.21)-ramp(progress,.8,1)
 g.turn=.54-1.42*ramp(progress,.31,.63)+.97*ramp(progress,.74,.96)
 carryPose(g,p,blend,swing,attack,aid,reload,reach)
 if(g.eject||g.pumpAt&&t>=g.pumpAt){
  if(!p.dead&&g.eject&&(p.w===3||p.w===14))gunFX.eject(activeModel(g),p.w,g.eject)
  if(!p.dead&&g.pumpAt&&p.w===13)gunFX.eject(activeModel(g),13,1)
  g.pumpAt=g.eject=0
 }
 g.scale.y=body.scale
 const neck=-pose.flat*1.04
 for(const [part,pos,angle] of g.headParts){
  part.rotation.x=angle+neck
  part.position.y=1.61+(pos.y-1.61)*Math.cos(neck)-pos.z*Math.sin(neck)
  part.position.z=pos.z*Math.cos(neck)+(pos.y-1.61)*Math.sin(neck)
 }
 }
 if(watching){overhead(t);return}
 const me=actors.get(id)
 if(me){
 const p=me.target
 drawMap(p)
 const aiming=ads&&!free&&!orbit&&!p.use&&!p.dead&&!p.reload&&!p.swap&&p.w>=3
 zoom+=((aiming?1:0)-zoom)*blend
 const fov=58+6*me.run-zoom*(p.w===15?44:p.w>=4&&!sidearm(p.w)?30:21)
 if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix()}
 aim.style.fontSize=(24-zoom*7)+'px'
 const body=posture(me.stance)
 ray.origin.set(me.base.x+body.ex,me.base.y+body.ey,me.base.z+body.ez)
 // Apply the same angular offset to the camera and outgoing aim.
 const drift=aiming?zoom*(1-me.focus)*(.0022+.002*(1-p.stamina/100)+.002*me.walk):0
 driftX=drift*Math.sin(t*.0016+id)*.7
 driftY=drift*Math.sin(t*.0028+id)
 if(firing&&aiming&&t-lastAimSend>=40){send();lastAimSend=t}
 const heading=orbit?orbitYaw:yaw+driftX,tilt=orbit?orbitPitch:pitch-kick+driftY
 ray.direction.set(Math.sin(heading)*Math.cos(tilt),Math.sin(tilt),Math.cos(heading)*Math.cos(tilt))
 const scoped=p.w===15&&aiming&&zoom>.48
 aim.classList.toggle('scoped',scoped)
 const third=!scoped&&(orbit||view===2||(view===0&&!indoors(p)&&p.w<3&&!p.inspect))
 let distance=third?(orbit?3.5:4.7-zoom*2.35):0
 if(orbit)ray.origin.set(me.base.x,me.base.y+(p.flat?.42:p.c?.76:1.1),me.base.z)
 if(distance&&!orbit){
 const shoulder=ray.origin.clone().add(new T.Vector3(.69*Math.cos(yaw),.15,-.69*Math.sin(yaw)))
 if(bounds.some(b=>b.distanceToPoint(shoulder)<.22))ray.origin.y+=.14
 else ray.origin.copy(shoulder)
 }
 for(let d=.12;d<=distance;d+=.12){
 const q=ray.at(d,new T.Vector3())
 if(q.y<elevation(q.x,q.z)+.25){distance=d-.12;break}
 }
 for(const b of bounds){
 const hit=ray.intersectBox(b,new T.Vector3())
 if(hit)distance=Math.min(distance,Math.max(0,hit.distanceTo(ray.origin)-.18))
 }
 camDistance=distance<camDistance?distance:camDistance+(distance-camDistance)*blend
 distance=camDistance
 me.visible=distance>.48&&!p.dead
 firstWeapon.visible=!third&&!p.dead&&!scoped
 const strike=T.MathUtils.clamp(((me.attack||0)-t)/(me.duration||220),0,1)
 const rig=firstWeapon.children[0]
 const action=!p.use&&p.w>=3?reloadPose(rig.weapon,p.w,me.reloadProgress):null
 if(action&&p.w===13)pumpCycle(rig.weapon,action,p.delay,p.reload)
 const loading=action?.lift||0
 const equip=me.travel||Math.sin(p.gesture*Math.PI/10),aid=p.use?Math.sin(Math.PI*p.time/(p.use===1?40:23)):0
 const blade=!p.use&&(p.w===1||p.w===2)
 const low=p.w&&!p.use?1-me.raise:0
 firstWeapon.rotation.x=-(blade?-.38:.285)*low+strike*(p.w>=3?.16:blade?0:-1.04)+loading*.36-.47*equip+(blade?.18:0)
 firstWeapon.rotation.z=-.16*low+.43*equip+loading*.46+(action?.roll||0)+aid*Math.sin(t*.021)*.4
 firstWeapon.rotation.y=Math.PI+(.19*equip+.25*aid)+(blade?.37:.53)*low+loading*(sidearm(p.w)?.18:.41)
 const pistolOffset=sidearm(p.w)&&!p.use?.115*(1-zoom):0
 firstWeapon.position.set(.31*(1-zoom)-.24*aid+.19*equip-.07*loading,-.28+.057*zoom+.046*low+.19*loading-.64*equip+.16*aid,-.66-.14*zoom-pistolOffset-.16*loading-(p.w===0?.28:0)*strike+kick*.8)
 const sway=(1-.84*zoom)*(1-loading),lower=Math.max(me.wall,me.run)*(1-loading)
 firstWeapon.position.x+=.027*me.bob*sway-.09*lower
 firstWeapon.position.y+=me.breath*sway-.105*lower
 firstWeapon.position.z+=.21*lower
 firstWeapon.rotation.x-=.81*lower
 firstWeapon.rotation.y+=.56*lower
 firstWeapon.rotation.z+=me.bob*.043*sway-.27*lower
 if(blade&&strike){
  const m=bladeMotion(p.w,strike,me.reverse)
  firstWeapon.position.add(new T.Vector3(m.sweep,m.lift,-m.thrust))
  firstWeapon.rotation.x-=Math.sin(strike*Math.PI)*(p.w===1?.59:1.1)
  firstWeapon.rotation.y-=m.roll
  firstWeapon.rotation.z+=m.roll
 }
 if(me.inspect){
  const compact=sidearm(p.w)||p.w===12
  firstWeapon.position.lerp(new T.Vector3(compact?.18:.26,-.039,-(p.w===15?1.39:compact?.74:1.04)),me.inspect)
  const rotation=new T.Euler(.12,Math.PI+1.23,.12+me.turn*1.04,'XYZ')
  firstWeapon.quaternion.slerp(new T.Quaternion().setFromEuler(rotation),me.inspect)
 }
 if(firstWeapon.visible)viewArms(rig,p.w,action,me.travel,me.raise)
 ray.at(distance,camera.position)
 camera.rotation.set(-tilt+flash*.038,heading,flash*.04*Math.sin(t*.043)-(orbit?0:body.z*.55),'YXZ')
 aim.style.left=aim.style.top='50%'
 if(third&&!orbit&&p.w>=3){
 camera.updateMatrixWorld()
 const point=new T.Vector3(p.x+body.ex,eye(p),p.z+body.ez).addScaledVector(ray.direction,-18).project(camera)
 aim.style.left=(50+point.x*50)+'%';aim.style.top=(50-point.y*50)+'%'
 }
 }else{
 camera.position.set(6+Math.sin(t*.00015)*4,5,14);camera.lookAt(-3,1,-9)
 }
 // Hide a model only while the camera is inside its personal space.
 for(const group of locals)for(const g of group){
  if(g?.visible&&camera.position.y<2.35&&Math.hypot(g.position.x-camera.position.x,g.position.z-camera.position.z)<.95)g.visible=false
 }
 sky(camera,(clockOrigin+t)/1000)
 renderer.render(scene,camera)
 if(!bag.hidden)showOutfit(me)
})
