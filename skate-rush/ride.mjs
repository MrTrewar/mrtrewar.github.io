// Positions are in metres. Course and input simulation are independent of WebGL.
export const DT = 1 / 120;
export const clamp = (x, lo, hi) => Math.max(lo, Math.min(x, hi));
export const worlds = ["Wasserfall", "Neonhafen", "Sonnentempel"];
export const tricks = [
  ["kickflip", "Kickflip"], ["indygrab", "Indy Grab"], ["frontside360", "Frontside 360"],
  ["varial", "Varial Flip"], ["heelflip", "Heelflip"], ["backside360", "Backside 360"],
  ["doublekickflip", "Double Flip"], ["hardflip", "Hardflip"],
];
const specials = [
  ["backflip", "Backflip"], ["spin1080", "1080°"], ["superman", "Superman"],
  ["rocketair", "Rocket Air"], ["christair", "Christ Air"], ["doublebackflip", "Double Backflip"],
];

// Gap as a fraction of full jump distance, landing length, height, object type.
// Upper rails sit above wide decks. Taking one trades a safe approach for a bonus.
const routes = [[
  [.52, 17, 0], [.62, 15, 1, "rail"], [.55, 23, 0, "fork"],
  [.71, 14, .6], [.61, 12, .2, "rail"], [.66, 17, -.7],
  [.48, 10, 1.2], [.7, 22, .4, "fork"], [.6, 13, 1, "rail"],
  [.68, 15, 0], [.76, 11, .5, "rail"], [.57, 23, 0],
], [
  [.62, 18, .6], [.7, 14, 1.4, "rail"], [.58, 21, .2, "fork"],
  [.62, 19, .6], [1.2, 18, .9, "rail", "boost"], [.59, 13, -.6],
  [.76, 17, .3, "rail"], [.54, 23, 1, "fork"], [.67, 16, .5],
  [1.17, 20, .8, "rail", "boost"], [.74, 13, 0], [.69, 23, .7],
], [
  [.61, 19, 1], [.59, 21, 0, "fork"], [.7, 19, .7],
  [.39, 11, .3, "rail", "short"], [.63, 17, -.7], [1.13, 21, .4, null, "boost"],
  [.55, 23, .6, "fork"], [.66, 18, 1.2], [.37, 11, .3, null, "short"],
  [.67, 18, -.4, "rail"], [.68, 20, .3], [1.14, 23, 0, null, "boost"],
]];
export function course(stage,lap=0) {
  const route=routes[stage];
  const parts = [{a:-9, b:24, y:0, rail:false, id:0}];
  let last = 24;
  for (let i = 0; i < route.length; i++) {
    const [ratio, length, y, type, cue] = route[i];
    if(type==="fork")parts.at(-1).cue="sky";
    else if(cue)parts.at(-1).cue=cue;
    const speed = pace(stage,last,lap);
    // Keep the opening circuit intact. Bounded changes keep cue timing predictable.
    const phase=lap*2.4+i*4.1+stage;
    const variation=lap ? Math.sin(phase)*.032 : 0;
    const gap=ratio+.045*stage+variation;
    const a=last+speed*(lap && !cue ? Math.min(.785,gap) : gap);
    const fixed=type==="fork" || i===route.length-1;
    const extra=lap ? Math.cos(phase*1.7)*1.4 : 0;
    const b=a+length+(fixed ? 0 : extra-stage*1.15);
    const rail = type === "rail";
    parts.push({a,b,y,rail,id:parts.length});
    if (type === "fork") parts.push({a:a+5.2,b:b-2.2,y:Math.max(y,parts.at(-2).y)+3.97,rail:true,high:true,id:parts.length});
    last = b;
  }
  const gems = [];
  for (const p of parts.slice(1)) {
    for (let i = 0; i < 3; i++) {
      gems.push({x:p.a+(p.b-p.a)*(.22+i*.25),y:p.y+1.05,high:p.high,taken:false});
    }
  }
  return {parts,gems,finish:last-7};
}
export const pace = (stage,x,lap=0) => 10.7 + stage*2.1 + Math.min(3.5,lap*.7) + Math.min(4,Math.max(0,x)*.011);
const gravity = 28;
export class Ride {
  constructor(stage=0, send=()=>{}, random=Math.random) {
    this.send=send;
    this.random=random;
    this.lives=3;
    this.score=this.collected=this.combo=this.best=this.cleared=this.grinds=0;
    this.chain=0;
    this.lastTrick="";
    this.state="go";
    this.load(stage);
  }
  load(stage) {
    this.lap=Math.floor(this.cleared/worlds.length);
    Object.assign(this, course(stage,this.lap), {stage,checkpoint:0,furthest:0});
    this.restore();
  }
  restore() {
    const floor=this.parts[this.checkpoint];
    this.x=floor.id ? floor.a+.6 : 0;
    this.speed=pace(this.stage,this.x,this.lap);
    this.y=this.takeoffY=floor.y;
    this.vy=this.flight=this.buffer=this.coyote=this.dash=this.landed=0;
    this.steer=0;
    this.support=floor;
    this.cue=null;
    this.charge=true;
    this.trick=null;
  }
  press(key) {
    if (this.state!=="go") return;
    if (key==="jump") {
      this.buffer=.135;
    }
    if (key==="dash" && !this.support && this.charge) {
      this.charge=false;
      this.dash=.42;
      this.vy=Math.max(8.8,this.vy);
      this.coyote=0;
      this.trick=this.pick(specials,.49);
      this.send("dash",this.trick.name);
    }
  }
  pick(list,duration) {
    const choices=list.filter(([key])=>key!==this.lastTrick);
    const [id,name]=choices[Math.floor(this.random()*choices.length)];
    this.lastTrick=id;
    return {id,name,duration,age:0,risky:list===specials};
  }
  jump() {
    this.takeoffY=this.y;
    this.cue=this.support?.cue ?? this.cue;
    this.support=null;
    this.flight=this.buffer=this.coyote=0;
    this.vy=14.6;
    this.trick=this.pick(this.random()<.23?specials:tricks,.81);
    this.send("jump",this.trick.name);
  }
  points(amount) { this.score+=Math.round(amount*Math.max(1,this.combo)); }
  land(p) {
    const first=p.id>this.furthest;
    this.cue=null;
    this.support=p;
    this.y=this.takeoffY=p.y;
    this.vy=this.landed=this.dash=0;
    this.charge=true;
    if (first) {
      // Retry from the main deck, even when a high rail was taken.
      this.furthest=p.id;
      this.checkpoint=p.high?p.id-1:p.id;
      const precision=this.x-p.a<1.5;
      const special=this.trick?.risky;
      const value=(special?190:100)+(p.rail?100:0)+(p.high?200:0)+(precision?75:0);
      this.combo=Math.min(8,this.combo+1);
      this.best=Math.max(this.best,this.combo);
      this.chain=2.4;
      this.points(value);
      if (p.rail) this.grinds++;
      const label=p.high?"Sky Grind":p.rail?"50-50 Grind":precision?"Präzision":this.trick?.name || "Landung";
      this.send("score",label+"  +"+value*this.combo);
    }
    this.trick=null;
    this.send("land",p.rail);
  }
  // Project the descending arc at current speed, preferring an upper rail over its deck.
  landing() {
    if(this.support || this.state!=="go")return null;
    let best=null;
    for(const p of this.parts) {
      if(p.b<this.x)continue;
      const d=this.vy**2+2*gravity*(this.y-p.y);
      if(d<0)continue;
      const t=(this.vy+Math.sqrt(d))/gravity;
      const x=this.x+this.speed*t;
      if(t>=0 && x>=p.a && x<=p.b && (!best || t<best.t))best={t,x,y:p.y};
    }
    return best;
  }
  tick(dt=DT) {
    if (this.state!=="go") return;
    this.chain=Math.max(0,this.chain-dt);
    if (!this.chain) this.combo=0;
    this.landed+=dt;
    this.coyote=Math.max(0,this.coyote-dt);
    if (this.buffer>0 && (this.support || this.coyote>0)) this.jump();
    this.buffer=Math.max(0,this.buffer-dt);
    this.dash=Math.max(0,this.dash-dt);
    const aim=pace(this.stage,this.x,this.lap)*(1+this.steer*.32)+(this.dash?6:0);
    this.speed+=(aim-this.speed)*Math.min(1,dt*14);
    this.x+=dt*this.speed;
    if (this.support && this.x>this.support.b+.04) {
      this.cue=this.support.cue;
      this.coyote=.086;
      this.flight=0;
      this.support=null;
    }
    if (!this.support) {
      this.flight+=dt;
      if (this.trick) this.trick.age+=dt;
      const prev=this.y;
      this.vy-=gravity*dt;
      this.y+=this.vy*dt;
      if (this.vy<=0) {
        const surface=this.parts.find(p=>this.x>=p.a-.09 && this.x<=p.b+.04 && prev>=p.y && this.y<=p.y);
        if (surface) this.land(surface);
      }
    }
    for(const g of this.gems) {
      if(!g.taken && Math.abs(g.x-this.x)<.85 && Math.abs(g.y-this.y-1.05)<1.1) {
        g.taken=true;
        this.collected++;
        this.points(g.high?60:25);
        this.send("gem");
      }
    }
    if (this.y < -4.1) {
      this.lives--;
      this.chain=this.combo=0;
      this.state=this.lives>0?"crash":"over";
      this.send("crash");
    } else if (this.x>=this.finish && this.support?.id===this.parts.length-1) {
      this.cleared++;
      this.score+=1000;
      const steer=this.steer;
      this.load((this.stage+1)%worlds.length);
      this.steer=steer;
      this.send("gate");
    }
  }
  continue() {
    if(this.state!=="crash")return;
    this.restore();
    this.state="go";
  }
}
