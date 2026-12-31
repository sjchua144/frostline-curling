import { label, box, line, grad, dot, gold, cream, navy } from './art.js';
import { ENDS, teams } from './scoring.js';

export function mascot(c,team,x,y,size) {
  c.save(); c.translate(x,y); c.scale(size/48,size/48);
  const fill=team ? '#ffbf24':'#f13e39';
  if (team) {
    for (const k of [-1,1]) {
      dot(c,k*15,-13,8,fill,navy,2);
      dot(c,k*15,-13,4,navy);
    }
    line(c,[-20,-6,-10,-17,10,-17,20,-6,20,11,10,20,-10,20,-20,11],navy,2,fill);
    line(c,[-14,12,-5,2,5,2,14,12,6,20,-6,20],null,0,cream);
  } else {
    line(c,[-23,-22,-7,-14,7,-14,23,-22,19,0,23,6,0,23,-23,6,-19,0],navy,2,fill);
    for(const k of [-1,1]) {
      line(c,[k*18,-15,k*16,-5,k*11,-10],null,0,navy);
    }
    line(c,[-21,6,-13,2,0,11,13,2,21,6,0,22],null,0,cream);
  }
  for(const k of [-1,1]) line(c,[k*13,-4,k*5,0,k*8,3,k*12,2],null,0,navy);
  line(c,[-5,9,5,9,0,15],navy,1.5,navy);
  c.restore();
}

function hammerTag(c,y) {
  box(c,609,y-12,93,24,4,gold);
  c.save(); c.translate(622,y); c.rotate(.65);
  box(c,-1,-5,3,13,0,navy);
  box(c,-6,-6,13,5,1,navy);
  c.restore();
  label(c,'HAMMER',665,y+1,15,navy,'center','tall',1);
}

export function scoreboard(c,g) {
  const current=g.end;
  c.save();
  c.shadowColor='#11183399'; c.shadowBlur=9; c.shadowOffsetY=6;
  box(c,387,12,546,122,13,'#06172c','#06172c',3);
  c.restore();
  box(c,388,13,544,120,12,grad(c,0,10,0,130,'#21405c','#0e2742','#0b1d36'),'#6a889e',1.5);
  box(c,398,23,76,100,7,'#081b31','#3d5871');
  label(c,'END',436,42,16,gold,'center','bold',2);
  label(c,current,436,79,51,cream,'center','sport');
  label(c,current>ENDS?'EXTRA':'OF '+ENDS,436,111,12,'#b1cfe4','center','bold',1.4);
  label(c,'TEAM',496,31,12,'#b1cfe4','left','bold',1.4);
  const start = Math.max(1,current-ENDS+1);
  for (let j=0;j<4;j++) {
    const n=start+j,x=726+j*40;
    const active=n===current;
    if(active) box(c,x-18,21,36,103,6,'#355575');
    label(c,n,x,32,15,active?gold:'#a6c5de','center');
    for (let side=0;side<=1;side++) {
      const y=63+side*41;
      const points=g.rows[n-1]?.[side];
      if (points !== undefined) label(c,points,x,y+1,24,cream,'center','tall');
      else if(active) dot(c,x,y,3.2,gold);
      else line(c,[x-4,y,x+4,y],'#66819a',2);
    }
  }
  box(c,869,21,54,103,6,'#051628');
  label(c,'TOTAL',896,32,11,gold,'center','bold',.8);
  line(c,[486,83,920,83],'#50667b',1);
  for (const side of [0,1]) {
    const y=63+41*side;
    if (side===g.side && !g.result) {
      line(c,[479,y-5,486,y,479,y+5],null,0,cream);
    }
    mascot(c,side,506,y,34);
    label(c,teams[side].toUpperCase(),531,y+1,23,side?gold:'#ff635c','left','sport',.5);
    if (g.hammer === side) hammerTag(c,y);
    label(c,g.totals[side],896,y+1,32,cream,'center','tall');
  }
}
