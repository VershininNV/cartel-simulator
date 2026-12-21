import * as T from './three.module.js'
// Sections are [height, lateral radius, depth radius, forward offset] in local space.
export function profile(rows,n=10){
 const points=[],indices=[]
 for(const [i,[y,w,d,z=0]] of rows.entries()){
  for(let j=0;j<n;j++){
   const a=(j+.5)*2*Math.PI/n
   points.push(Math.sin(a)*w,y,z+Math.cos(a)*d)
   if(i){
    const u=(i-1)*n+j,v=(i-1)*n+(j+1)%n
    indices.push(u,v,u+n,v,v+n,u+n)
   }
  }
 }
 const end=(rows.length-1)*n
 for(let j=1;j<n-1;j++)indices.push(0,j+1,j,end,end+j,end+j+1)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 return geo
}
const cache=new Map()
export function weapon(w){
 if(!cache.has(w))cache.set(w,build(w))
 return cache.get(w).clone()
}
function build(w){
 const root=new T.Group(),g=new T.Group()
 root.add(g);g.rotation.y=-Math.PI/2
 let parent=g
 function moving(name){
  const group=new T.Group()
  group.name=name;g.add(group)
  return group
 }
 const steel=0xa9b8c5,bright=0xe6e5d7,dark=0x23252a,wood=0x994825,gold=0xf5b839,brass=0xc58a38
 const add=(geo,c,x,y,z=0)=>{
 const metal=[steel,bright,dark,gold,brass].includes(c)
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,flatShading:true,metalness:metal?.26:.03,roughness:metal?.34:.78}))
 m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m
 }
 function block(c,x,y,l,h,d,z=0,r=0){
  const bevel=Math.min(l,h,d)*.15
  const path=new T.Shape()
  const a=l/2-bevel,b=h/2-bevel
  path.moveTo(-a,-b);path.lineTo(a,-b);path.lineTo(a,b);path.lineTo(-a,b);path.closePath()
  const geo=new T.ExtrudeGeometry(path,{depth:d-2*bevel,bevelSegments:1,bevelSize:bevel,bevelThickness:bevel})
  geo.translate(0,0,-d/2+bevel)
  const m=add(geo,c,x,y,z);m.rotation.z=r;return m
 }
 const rod=(c,x,y,l,r,z=0,side=false)=>{
 const m=add(new T.CylinderGeometry(r,r,l,12),c,x,y,z)
 if(side)m.rotation.x=Math.PI/2
 else m.rotation.z=Math.PI/2
 return m
 }
 function shape(c,pts,d,z=0){
 const path=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)))
 return add(new T.ExtrudeGeometry(path,{depth:d,bevelThickness:.002,bevelSize:.002,bevelSegments:1}),c,0,0,z-d/2)
 }
 if(!w)return root
 if(w===6||w===7){
 if(w===6){
 block(0xb03727,0,0,.32,.23,.17)
 block(0x752d20,0,.12,.33,.025,.18)
 block(bright,0,0,.14,.042,.18);block(bright,0,0,.042,.14,.18)
 block(dark,0,.155,.14,.04,.055)
 }else{
 rod(0xe4cfa7,0,0,.22,.1)
 for(const x of [-.08,-.04,0,.04,.08])rod(bright,x,0,.032,.105)
 rod(0x785a3f,0,0,.225,.048)
 block(0xb13229,0,.106,.08,.008,.024)
 }
 return root
 }
 if(w<=2){
 if(w===2){
 shape(wood,[[-.18,.025],[-.16,.06],[.12,.044],[.12,-.042],[-.12,-.04],[-.17,-.064]],.066)
 for(const x of [-.13,-.02,.08]){
  rod(dark,x,.006,.074,.011,0,true);rod(brass,x,.006,.077,.006,0,true)
 }
 for(const s of [-1,1])block(0x743c26,-.016,.031,.216,.005,.003,s*.035,-.03)
 shape(steel,[[.12,.046],[.6,.062],[.85,.108],[.814,.046],[.748,-.009],[.63,-.048],[.42,-.066],[.12,-.046]],.025)
 shape(bright,[[.12,-.036],[.42,-.05],[.63,-.031],[.748,.004],[.85,.108],[.814,.046],[.748,-.009],[.63,-.048],[.42,-.066],[.12,-.046]],.028)
 }else{
 rod(0xe9c384,0,0,.3,.055)
 for(const x of [-.15,-.125,.12,.14])rod(dark,x,0,.012,.057)
 rod(brass,-.173,0,.04,.06)
 for(const x of [-.11,-.095,.09,.105])rod(brass,x,0,.006,.058)
 shape(bright,[[.18,-.055],[.45,-.055],[.58,-.035],[.68,.016],[.46,-.036],[.18,-.036]],.032)
 rod(brass,.164,0,.056,.049)
 block(bright,.161,0,.026,.225,.078,0,-.21)
 shape(steel,[[.18,.052],[.49,.044],[.68,.016],[.58,-.035],[.45,-.055],[.18,-.055]],.028)
 shape(dark,[[.22,.025],[.54,.02],[.46,.006],[.22,.009]],.031)
 shape(0xb91d27,Array.from({length:10},(_,i)=>[Math.sin(i*Math.PI/5)*(i%2?.022:.046),Math.cos(i*Math.PI/5)*(i%2?.022:.046)]),.111)
 }
 return root
 }
 if(w===3){
 shape(wood,[[-.055,.046],[.06,.02],[-.01,-.14],[-.025,-.235],[-.152,-.23],[-.125,-.09]],.088)
 rod(brass,-.074,-.105,.096,.014,0,true)
 shape(steel,[[-.084,.01],[-.033,.135],[.048,.148],[.048,-.057]],.082)
 block(steel,.141,.15,.212,.025,.076)
 block(steel,.135,-.026,.218,.029,.078)
 block(steel,.233,.061,.038,.181,.078)
 rod(steel,.36,.103,.31,.043)
 rod(dark,.516,.103,.005,.028)
 rod(steel,.31,.05,.18,.015)
 parent=moving('crane')
 rod(steel,.205,-.014,.06,.021)
 rod(steel,.212,-.002,.136,.012).rotation.z=0
 parent=moving('cylinder')
 rod(dark,.132,.066,.16,.082)
 rod(bright,.132,.066,.152,.083)
 for(let j=0;j<6;j++){
  const a=j*Math.PI/3
  rod(0x878e96,.147,.066+.073*Math.cos(a),.105,.015,.073*Math.sin(a))
 rod(0x151619,.051,.066+.054*Math.cos(a),.006,.016,.054*Math.sin(a))
 }
 parent=moving('rounds')
 for(let j=0;j<6;j++){
  const a=j*Math.PI/3
  rod(brass,.083,.066+.054*Math.cos(a),.078,.013,.054*Math.sin(a))
 }
 parent=g
 rod(steel,.455,.103,.015,.046)
 for(const s of [-1,1]){
  block(dark,-.023,.148,.046,.023,.013,s*.024)
  for(let j=0;j<5;j++)block(0x743b29,-.075-j*.004,-.115-j*.018,.079,.005,.006,s*.046,.23)
 }
 block(dark,.486,.155,.046,.036,.019)
 block(steel,-.06,.113,.094,.023,.04,0,-.58)
 add(new T.TorusGeometry(.062,.009,5,12),steel,.104,-.059).scale.y=.76
 block(dark,.095,-.047,.015,.055,.018,0,.28)
 return root
 }
 const fancy=w===5,metal=fancy?gold:dark,trim=fancy?brass:0x51545a,stock=fancy?0x493227:wood
 block(dark,-.025,-.096,.088,.208,.082,0,-.26)
 block(metal,.142,.06,.47,.137,.111)
 block(trim,.142,.139,.445,.038,.088)
 rod(metal,.168,.161,.4,.022)
 add(new T.TorusGeometry(.063,.008,5,12),metal,.091,-.04).scale.y=.63
 block(dark,.09,-.03,.016,.045,.02)
 const end=fancy?.99:.744
 rod(metal,(end+.45)/2,.083,end-.45,.026)
 rod(metal,end-.038,.083,.086,.038)
 rod(0x101419,end+.006,.083,.004,.023)
 for(const x of [end-.078,end-.052,end-.023])rod(trim,x,.083,.007,.04)
 for(let i=0;i<5;i++){
  block(trim,-.017-i*.006,-.065-i*.026,.094,.009,.087,0,-.26)
  block(trim,.398+i*.032,.083,.012,.09,.121)
 }
 for(const s of [-1,1]){
  block(trim,.244,.191,.063,.036,.014,s*.028)
  block(metal,end-.105,.21,.023,.048,.012,s*.025)
  block(trim,.014,.067,.115,.019,.012,s*.06,-.12)
 }
 block(dark,.242,.166,.092,.026,.065)
 block(trim,end-.105,.206,.013,.035,.01)
 rod(trim,.623,.14,fancy?.29:.12,.021)
 block(metal,end-.105,.13,.034,.14,.035)
 block(metal,end-.105,.187,.041,.025,.073)
 block(metal,.575,.119,.034,.098,.098)
 block(metal,fancy?.755:.653,.113,.054,.096,.073,0,.32)
 block(stock,.465,.067,.228,.102,.117)
 block(stock,.453,.142,.222,.062,.084)
 for(const x of [.355,.574])block(metal,x,.086,.018,.152,.121)
 block(dark,.167,.105,.232,.029,.009,-.055)
 parent=moving('bolt')
 block(trim,.238,.106,.086,.036,.034,-.062)
 rod(metal,.24,.108,.085,.014,-.094,true)
 block(trim,.24,.108,.054,.03,.024,-.137)
 parent=moving('magazine')
 shape(metal,[[.147,.004],[.273,.004],[.303,-.11],[.37,-.195],[.446,-.25],[.38,-.34],[.272,-.261],[.193,-.15]],.087)
 for(const s of [-1,1]){
 for(const x of [.195,.226,.257]){
 shape(trim,[[x,-.018],[x+.009,-.018],[x+.04,-.127],[x+.105,-.211],[x+.154,-.245],[x+.147,-.254],[x+.092,-.218],[x+.03,-.13]],.006,s*.046)
 }
 }
 parent=g
 for(const s of [-1,1]){
 block(trim,.13,.086,.266,.018,.016,s*.063)
 for(const x of [-.04,.04,.305])rod(trim,x,.036,.012,.011,s*.06,true)
 }
 if(fancy){
 shape(stock,[[-.088,.103],[-.47,.128],[-.49,-.072],[-.118,.014]],.103)
 block(gold,-.098,.061,.045,.112,.115)
 block(gold,-.481,.027,.02,.205,.115,0,.08)
 for(const s of [-1,1])for(let i=0;i<6;i++)block(brass,-.19-i*.043,.049,.032,.032,.006,s*.055,.785)
 for(const s of [-1,1])for(const x of [-.422,-.342,-.262,.406,.486]){
 block(0xa37e50,x,.068,.052,.052,.006,s*(x<0?.054:.061),.785)
 block(stock,x,.068,.038,.038,.008,s*(x<0?.058:.065),.785)
 }
 }
 return root
}
