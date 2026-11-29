import test from 'node:test';
import assert from 'node:assert/strict';
// Since phase 3 (ride-v5) on sim/run.mjs: an open combo is built with addTrick and banked with
// bankCombo instead of the ride-v4 award/bank methods; the course is extended with extendCourse.
import { Run } from '../sim/run.mjs';
import { bankCombo, dropCombo } from '../sim/run-events.mjs';
import { extendCourse } from '../sim/generator.mjs';
import { addTrick } from '../sim/scoring.mjs';
import { WORLDS } from '../worlds.mjs';
import { TEMPO } from '../sim/constants.mjs';
import { CARD_AFTER, CRASH_DURATION, BURST_LIFETIME, CRASH_SEQUENCE, RESTART_AFTER, crashSequence, explosionFrame } from '../crash-sequence.mjs';

// Phase 5 (spec 4.3): the stage picks the world, points no longer unlock one (the score
// thresholds of levels.mjs are gone). These three tests replace the threshold tests.
test('worlds follow the stages: jungle, neon, dunes, then again', () => {
  assert.deepEqual(WORLDS.map(l=>l.id),['jungle','city','egypt']);
  const r=new Run();
  assert.deepEqual([0,519,520,1039,1040,1560].map(d=>{r.distance=d;return r.worldIndex;}),[0,0,1,1,2,0]);
});
test('points never change the world and a new run begins in the jungle', () => {
  const r=new Run(42);addTrick(r.combo,'test',15000);bankCombo(r);assert.equal(r.worldIndex,0);
  dropCombo(r);assert.equal(r.worldIndex,0);assert.equal(new Run(42).worldIndex,0);
});
test('world score does not change course collision geometry', () => {
  const a=new Run(87),b=new Run(87);a.points=15000;
  a.distance=b.distance=TEMPO.stageLength*2+100;extendCourse(a);extendCourse(b);
  assert.equal(a.worldIndex,2);assert.deepEqual(a.entities,b.entities);
});
// Spec 3.7 (phase 3): the seven-blast chain of 2.4 s became one large and two small bursts in 0.9 s.
test('crash has one large and two small bursts, all over within 0.9 s', () => {
  assert.equal(CRASH_DURATION,.9);assert.equal(CRASH_SEQUENCE.length,3);assert.ok(CRASH_SEQUENCE[0].size>8);
  assert.equal(CRASH_SEQUENCE[0].delay,0);
  CRASH_SEQUENCE.forEach((s,i)=>{
    assert.ok(s.delay+BURST_LIFETIME<=CRASH_DURATION);
    if(i){assert.ok(s.delay>CRASH_SEQUENCE[i-1].delay);assert.ok(s.size<CRASH_SEQUENCE[0].size/2);}
  });
  assert.ok(new Set(CRASH_SEQUENCE.map(s=>s.y+':'+s.z)).size===3);
  assert.equal(explosionFrame(-1),0);assert.equal(explosionFrame(100),7);
});
test('the next run can start from 0.4 s, after the result card has begun to slide in', () => {
  assert.equal(RESTART_AFTER,.4);assert.ok(CARD_AFTER<RESTART_AFTER&&RESTART_AFTER<CRASH_DURATION);
});
test('reduced motion keeps only the large burst', () => {
  assert.deepEqual(crashSequence(true),[CRASH_SEQUENCE[0]]);
  assert.equal(crashSequence(false),CRASH_SEQUENCE);
});
