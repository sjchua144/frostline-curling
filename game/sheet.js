import { MID, TOP, BOTTOM, HOG, HACK, TEE, HOUSE } from './ice-physics.js';
import { grad, dice, box, line, dot, label, layer, peak, navy, cream } from './art.js';
import { paintDusk } from './alpine.js';

function rings(c) {
  const ink = '#143e67';
  const blue = grad(c,TEE-120,208,TEE+90,540,'#193a8b','#206bd0','#094f9f');
  const white = grad(c,820,255,1090,505,'#fbffff','#d4f2f8','#f2fdff');
  const red = grad(c,900,323,996,454,'#ff5b50','#ef2536','#c51936');
  dot(c,TEE,MID,HOUSE+5,null,'#458ab9',1.4);
  dot(c,TEE,MID,HOUSE,blue,ink,2);
  dot(c,TEE,MID,HOUSE-5,null,'#ccdfff99',1.2);
  dot(c,TEE,MID,126,white,ink,1.6);
  dot(c,TEE,MID,80,red,'#a5344b',1.5);
  dot(c,TEE,MID,31,white,'#b61c35',2);
  dot(c,TEE,MID,7,ink);
  for (let i=0;i<36;i++) {
    c.save(); c.translate(TEE,MID); c.rotate(i*Math.PI/18);
    line(c,[0,-178,0,i%9===0?-161:-172],'#fff7eaac',i%9===0?3:1);
    c.restore();
  }
}

function markings(c) {
  const blue='#317bae';
  line(c,[TEE+HOUSE,TOP,TEE+HOUSE,BOTTOM],'#255f93a8',3);
  line(c,[HACK,TOP,HACK,BOTTOM],'#3483a980',2);
  rings(c);
  line(c,[24,MID,1256,MID],'#16476f91',1.6);
  line(c,[TEE,TOP,TEE,BOTTOM],'#113c6c8f',2);
  line(c,[HOG,TOP,HOG,BOTTOM],'#dc3547',10);
  for(const y of [TOP+50,BOTTOM-50]) {
    c.save(); c.translate(HOG-24,y); c.rotate(-Math.PI/2);
    label(c,'HOG LINE',0,0,13,'#bd394d','center','bold',1);
    c.restore();
  }
  for(const y of [MID-37,MID+37]) {
    box(c,59,y-16,14,32,4,'#225070','#082e4e',2);
    box(c,61,y-12,4,24,2,'#83b4c9');
  }
  c.save(); c.translate(289,MID-2); c.rotate(-0.11);
  c.globalAlpha=0.22;
  peak(c,0,-24,1.29,'#e8feff',blue);
  label(c,'FROSTLINE',-2,21,44,blue,'center','sport');
  label(c,'CURLING CLUB',0,54,14,blue,'center','bold',3);
  c.restore();
}

function pebbleIce(c) {
  const rand = dice(1046);
  c.save();
  c.beginPath(); c.rect(22,TOP,1236,BOTTOM-TOP); c.clip();
  // Submerged scratches, tiny air bubbles, and broad stripes of reflected sky.
  for(let i=0;i<34;i++){
    const x=rand()*1600-220;
    const w=rand()*96;
    line(c,[x,TOP,x+w,TOP,x+w-200,BOTTOM,x-200,BOTTOM],null,0,'#ffffff0d');
  }
  for(let i=0;i<2600;i++){
    const x=rand()*1280,y=TOP+rand()*448, len=rand()**4*142;
    const a=rand()*Math.PI;
    line(c,[x,y,x+Math.cos(a)*len,y+Math.sin(a)*len*.67],
      i%3?'#ffffff57':'#2b73ad29',rand()*.8);
  }
  for (let i=0;i<42000;i++) {
    c.fillStyle = i%3 ? '#ffffff54' : '#2779a12b';
    c.fillRect(rand()*1280,TOP+rand()*448,rand()*2+0.16,rand()+.26);
  }
  c.restore();
}

function boards(c) {
  for (const bottom of [false,true]) {
    c.save();
    c.translate(0,bottom?BOTTOM:TOP);
    if (bottom) c.scale(1,-1);
    box(c,0,-21,1280,21,0,grad(c,0,-21,0,0,'#07182c','#265174','#0b2640'));
    box(c,0,-19,1280,2,0,'#5792ae');
    box(c,0,-3,1280,3,0,'#e54a40');
    box(c,18,0,1244,22,0,grad(c,0,0,0,22,'#0b396448','#15476500'));
    for (let x=36;x<1250;x+=68) {
      box(c,x,-14,41,5,2,'#051929');
      box(c,x+2,-13,37,2,1,'#89c2d8');
      dot(c,x-13,-11,2,'#7496ae');
    }
    for (const x of [HOG,TEE,TEE+HOUSE,HACK]) {
      box(c,x-12,-19,24,18,1,x===HOG?'#df3c42':'#3375c5');
      line(c,[x-5,-14,x,-7,x+5,-14],null,0,cream);
    }
    c.restore();
  }
  for (const x of [0,1256]) {
    box(c,x,157,24,466,0,'#0b223a');
    for(let y=173;y<612;y+=56){
      box(c,x+5,y,14,42,3,'#315573');
      box(c,x+8,y+3,6,36,2,'#94ddec');
    }
    const a=x?1256:24,b=x?1220:60;
    box(c,Math.min(a,b),TOP,36,448,0,grad(c,a,0,b,0,'#0c376c47','#0c376c00'));
  }
}

export function buildRink() {
  return layer(1280,800,c => {
    box(c,0,0,1280,800,0,navy);
    paintDusk(c);
    box(c,20,TOP,1240,448,0,grad(c,0,TOP,0,BOTTOM,'#aed7e9','#dbf4fb','#effeff','#dbf4fa','#a9d1e5'));
    markings(c);
    pebbleIce(c);
    boards(c);
  });
}
