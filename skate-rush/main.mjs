import { Ride, DT, worlds, clamp } from "./ride.mjs";
import { setup } from "./view.mjs";

const $=id=>document.getElementById(id);
const touch=matchMedia("(pointer: coarse)").matches;
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const keys={KeyA:"left",ArrowLeft:"left",KeyD:"right",ArrowRight:"right",Space:"jump",ArrowUp:"jump",ShiftLeft:"dash",ShiftRight:"dash",KeyX:"dash"};
const controls=new Map();
const records="jungle-ride:rush:1";
const number=n=>String(n).padStart(6,"0");
let list=[];
try{
  const data=JSON.parse(localStorage.getItem(records)||"[]");
  if(Array.isArray(data))list=data.filter(v=>v&&typeof v.name==="string"&&Number.isFinite(v.score)).slice(0,5);
}catch{}
let audio,sound=false;
function note(freq,length=.12,at=0,shape="triangle",end=freq){
  if(!audio||!sound)return;
  const start=audio.currentTime+at,osc=audio.createOscillator(),gain=audio.createGain();
  osc.type=shape;
  osc.frequency.setValueAtTime(freq,start);
  osc.frequency.exponentialRampToValueAtTime(end,start+length);
  gain.gain.setValueAtTime(.0001,start);
  gain.gain.exponentialRampToValueAtTime(.084,start+.008);
  gain.gain.exponentialRampToValueAtTime(.0001,start+length);
  osc.connect(gain).connect(audio.destination);
  osc.start(start);osc.stop(start+length+.02);
}
$("sound").onclick=()=>{
  if(!window.AudioContext){$("sound").hidden=true;return}
  audio??=new AudioContext();
  sound=!sound;
  if(sound)audio.resume();
  $("sound").setAttribute("aria-pressed",String(sound));
  $("sound").setAttribute("aria-label",sound?"Ton ausschalten":"Ton einschalten");
  note(520);note(780,.15,.1);
};
let view,mode="menu",stage=0,run=new Ride(),age=0,time=0,dtStock=0,last=0,toast=0,action;
function clear(){
  controls.clear();
  for(const el of document.querySelectorAll(".held"))el.classList.remove("held");
  run.steer=0;
  run.buffer=0;
}
function setMode(next){
  mode=next;age=0;dtStock=0;clear();
  document.body.dataset.mode=next;
  const playing=mode==="run",menu=mode==="menu";
  $("menu").hidden=$("back").hidden=$("help").hidden=!menu;
  $("hud").hidden=!playing && mode!=="fall";
  $("pause").hidden=!playing;
  $("pad").hidden=!playing || !(touch || innerWidth<=760);
  $("overlay").hidden=playing||menu||mode==="fall"||mode==="cross";
  $("sound").hidden=!$("overlay").hidden;
  $("callout").textContent="";
  toast=0;
  document.activeElement?.blur();
}
function select(n){
  stage=(n+worlds.length)%worlds.length;
  run=new Ride(stage,events);
  $("world").textContent=worlds[stage];
  $("worldnum").textContent="Startwelt 0"+(stage+1)+" / 03";
  $("record").textContent=number(list[0]?.score||0);
  setMode("menu");
}
function start(){
  if(!view)return;
  run=new Ride(stage,events);
  setMode("run");
  note(200,.25,0,"triangle",600);
}
function panel(kind,kicker,title,info,button,fn){
  setMode(kind);
  $("kicker").textContent=kicker;
  $("title").textContent=title;
  $("info").textContent=info;
  $("entry").hidden=$("ranks").hidden=true;
  $("continue").textContent=button;
  $("home").hidden=kind==="help";
  action=fn;
  $("continue").focus({preventScroll:true});
}
function pause(){
  if(mode!=="run")return;
  panel("pause","Pause / "+worlds[run.stage],"Kurze Pause","Leertaste: Trick · A/D: Tempo\nShift oder X: Luft-Boost\n\n"+run.score+" Punkte · "+run.lives+" Leben","Weiterfahren",()=>setMode("run"));
}
function help(){
  panel("help","3D Skate Tour","Steuerung",
    "Drei Tore, drei Leben. Jede neue Insel ist ein Checkpoint.\n\nA / D oder Pfeile: bremsen und pushen.\nLeertaste: springen und einen Trick machen.\nShift / X: einmal pro Flug boosten.\nP oder Escape: Pause.\n\nTürkis: am höchsten Punkt boosten. Orange: früh abspringen. Der Ring zeigt die Landung bei aktuellem Tempo.\n\nObere Rails geben Extrapunkte. Verkette Landungen für bis zu 8× Combo.","Zurück",()=>select(stage));
}
function leaderboard(){
  $("ranks").replaceChildren();
  for(const r of list){
    const li=document.createElement("li"),val=document.createElement("b");
    val.textContent=number(r.score);
    li.append(val,document.createTextNode(r.name));$("ranks").append(li);
  }
  $("ranks").hidden=!list.length;
}
function result(){
  const won=run.state==="win";
  const score=run.score;
  panel("result",won?"Tour geschafft":"Game over",number(score)+" PTS",
    run.cleared+" / 3 Welten · "+run.grinds+" Grinds\n"+run.collected+" Kristalle · Beste Combo ×"+run.best+
    "\n\nTop 5 auf diesem Gerät","Noch ein Run",start);
  leaderboard();
  if(score>0 && (list.length<5||score>list[4].score)){
    const form=$("entry");
    form.hidden=false;
    form.reset();
    form.onsubmit=e=>{
      e.preventDefault();
      const name=form.elements[0].value.trim();
      if(!name||form.hidden||mode!=="result")return;
      list=[...list,{name,score}].sort((a,b)=>b.score-a.score).slice(0,5);
      try{localStorage.setItem(records,JSON.stringify(list))}catch{$("info").textContent+=" · Nur für diese Sitzung"}
      form.hidden=true;
      leaderboard();
      $("continue").focus();
    };
  }
}
function shout(text,seconds){
  toast=seconds;$("callout").textContent=text;
  if(!reduced)$("callout").animate([{scale:".83",opacity:0},{scale:"1.08",opacity:1},{scale:"1"}],{duration:220});
}
function events(type,detail){
  view.event(type,run);
  switch(type){
    case "jump":shout(detail,.86);note(250,.22,0,"triangle",614);break;
    case "score":shout(detail,.84);break;
    case "dash":shout(detail,.72);note(120,.31,0,"sawtooth",860);break;
    case "land":note(detail?460:146,.19,0,"triangle",68);break;
    case "gem":note([523,659,784][(run.collected-1)%3],.14);break;
    case "gate":
      setMode("cross");[392,523,659,784].forEach((f,i)=>note(f,.4,i*.11));break;
    case "crash":
      setMode("fall");note(175,.48,0,"sawtooth",24);note(80,.35,.14,"square",20);
  }
}
function transition(){
  if(mode==="fall"&&age>1.15){
    if(run.state==="over")result();
    else panel("retry",run.lives+" Leben übrig","Abgestürzt", "Zurück zum letzten Checkpoint.\nDer Luft-Boost rettet kurze Sprünge.","Weiterfahren",()=>{run.continue();setMode("run")});
  }else if(mode==="cross"&&age>.64){
    if(run.state==="win")result();
    else {
      const next=worlds[(run.stage+1)%3];
      panel("gate",worlds[run.stage]+" geschafft","Tor +1000",number(run.score)+" Punkte · "+run.lives+" Leben\nNächste Welt: "+next,"Weiter nach "+next,()=>{run.continue();setMode("run")});
    }
  }
}
$("play").onclick=start;
$("prev").onclick=()=>select(stage-1);
$("next").onclick=()=>select(stage+1);
$("help").onclick=help;
$("pause").onclick=pause;
$("continue").onclick=()=>action?.();
$("home").onclick=()=>select(stage);
function press(source,key){
  if(mode!=="run"||!key)return;
  controls.set(source,key);
  run.press(key);
}
window.addEventListener("keydown",e=>{
  if(e.target instanceof HTMLInputElement)return;
  if(e.repeat)return;
  if(e.code==="Escape"||e.code==="KeyP"){
    if(mode==="run")pause();
    else if(["pause","help"].includes(mode))action();
    return;
  }
  if(mode==="menu"&&!e.target.closest?.("button,a")){
    if(e.code==="ArrowRight")select(stage+1);
    if(e.code==="ArrowLeft")select(stage-1);
    if(["Enter","Space"].includes(e.code)) {e.preventDefault();start()}
  } else if(mode==="run" && keys[e.code]){
    e.preventDefault();press(e.code,keys[e.code]);
  }
});
window.addEventListener("keyup",e=>controls.delete(e.code));
for(const btn of document.querySelectorAll("[data-key]")){
  btn.onpointerdown=e=>{
    e.preventDefault();btn.setPointerCapture(e.pointerId);
    btn.classList.add("held");press(e.pointerId,btn.dataset.key);
  };
  btn.onlostpointercapture=btn.onpointercancel=btn.onpointerup=e=>{
    controls.delete(e.pointerId);btn.classList.remove("held");
  };
}
window.addEventListener("blur",pause);
document.addEventListener("visibilitychange",()=>{if(document.hidden)pause()});
window.addEventListener("resize",()=>{
  $("pad").hidden=mode!=="run"||!(touch||innerWidth<=760);
  if(view && !["menu","run","fall","cross"].includes(mode)){
    requestAnimationFrame(()=>view.draw(run,0,time,mode==="help"?"menu":mode,age));
  }
});
function write(id,value){if($(id).textContent!==value)$(id).textContent=value}
function display(dt){
  const distance=Math.max(0,Math.ceil(run.finish-run.x));
  $("fill").style.transform="scaleX("+clamp(run.x/run.finish,0,1)+")";
  write("stage","0"+(run.cleared+1)+" / "+worlds[run.stage]);
  write("score",number(run.score));
  write("lives","♥".repeat(run.lives));
  write("speed",Math.round(run.speed*3.6)+" km/h");
  write("meter",distance+" m bis zum Tor");
  write("dash",run.charge?"Boost bereit":"Boost leer");
  $("combo").hidden=run.combo<2;
  write("multi","×"+run.combo);
  $("chain").style.transform="scaleX("+run.chain/2.4+")";
  toast-=dt;if(toast<=0)write("callout","");
  const lip=run.support?run.support.b-run.x:Infinity;
  let hint="";
  if(run.x<18) hint=touch?"Trick zum Springen · Boost in der Luft":"Leertaste zum Springen · Shift für Boost";
  if(lip<run.speed*.27 && distance>1)hint=touch?"TRICK":"SPRINGEN";
  if(run.support?.cue==="sky")hint="Bonusrail · mit Boost nach oben";
  if(run.support?.cue==="boost")hint="Weitsprung · im Flug boosten";
  if(run.support?.cue==="short")hint=lip<run.speed*.54?"JETZT SPRINGEN":"Kurze Landung · früh springen";
  if(!run.support){
    hint="";
    if(run.cue==="boost" && run.charge && run.flight<.48)hint="Am höchsten Punkt boosten";
    else if(run.charge && (run.cue==="boost" || (run.vy<0 && !run.landing())))hint=touch?"BOOST":"SHIFT · BOOST";
  }
  if(mode==="fall")hint=run.lives?"Checkpoint":"Game over";
  write("coach",hint);
}
function loop(now){
  const dt=clamp((now-last)/1000,0,.075);
  last=now;age+=dt;
  if(mode==="run"){
    const inputs=[...controls.values()];
    run.steer=Number(inputs.includes("right"))-Number(inputs.includes("left"));
    dtStock+=dt;
    while(dtStock>=DT&&mode==="run"){dtStock-=DT;run.tick()}
  }
  transition();
  if(["menu","run","fall","cross"].includes(mode)){
    time+=dt;
    if(!["menu","cross"].includes(mode))display(dt);
    view.draw(run,dt,time,mode,age);
  }
  requestAnimationFrame(loop);
}
select(0);
try{
  view=await setup();
  $("playtext").textContent="Run starten";$("play").disabled=false;
  requestAnimationFrame(loop);
}catch(error){
  console.error(error);
  panel("error","WebGL 2 erforderlich","Kein 3D","Die 3D-Szene konnte nicht geladen werden. Du kannst den 2D-Klassiker spielen.","Zum Klassiker",()=>location.assign("../game.html"));
  $("home").hidden=true;
}
