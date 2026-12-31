import { box, line, grad, label, dot, navy, cream, gold } from './art.js';
import { STONES, teams, bitesHouse } from './scoring.js';
import { stone } from './stones.js';
import { mascot } from './scoreboard.js';

export const controls = {
  audio:[1115,14,43,43], help:[1167,14,43,43], reset:[1219,14,43,43],
  weight:[342,681,390,45], left:[775,683,80,58], right:[864,683,80,58],
  action:[976,662,271,80]
};

export function shotRibbon(c,g) {
  const x=50, y=192;
  const shot=g.turn+1;
  const rank=Math.ceil(shot/2);
  const title=g.review?'REPLAY':shot===12?'HAMMER':'STONE '+rank+' / 6';
  const kind=g.plan.kind || (g.plan.range<740?'Guard':g.plan.range>1050?'Takeout':'Draw');
  const knocks=g.shooter && g.rocks.some(s=>s.team!==g.side && s.out);
  const name=g.noticeTime>0?g.notice:knocks?'TAKEOUT!':g.brushing?'SWEEP':kind.toUpperCase();
  const w=g.noticeTime>0?335:256;
  c.save(); c.translate(x,y);
  line(c,[0,0,w,0,w-13,39,0,39],null,0,'#102e49ea');
  line(c,[0,0,132,0,119,39,0,39],null,0,'#081c35');
  stone(c,{x:20,y:20,team:g.side,rotation:-.56},.53);
  label(c,title,78,21,16,cream,'center','tall',.8);
  label(c,name,58+w/2,21,g.noticeTime>0?16:18,g.brushing?'#70f5fb':gold,'center','sport',1);
  c.restore();
}

function meter(c,g) {
  const moving = g.phase==='travel' && (!g.side || g.brushing) && !g.shooter.touched && !g.shooter.out, y=700;
  const f=moving ? g.energy : (g.plan.range-360)/1000;
  const ink=moving?'#54e0ec':gold;
  const title=moving?'SWEEP ENERGY':'SHOT WEIGHT';
  label(c,title,342,668,17,cream,'left','bold',1);
  label(c,Math.round(f*100)+'%',732,666,25,ink,'right','sport',.6);
  box(c,342,y-10,390,20,6,'#021325','#52708d',1.5);
  const fill = moving ? grad(c,342,0,732,0,'#009dcb','#62ffda') :
    grad(c,342,0,732,0,'#1e9ec7','#61dfdb','#ffdc50','#ff9029','#f3324a');
  if (f>0) box(c,345,y-7,384*f,14,4,fill);
  for(let i=1;i<40;i++){
    const x=345+i*9.6;
    line(c,[x,y-7,x,y+(i%5===0?7:-1)],'#06213c8f',1);
  }
  if (!moving) {
    const x=345+384*f;
    box(c,x-4,y-14,8,28,2,cream,'#0b2138',1.5);
    line(c,[x-6,y-21,x+6,y-21,x,y-14],null,0,cream);
    for (const [key,pos,lo,hi] of [['GUARD',.25,.17,.39],['DRAW',.5,.39,.69],['HIT',.9,.69,1.1]]) {
      label(c,key,345+384*pos,733,14,f>=lo && f<hi?gold:'#b6cddd','center','bold',1);
    }
  } else {
    label(c,g.brushing?'Sweeping straightens the line':f<=0?'Brushes spent':'Sweep for more distance',342,733,16,'#c0e2ed');
  }
}

function status(c,g) {
  const side=g.side;
  const title=g.phase==='aim'?'YOUR SHOT':g.phase==='thinking'?'BEARS AIM':g.review?'REPLAY':side?'BEARS':'FOXES';
  mascot(c,side,65,672,51);
  label(c,title,105,673,31,cream,'left','sport',1);
  for (const t of [0,1]) {
    const y=712+t*24;
    label(c,t?'CPU':'YOU',42,y+1,13,t?gold:'#ff776a','left','bold',.5);
    for (let i=0;i<STONES;i++) {
      const x=103+i*32;
      if(i<g.left[t]) stone(c,{team:t,x,y,rotation:-.45},.425);
      else dot(c,x,y,7,'#08203b','#446581',1.3);
    }
    label(c,g.left[t],290,y+1,16,cream,'right');
  }
}

function spinArrows(c,g) {
  label(c,'CURL',860,668,17,cream,'center','bold',1);
  for (const sign of [-1,1]) {
    const on=g.plan.spin===sign;
    const id=sign<0?'left':'right';
    const ink=on?gold:'#83abc6';
    box(c,...controls[id],9,on?'#35434c':'#0c2037',g.hover===id?cream:on?gold:'#365772',2);
    c.save(); c.translate(859+sign*44,712); c.scale(sign,1);
    c.lineWidth=4; c.strokeStyle=ink;
    c.beginPath(); c.arc(0,0,14,.95,6.12); c.stroke();
    line(c,[6,-3,22,-6,16,6],null,0,ink);
    c.restore();
  }
}

function utilities(c,g) {
  for (const name of ['audio','help','reset']) {
    const [x,y]=controls[name];
    c.save(); c.translate(x+21.5,y+21.5);
    dot(c,0,0,21,g.hover===name?'#315172':'#0b1d36ed','#ffffff8a',1.5);
    if (name==='audio') {
      line(c,[-12,-4,-7,-4,-1,-10,-1,10,-7,4,-12,4],null,0,cream);
      if(g.muted) {
        line(c,[4,-4,11,4],cream,2);
        line(c,[4,4,11,-4],cream,2);
      } else {
        for(const radius of [7,12]){
          c.beginPath(); c.arc(-1,0,radius,-.79,.79);
          c.strokeStyle=cream; c.lineWidth=2; c.stroke();
        }
      }
    } else if (name==='reset'){
      c.beginPath(); c.arc(0,0,10,-2.4,2.7);
      c.strokeStyle=cream; c.lineWidth=2.6; c.stroke();
      line(c,[-10,-13,-11,-3,-1,-5],null,0,cream);
    } else label(c,'?',0,1,24,cream,'center');
    c.restore();
  }
}

export function actionButton(c,text,active,hover,rect=controls.action) {
  const [x,y,w,h]=rect;
  const light=active ? (hover?'#fff1ac':'#ffda54'):'#375471';
  const dark=active?'#ffa320':'#1e3956';
  box(c,x,y+4,w,h,12,active?'#a45910':'#061628');
  box(c,x,y,w,h,12,grad(c,x,y,x,y+h,light,dark),active?'#ffe294':'#4b6a87',2);
  const ink=active?navy:cream;
  label(c,text,x+w/2-(active?16:0),y+h/2+2,h>64?32:23,ink,'center','sport',1.2);
  if(active) for(const n of [0,10]){
    const a=x+w-49+n;
    line(c,[a,y+h/2-10,a+9,y+h/2,a-3,y+h/2+10],ink,4);
  }
}

function shotBook(c,g) {
  label(c,'IN THE HOUSE',40,667,16,cream,'left','bold',1.4);
  for(const t of [0,1]){
    const y=701+32*t;
    mascot(c,t,55,y,29);
    label(c,teams[t].toUpperCase(),83,y,20,t?gold:'#ff776a','left','sport',.7);
    const n=g.rocks.filter(s=>s.team===t && bitesHouse(s)).length;
    label(c,n+'  /  6',265,y,20,cream,'center','tall');
  }
  label(c,'SHOT REPLAY',340,667,16,cream,'left','bold',1.4);
  label(c,'Select a stone to replay its delivery',934,667,15,'#acd0e0','right');
  for(const [i,shot] of g.book.entries()) {
    const x=357+i*51;
    const active=g.hover==='replay' && g.overShot===i;
    box(c,x-23,686,46,62,6,active?'#36516a':'#0a2036',active?gold:'#365472');
    stone(c,{x,y:708,rotation:-.46,team:shot.side},.65);
    label(c,i+1,x,736,14,cream,'center');
  }
}

export function drawHUD(c,g) {
  utilities(c,g);
  box(c,0,635,1280,165,0,grad(c,0,635,0,800,'#163550','#0e233d','#091a31'));
  for(let i=0;i<6;i++) line(c,[i*24-22,636,i*24-107,760],'#5588b113',14);
  for (const x of g.result?[317,960]:[317,755,960]) line(c,[x,657,x,741],'#436079',1.3);
  if (g.result) shotBook(c,g);
  else { status(c,g); meter(c,g); spinArrows(c,g); }
  const ready=g.phase==='aim', flight=g.phase==='travel' && !g.side && g.energy>0 && !g.shooter.touched && !g.shooter.out;
  const end=g.result;
  const caption=g.review?'EXIT REPLAY':end?(end.final?'REMATCH':'NEXT END'):ready?'DELIVER':
    g.side?'CPU SHOT':flight?(g.brushing?'SWEEPING':'HOLD SWEEP'):'COASTING';
  actionButton(c,caption,!!g.review||!!end||ready||flight,g.hover==='action'||g.brushing);
  box(c,0,758,1280,42,0,'#08182d');
  const tip=g.review?'Replay   /   Shot '+(g.turn+1)+' of 12      •      ESC   Return to score':
    end?'R   Replay last shot     /     SPACE   Continue':ready?
    'Click ice to aim     /     Right-click to hit     /     Arrows to fine-tune     /     Q  E   Curl     /     SPACE   Deliver':
    g.side?'Bears on the ice     /     Hold F to fast-forward':flight?
    'Hold SPACE or mouse to sweep     /     Release to curl     /     F   Fast-forward':
    'Waiting for the stones to settle     /     Hold F to fast-forward';
  label(c,tip,640,780,15,'#c3d9ec','center','bold',.3);
}
