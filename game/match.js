import { advance, button, clamp, deliver, drawTo, predict, STEP, HOG, R } from './ice-physics.js';
import { finishEnd, STONES, settleShot, measureHouse, teams } from './scoring.js';
import { planOpponent } from './opponent.js';
import { buildRink } from './sheet.js';
import { scoreboard } from './scoreboard.js';
import { drawHUD, shotRibbon } from './hud.js';
import { markScorers, stone } from './stones.js';
import { showAim } from './aim.js';
import { drawTracks, sweepIce, impactSpray } from './sweep-trail.js';
import { endCard, dialog } from './panels.js';
import { tap, iceSound } from './sound.js';
import { attachControls } from './controls.js';
import { captureDelivery, reviewDelivery, backToScore } from './replay.js';

const canvas=document.querySelector('#sheet');
const c=canvas.getContext('2d',{alpha:false});
const live=document.querySelector('output');
const rink=buildRink();
const g={level:1, muted:false, hover:'', fast:false, time:0};
let debt=0;

function newMatch() {
  Object.assign(g,{rows:[],totals:[0,0],hammer:1,popup:null,review:null});
  beginEnd();
}

function beginEnd() {
  Object.assign(g,{end:g.rows.length+1, turn:0, rocks:[], result:null,
    left:[STONES,STONES], side:1-g.hammer, notice:'', noticeTime:0,book:[]});
  setUpDelivery();
}

function setUpDelivery() {
  g.held=g.brushing=false;
  g.trail=[]; g.hits=[]; g.energy=1;
  g.shooter=null;
  if(g.side===0) {
    g.phase='aim';
    setPlan(drawTo(button,1),button);
  } else {
    g.phase='thinking';
    g.plan=planOpponent(g.rocks,g.turn,g.level,g.hammer);
    g.wait=1.15;
  }
  live.textContent='End '+g.end+'. '+teams[g.side]+' to deliver. '+g.left[g.side]+' stones remaining.';
}

function setPlan(plan,target=null,hit=false) {
  plan.angle=clamp(plan.angle,-.42,.42);
  plan.range=clamp(plan.range,360,1360);
  g.plan=plan;
  g.target=target;
  g.hit=hit;
  g.preview=predict(g.rocks,plan,0);
}

function launch() {
  if(!g.review) g.book.push(captureDelivery(g));
  g.left[g.side]--;
  g.shooter=deliver(g.plan,g.side);
  g.before=g.rocks.map(s=>({...s}));
  g.rocks.push(g.shooter);
  g.phase='travel'; g.held=false;
  g.elapsed=0; g.noticeTime=0;
  tap(95);
}

function act() {
  if(g.review) backToScore(g);
  else if(g.phase==='aim') launch();
  else if(g.phase==='travel' && !g.side) g.held=true;
  else if(g.phase==='end') {
    if(g.result.final) newMatch();
    else { g.hammer=g.result.nextHammer; beginEnd(); }
  }
}

function onImpact(x,y,speed) {
  if (speed<15) return;
  tap(speed*1.6);
  g.hits.push({x,y,age:0});
}

function stopShot() {
  if(g.review) return backToScore(g);
  const {rocks,foul}=settleShot(g.before,g.rocks,g.turn,g.side);
  g.rocks=rocks;
  g.turn++;
  g.held=g.brushing=false;
  const removed=!rocks.includes(g.shooter);
  const short=g.shooter.x-R<HOG && !g.shooter.touched;
  g.notice=foul?'GUARD RESTORED':removed?(short?'SHORT OF HOG':'OUT OF PLAY'):'';
  g.noticeTime=g.notice ? 1.65:0;
  if (g.turn===STONES*2) {
    g.result=finishEnd(g.rows,g.rocks,g.hammer);
    g.rows=g.result.rows; g.totals=g.result.totals;
    g.phase='end'; g.trail=[];
    live.textContent='End '+g.end+' complete. Foxes '+g.totals[0]+', Bears '+g.totals[1]+'.';
  } else {
    g.side=1-g.side;
    setUpDelivery();
  }
}

function tick() {
  g.time+=STEP;
  g.noticeTime-=STEP;
  for (const hit of g.hits) hit.age+=STEP;
  g.hits=g.hits.filter(e=>e.age<.52);
  if(g.phase==='thinking') {
    g.wait-=STEP;
    if(g.wait<=0) launch();
  } else if(g.phase==='travel') {
    const s=g.shooter;
    g.elapsed+=STEP;
    if(g.review) g.held=g.review.brush[g.review.step++];
    else if(g.side) g.held=g.elapsed>1.4 && g.elapsed<1.4+(g.plan.brushFor || 0);
    g.brushing=g.held && !s.touched && !s.out && g.energy>0;
    if(!g.review) g.book.at(-1).brush.push(g.brushing);
    if(g.brushing) g.energy=Math.max(0,g.energy-STEP/2.25);
    const last=g.trail.at(-1);
    if(!s.touched && !s.out && (!last || Math.hypot(last.x-s.x,last.y-s.y)>3)) {
      g.trail.push({x:s.x,y:s.y,brushed:g.brushing});
    }
    if(!advance(g.rocks,g.brushing?s:null,onImpact)){
      g.phase='rest'; g.wait=.48; g.brushing=false;
    }
  } else if(g.phase==='rest') {
    g.wait-=STEP;
    if(g.wait<=0) stopShot();
  }
}

function render() {
  c.drawImage(rink,0,0,1280,800);
  scoreboard(c,g);
  c.save();
  c.beginPath(); c.rect(24,166,1232,448); c.clip();
  drawTracks(c,g.trail,g.time);
  if(g.phase==='aim') showAim(c,g.preview,g.time,g.plan);
  if(g.phase==='aim'||g.phase==='thinking') stone(c,deliver(g.plan,g.side));
  const standings=measureHouse(g.rocks);
  for(const rock of g.rocks) if(!rock.out) stone(c,rock);
  if(g.phase!=='travel') markScorers(c,standings.counting,!!g.result);
  if(g.brushing) sweepIce(c,g.shooter,g.time);
  impactSpray(c,g.hits);
  c.restore();
  if(g.result) endCard(c,g);
  else shotRibbon(c,g);
  drawHUD(c,g);
  if(g.popup) dialog(c,g);
}

let prev=performance.now();
function frame(now) {
  const dt=clamp((now-prev)/1000,0,.1);
  prev=now;
  if(!g.popup && !document.hidden) {
    debt+=dt*(g.fast ? 8 : g.review ? 1 : g.phase==='aim'?1:1.52);
    while(debt>=STEP) { tick(); debt-=STEP; }
  }
  const moving=g.phase==='travel' && !g.popup && !document.hidden;
  iceSound(moving?Math.hypot(g.shooter.vx,g.shooter.vy):0,moving && g.brushing,g.time);
  render();
  requestAnimationFrame(frame);
}

newMatch();
attachControls(canvas,g,{newMatch,setPlan,act,replay:i=>{ if(reviewDelivery(g,i)) launch(); }});
document.addEventListener('visibilitychange',()=>iceSound(0,false,0));
requestAnimationFrame(frame);
