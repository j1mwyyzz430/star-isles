import {island} from './island.js'
import {motion} from './motion.js'
import {tuning} from './tuning.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const $=x=>document.getElementById(x), pi=Math.PI, tau=pi*2,{sin,cos,abs,min,max}=Math
let seed=32; const R=()=> (seed=seed*16807%2147483647)/2147483647
const s=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.05,180),renderer=new T.WebGLRenderer({canvas:$('view'),antialias:true})
function resize(){renderer.setPixelRatio(min(devicePixelRatio,1.6,Math.sqrt(1800000/innerWidth/innerHeight)));renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
resize();window.onresize=resize
s.fog=new T.FogExp2(0xffe6e5,.016)
s.add(new T.HemisphereLight(0xfff5fc,0xffdfdf,1.76))
let sun=new T.DirectionalLight(0xffedc7,1.95);sun.position.set(-8,12,4);s.add(sun)
const mats={},ball=new T.SphereGeometry(1,14,10),leaf=new T.IcosahedronGeometry(1,0),box=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,40)
function node(p,x=0,y=0,z=0,o=new T.Group()){p.add(o);o.position.set(x,y,z);return o}
function mesh(p,g,c,x,y,z,w=1,h=w,l=w){const o=node(p,x,y,z,new T.Mesh(g,typeof c=='object'?c:mats[c]??=new T.MeshLambertMaterial({color:c})));o.scale.set(w,h,l);return o}
const e=(p,...a)=>mesh(p,ball,...a),b=(p,...a)=>mesh(p,box,...a),cyl=(p,...a)=>mesh(p,round,...a)
function rod(p,c,a,b,r){let v=new T.Vector3(...a),u=new T.Vector3(...b),d=u.clone().sub(v),o=cyl(p,c,...v.lerp(u,.5).toArray(),r,d.length(),r);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o}
function star(p,x,y,z,r,col=0xffbf28){let a=new T.Shape;for(let i=0;i<10;i++){let k=i*pi/5,t=i%2?.49:1;a[i?'lineTo':'moveTo'](sin(k)*t,cos(k)*t)}a.closePath();return mesh(p,new T.ExtrudeGeometry(a,{depth:.23,bevelThickness:.08,bevelSize:.055,bevelSegments:1}),col,x,y,z,r)}
function pack(p){p.updateWorldMatrix(true,true);let inv=p.matrixWorld.clone().invert(),gs=[]
p.traverse(o=>{if(!o.isMesh)return;let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.deleteAttribute('uv');g.applyMatrix4(inv.clone().multiply(o.matrixWorld));let arr=new Float32Array(g.attributes.position.count*3);for(let i=0;i<arr.length;i+=3)o.material.color.toArray(arr,i);g.setAttribute('color',new T.BufferAttribute(arr,3));gs.push(g)})
p.clear();p.add(new T.Mesh(mergeGeometries(gs),new T.MeshLambertMaterial({vertexColors:true})));gs.forEach(g=>g.dispose())}
function texture(n,paint){let a=document.createElement('canvas');a.width=a.height=n;paint(a.getContext('2d'),n);let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;return t}
let sky=texture(512,(q,n)=>{let g=q.createLinearGradient(0,0,0,n);['#5099e7','#64b9fd','#9adeff','#ffdacf','#fff5db'].forEach((c,i)=>g.addColorStop(i/4,c));q.fillStyle=g;q.fillRect(0,0,n,n)})
s.background=sky
let glow=texture(128,q=>{let g=q.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'white');g.addColorStop(.33,'#ffffff88');g.addColorStop(1,'#fff0');q.fillStyle=g;q.fillRect(0,0,128,128)})
function halo(p,x,y,z,r,col){let a=node(p,x,y,z,new T.Sprite(new T.SpriteMaterial({map:glow,color:col,depthWrite:false,blending:T.AdditiveBlending})));a.scale.setScalar(r);return a}
function shadow(p,x,z,w,h,y=.025){let o=mesh(p,new T.PlaneGeometry(),new T.MeshBasicMaterial({map:glow,color:0x663452,transparent:true,opacity:.52,depthWrite:false}),x,y,z,w,h,1);o.rotation.x=-pi/2;return o}
const treeTex=texture(1024,q=>{
q.translate(512,887);q.shadowBlur=13;q.shadowColor='#fff2b6'
function branch(x,y,ang,len,n){let u=x+len*sin(ang),v=y-len*cos(ang);q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+sin(ang)*len*.23,y-len*.59,u,v);q.strokeStyle='#fff7c7';q.lineWidth=.8+n*n*.27;q.stroke()
if(n>0){for(let j=-1;j<=1;j++)branch(u,v,ang*.84+j*(.55+R()*.45),len*(.58+R()*.18),n-1)}
else{q.fillStyle=R()<.5?'#ffe4ff66':'#ffffff66';q.beginPath();q.ellipse(u,v,13+R()*24,5+R()*7,0,0,tau);q.fill();q.fillStyle='white';q.fillRect(u,v,3,3)}}
branch(0,0,0,193,6);for(let i=0;i<170;i++){let x=R()*900-450,y=-R()*680-40;q.fillStyle='#fffcdb';q.fillRect(x-6,y,12,2);q.fillRect(x-1,y-6,2,12)}})
let distant=mesh(s,new T.PlaneGeometry(),new T.MeshBasicMaterial({map:treeTex,transparent:true,depthWrite:false,fog:false}),3,8.8,-72,47,27,1)
const world=node(s),gold=0xffb734,ivory=0xffedc9,wood=0x964451,blue=0x086b92
let sea=mesh(s,new T.PlaneGeometry(240,240,1,1),new T.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:'varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',fragmentShader:`varying vec3 wp;uniform float t;void main(){vec2 p=wp.xz;float a=sin(p.x*3.+p.y*12.+t*2.)+sin(p.y*21.-t*1.6+sin(p.x*4.)); vec3 c=mix(vec3(.18,.85,.84),vec3(.16,.61,.85),smoothstep(10.,28.,length(p)));c+=smoothstep(1.75,2.,a)*.35;gl_FragColor=vec4(mix(c,vec3(.98,.89,.88),smoothstep(25.,74.,distance(wp,cameraPosition))),1.);}`}),0,-.65,0);sea.rotation.x=-pi/2
for(let i=0;i<40;i++){let a=i*2.4,d=61+R()*19;let x=sin(a)*d,z=cos(a)*d;e(world,0x76b4dd,x,-1,z,3+R()*5,1.65+R()*3.3,5);let y=6+R()*6,w=2+R()*3,h=.25+R()*.55;e(world,0xfff6ec,x,y,z,w,h,2);e(world,0xfff6ec,x-w*.33,y+.43,z,w*.41,h*1.63,1.47);e(world,0xfff6ec,x+w*.28,y+.22,z,w*.37,h*1.45,1.55)}
const blocks=[]
function block(x,z,r){let o=node(s,x,0,z);blocks.push({x,z,r,o});if(Math.hypot(x,z)<11.3)shadow(s,x+.4,z+.5,r*3.6,r*3.4);return o}
function house(x,z,col){let p=block(x,z,2.35);p.rotation.y=Math.atan2(-x,-z*.41)
cyl(p,ivory,0,1.26,0,2.1,2.52,2.1);cyl(p,wood,0,.18,0,2.15,.35,2.15)
for(let i=-5;i<=5;i++){let a=i*.262;e(p,i%2?col:0xffc7ae,sin(a)*1.83,2.93+cos(a)*.7,0,.65,2.18,2.39).rotation.z=-a*.65}
cyl(p,wood,0,2.55,0,2.39,.22,2.39);cyl(p,gold,0,2.68,0,2.42,.084,2.42)
for(let i of [-1,0,1]){let k=node(p);k.rotation.y=i*1.02;e(k,wood,0,1.44,2.05,.72,.78,.16);e(k,0xffcc63,0,1.44,2.13,.6,.64,.15);b(k,wood,0,1.44,2.27,.085,1.2,.08);b(k,wood,0,1.44,2.27,1.2,.085,.08)}
b(p,wood,0,.63,2.09,1.39,1.25,.29);b(p,blue,0,.61,2.21,1.14,1.22,.16);e(p,gold,.37,.72,2.35,.095);star(p,0,2.85,2.5,.43)
for(let i=-3;i<=3;i++)e(p,i%2?ivory:col,i*.348,2.35,2.27,.23,.17,.76).rotation.x=.29
pack(p)}

const ground=island({T,s,node,mesh,e,b,cyl,rod,star,pack,shadow,halo,world,block,R,leaf,gold,ivory,wood,blue,house});pack(world)
const player=node(s,0,0,8),body=node(player),head=node(body),cape=node(body),arms=[],legs=[],skin=0xffbb88,hair=0x69322a,boot=0x743c31
const shade=shadow(s,0,8,1.9,1.2,.062)
e(head,skin,0,0,0,.474,.466,.443)
for(let i of [-1,1]){
e(head,skin,i*.458,-.045,0,.082,.105,.08)
e(head,0x422539,i*.174,-.044,.411,.046,.081,.023)
e(head,0xffffff,i*.174-.012,-.015,.433,.016)
e(head,0xf18b78,i*.265,-.132,.344,.072,.031,.025)
}
mesh(head,new T.TorusGeometry(.061,.012,6,12,2.1),0x9c4641,0,-.132,.413).rotation.z=3.65
e(head,hair,0,.12,-.12,.532,.51,.47)
for(let i=0;i<14;i++){let a=i*tau/14;e(head,i%3?hair:0x853c27,.41*sin(a),.15+.155*cos(a)+.055*sin(3*a),.385*cos(a),.151,.207,.148).rotation.z=.55}
for(let i=0;i<9;i++){let a=i*2.4;e(head,i%2?0x82402c:hair,.31*sin(a),.413+R()*.11,.3*cos(a),.16,.174,.174).rotation.z=.8}
e(head,hair,.065,.6,.01,.108,.234,.106).rotation.z=-.94
pack(head)
const torso=node(body);cyl(torso,skin,0,.72,0,.163,.36,.163)
e(torso,ivory,0,.27,0,.36,.41,.267);e(torso,boot,0,.062,0,.35,.2,.244)
cyl(torso,wood,0,.19,0,.37,.105,.27);e(torso,blue,0,.605,0,.466,.181,.346);star(torso,0,.53,.321,.127)
b(torso,0xad552e,-.354,.145,0,.234,.23,.25);b(torso,gold,-.354,.177,.134,.06,.066,.035)
pack(torso)
for(let i of [-1,1]){let a=node(body,i*.363,.5,0),l=node(player,i*.174,.74,0);arms.push(a);legs.push(l)
cyl(a,ivory,0,-.144,0,.118,.334,.118);cyl(a,gold,0,-.299,0,.125,.068,.125);e(a,skin,0,-.421,0,.106,.15,.105);pack(a)
cyl(l,0xffebcf,0,-.355,0,.116,.44,.116);e(l,boot,0,-.104,0,.169,.23,.174);cyl(l,boot,0,-.51,0,.144,.23,.15);cyl(l,0xc37737,0,-.436,0,.152,.062,.155);e(l,boot,0,-.629,.054,.155,.135,.219);pack(l)}
let capeGeo=new T.PlaneGeometry(.9,.93,16,12),pos=capeGeo.attributes.position
for(let i=0;i<pos.count;i++){let x=pos.getX(i),y=pos.getY(i);pos.setXYZ(i,x*(1-y*.62),y-.45+.045*sin(x*9),-.06*cos(x*7)-.03*sin(y*5))}
capeGeo.computeVertexNormals()
mesh(cape,capeGeo,new T.MeshLambertMaterial({color:0x0586ad,side:T.DoubleSide}),0,0,0)
star(cape,0,-.5,-.116,.18).rotation.y=pi
for(let i of [-1,1])star(cape,i*.396,-.715,-.08,.077)
const pet=node(s);e(pet,0x50dce8,0,0,0,.24,.237,.248);e(pet,ivory,0,-.063,.099,.21,.16,.184)
for(let i of [-1,1]){e(pet,0x353152,i*.085,-.008,.257,.024,.038,.021);e(pet,0xafffff,i*.244,.058,0,.08,.196,.086).rotation.z=-i*.9}
star(pet,0,.276,0,.099);pack(pet);halo(pet,0,0,0,1.06,0x7fffff)
let small=true,high=false,portrait=false
function proportion(){let a=small?1.01:1.135,hip=.748*a;body.position.y=hip;body.scale.set(1,a,1);legs.forEach(l=>{l.position.y=hip;l.scale.y=a});head.scale.setScalar(small?1.054:.879);head.position.y=((small?1.89:2.012)-hip)/a;head.scale.y/=a;cape.position.set(0,.63,-.28);$('ratio').textContent=small?'B · 2½ 頭身':'A · 3 頭身'}
proportion()
$('ratio').onclick=()=>{small=!small;proportion()}
let n=0,t=0,last=0,vy=0,angle=0,pitch=.205,vx=0,vz=0,step=0,jump=false,stick=[0,0],keys={},timer
function note(msg){$('note').textContent=msg;$('note').style.opacity=1;clearTimeout(timer);timer=setTimeout(()=>$('note').style.opacity=0,3800)}
note(matchMedia('(pointer:coarse)').matches?'穿過星門，沿着小路走到海邊':'晴海鎮　·　WASD 移動　空白鍵跳躍　拖曳轉鏡')
$('cam').onclick=()=>{if(high){angle=player.rotation.y;pitch=.067;portrait=true;high=false}else if(portrait){angle=player.rotation.y-pi;pitch=.205;portrait=false}else high=true;$('cam').textContent=high?'看正面':portrait?'第三身':'斜俯視'}

const seaY=-.65
let swim=false,buffer=0,boost=0,gravity=18,track=new T.Vector3(0,0,8),activity='',mark=0
const pose=motion({T,player,body,head,legs,arms,cape,pet,torso})
const cfg=tuning(note)
let tapTime=-1000,tapX=0,tapY=0; $("view").addEventListener("pointerdown",ev=>{if(ev.timeStamp-tapTime<310&&Math.hypot(ev.clientX-tapX,ev.clientY-tapY)<20){document.querySelectorAll("header,nav").forEach(el=>el.style.display=el.style.display==="none"?"flex":"none");$("panel").hidden=true;tapTime=-1000}else tapTime=ev.timeStamp;tapX=ev.clientX;tapY=ev.clientY})
function hop(){if(swim)boost=.65;else buffer=.13}
$('jump').onpointerdown=hop
$('reset').onclick=()=>{player.position.set(0,0,8);player.rotation.y=pi;angle=vx=vz=vy=buffer=boost=0;pitch=.205;jump=swim=portrait=high=false;$('cam').textContent='斜俯視';track.copy(player.position);keys={};resetPad()}
player.rotation.y=pi
window.onkeydown=e=>{keys[e.code]=1;if(e.code=='Space'){e.preventDefault();if(!e.repeat)hop()}}
window.onkeyup=e=>keys[e.code]=0
let joy=$('pad'),look=$('view')
function resetPad(){stick=[0,0];$('knob').style.transform=''}
function drag(el,move,end){let id=null,x,y
el.onpointerdown=e=>{if(id!==null)return;id=e.pointerId;el.setPointerCapture(id);x=e.clientX;y=e.clientY;move(e,0,0)}
el.onpointermove=e=>{if(id===e.pointerId){move(e,e.clientX-x,e.clientY-y);x=e.clientX;y=e.clientY}}
el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>{if(id===e.pointerId){id=null;end?.()}}}
drag(joy,e=>{let r=joy.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=max(r.width*.31,Math.hypot(x,y));stick=[x/d,y/d];$('knob').style.transform='translate('+stick[0]*34+'px,'+stick[1]*34+'px)'},resetPad)
drag(look,(e,x,y)=>{angle-=x*.006;pitch=max(.025,min(.8,pitch-y*.005))})
window.onblur=()=>{keys={};resetPad()}
const P=player.position,vec=new T.Vector3
let lastWave=-1,burst=-1
const waves=Array.from({length:9},()=>{let o=mesh(s,new T.RingGeometry(.93,1,32),new T.MeshBasicMaterial({color:0xe3ffff,transparent:true,depthWrite:false,side:T.DoubleSide}),0,0,0);o.rotation.x=-pi/2;o.birth=-9;return o})
let splashes=Array.from({length:16},()=>mesh(s,leaf,0xd8ffff,0,0,0,.05,.105,.05))
function waterFX(dt,depth,speed,entry){
 if(depth>.02&&!jump&&(entry||t-lastWave>(speed>.3?.17:.7))){
  let o=waves[mark++%waves.length];o.birth=lastWave=t;o.position.set(P.x,seaY+.018,P.z);o.big=entry
  if(entry||speed>3.6&&t-burst>.46){burst=t;for(let i of splashes){i.position.copy(o.position);i.power=entry?1:.46}}
 }
 for(let o of waves){let u=t-o.birth;o.visible=u<1.36;o.scale.setScalar(.31+u*(o.big?1.58:.88));o.material.opacity=max(0,.8-.6*u)}
 splashes.forEach((o,i)=>{let u=t-burst,y=(2.7+.7*sin(i*3))*u-5*u*u;o.visible=y>0&&!!o.power;if(o.visible){o.position.x+=dt*cos(i*2.4)*1.7;o.position.z+=dt*sin(i*2.4)*1.7;o.position.y=seaY+y*o.power}})
}
function tick(time){
let dt=min(.06,(time-last)*.001);last=time;t+=dt
let x=stick[0]+(+!!(keys.KeyD||keys.ArrowRight))-(+!!(keys.KeyA||keys.ArrowLeft)),z=stick[1]+(+!!(keys.KeyS||keys.ArrowDown))-(+!!(keys.KeyW||keys.ArrowUp))
let power=min(1,Math.hypot(x,z)),moving=power>.09
boost=max(0,boost-dt);buffer=max(0,buffer-dt)
let target=swim?cfg.swim*(boost?1.6:1)*power:power<.48?cfg.walk*power/.48:cfg.walk+(cfg.run-cfg.walk)*(power-.48)/.52
if(keys.ShiftLeft)target=min(target,cfg.walk)
let rate=moving?cfg.acc:1/cfg.stop,smooth=1-Math.exp(-dt*rate*(jump?.52:swim?.7:1)),speed=moving?target/Math.hypot(x,z):0
vx+=((x*cos(angle)+z*sin(angle))*speed-vx)*smooth;vz+=((z*cos(angle)-x*sin(angle))*speed-vz)*smooth
let ox=P.x,oz=P.z,oldY=P.y
P.x+=vx*dt;P.z+=vz*dt
for(let h of blocks){let dx=P.x-h.x,dz=P.z-h.z,d=Math.hypot(dx,dz)||.001;if(d<h.r+.42){P.x=h.x+dx*(h.r+.42)/d;P.z=h.z+dz*(h.r+.42)/d}}
let dist=Math.hypot(P.x,P.z);if(dist>47){P.x*=47/dist;P.z*=47/dist}
let floor=ground(P.x,P.z),depth=seaY-floor,was=swim
if(buffer>0&&!jump&&!swim){vy=4*cfg.height/cfg.time;gravity=8*cfg.height/cfg.time**2;jump=true;buffer=0}
if(jump){P.y+=vy*dt-.5*gravity*dt*dt;vy-=gravity*dt;if(P.y<=max(floor,seaY-1.2)){jump=false;vy=0}}
swim=!jump&&depth>(was?1.02:1.2)
if(!jump)P.y=max(floor,seaY-1.2)
let travel=Math.hypot(P.x-ox,P.z-oz)/max(.001,dt),run=min(1,travel/(swim?cfg.swim:cfg.run)),turn=0
if(run>.025){
 if(portrait){portrait=false;$('cam').textContent='斜俯視'}
 let da=Math.atan2(vx,vz)-player.rotation.y;turn=Math.atan2(sin(da),cos(da));player.rotation.y+=turn*(1-Math.exp(-cfg.turn*dt*(swim?.72:1)))}
let slope=(ground(P.x+sin(player.rotation.y)*.22,P.z+cos(player.rotation.y)*.22)-floor)/.22
pose({dt,t,run,speed:travel,turn,air:jump,vy,swim,depth:max(0,depth),small,swing:cfg.swing,lean:cfg.lean,angle,slope})
shade.visible=depth<.02;shade.position.set(P.x,floor+.066,P.z);shade.scale.setScalar(1/(1+max(0,P.y-floor)*.3))
shade.quaternion.setFromUnitVectors(vec.set(0,0,1),new T.Vector3(floor-ground(P.x+.1,P.z),.1,floor-ground(P.x,P.z+.1)).normalize())
waterFX(dt,depth,travel,oldY>seaY&&P.y<=seaY||!was&&swim)
sea.material.uniforms.t.value=t
let place=swim?'星潮灣':depth>0?'淺灘':floor>1.65?'望星坡':dist>21?'月牙沙岸':dist>11?'花風小徑':'晴海鎮'
if(activity!==place){$('place').textContent=activity=place;$('jump').textContent=swim?'划水':'跳'}
let a=high?.92:pitch,d=high?11:portrait?4.7:cfg.distance
let aim=portrait?1.32:cfg.eye
track.lerp(vec.set(P.x,max(seaY-.66,jump?floor+.43*(P.y-floor):P.y),P.z),1-Math.exp(-cfg.follow*dt))
let cx=track.x+sin(angle)*d*cos(a),cz=track.z+cos(angle)*d*cos(a)
let cy=max(track.y+aim+d*sin(a),ground(cx,cz)+.7,seaY+.65)
for(let j=1;j<8;j++){let u=j/8,h=ground(track.x+(cx-track.x)*u,track.z+(cz-track.z)*u);cy=max(cy,track.y+aim+(h+.32-track.y-aim)/u)}
camera.position.set(cx,cy,cz);camera.lookAt(track.x,track.y+aim,track.z)
for(let h of blocks){let x=h.x-P.x,z=h.z-P.z,v=x*sin(angle)+z*cos(angle);h.o.visible=!(v>0&&v<d*cos(a)+h.r&&abs(x*cos(angle)-z*sin(angle))<max(h.r+.38,1.55)&&v*Math.tan(a)<4.1)}
renderer.render(s,camera);requestAnimationFrame(tick)}
requestAnimationFrame(tick)
