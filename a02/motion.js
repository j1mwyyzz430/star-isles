// A02 • +Z forward. Only pose the visible rig. The controller owns world position and yaw.
export function motion({T,player,body,head,legs,arms,cape,pet,torso}) {
  const {sin,cos,PI,abs,max,min,exp}=Math
  const clamp=(x,l=0,h=1)=>min(h,max(l,x))
  const mix=(x,y,w)=>x+(y-x)*w
  const ease=x=>clamp(x)**2*(3-2*clamp(x))
  const bump=(x,c,w)=>ease(1-abs(x-c)/w)
  const petTarget=new T.Vector3()
  let stride=0,stroke=0,idle=0,flight=0,wet=0,bank=0,pace=0,look=0,airborne=false
  let fallSpeed=0,impact=0,impactTime=9,cloth=.24,clothV=0,brake=0,lastSpeed=0
  return function update({dt,t,run=0,speed=0,turn=0,air=false,vy=0,swim=false,depth=0,small=true,swing=1,lean=1,angle=0,slope=0}){
    const follow=rate=>1-exp(-rate*dt)
    const P=player.position, yaw=player.rotation.y
    if(pet.position.distanceToSquared(P)>30){
      pet.position.set(P.x-cos(angle)*1.17,P.y+1.63,P.z+sin(angle)*1.17)
      wet=+swim; flight=0; airborne=false; impact=0; pace=lastSpeed=0
    }
    const lift=small?1.01:1.135
    pace=mix(pace,clamp(run),follow(24))
    bank=mix(bank,clamp(turn*1.3,-1,1),follow(12))
    brake=mix(brake,clamp((lastSpeed-speed)/max(.01,dt)*.025,-1,1),follow(12))
    lastSpeed=speed
    if(airborne&&!air){impact=clamp(fallSpeed/7);impactTime=0;fallSpeed=0}
    if(air)fallSpeed=max(fallSpeed,-vy)
    airborne=air
    impactTime+=dt
    const squash=impact*(bump(impactTime,.076,.093)-.28*bump(impactTime,.20,.093))
    wet=mix(wet,+swim,follow(10))
    flight=mix(flight,+(air&&!swim),follow(air?24:19))
    const shallow=ease(depth/1.13)*(1-wet)*(1-flight)
    const ground=(1-wet)*(1-flight)
    idle=air||swim||speed>.12?0:idle+dt
    // Long idle: the traveller notices the hovering companion, then offers a palm.
    const beat=idle%11
    look=mix(look,bump(beat,5.55,1.63),follow(10))
    const side=cos(yaw-angle)>0?-1:1
    const hello=look*ease((beat-4.5)/.56)
    const breath=sin(t*2.64)
    const effort=ease((pace-.28)/.62)
    const stepWeight=ease(speed/.72)
    const gait=(.31+.58*effort)*stepWeight
    // Each leg cycle follows distance rather than wall time. Shorter steps in the shallows.
    stride=(stride+dt*speed*PI/(1.13+.45*effort-.19*shallow)*ground)%(2*PI)
    stroke=(stroke+dt*(2.64+3.42*pace))%(2*PI)
    const cycle=sin(stride),weight=ground*stepWeight
    const bob=weight*((.033+.061*effort)*cos(2*stride)-.018)
    const tuck=1-ease(abs(vy)/5)
    const descent=ease(-vy/5)
    const drive=clamp(lean*(.173*pace-.15*brake+.24*clamp(slope,-.55,.55)),-.26,.42)
    const pitch=mix(drive+.135*squash+.048*flight*descent,.17+.75*pace+.06*sin(stroke),wet)
    const base=.748*lift
    const hip=mix(base+bob-.145*squash+.013*breath+.055*shallow,1.16+.13*pace+.086*sin(stroke-.6),wet)
    body.position.set(.035*cycle*weight,hip,0)
    body.rotation.set(pitch,-.123*cycle*weight+.082*wet*sin(stroke),-.20*bank-.039*cycle*weight+.045*wet*cos(stroke),'YXZ')
    head.rotation.set(-.8*pitch-.066*flight+.05*descent*flight+.028*breath+.085*look,
      .38*bank+.113*cycle*weight+side*.79*look,
      .099*bank+side*.16*look+.032*sin(2*t)*ground,'YXZ')
    for(let i=0;i<2;i++){
      const k=i?1:-1,a=arms[i],l=legs[i]
      const wave=k*cycle, recovery=max(0,k*cos(stride))
      const palm=side===k?hello:0
      // The lifted foot clears sand while the supporting ankle reaches towards the surface.
      const walkX=-wave*gait*swing
      const jumpX=k*(.51+.24*tuck-.21*descent)+.23-.19*descent
      const legX=mix(mix(walkX,jumpX,flight),.31+.74*pace+.26*k*cos(stroke*2),wet)
      l.rotation.set(legX,0,k*(.025+.11*flight+.17*wet),'ZXY')
      l.position.y=hip+(.115+.18*shallow)*recovery*weight
      l.position.x=k*.174+body.position.x
      // Small stretch only during support. Boots are rigid placeholders until skinning.
      l.scale.y=lift*mix(1,clamp((hip+.006)/(base*max(.6,cos(legX))),.84,1.13),weight*(1-recovery))
      const armX=wave*gait*1.14*swing-.04-.24*squash
      const reach=mix(armX,-1.32,palm)
      const spread=.16+.055*breath+.20*shallow+.11*abs(bank)+.21*palm
      // Simultaneous rounded scoops: reach, open out to the sides, recover under water.
      const paddleX=-.83-.84*cos(stroke)*pace-.21*sin(stroke)
      a.rotation.set(mix(mix(reach,-.46+k*.47-.28*tuck,flight),paddleX,wet),
        0,k*mix(mix(spread,1.03+.28*tuck+.20*descent,flight),.66+.49*sin(stroke)+.17*pace,wet),'XZY')
    }
    // Damped cloth follows the torso with a short delay and keeps attached stars aligned.
    const target=mix(.23+.80*pace+.36*flight+.22*descent*flight+.11*squash,.72-.46*pace,wet)
    const delta=min(.04,dt)
    clothV+=(110*(target-cloth)-15*clothV)*delta
    cloth=clamp(cloth+clothV*delta,.15,1.5)
    cape.rotation.set(cloth+.047*sin(5*t)+.07*pace*sin(2*stride-.5),-.31*bank,.04*sin(t*3.2)+.07*cycle*weight)
    petTarget.set(P.x-cos(angle)*(1.19-.23*hello)-sin(yaw)*pace*.33,
      P.y+1.58+.14*sin(3*t)+.32*wet+.27*hello+.097*hello*sin(t*10),
      P.z+sin(angle)*(1.19-.23*hello)-cos(yaw)*pace*.33)
    pet.position.lerp(petTarget,follow(8))
    pet.rotation.set(.08*sin(t*4)+.18*pace,angle+.26*sin(2*t)+.96*hello,.13*sin(t*3.2)-bank*.2)
  }
}
