import {test} from "node:test";
import assert from "node:assert/strict";
import {Ride,DT} from "./ride.mjs";

function until(run, condition, input=()=>{}) {
  for(let i=0;i<60/DT;i++){
    if(condition())return;
    input();
    run.tick();
  }
  assert.fail("Timeout at "+run.stage+":"+run.x+" ("+run.state+")");
}

// Drive by observing the course, using only the same actions as the player.
function drive(run,{sky=false,boost=true,late=false,delay=.53}={}){
  const upper=new Set();
  until(run,()=>run.state!=="go",()=>{
    const p=run.support;
    if(p?.high)upper.add(p.id);
    const lead=p?.cue==="short"?(late?.01:.4):.16;
    if(p && p.b-run.x<run.speed*lead && p!==run.parts.at(-1))run.press("jump");
    if(run.flight>delay && run.charge && ((boost&&run.cue==="boost")||(sky&&run.cue==="sky")))run.press("dash");
  });
  return upper.size;
}

for(const start of [0,1,2])for(const sky of [false,true]){
  test("Tour from stage "+start+" with upper rails "+sky,()=>{
    const run=new Ride(start,()=>{},()=>.6);
    for(let n=1;n<=3;n++){
      assert.equal(drive(run,{sky,delay:[.48,.53,.6][start]}),sky?2:0);
      assert.equal(run.cleared,n);
      assert.equal(run.state,n===3?"win":"gate");
      assert.equal(run.lives,3);
      run.continue();
    }
    assert.equal(run.best,8);
    assert.equal(run.state,"win");
    assert.ok(run.score>3000);
  });
}

test("Jumping off every edge overshoots the first short rail",()=>{
  const run=new Ride(2);
  drive(run,{late:true});
  assert.equal(run.state,"crash");
  assert.equal(run.parts[run.checkpoint].cue,"short");
  run.continue();
  drive(run);
  assert.equal(run.state,"gate");
});

test("City gap needs extra range at cruising speed",()=>{
  const run=new Ride(1);
  drive(run,{boost:false});
  assert.equal(run.state,"crash");
  assert.equal(run.parts[run.checkpoint].cue,"boost");
});

test("Retries don't re-award crystals and three crashes end a run",()=>{
  const run=new Ride();
  until(run,()=>run.x>21);
  run.press("jump");
  until(run,()=>run.state==="crash");
  const {score,collected}=run;
  assert.equal(run.checkpoint,1);
  assert.ok(score>0 && collected>0);
  for(const state of ["crash","over"]){
    run.continue();
    assert.equal(run.combo,0);
    until(run,()=>run.state!=="go");
    assert.equal(run.state,state);
    assert.equal(run.score,score);
    assert.equal(run.collected,collected);
  }
  run.continue();
  assert.equal(run.state,"over");
});

test("One aerial special per flight and recharge on landing",()=>{
  const run=new Ride(0,()=>{},()=>0);
  run.press("dash");
  assert.equal(run.charge,true);
  until(run,()=>run.x>21);
  run.press("jump");
  until(run,()=>run.flight>.48);
  const first=run.trick;
  assert.ok(first.risky);
  run.press("dash");
  const second=run.trick;
  assert.notEqual(first.id,second.id);
  run.press("dash");
  assert.equal(run.trick,second);
  assert.equal(run.charge,false);
  until(run,()=>run.support);
  assert.equal(run.charge,true);
});

test("Edge grace and pre-landing jump buffer",()=>{
  const run=new Ride();
  until(run,()=>!run.support);
  run.press("jump");
  run.tick();
  assert.ok(run.vy>0);
  until(run,()=>run.landing()?.t<.07);
  run.press("jump");
  until(run,()=>run.checkpoint===1);
  run.tick();
  assert.ok(!run.support && run.vy>0);
});
