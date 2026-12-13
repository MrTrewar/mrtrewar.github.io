import * as T from "three";
import { rig, loadRig, setDeckColor } from "../skate-3d/rider/rig.mjs";
import { ClipPlayer } from "../skate-3d/rider/clips.mjs";
import { trickPose } from "../skate-3d/trick-pose.mjs";
import { applyTrickLayer } from "../skate-3d/rider/trick-layer.mjs";
import { panorama, randomSeed } from "./sky.mjs";
import { pace } from "./ride.mjs";

const colorSets=[
  [0x244339,0x44513a,0x8b603d,0xc69952,0xeeca89,0x5aa934,0xc0f15c,0x194938],
  [0x141937,0x202951,0x3a4274,0x545883,0x83edff,0xe43763,0x5dffff,0x22254f],
  [0x56332c,0x8c4a38,0xb47142,0xe6a45d,0xffde80,0xc77747,0xffdf70,0x734234],
];
const cube=new T.BoxGeometry(),oct=new T.OctahedronGeometry(.63);
const lit=new T.MeshLambertMaterial({flatShading:true});
const vivid=new T.MeshBasicMaterial();
const matrix=new T.Object3D();
const tint=new T.Color();
function place(mesh,i,x,y,z,w,h,d,hex,angle=0,twist=0) {
  matrix.position.set(x,y,z);matrix.rotation.set(0,twist,angle);
  matrix.scale.set(w,h,d);matrix.updateMatrix();
  mesh.setMatrixAt(i,matrix.matrix);
  mesh.setColorAt(i,tint.setHex(hex));
}
function batch(group,material,boxes) {
  if(!boxes.length)return;
  const mesh=new T.InstancedMesh(cube,material,boxes.length);
  boxes.forEach((v,i)=>place(mesh,i,...v));
  group.add(mesh);
}
function island(p,theme,final=false,menu=false) {
  const group=new T.Group(),boxes=[],lights=[];
  const rnd=randomSeed(p.id*512+17),length=p.b-p.a,c=colorSets[theme];
  const add=(...args)=>boxes.push(args),light=(...args)=>lights.push(args);
  group.position.set(p.a,p.y,0);
  const beam=(x,y,X,Y,z,r,color)=>add((X+x)/2,(Y+y)/2,z,Math.hypot(X-x,Y-y),r,r,color,Math.atan2(Y-y,X-x));
  function frond(x,y,z,size){
    for(let i=0;i<7;i++) {
      const a=.22+i*.45;
      const l=(.46+rnd()*.58)*size;
      add(x+Math.cos(a)*l*.43,y+Math.sin(a)*l*.4,z+rnd()*.45,l,.16*size,.13*size,[0x126044,0x208549,0x74b738,0x388638][i%4],a);
    }
  }
  function palm(x,y,z,s) {
    const lean=(menu?.39:(rnd()-.55)*.58)*s;
    const X=x+lean,Y=y+s;
    for(let i=0;i<13;i++){
      const a=i/13,b=(i+1)/13;
      beam(x+lean*a*a,y+s*a,x+lean*b*b,y+s*b+.035,z,s*(.095-.045*a),[0x5a392e,0x76452c,0x98633a][i%3]);
    }
    for(let i=0;i<12;i++){
      const a=i*2.4,dx=Math.cos(a)*s*.54,dz=Math.sin(a)*s*.46,h=s*(.11+rnd()*.29);
      for(let j=0;j<7;j++){
        const k=j/7,py=h*k*3-(h*3+s*.12)*k*k;
        const tone=[0x16372e,0x1a603e,0x267549,0x6a9c38][(i+j%2)%4];
        add(X+dx*k,Y+py,z+dz*k,s*.15,s*.055,(1-k*.82)*s*.19,tone,.37-k*.98,-a);
      }
    }
  }
  if(p.rail) {
    const band=p.high?0xffbe30:theme===1?0xff3863:0x83ffcc;
    add(length/2,-.17,0,length,.36,.54,c[0]);
    light(length/2,-.04,0,length,.1,.53,band);
    light(length/2,-.21,.28,length,.07,.03,0xfff4a9);
    for(let x=.32;x<length;x+=2.1){
      add(x,-.19,0,.16,.43,.63,c[3]);
      if(!p.high){
        add(x,-4.4,0,.26,8.2,.31,c[1]);
        add(x,-1.3,0,.35,.4,.42,c[2]);
      } else if(x<1||x>length-2.1)add(x,-2,-1.28,.13,4,.22,c[1]);
      light(x,-.14,.33,.19,.18,.09,band);
    }
  } else {
    const count=Math.ceil(length/1.4),w=length/count;
    for(let j=0;j<count;j++){
      const x=(j+.5)*w;
      add(x,-.24,0,w-.015,.48,3.1,c[3+(j%4===0?1:0)]);
      add(x,-.61,0,w-.01,.3,3.19,c[2]);
      for(let row=0;row<4;row++){
        if(row>0 && (j<row*.66 || j>=count-row*.66))continue;
        add(x,-1.17-row*.83,0,w-.018,.83,3.04-rnd()*.4,c[Math.floor(rnd()*2)+(row===0?1:0)]);
      }
      if(theme===0){
        add(x,-.19,1.56,w,.29,.16,c[5]);
        for(let k=0;k<4;k++) {
          const u=x-w*.44+rnd()*w*.85;
          add(u,-.37-rnd()*.18,1.59,.14+rnd()*.28,.3+rnd()*.45,.2,c[5+Math.floor(rnd()*2)]);
          if(rnd()<.17){
            const len=rnd()*3.4+1;
            add(u,-len/2-.3,1.74,.06,len,.08,c[7]);
            for(let n=0;n<len;n+=.35)add(u+Math.sin(n*9)*.12,-.5-n,1.75,.24,.15,.16,c[5],Math.sin(n*9)*.77);
          }
        }
        if(rnd()<.52)frond(x,-.15,-1.52,.5+rnd());
      }else if(theme===1){
        add(x,-.44,1.65,w*.88,.48,.12,c[1]);
        light(x,-.24,1.76,w*.81,.11,.09,0xff2d51);
        light(x,-.55,1.76,.24,.08,.09,0xffb6b5);
        for(let k=0;k<3;k++)add(x-.41+k*.4,-1.16,1.55,.18,.49,.09,c[0],-.48);
      }else{
        add(x,-.57,1.66,.5,.5,.08,c[0],Math.PI/4);
        light(x,-.57,1.74,.25,.25,.1,0x72ffdf,Math.PI/4);
      }
    }
    for(let x=1.5;x<length-1;x+=4.2){
      add(x,-7,0,1.05,9,2,c[0]);
      add(x,-3.8,0,1.52,.7,2.28,c[2]);
    }
    light(length/2,-.05,1.63,length,.095,.12,c[6]);
    // Broad chevrons on the lip show take-off direction.
    for(let j=0;j<3;j++){
      for (const dir of [-1,1])
        light(length-2.15+j*.63,.025,dir*.48,.23,.035,1.05,p.cue=== 'boost'?0x00fff0:p.cue==='short'?0xff5111:0x613422,0,-dir*.46);
    }
    if(p.cue==='short'||p.cue==='boost'){
      const color=p.cue==="boost"?0x16ffea:0xff6020;
      light(length-2.8,-.22,1.83,5.6,.43,.1,0x142134);
      for(let i=0;i<7;i++)for(const sign of [-1,1]){
        light(length-5.1+.74*i,-.22+sign*.09,1.91,.36,.09,.05,color,-sign*(p.cue==="boost"?.56:-.56));
      }
    }
    if(theme===0 && (menu || p.id%3===0)) {
      palm(menu?length-.55:2,-.32,-2.6,menu?6.1:6);
      if(menu)palm(.3,-.5,-4.3,6);
    }
    if(menu && theme===2){
      for(const x of [2,length-1]){
        add(x,2,-2,1.2,5,1.2,c[3]);
        for(let i=0;i<4;i++) add(x,4.55+i*.31,-2,1.22-i*.28,.34,1.22-i*.28,c[4]);
        for(let i=0;i<5;i++)add(x,.3+i*.83,-1.35,.42,.42,.09,c[1],i*.77);
      }
    }
    if(menu && theme===1) {
      for(const x of [2,length-1]){
        add(x,3,-2.4,.28,6.4,.28,c[0]);
        light(x,5.9,-2.3,2.7,.19,.22,0xff3d8a);
        light(x,5.4,-2.3,2.7,.14,.23,0x6dfff9);
      }
    }
  }
  if(final) {
    for(const z of [-2,2]) {
      add(length-7,3.8,z,.43,8,.5,c[0]);
      light(length-7,3.85,z+.25,.2,7.6,.09,0xffe471);
    }
    add(length-7,7.4,0,.75,1,4.8,c[0]);
    for(let i=0;i<10;i++)light(length-7.39,7.4+(i%2)*.4-.2,i*.4-1.8,.05,.42,.42,0xffffff);
    for(let i=0;i<9;i++)light(length-7+i*.55,7.7,2.2,.5,.5,.09,i%2?0x102936:0xffffeb);
  }
  batch(group,lit,boxes);batch(group,vivid,lights);
  return group;
}

export async function setup() {
  const renderer=new T.WebGLRenderer({canvas:document.querySelector("#game"),alpha:true,antialias:false});
  renderer.setClearColor(0,0);
  const sky=panorama(document.querySelector("#sky"));
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.2,160);
  const sun=new T.DirectionalLight(0xffebc4,2.7);
  sun.position.set(-8,16,7);
  scene.add(sun,new T.HemisphereLight(0xfff6d9,0xb2d8ff,1.65));
  const rim=new T.DirectionalLight(0xffdd8a,2.8);
  rim.position.set(5,6,-5);scene.add(rim);
  await loadRig();
  const clips=new ClipPlayer(rig.root,rig.animations);
  const avatar=new T.Group();
  avatar.rotation.y=-Math.PI/2;
  avatar.add(rig.skater);scene.add(avatar);
  const shadow=new T.Mesh(new T.CircleGeometry(1,22),new T.MeshBasicMaterial({color:0x161724,transparent:true,opacity:.42,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;scene.add(shadow);
  const gems=new T.InstancedMesh(oct,lit,96),fx=new T.InstancedMesh(cube,vivid,230);
  gems.frustumCulled=fx.frustumCulled=false;scene.add(gems,fx);
  const marker=new T.Mesh(new T.RingGeometry(.49,.72,16),new T.MeshBasicMaterial({color:0x15ffe5,side:T.DoubleSide}));
  marker.rotation.x=-Math.PI/2;
  scene.add(marker);
  const particles=[];
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  let zoom=1,lift=0,shake=0,objects=[],previous,frame=0;
  function resize(){
    const ratio=Math.min(devicePixelRatio,Math.max(.62,Math.min(1.55,1120/innerWidth)));
    renderer.setSize(Math.round(innerWidth*ratio),Math.round(innerHeight*ratio),false);
    camera.aspect=innerWidth/innerHeight;
    camera.updateProjectionMatrix();
  }
  resize();window.addEventListener("resize",resize);
  function rebuild(run,menu) {
    for(const group of objects) {
      scene.remove(group);
      for(const mesh of group.children) mesh.dispose();
    }
    particles.length=0;
    shake=lift=0;
    zoom=1;
    const parts=menu?[{a:-10,b:6,y:0,id:0}]:run.parts;
    objects=parts.map((p,i)=>island(p,run.stage,!menu && i===parts.length-1,menu));
    scene.add(...objects);
    setDeckColor(["#fc5820","#3affef","#f8a71b"][run.stage]);
  }
  function burst(x,y,n,power,colors,explosion=false){
    for(let i=0;i<(reduced?n/3:n)&&particles.length<230;i++){
      const angle=Math.random()*Math.PI*2;
      const speed=power*(.25+Math.random());
      particles.push({x,y,z:Math.random()*.7,vx:Math.cos(angle)*speed-(explosion?0:4),vy:Math.sin(angle)*speed+power*.42,
        vz:Math.random()*3-1.5,life:.25+Math.random()*.42,s:.085+Math.random()*(explosion?.48:.12),color:colors[i%colors.length]});
    }
  }
  const gold=[0xff6021,0xffc43d,0xffffa2],aqua=[0x29ffdc,0xf2fff9];
  function event(kind,r){
    if(kind==="crash"){
      shake=reduced?0:.52;
      burst(r.x,r.y+1,132,13,gold,true);
    }
    if(kind==="land")burst(r.x,r.y+.16,15,3,gold);
    if(kind==="gem")burst(r.x,r.y+1,6,3,aqua);
    if(kind==="dash")burst(r.x,r.y+1,38,7,aqua);
    if(kind==="jump")burst(r.x,r.y,9,3,gold);
  }
  function draw(r,dt,t,mode,age) {
    const menu=mode==="menu", theme=r.stage;
    const identity=menu?"menu"+theme:r.parts;
    if(previous!==identity){
      rebuild(r,menu);
      if(!menu && r.cleared)burst(r.x,r.y+3,70,8,aqua,true);
      previous=identity;
    }
    const portrait=camera.aspect<.94;
    sky(theme,menu?0:r.x,reduced?0:t,menu);
    const down=r.state==="crash"||r.state==="over";
    const support=r.support;
    const landing=menu?null:r.landing();
    marker.visible=Boolean(landing);
    if(landing){
      marker.position.set(landing.x,landing.y+.085,0);
      marker.scale.setScalar(.82+Math.min(landing.t,1)*.48);
    }
    avatar.visible=!down;
    const trick=menu?null:r.trick;
    const clip=menu?"roll":down?"bail":!support?"air":support.rail?"grind-fifty":r.landed<.22?"land":r.steer>0?"push":r.steer<0?"brake":"roll";
    clips.play(clip,.1);
    const pose=trickPose(trick,trick?.age??0,r.landed);
    if(menu){pose.tuck=.12;pose.armSpread=.5;pose.bodyPitch=-.07}
    applyTrickLayer(clips,pose,{support,jumpTime:r.flight,landingTime:r.landed,didJump:Boolean(trick)},menu?"intro":"playing");
    clips.update(reduced&&menu?0:dt);
    avatar.position.set(r.x,r.y,0);
    avatar.rotation.y=-Math.PI/2+(menu?.04:0);
    avatar.rotation.z=menu?0:-r.steer*.042;
    const below=menu?{y:0}:r.parts.filter(p=>p.a<=r.x && p.b>=r.x && p.y<=r.y+.01).sort((a,b)=>b.y-a.y)[0];
    shadow.visible=Boolean(below)&&!down;
    if(below){shadow.position.set(r.x,below.y+.055,0);shadow.scale.set(1.6-.07*(r.y-below.y),below.rail?.19:.56,1)}
    for(let i=0;i<objects.length;i++){
      objects[i].visible=menu || (r.parts[i].a<r.x+62&&r.parts[i].b>r.x-33);
    }
    let n=0;
    if(!menu)for(const g of r.gems) {
      if(g.taken || g.x<r.x-15||g.x>r.x+58)continue;
      const y=g.y+.32+(reduced?0:.13*Math.sin(t*4+g.x));
      place(gems,n++,g.x,y,0,.67,1.05,.67,g.high?0x80fff8:0xffbe0a,.05,t*2.7);
    }
    gems.count=n;
    if(n){gems.instanceMatrix.needsUpdate=true;gems.instanceColor.needsUpdate=true}
    if(!menu&&mode==="run"&&support?.rail)burst(r.x-.5,r.y+.1,2,4.5,gold);
    if(!menu&&mode==="run"&&r.dash>0)burst(r.x,r.y+.44,3,2.6,aqua);
    if(down && age<.54 && Math.floor(age*7)>frame) {
      frame=Math.floor(age*7);
      burst(r.x+Math.cos(frame*3)*2,r.y+frame*1.6,32,6,gold,true);
    }
    if(!down)frame=0;
    for(let i=particles.length-1;i>=0;i--){
      const a=particles[i];a.life-=dt;
      if(a.life<0){particles.splice(i,1);continue}
      a.x+=a.vx*dt;a.y+=a.vy*dt;a.z+=a.vz*dt;a.vy-=16*dt;
    }
    for(let i=0;i<particles.length;i++){
      const a=particles[i];
      const size=a.s*Math.min(1,a.life*5);
      place(fx,i,a.x,a.y,a.z,size,size,size,a.color,t*4,i);
    }
    fx.count=particles.length;fx.instanceMatrix.needsUpdate=true;
    if(fx.instanceColor)fx.instanceColor.needsUpdate=true;
    const aspect=camera.aspect;
    const baseWidth=Math.max(portrait?21+theme*2.5:26,aspect*16.4);
    const obstacle=support?.cue==="boost" || r.cue==="boost";
    const preview=obstacle?(pace(theme,r.x,r.lap)*1.25+6)/(.68*baseWidth):1;
    const amount=reduced?1:Math.max(preview,1+(r.speed-11)*.012);
    zoom+=((menu?1:amount)-zoom)*Math.min(1,dt*5);
    const width=menu?Math.max(11,aspect*11.6):baseWidth*zoom;
    const height=width/aspect, distance=height/(2*Math.tan(Math.PI/10));
    const drift=menu&&!reduced?Math.sin(t*.57)*.025:0;
    const focusX=menu?(portrait?-.04:-.193)*width:r.x+width*.217-(r.speed-pace(theme,r.x,r.lap))*(portrait?.095:.2);
    const follow=Math.max(0,r.takeoffY-1)*.67+Math.max(0,r.y)*.29;
    lift+=((menu?0:follow)-lift)*Math.min(1,dt*9);
    const focusY=menu?(portrait?height*.075:1.36):1.67+lift+(portrait?height*.024:0);
    const yaw=menu?-.29+drift:-.125, pitch=menu?.178:.156;
    const target=new T.Vector3(focusX,focusY,0);
    const cameraOffset=new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(distance);
    if(!reduced && shake>0){target.x+=shake*(Math.random()-.5);target.y+=shake*(Math.random()-.5);shake=Math.max(0,shake-dt*1.45)}
    camera.position.copy(target).add(cameraOffset);
    camera.lookAt(target);
    renderer.render(scene,camera);
  }
  return {event,draw};
}
