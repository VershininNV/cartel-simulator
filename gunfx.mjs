import * as T from './three.module.js'
import {elevation,solids} from './world.mjs'

const V=T.Vector3,rand=Math.random
const muzzle={3:[.103,.519],4:[.083,.752],5:[.083,1],11:[.092,.39],12:[.096,.425],13:[.094,1.061],14:[.096,.803],15:[.094,1.332]}
const forward=new V(0,0,1),up=new V(0,1,0)
const randomVector=()=>new V(rand()-.5,rand()-.5,rand()-.5)
const closeTo=(p,b,r)=>Math.abs(p.x-b[0])<b[2]/2+r&&Math.abs(p.z-b[1])<b[3]/2+r

export function createGunFX(scene){
 const cases=[],marks=[],puffs=[],bursts=[],lights=[]
 const transform=new T.Object3D(),color=new T.Color()
 function batch(geometry,material,limit){
  const mesh=new T.InstancedMesh(geometry,material,limit)
  mesh.count=0;mesh.frustumCulled=false;scene.add(mesh)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  return mesh
 }
 const brass=batch(new T.CylinderGeometry(1,1,1,9),new T.MeshStandardMaterial({roughness:.36,metalness:.43}),192)
 const glow=batch(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({blending:T.AdditiveBlending,transparent:true,depthWrite:false}),200)
 const scars=batch(new T.CircleGeometry(1,10),new T.MeshBasicMaterial({polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),360)
 function stamp(mesh,p,q,x,y,z,tint,gain=1){
  if(mesh.count>=mesh.instanceMatrix.count)return
  transform.position.copy(p);transform.quaternion.copy(q);transform.scale.set(x,y,z)
  transform.updateMatrix()
  mesh.setMatrixAt(mesh.count,transform.matrix)
  mesh.setColorAt(mesh.count++,color.setHex(tint).multiplyScalar(gain))
 }
 // A feathered billboard stays soft at close range.
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64
 const ctx=canvas.getContext('2d'),gradient=ctx.createRadialGradient(32,32,1,32,32,32)
 gradient.addColorStop(0,'#fff');gradient.addColorStop(.42,'#ffffff90');gradient.addColorStop(1,'#ffffff00')
 ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64)
 const map=new T.CanvasTexture(canvas)
 for(let i=0;i<2;i++){
  const lamp=new T.PointLight(0xffad59,0,7,1.7)
  scene.add(lamp);lights.push(lamp)
 }
 function cloud(p,v,dust){
  let puff=puffs.find(o=>!o.visible)
  if(!puff&&puffs.length<64){
   puff=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false}))
   scene.add(puff);puffs.push(puff)
  }
  if(!puff)return
  puff.visible=true;puff.position.copy(p);puff.velocity=v;puff.age=0
  puff.life=(dust?.42:.72)+rand()*.28
  puff.material.color.setHex(dust?0xd7ab77:0xb8b6b2)
  puff.size=dust?.52:.39
  puff.density=dust?.29:.18
 }
 function flare(p,v,life,tint,width,length,gravity=0){
  if(bursts.length>=200)bursts.shift()
  bursts.push({p:p.clone(),v,life,tint,width,length,gravity,age:0})
 }
 function impact([x,y,z,axis,kind],small){
  const p=new V(x,y,z).multiplyScalar(.001),n=new V()
  n.setComponent(Math.abs(axis)-1,Math.sign(axis))
  if(kind==='sand'){
   n.set(elevation(p.x-.05,p.z)-elevation(p.x+.05,p.z),.1,elevation(p.x,p.z-.05)-elevation(p.x,p.z+.05)).normalize()
   p.y=Math.max(elevation(p.x,p.z),.014)
  }
  p.addScaledVector(n,.005)
  if(marks.length>=180)marks.shift()
  const q=new T.Quaternion().setFromUnitVectors(forward,n)
  q.multiply(new T.Quaternion().setFromAxisAngle(forward,rand()*6.28))
  marks.push({p,q,n,size:(small?.028:.052)*(.85+rand()*.45),age:0,kind})
  const hard=kind!=='sand'&&kind!=='wood'&&kind!=='plant'
  for(let i=0;i<(small?1:3);i++){
   const velocity=randomVector().multiplyScalar(.56).addScaledVector(n,.24+rand()*.54)
   velocity.y+=.26
   cloud(p,velocity,true)
  }
  if(hard)for(let i=0;i<(small?2:7);i++){
   const velocity=randomVector().multiplyScalar(5).addScaledVector(n,2.7)
   flare(p,velocity,.09+rand()*.21,rand()<.4?0xffef99:0xff7c23,.012,.09,10)
  }
 }
 function eject(model,w,count){
  const shell=w===13||w===14
  const origin=model.localToWorld(new V(w===3?.17:-.078,.084,w===3?.04:w===14?.18:.157))
  const rotation=model.getWorldQuaternion(new T.Quaternion())
  for(let i=0;i<count;i++){
   const v=new V(-1.6-rand(),1.15+rand(),-.65+rand()*.7)
   if(w===3||w===14)v.set(.35+rand(),rand()*.65,-.85-rand())
   v.applyQuaternion(rotation)
   const p=origin.clone().addScaledVector(randomVector(),.052)
   const nearby=solids.filter(b=>closeTo(p,b,4.7))
   if(cases.length>=96)cases.shift()
   cases.push({p,v,nearby,spin:randomVector().normalize(),age:0,q:rotation.clone(),shell,
    length:shell?.086:[3,11,12].includes(w)?.043:.066,r:shell?.018:.01})
  }
 }
 function bounce(c,dt){
  const {p,v,r}=c
  const before=p.clone()
  v.y-=9.81*dt;p.addScaledVector(v,dt)
  let floor=elevation(p.x,p.z)
  for(const b of c.nearby){
   if(!closeTo(p,b,r))continue
   if(before.y>=b[4]+r-.001){floor=Math.max(floor,b[4]);continue}
   const bottom=b[5]||0
   if(p.y+r<=bottom||p.y-r>b[4])continue
   if(before.y+r<=bottom){p.y=bottom-r;v.y=-Math.abs(v.y)*.45;continue}
   for(const [key,i] of [['x',0],['z',1]]){
    const limit=b[i+2]/2+r
    if(Math.abs(before[key]-b[i])>=limit){
     p[key]=b[i]+Math.sign(before[key]-b[i])*limit;v[key]*=-.48
    }
   }
  }
  if(p.y<=floor+r&&v.y<0){
   p.y=floor+r;v.y*=-.36;v.x*=.63;v.z*=.63
   if(v.y<.24){
    c.rest=true
    c.q.setFromUnitVectors(up,new V(Math.cos(c.age*12),0,Math.sin(c.age*12)))
   }
  }
  if(!c.rest)c.q.multiply(new T.Quaternion().setFromAxisAngle(c.spin,dt*22))
 }
 function fire(model,w,night){
  const [height,length]=muzzle[w]
  const p=model.localToWorld(new V(w===14?.043:0,height,length))
  const dir=model.getWorldDirection(new V())
  const large=w===13||w===14||w===15
  flare(p,dir.clone().multiplyScalar(1.7),.079,0xffd77b,large?.094:.059,large?.255:.162)
  for(let i=0;i<5;i++){
   const v=randomVector().multiplyScalar(4).addScaledVector(dir,3)
   flare(p,v,.045+rand()*.034,0xff8e20,.028,.091)
  }
  for(let i=0;i<4;i++){
   const v=randomVector().multiplyScalar(.36).addScaledVector(dir,.23+rand()*.54)
   v.y+=.37;cloud(p,v,false)
  }
  const lamp=lights[0].intensity<lights[1].intensity?lights[0]:lights[1]
  lamp.position.copy(p);lamp.intensity=(large?18:11)*(.06+.94*night);lamp.fresh=true
  if(![3,13,14].includes(w))eject(model,w,1)
  return p
 }
 function update(seconds){
  const dt=Math.max(0,Math.min(.1,seconds))
  for(const m of [brass,glow,scars])m.count=0
  for(const light of lights){
   if(!light.fresh)light.intensity*=Math.exp(-dt*29)
   light.fresh=false
  }
  for(const o of puffs)if(o.visible){
   o.age+=dt
   const f=o.age/o.life
   if(f>=1){o.visible=false;continue}
   o.position.addScaledVector(o.velocity,dt);o.velocity.multiplyScalar(Math.exp(-dt*1.6));o.velocity.y+=dt*.32
   o.scale.setScalar(.095+o.size*Math.sqrt(f))
   o.material.opacity=o.density*(1-f)**2
  }
  for(let i=bursts.length-1;i>=0;i--){
   const b=bursts[i],fade=1-b.age/b.life
   if(fade<=0){bursts.splice(i,1);continue}
   const q=new T.Quaternion().setFromUnitVectors(forward,b.v.clone().normalize())
   stamp(glow,b.p,q,b.width*fade,b.width*fade,b.length*fade,b.tint,1.7*fade)
   b.age+=dt;b.p.addScaledVector(b.v,dt);b.v.y-=b.gravity*dt
  }
  for(let i=cases.length-1;i>=0;i--){
   const c=cases[i];c.age+=dt
   if(c.age>=9){cases.splice(i,1);continue}
   const steps=Math.ceil(dt*120)
   for(let j=0;j<steps&&!c.rest;j++)bounce(c,dt/steps)
   const r=c.r*Math.min(1,9-c.age),h=c.length*r/c.r
   stamp(brass,c.p,c.q,r,h,r,c.shell?0xb43324:0xe9ac47)
   const cap=up.clone().applyQuaternion(c.q).multiplyScalar(h*.43).add(c.p)
   stamp(brass,cap,c.q,r*1.15,h*.19,r*1.15,0xffce6a)
  }
  for(let i=marks.length-1;i>=0;i--){
   const m=marks[i];m.age+=dt
   if(m.age>=60){marks.splice(i,1);continue}
   const s=m.size*Math.min(1,60-m.age)
   stamp(scars,m.p,m.q,s,s*.86,1,m.kind==='wood'?0x773b1e:0x86684c)
   stamp(scars,m.p.clone().addScaledVector(m.n,.002),m.q,s*.57,s*.6,1,0x271c16)
  }
  for(const m of [brass,glow,scars]){
   m.instanceMatrix.needsUpdate=true
   if(m.instanceColor)m.instanceColor.needsUpdate=true
  }
 }
 return {fire,eject,impact,update}
}
