// A02. The terrain surface, foot placement and the beach share one height field.
export function island({T,s,node,mesh,e,b,cyl,rod,star,pack,shadow,halo,world,block,R,leaf,gold,ivory,wood,blue,house}){
  const {sin,cos,hypot,atan2,PI,min,max,abs,exp}=Math, TAU=2*PI
  const smooth=(a,b,v)=>{const f=max(0,min(1,(v-a)/(b-a)));return f*f*(3-2*f)}
  const coast=(x,z)=>{let a=atan2(z,x);return hypot(x,z)-29-2.6*cos(3*a+1)-1.8*sin(5*a)+1.25*sin(2*a)}
  const bell=(x,z,w)=>exp(-(x*x+z*z)/(w*w))
  function height(x,z) {
    const delta=coast(x,z),r=hypot(x,z)
    const h=4.2*bell(x+18,z+7,8)+3.1*bell(x-16,z-11,7)+1.85*bell(x-12,z+16,6)+1.2*bell(x+8,z-18,5)
    const hills=h+.23*sin(.44*x)*sin(.29*z)+.23
    return hills*smooth(11.3,16,r)*(1-smooth(-9,-3,delta))-.65*smooth(-5,0,delta)-min(4,max(0,delta)*.37)
  }
  const houses=[[-6.6,5,0x37b4c2],[6.8,5.6,0xff9d77],[-7.4,-4.3,0xfd8cb7],[7.4,-4.8,0x6cc6ee]]
  const trees=[[-4,9],[4.7,9.4],[-4.3,-7.7],[4.8,-8.9],[10,2.5],[-10,1.65],
    [-13,8],[-12,13],[-16,10],[-20,1],[-18,-12],[-13,-14],[-8,-17],[-10,-19],
    [14,-10],[18,-8],[21,-5],[12,13],[11,16],[-6,16],[7,-17],[8,-20],[19,6]]
  const street=(x,z)=>min(
    hypot(x,z)-5.2,abs(x-.84*sin(.37*z)*smooth(8,21,abs(z)))-2.13+.83*smooth(8,20,abs(z)),
    abs(z-1.55*sin(x*.3)*smooth(5,18,abs(x)))-1.45,
    abs(hypot(x,z)-16.9-1.15*sin(atan2(z,x)*4))-.98
  )
  // Indexed triangulation with the same diagonal as ground(), below.
  const N=224,S=42,unit=S*2/N
  const terrain=new T.PlaneGeometry(S*2,S*2,N,N);terrain.rotateX(-PI/2)
  const P=terrain.attributes.position, colors=new Float32Array(P.count*3)
  const grass=new T.Color(0x80c676),sungrass=new T.Color(0xd2e987),sand=new T.Color(0xffdf9e),dirt=new T.Color(0xffcc90),shore=new T.Color(0xfff3ca),col=new T.Color()
  for(let i=0;i<P.count;i++){
    const x=P.getX(i),z=P.getZ(i),d=coast(x,z),y=height(x,z),path=street(x,z),r=hypot(x,z)
    P.setY(i,y)
    col.copy(grass).lerp(sungrass,.28+.14*sin(x*1.8+z*.73)+.13*cos(z*1.9-x*.83)+.06*y)
    col.lerp(dirt,1-smooth(-.09,.35,path+.055*sin(4*x)+.078*cos(3*z)))
    col.lerp(sand,smooth(-6.3,-4.6,d+.35*sin(x*2+z)))
    col.lerp(shore,smooth(-1.6,0,d))
    let shade=1.025+R()*.05
    for(let j=0;j<trees.length;j++){
      const [a,b]=trees[j],k=(x-a-1.2)**2+(z-b+.6)**2
      if(k<11)shade-=.31*(1-smooth(.24,11,k))
    }
    if(r<12)for(const [a,b] of houses)shade-=.24*bell(x-a-1.5,z-b+.8,2.6)
    col.multiplyScalar(shade).toArray(colors,i*3)
  }
  terrain.setAttribute('color',new T.BufferAttribute(colors,3))
  terrain.computeVertexNormals()
  s.add(new T.Mesh(terrain,new T.MeshLambertMaterial({vertexColors:true})))
  function ground(x,z){
    if(abs(x)>=S || abs(z)>=S)return -4.65
    const u=(x+S)/unit,v=(z+S)/unit,a=Math.floor(u),b=Math.floor(v),i=b*(N+1)+a
    const f=u-a,g=v-b,y=P.getY(i),z1=P.getY(i+1),y1=P.getY(i+N+1)
    return f+g<=1?y*(1-f-g)+z1*f+y1*g:P.getY(i+N+2)*(f+g-1)+z1*(1-g)+y1*(1-f)
  }
  // Shared reusable instances for petals, pebbles and individual blades.
  const peb=new T.IcosahedronGeometry(1,1),prism=new T.OctahedronGeometry(1),flat=new T.CylinderGeometry(1,1,1,8)
  const batches=new Map(),tmp=new T.Object3D()
  function stamp(geo,c,x,y,z,w,h,l,rx=0,ry=0,rz=0){
    if(!batches.has(geo))batches.set(geo,[])
    tmp.position.set(x,y,z);tmp.scale.set(w,h,l);tmp.rotation.set(rx,ry,rz);tmp.updateMatrix()
    batches.get(geo).push([tmp.matrix.clone(),c])
  }
  for(const h of houses)house(...h)
  // Compass rose and concentric mosaic in the plaza.
  for(let j=0;j<40;j++){
    const a=j*TAU/40
    b(world,j%2?ivory:0xffebaf,4.92*sin(a),.005,4.92*cos(a),.73,.028,.31).rotation.y=a
  }
  for(const r of [2.83,3.14])mesh(world,new T.TorusGeometry(r,.036,5,64),ivory,0,.007,0).rotation.x=PI/2
  star(world,0,.012,0,2.4,ivory).rotation.x=PI/2
  for(let j=0;j<20;j++){
    const a=j*TAU/20
    stamp(flat,j%2?gold:0x52afa6,2.99*sin(a),.009,2.99*cos(a),.093,.019,.093)
  }
  for(let i=0;i<290;i++){
    const x=(R()-.5)*21,z=(R()-.5)*21
    if(hypot(x,z)<5.4||hypot(x,z)>11||street(x,z)>-.33)continue
    stamp(flat,i%3?0xffda9c:0xffe4ad,x,.003+.004*R(),z,.16+R()*.24,.015,.14+.18*R(),0,R(),0)
  }
  // Twin pearl gate. Keep the middle of the screen open for the distant tree.
  for(const side of [-1,1]){
    const x=side*2.95,z=-11,p=block(x,z,.47)
    p.position.y=ground(x,z)
    cyl(p,blue,0,.25,0,.56,.5,.56);cyl(p,ivory,0,1.53,0,.36,2.34,.36)
    for(const h of [.55,2.55,2.97])cyl(p,gold,0,h,0,.44,.113,.44)
    e(p,0x77dee0,0,2.78,0,.53,.23,.53)
    e(p,ivory,0,3.49,0,.36,.5,.36)
    for(let j=0;j<4;j++){
      const h=3.03-j*.37
      e(p,j%2?ivory:0x6adaed,side*(.58+j*.04),h,0,.19,.63-j*.08,.16).rotation.z=-side*.98
    }
    star(p,0,4.22,0,.29);pack(p);halo(p,0,3.5,0,1.62,0xffdb63)
  }
  for(const z of [-5.65,5.8,10.2])for(const x of [-2.64,2.64]){
    const p=block(x,z,.22)
    cyl(p,wood,0,1,0,.07,2,.07);cyl(p,blue,0,.2,0,.215,.4,.215)
    e(p,0xffc543,0,1.96,0,.274,.35,.274)
    cyl(p,wood,0,2.29,0,.325,.08,.325);star(p,0,2.49,0,.15)
    pack(p);halo(p,0,1.96,0,1,0xffcb56)
  }
  // Coral blossom lane, with mint groves on the two hillside loops.
  trees.forEach(([x,z],j)=>{
    const p=block(x,z,.47)
    p.position.y=ground(x,z)
    const h=3.22+R()*1.09,palette=j<8||j%3===1?[0xf47799,0xffabb9,0xffd1c1]:[0x289e8e,0x5dcd94,0xb7df74]
    rod(p,wood,[0,-.27,0],[.23,h,0],.226)
    for(let i=0;i<7;i++){
      const u=sin(i*2.41)*1.08,v=cos(i*2.41)*1.08,y=h+.81*R()
      if(i<4)rod(p,wood,[0,h*.39,0],[u,y,v],.103)
      mesh(p,peb,palette[i%2],u,y,v,1.34,1.23,1.26)
      mesh(p,peb,palette[2],u,y+.61,v,.83,.78,.86)
    }
    mesh(p,peb,palette[2],0,h+1.33,0,1.45,.94,1.58);pack(p)
  })
  // Small crystal gardens mark the high points.
  for(const [x,z] of [[-18,-7],[16,11],[12,-16],[-9,18]]){
    let p=block(x,z,.64);p.position.y=ground(x,z)
    for(let i=-1;i<=1;i++){
      mesh(p,prism,i?0x87e5ef:0x6991f0,i*.48,i?.68:1.16,0,.44,i?1.04:1.68,.47).rotation.z=-i*.45
    }
    star(p,0,3.22,0,.32);pack(p);halo(p,0,3.22,0,1.6,0xffeca9)
  }
  for(let j=0;j<1350;j++){
    const x=R()*60-30,z=R()*60-30,d=coast(x,z),y=ground(x,z)
    if(street(x,z)<.38||d>-5.5||houses.some(([a,b])=>hypot(a-x,b-z)<2.62))continue
    const size=.085+R()*.19
    for(let k=-1;k<=1;k++)stamp(leaf,k?0x56b16e:0x3ca881,x+k*size*.65,y+size*.45,z,size*.48,size*1.18,size*.54,.14,k*.72,-k*.67)
    if(j%3===0){
      const tone=[0xff88b8,0xffeea1,0xfffbec,0xab94f9][j%4]
      for(let k=0;k<5;k++)stamp(leaf,tone,x+sin(k*1.257)*.115,y+size*1.68,z+cos(k*1.257)*.115,.102,.088,.121,0,k*1.257)
      stamp(leaf,gold,x,y+size*1.68+.05,z,.085,.075,.085)
    }
  }
  for(let i=0;i<440;i++){
    const a=i*2.4,u=cos(a),v=sin(a),r=1-coast(u,v)-R()*5.53
    const x=u*r,z=v*r,y=ground(x,z),w=.035+R()*.145
    stamp(peb,[ivory,0xffbaa9,0xd59f8c,0xacb9d7][i%4],x,y,z,w,w*.54,w*.69,0,a)
  }
  for(const [geo,data] of batches){
    const m=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),data.length)
    data.forEach(([a,c],i)=>{m.setMatrixAt(i,a);m.setColorAt(i,col.setHex(c))})
    s.add(m)
  }
  return ground
}
