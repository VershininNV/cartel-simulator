import * as T from './three.module.js'

export function createSky(scene,ambient,sun,part,stone,houses){
 const {sin,cos,PI}=Math,tau=2*PI
 const color=n=>new T.Color(n)
 const horizon=scene.fog.color,zenith=scene.background,axis=new T.Vector3()
 const dome=new T.Mesh(new T.SphereGeometry(195,40,20),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{topColor:{value:zenith},bottomColor:{value:horizon},axis:{value:axis}},
  vertexShader:`varying vec3 dir;
   void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 dir;
   uniform vec3 topColor,bottomColor,axis;
   void main(){
    vec3 n=normalize(dir);
    float d=dot(n,axis);
    vec3 c=mix(bottomColor,topColor,smoothstep(-.05,.63,n.y));
    c+=vec3(1.,.55,.18)*(.6*pow(max(d,0.),55.)+3.*smoothstep(.9986,.9989,d));
    c+=vec3(.75,.87,1.)*(.16*pow(max(-d,0.),120.)+smoothstep(.999,.9992,-d));
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 dome.renderOrder=-10;scene.add(dome)
 let seed=341
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 const dots=[]
 for(let i=0;i<1100;i++){
  const a=random()*tau,h=.08+random()*.92,r=Math.sqrt(1-h*h)
  dots.push(182*r*cos(a),182*h,182*r*sin(a))
 }
 const points=new T.BufferGeometry()
 points.setAttribute('position',new T.Float32BufferAttribute(dots,3))
 const stars=new T.Points(points,new T.PointsMaterial({size:1.55,sizeAttenuation:false,transparent:true,depthWrite:false,fog:false}))
 scene.add(stars)
 const clouds=new T.InstancedMesh(stone,new T.MeshStandardMaterial({color:0xfff9ef,flatShading:true}),36*7)
 clouds.castShadow=true;clouds.frustumCulled=false;scene.add(clouds)
 const banks=Array.from({length:36},(_,i)=>({
  x:random()*360,y:31+random()*15,z:(i%9-4)*36+random()*20-10,
  speed:1.2+random()*.85,
  puffs:Array.from({length:7},(_,j)=>{
   const puff=new T.Object3D(),h=4+random()*6
   puff.position.set((j-3)*3.6,h*.24,random()*7-3.5)
   puff.scale.set(10+random()*8,h,9+random()*6)
   puff.rotation.y=random()*PI;puff.updateMatrix()
   return puff.matrix
  })
 }))
 const offset=new T.Matrix4(),matrix=new T.Matrix4()
 const birds=Array.from({length:8},(_,i)=>{
  const g=new T.Group(),wings=[]
  scene.add(g)
  part(g,0x231e25,0,0,0,.53,.42,1.37,stone)
  part(g,0x302a31,0,0,.73,.68,.09,.55)
  part(g,0xffeee0,0,.07,-.52,.47,.39,.39,stone)
  part(g,0x952f24,0,.1,-.72,.29,.29,.4,stone)
  part(g,0xe4b060,0,.07,-.94,.13,.11,.21)
  for(const s of [-1,1]){
   const wing=new T.Group();g.add(wing);wings.push(wing)
   part(wing,0x241e25,s*.73,0,0,1.34,.12,.76,undefined,0,.09*s)
   part(wing,0xeee6d4,s*.92,.065,-.18,.87,.045,.27)
   for(let j=0;j<6;j++)part(wing,0x1c1921,s*1.58,.04,j*.126-.37,1.04-j*.069,.067,.14,undefined,s*.09,s*(.18-j*.115))
  }
  return {g,wings,x:i<3?0:68*cos(i*2.4),z:i<3?0:68*sin(i*2.4),r:15+random()*22}
 })
 const lamps=new T.MeshBasicMaterial({color:0xffb94a})
 for(const [x,z] of houses)for(const s of [-1,1]){
  const bulb=new T.Mesh(stone,lamps);bulb.position.set(x+s*1.35,2.4,z+3.12)
  bulb.scale.set(.26,.39,.28);scene.add(bulb)
 }
 const dusk=color(0xff9962),night=color(0x101c3b),blue=color(0x60bde0)
 const mist=color(0x344263),sand=color(0xffdbac),moon=color(0xa6c8ff),white=color(0xfff5df)
 scene.fog.density=.009
 return (camera,time,overhead=false)=>{
  clouds.visible=stars.visible=dome.visible=!overhead
  const a=(time%1200)*tau/1200,h=sin(a)
  const day=T.MathUtils.smoothstep(h,-.21,.35),warm=1-T.MathUtils.smoothstep(Math.abs(h),0,.36)
  axis.set(cos(a),h,.35*h).normalize()
  dome.position.copy(camera.position);stars.position.copy(camera.position);stars.material.opacity=1-day
  zenith.copy(night).lerp(blue,day)
  horizon.copy(mist).lerp(sand,day).lerp(dusk,warm*.84)
  ambient.color.copy(moon).lerp(white,day);ambient.groundColor.copy(mist).lerp(sand,day)
  ambient.intensity=.59+day*1.05
  sun.position.copy(axis).multiplyScalar(h<0?-1:1)
  sun.position.y=Math.max(.24,sun.position.y);sun.position.setLength(220)
  sun.color.copy(moon).lerp(white,day).lerp(dusk,warm)
  sun.intensity=(.57+1.68*day)*T.MathUtils.smoothstep(Math.abs(h),0,.31)
  lamps.color.setHex(0xffb94a).multiplyScalar(2.5-day*1.7)
  let k=0
  for(const bank of banks){
   offset.makeTranslation((bank.x+time*bank.speed)%360-180,bank.y,bank.z)
   for(const puff of bank.puffs)clouds.setMatrixAt(k++,matrix.multiplyMatrices(offset,puff))
  }
  clouds.instanceMatrix.needsUpdate=true
  birds.forEach(({g,wings,r,x,z},i)=>{
   const angle=time*(.16+i*.011)+i*2.4
   g.position.set(x+r*cos(angle),17+i*1.5+2*sin(angle*2),z+r*sin(angle))
   g.rotation.set(.08*cos(angle*2),PI-angle,-.19+.09*sin(angle),'YXZ')
   const flap=.13+.39*Math.max(0,cos(angle*3))**8*sin(time*5+i)
   wings[0].rotation.z=-flap;wings[1].rotation.z=flap
  })
 }
}
