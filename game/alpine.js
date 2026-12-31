import { dot, box, grad, line, dice, star, label, peak, navy, cream, gold } from './art.js';

function pine(c,x,y,h,ink) {
  c.save();
  c.translate(x,y); c.scale(h/100,h/100);
  line(c,[-3,2,-3,-10,-23,-8,-11,-28,-19,-27,-8,-48,-15,-46,-6,-63,-10,-62,0,-100,
    10,-62,6,-62,15,-44,9,-46,20,-25,12,-27,24,-8,3,-10,3,2],null,0,ink);
  c.restore();
}

function summit(c,x,y,w,h,shade,light,rand) {
  // Facets on the sunlit ridge, long fans of snow in the gullies.
  const base = y + h;
  line(c,[x-w,base,x-w*.64,y+h*.52,x-w*.57,y+h*.53,x-w*.3,y+h*.26,x-w*.24,y+h*.27,
    x,y,x+w*.12,y+h*.17,x+w*.22,y+h*.19,x+w*.46,y+h*.5,x+w*.53,y+h*.46,x+w,base],null,0,shade);
  line(c,[x,y,x-w*.1,y+h*.33,x-w*.06,y+h*.28,x-w*.09,y+h*.48,x+w*.08,base,
    x-w*.28,base,x-w*.2,y+h*.61,x-w*.39,y+h*.74,x-w*.28,y+h*.46,x-w*.51,y+h*.58,
    x-w*.24,y+h*.27],null,0,light);
  line(c,[x,y,x+w*.12,y+h*.17,x+w*.22,y+h*.19,x+w*.46,y+h*.5,x+w*.27,y+h*.35,
    x+w*.28,y+h*.42,x+w*.12,y+h*.24,x+w*.15,y+h*.39],null,0,light);
  for (let n=0;n<18;n++) {
    const t = rand()*.63+.23, a = x - t*w*.83, b = y+t*h;
    line(c,[a,b,a+rand()*w*.1,b+h*.06,a-rand()*.43*w,base],null,0,n%2 ? shade : light);
  }
}

function gondola(c,x,y,size) {
  c.save(); c.translate(x,y); c.scale(size,size);
  line(c,[-6,1,5,-1],navy,4);
  line(c,[0,0,-4,9,0,15],navy,3);
  box(c,-15,14,30,26,7,'#e43e39',navy,2);
  box(c,-13,17,26,12,3,'#12304b');
  for (let j=-11;j<12;j+=9) box(c,j,18,6,7,1,'#8ebecf');
  line(c,[-12,32,12,32],cream,2);
  c.restore();
}

export function paintDusk(c) {
  const rand = dice(903);
  box(c,0,0,1280,155,0,grad(c,0,0,0,146,'#55478e','#db7890','#ffb777','#ffecad'));
  const haze=c.createRadialGradient(1030,77,8,1030,77,156);
  haze.addColorStop(0,'#ffebb1'); haze.addColorStop(1,'#ffb07000');
  box(c,850,0,400,146,0,haze);
  dot(c,1030,72,38,'#fff6c2');
  for(let i=0;i<58;i++){
    const x=rand()*1280, y=rand()*96;
    line(c,[x,y,x+35*rand(),y-4*rand(),x+70*rand(),y],null,0,'#fff4ce59');
  }
  for (let i=0;i<30;i++) star(c,rand()*1280,rand()*70,rand()*2+1,'#fff5da');
  for(let x=-40;x<1360;x+=112) summit(c,x,38+rand()*54,120,117,'#8e5b88','#ffc294',rand);
  summit(c,1140,29,149,122,'#454c81','#ffbe9a',rand);
  summit(c,915,18,174,135,'#344578','#f9aca2',rand);
  summit(c,369,12,147,145,'#424e86','#fcc2b4',rand);
  summit(c,190,33,179,128,'#344373','#e9a7a6',rand);
  for (let i=0;i<3;i++) {
    const shade=['#515081','#253965','#0b243f'][i];
    for(let x=-20;x<1300;x+=4) {
      const y=115+i*17 + Math.sin(x/60+i)*12 + Math.cos(x/93)*5;
      box(c,x,y,6,80,0,shade);
      pine(c,x,y+3,rand()*23 + 8,shade);
    }
  }
  for (let i=0;i<15;i++) {
    pine(c,rand()*75,154,44+rand()*99,navy);
    pine(c,1220+rand()*80,153,46+rand()*76,navy);
  }
  line(c,[933,89,1280,-7],navy,1.8);
  gondola(c,989,73,0.81);
  gondola(c,1090,45,1.05);
  const veil=grad(c,0,0,390,0,'#0c2040db','#1426489c','#0c203600');
  box(c,0,0,390,150,0,veil);
  peak(c,80,74,0.84,cream,'#152941');
  line(c,[41,96,119,96,108,102,53,102],null,0,gold);
  for (let pass=0;pass<2;pass++) {
    c.save();
    c.translate(136,65+4*(1-pass)); c.transform(1,0,-0.18,1,0,0);
    c.font='54px Impact, sans-serif';
    c.textBaseline='middle';
    c.lineWidth=6; c.strokeStyle=navy;
    c.strokeText('FROSTLINE',0,0,225);
    c.fillStyle=pass?cream:navy;
    c.fillText('FROSTLINE',0,0,225);
    c.restore();
  }
  label(c,'CURLING',139,109,24,gold,'left','sport',6);
  for(let i=0;i<3;i++) line(c,[296+i*13,116,307+i*13,99],gold,6);
}
