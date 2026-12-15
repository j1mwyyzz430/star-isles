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
for(let i=0;i<40;i++){let a=i*2.4,d=36+R()*24;let x=sin(a)*d,z=cos(a)*d;e(world,0x76b4dd,x,-1,z,3+R()*5,1.65+R()*3.3,5);let y=6+R()*6,w=2+R()*3,h=.25+R()*.55;e(world,0xfff6ec,x,y,z,w,h,2);e(world,0xfff6ec,x-w*.33,y+.43,z,w*.41,h*1.63,1.47);e(world,0xfff6ec,x+w*.28,y+.22,z,w*.37,h*1.45,1.55)}
cyl(world,0xd39676,0,-1.25,0,14.3,2.3,14.3);cyl(world,0x92cc78,0,-.155,0,14,.3,14)
cyl(world,0xfad499,0,-.045,0,5,.11,5);b(world,0xfad499,0,-.05,0,4.8,.108,26)
for(let i=0;i<150;i++){let z=R()*25-12.5,x=(R()-.5)*4.6;if(x*x+z*z<23)continue;cyl(world,i%2?0xffe0ad:0xf3c795,x,.012,z,.22+R()*.36,.008,.23+R()*.25)}
for(let i=0;i<32;i++){let a=i*tau/32;b(world,ivory,4.8*sin(a),.03,4.8*cos(a),.89,.07,.35).rotation.y=a}
for(let r of [2.95,3.2])mesh(world,new T.TorusGeometry(r,.045,6,64),ivory,0,.025,0).rotation.x=pi/2
star(world,0,.018,0,2.25,ivory).rotation.x=pi/2
const blocks=[]
function block(x,z,r){let o=node(s,x,0,z);blocks.push({x,z,r,o});shadow(s,x+.4,z+.5,r*3.6,r*3.4);return o}
function house(x,z,col){let p=block(x,z,2.35);p.rotation.y=Math.atan2(-x,-z*.41)
cyl(p,ivory,0,1.26,0,2.1,2.52,2.1);cyl(p,wood,0,.18,0,2.15,.35,2.15)
for(let i=-5;i<=5;i++){let a=i*.262;e(p,i%2?col:0xffc7ae,sin(a)*1.83,2.93+cos(a)*.7,0,.65,2.18,2.39).rotation.z=-a*.65}
cyl(p,wood,0,2.55,0,2.39,.22,2.39);cyl(p,gold,0,2.68,0,2.42,.084,2.42)
for(let i of [-1,0,1]){let k=node(p);k.rotation.y=i*1.02;e(k,wood,0,1.44,2.05,.72,.78,.16);e(k,0xffcc63,0,1.44,2.13,.6,.64,.15);b(k,wood,0,1.44,2.27,.085,1.2,.08);b(k,wood,0,1.44,2.27,1.2,.085,.08)}
b(p,wood,0,.63,2.09,1.39,1.25,.29);b(p,blue,0,.61,2.21,1.14,1.22,.16);e(p,gold,.37,.72,2.35,.095);star(p,0,2.85,2.5,.43)
for(let i=-3;i<=3;i++)e(p,i%2?ivory:col,i*.348,2.35,2.27,.23,.17,.76).rotation.x=.29
pack(p)}
house(-6.3,4,0x45c6cc);house(6.7,3,0xff8b87);house(-7.4,-4.3,0xffa0ac);house(8,-5,0x68bce7)
for(let [x,z] of [[-4,-8],[5,-9],[-5,9],[5,9],[-11,0],[11,0],[-3.8,1],[10,6]]){
let p=block(x,z,.58);rod(p,wood,[0,0,0],[.3,3.4,0],.25);for(let i=0;i<9;i++){let a=i*2.4,u=cos(a)*1.28,v=sin(a)*1.28,y=3+R()*1.7;rod(p,wood,[0,1.6,0],[u,y,v],.1);e(p,[0xff8799,0xffb3b6,0xf8799d][i%3],u,y,v,1.45,1,1.35)}pack(p)}
for(let z of [-10,-5,5,10])for(let x of [-2.7,2.7]){let p=block(x,z,.28);cyl(p,wood,0,1,0,.085,2,.085);cyl(p,wood,0,.2,0,.24,.4,.24);e(p,gold,0,2,0,.29,.37,.29);cyl(p,wood,0,2.35,0,.33,.08,.33);star(p,0,2.6,0,.19);pack(p);halo(p,0,2,0,.89,0xffaf35)}
for(let i=0;i<560;i++){let x=R()*27-13.5,z=R()*27-13.5;if(abs(x)<2.85||Math.hypot(x,z)<5.1||Math.hypot(x,z)>13.8)continue
mesh(world,leaf,0x51b89a,x,.08,z,.28,.12+R()*.37,.32);mesh(world,leaf,[0xff699e,0xffe8a3,0xc191ff][i%3],x,.39,z,.14)}
pack(world)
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
const sparks=[[-.9,4.1],[1.1,.5],[-1.15,-4.8],[1,-9],[0,-12.5]].map(([x,z])=>{let p=node(s,x,1,z);star(p,0,0,0,.363,new T.MeshBasicMaterial({color:0xffb318}));star(p,0,0,.111,.24,new T.MeshBasicMaterial({color:0xffed77}));halo(p,0,0,0,1.39,0xffb328);return p})
let trail=node(s)
for(let i=0;i<22;i++){let a=tau*i/22;let point=star(trail,cos(a)*3.4,1+sin(a)*1.5,-15-(i%3),.09+(i%3)*.06,new T.MeshBasicMaterial({color:0xfff6ac}));halo(point,0,0,0,.95,0xffd872)}
let n=0,t=0,last=0,vy=0,angle=0,pitch=.205,vx=0,vz=0,step=0,jump=false,stick=[0,0],keys={},timer
function note(msg){$('note').textContent=msg;$('note').style.opacity=1;clearTimeout(timer);timer=setTimeout(()=>$('note').style.opacity=0,3800)}
note(matchMedia('(pointer:coarse)').matches?'晴海鎮　·　左手移動，右手轉鏡':'晴海鎮　·　WASD 移動　空白鍵跳躍　拖曳轉鏡')
function score(){$('count').textContent=n+' / 5';$('quest').textContent=n==5?'星光齊了':'找回星光';if(n==5)note('✦　星光齊了！海上的星光醒來了')}
$('voice').onclick=()=>{let msg=n==5?'你找到全部星光了。':'沿着小路，找回五顆星光。';note(msg);if(window.speechSynthesis){speechSynthesis.cancel();let a=new SpeechSynthesisUtterance(msg);a.lang='zh-HK';a.rate=.88;speechSynthesis.speak(a)}}
$('cam').onclick=()=>{if(high){angle=player.rotation.y;pitch=.067;portrait=true;high=false}else if(portrait){angle=player.rotation.y-pi;pitch=.205;portrait=false}else high=true;$('cam').textContent=high?'看正面':portrait?'第三身':'斜俯視'}
function hop(){if(!jump){vy=6.9;jump=true}}
$('jump').onpointerdown=hop
$('reset').onclick=()=>{player.position.set(0,0,8);player.rotation.y=pi;angle=n=vx=vz=vy=0;pitch=.205;jump=false;portrait=high=false;$('cam').textContent='斜俯視';score();sparks.forEach(p=>p.visible=true)}
player.rotation.y=pi
window.onkeydown=e=>{keys[e.code]=1;if(e.code=='Space'){e.preventDefault();hop()}}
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
function tick(time){
let dt=min(.045,(time-last)*.001);last=time;t+=dt
let x=stick[0]+(+!!(keys.KeyD||keys.ArrowRight))-(+!!(keys.KeyA||keys.ArrowLeft)),z=stick[1]+(+!!(keys.KeyS||keys.ArrowDown))-(+!!(keys.KeyW||keys.ArrowUp))
let speed=(keys.ShiftLeft?2.6:6)/max(1,Math.hypot(x,z)),smooth=1-Math.exp(-14*dt)
vx+=((x*cos(angle)+z*sin(angle))*speed-vx)*smooth;vz+=((z*cos(angle)-x*sin(angle))*speed-vz)*smooth
P.x+=vx*dt;P.z+=vz*dt;P.y+=vy*dt;vy-=18*dt;if(P.y<=0){P.y=vy=0;jump=false}
for(let h of blocks){let dx=P.x-h.x,dz=P.z-h.z,d=Math.hypot(dx,dz);if(d<h.r+.42){P.x=h.x+dx*(h.r+.42)/d;P.z=h.z+dz*(h.r+.42)/d}}
let dist=Math.hypot(P.x,P.z);if(dist>13.42){P.x*=13.42/dist;P.z*=13.42/dist}
let run=Math.hypot(vx,vz)/6
if(run>.035){if(portrait){portrait=false;$('cam').textContent="斜俯視"}let a=Math.atan2(vx,vz)-player.rotation.y;player.rotation.y+=Math.atan2(sin(a),cos(a))*(1-Math.exp(-19*dt))}
step+=dt*run*11.8;body.position.y=(small?.756:.849)+.069*abs(sin(step))*run+.012*sin(t*3);body.rotation.x=run*.118;head.rotation.x=-run*.09+.039*sin(t*2)
cape.rotation.x=.21+.72*run+.092*sin(t*6)+(jump?.45:0)
for(let i=0;i<2;i++){let k=i?1:-1;arms[i].rotation.x=k*(jump?.4:sin(step)*run*.98);arms[i].rotation.z=k*(jump?1.3:.19);legs[i].rotation.x=k*(jump?.69:-sin(step)*run*.94)}
shade.position.set(P.x,.063,P.z);shade.scale.setScalar(1/(1+P.y*.25))
pet.position.set(P.x-cos(angle)*1.09,1.5+P.y*.5+sin(t*3)*.146,P.z+sin(angle)*1.09);pet.rotation.y=angle+.33*sin(t*2)
for(let [i,p] of sparks.entries()){p.rotation.y=.52*sin(t*2+i)+angle;p.position.y=1.08+.15*sin(t*3+i);if(p.visible&&P.distanceTo(p.position)<1.88){p.visible=false;n++;score()}}
trail.visible=n===5
if(trail.visible)trail.children.forEach((q,i)=>{q.position.set(5*sin(i*2.4+t*.58),1.1+1.4*sin(i*.82+t*1.4),-17+2*cos(i*2.4+t*.58));q.rotation.z=t+i})
sea.material.uniforms.t.value=t
let a=high?.92:pitch,d=high?10:portrait?4.7:8
let aim=portrait?1.32:1.81;camera.position.set(P.x+sin(angle)*d*cos(a),aim+d*sin(a)+P.y*.48,P.z+cos(angle)*d*cos(a));camera.lookAt(P.x,aim+P.y*.48,P.z)
for(let h of blocks){let x=h.x-P.x,z=h.z-P.z,v=x*sin(angle)+z*cos(angle);h.o.visible=!(v>0&&v<d*cos(a)+h.r&&abs(x*cos(angle)-z*sin(angle))<h.r+.37&&v*Math.tan(a)<4.1)}
renderer.render(s,camera);requestAnimationFrame(tick)}
requestAnimationFrame(tick)