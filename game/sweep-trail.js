import { line, box, dice, star, dot, tau } from './art.js';

export function drawTracks(c,trail,time) {
  if (trail.length < 2) return;
  function streak(offset,ink,w,brushedOnly=true){
    c.beginPath();
    let start=true;
    for (const pt of trail) {
      if (brushedOnly && !pt.brushed) { start=true; continue; }
      if (start) c.moveTo(pt.x,pt.y+offset);
      else c.lineTo(pt.x,pt.y+offset);
      start=false;
    }
    c.strokeStyle=ink; c.lineWidth=w; c.stroke();
  }
  c.save();
  c.lineCap='round';
  streak(-12,'#3786ad66',1,false); streak(12,'#3786ad66',1,false);
  streak(0,'#37dfff40',54);
  streak(0,'#088cc865',43);
  streak(0,'#27cbdf5c',34);
  for(const sign of [-1,1]){
    streak(19*sign,'#ecffffee',3.2);
    streak(14*sign,'#ffffff96',1.2);
    streak(10*sign,'#097abc66',2.5);
  }
  const rand=dice(192);
  for(let i=1;i<trail.length;i++) {
    const a=trail[i];
    if (!a.brushed) continue;
    const p=i/trail.length;
    const y=a.y+rand()*46-23;
    line(c,[a.x,y,a.x+rand()*29,y-1],i%2?'#ebffffcc':'#0083b877',rand()*2.7);
    if (i%3===0) {
      c.beginPath();
      c.moveTo(a.x-10,a.y-22);
      c.quadraticCurveTo(a.x+18,a.y,a.x-10,a.y+22);
      c.strokeStyle='#fcffffc4'; c.lineWidth=1.5; c.stroke();
    }
    const edge=a.y+(i%2?-1:1)*(18+rand()*14);
    dot(c,a.x,edge,rand()*2.7,'#fff');
    if(i%9===0) {
      const r=6+4*p+3*Math.sin(i+time*10);
      star(c,a.x,edge,r+2,'#198bb062');
      star(c,a.x,edge,r,'#ffffff');
    }
  }
  c.restore();
}

export function sweepIce(c,stone,time) {
  const wave = Math.sin(28*time);
  const {x,y} = stone;
  c.save(); c.translate(x,y); c.rotate(Math.atan2(stone.vy,stone.vx));
  for (const side of [1,-1]) {
    for (let i=0;i<50;i++){
      const t=(time*3.8+i*.618)%1;
      const yy=(13+((i*5)%31)*1.3*t)*side;
      const xx=47+(i%7)*4-t*125;
      dot(c,xx,yy,(1-t)*4,'#fff');
      if(i%8===0) star(c,xx,yy,9*(1-t),'#fff');
    }
    broom(c,side===1?39:61,side*(5+wave*18),side,-.23+wave*.13);
  }
  c.restore();
}

export function impactSpray(c,events) {
  for (const hit of events) {
    const t=hit.age/.52;
    c.save(); c.translate(hit.x,hit.y);
    c.globalAlpha=Math.max(0,1-t);
    dot(c,0,0,22+t*65,null,'#fcffff',4);
    for(let i=0;i<24;i++) {
      c.rotate(tau/24);
      const n=16+Math.sqrt(t)*(i%3?53:88);
      line(c,[n,0,n-8,0],i%3?'#fff':'#ffc43a',3);
    }
    c.restore();
  }
}

function broom(c,x,y,dir,angle) {
  c.save();
  c.translate(x,y); c.rotate(dir*angle);
  c.scale(1,dir);
  c.shadowColor='#132c5888'; c.shadowOffsetY=4; c.shadowBlur=6;
  line(c,[0,0,43,99],'#092843',8);
  c.shadowColor='transparent';
  line(c,[0,0,43,99],'#dbeefa',4);
  for (const n of [8,23,36,79]) {
    line(c,[n*.435,n,n*.435+4,n+9],n===79?'#233756':'#fb453c',5);
  }
  box(c,-21,-8,42,19,5,'#10253c');
  box(c,-20,-8,40,13,4,'#ffbd16');
  box(c,-17,-6,34,6,2,'#ff682d');
  box(c,-7,-4,14,11,3,'#273c50');
  line(c,[-15,-6,15,-6],'#ffe599',2);
  c.restore();
}
