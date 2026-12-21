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
 if(w>=11){
  const black=0x14191c,blue=0x394751,walnut=0x79391f,rubber=0x292929
  function guard(x,y){
   const loop=add(new T.TorusGeometry(.062,.008,6,14),blue,x,y)
   loop.scale.y=.74
   block(black,x-.012,y+.017,.014,.051,.021,0,.26)
  }
  function grooves(x,y,z,n,step,h,c=black){
   for(const s of [-1,1])for(let i=0;i<n;i++)block(c,x+i*step,y,.009,h,.006,s*z,-.14)
  }
  function muzzle(x,y,z,r){
   rod(blue,x,y,.038,r,z)
   rod(black,x+.02,y,.004,r*.78,z)
  }
  function screw(x,y,z){
   rod(steel,x,y,z*2,.011,0,true)
   for(const s of [-1,1])block(black,x,y,.014,.003,.003,s*z,.6)
  }
  if(w===11||w===12){
   const colt=w===11
   shape(black,[[-.081,.04],[.057,.029],[.022,-.209],[-.103,-.211]],.09)
   for(const s of [-1,1]){
    shape(colt?walnut:blue,[[-.07,-.018],[.03,-.022],[.006,-.19],[-.09,-.19]],.012,s*.049)
    for(let i=0;i<8;i++)block(colt?0xa35a30:black,-.03-i*.002,-.046-i*.017,.08,.006,.003,s*.056,.18)
   }
   screw(-.026,-.036,.058);screw(-.043,-.174,.058)
   guard(.096,-.038)
   block(blue,.097,.03,.403,.059,.103)
   rod(black,.271,.092,.22,.031)
   parent=moving('magazine')
   block(blue,-.041,colt?-.126:-.192,.101,colt?.193:.379,.076,0,-.119)
   block(black,colt?-.053:-.064,colt?-.226:-.385,.132,.025,.095,0,-.119)
   if(!colt)grooves(-.084,-.293,.039,3,.023,.129)
   parent=g
   if(colt){
    block(black,-.089,.093,.076,.022,.038,0,-.63)
    rod(blue,.258,.049,.19,.014)
    muzzle(.367,.092,0,.032)
    parent=moving('slide')
    block(steel,.133,.1,.464,.092,.094)
    block(bright,.133,.141,.44,.021,.074)
    grooves(-.076,.103,.048,8,.014,.069,blue)
    block(blue,.188,.119,.105,.043,.099)
    rod(steel,.193,.129,.082,.021)
    for(const s of [-1,1])block(black,-.051,.16,.044,.032,.016,s*.024)
    block(dark,.335,.16,.033,.027,.014)
   }else{
    block(blue,.091,.102,.473,.155,.132)
    block(black,.091,.181,.462,.035,.126)
    block(black,.222,.021,.178,.081,.14)
    grooves(.154,.025,.071,7,.021,.069,blue)
    block(black,.141,.125,.139,.058,.135)
    for(const x of [-.103,.288]){
     for(const s of [-1,1])block(blue,x,.214,.047,.061,.014,s*.042)
     block(steel,x,.204,.014,.039,.013)
    }
    for(const x of [.339,.359,.381])rod(blue,x,.096,.014,.051)
    muzzle(.404,.096,0,.038)
    screw(-.081,.083,.069)
    parent=moving('bolt')
    block(black,.13,.202,.036,.034,.031)
    rod(blue,.13,.221,.109,.019,0,true)
   }
   return root
  }
  const short=w===14,svd=w===15
  guard(.098,-.042)
  shape(walnut,[[-.108,.104],[.045,.04],[-.033,-.18],[-.135,-.183],[-.085,-.052]],.087)
  if(!short){
   shape(walnut,[[-.06,.105],[-.53,.129],[-.54,.038],[-.14,.005]],.098)
   shape(walnut,[[-.53,.064],[-.526,-.126],[-.46,-.108],[-.454,.065]],.111)
   shape(walnut,svd?[[-.53,-.115],[-.082,-.182],[-.055,-.133],[-.519,-.064]]:[[-.51,.086],[-.085,.054],[-.113,-.035],[-.51,-.124]],.099)
   block(rubber,-.541,.005,.033,.263,.124)
  }
  block(short?steel:blue,.093,.068,short?.312:.449,.15,.13)
  screw(.022,.074,.068);screw(.211,.018,.068)
  if(short){
   block(brass,.23,.041,.046,.09,.151)
   block(black,.005,.161,.1,.026,.031,0,-.27)
   parent=moving('hinge')
   for(const z of [-.046,.046]){
    rod(blue,.508,.096,.55,.045,z)
    muzzle(.781,.096,z,.046)
    rod(black,.238,.096,.012,.038,z)
   }
   block(black,.505,.136,.559,.019,.038)
   block(walnut,.442,.029,.354,.092,.151)
   grooves(.33,.033,.077,10,.024,.059)
   rod(brass,.766,.158,.019,.012)
   parent=moving('shells')
   for(const z of [-.046,.046]){
    rod(0xbe3725,.29,.097,.117,.032,z)
    rod(brass,.232,.097,.022,.036,z)
   }
   return root
  }
  const end=svd?1.31:1.04
  rod(blue,(end+.28)/2,.094,end-.28,.032)
  muzzle(end,.094,0,.038)
  block(black,.186,.087,.167,.063,.133)
  parent=moving('bolt')
  block(steel,.206,.091,.115,.049,.137)
  rod(blue,.226,.083,.083,.014,-.098,true)
  parent=g
  if(!svd){
   rod(blue,.586,.018,.643,.032)
   rod(black,.89,.018,.043,.039)
   block(blue,.86,.058,.037,.106,.066)
   rod(brass,1.02,.134,.023,.011)
   parent=moving('pump')
   block(walnut,.598,.021,.329,.122,.129)
   grooves(.468,.018,.065,14,.02,.094,0x4b2519)
   block(black,.399,-.002,.225,.02,.092)
   parent=moving('shell')
   rod(0xc6301c,.227,-.055,.128,.03)
   rod(brass,.163,-.055,.026,.034)
   parent.visible=false
  }else{
   block(black,-.336,.136,.199,.06,.116)
   rod(blue,.625,.154,.66,.021)
   block(walnut,.544,.095,.447,.151,.117)
   for(let i=0;i<7;i++)block(black,.39+i*.05,.122,.033,.041,.12)
   for(const x of [.328,.766,.935])block(blue,x,.107,.04,.155,.126)
   block(blue,1.16,.144,.036,.131,.044)
   for(let i=0;i<4;i++)rod(black,1.21+i*.024,.094,.014,.037)
   for(const x of [.011,.245])block(black,x,.192,.046,.135,.099)
   rod(black,.101,.26,.56,.042)
   for(const x of [-.147,.319])rod(blue,x,.26,.174,.064)
   for(const x of [-.221,-.195,.268,.372])rod(black,x,.26,.014,.068)
   rod(0x316c71,-.236,.26,.007,.051)
   rod(0x316c71,.409,.26,.006,.051)
   rod(blue,.119,.316,.072,.036).rotation.z=0
   rod(blue,.119,.26,.162,.033,0,true)
   parent=moving('magazine')
   shape(black,[[.146,.018],[.295,.018],[.336,-.207],[.173,-.22]],.092)
   grooves(.186,-.104,.047,5,.026,.174,blue)
   block(blue,.255,-.214,.172,.022,.105,0,.08)
  }
  return root
 }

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
