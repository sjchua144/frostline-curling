import { HACK, MID, R, HOG } from './ice-physics.js';
import { navy, line, label, dot, gold, box, tau } from './art.js';

function dottedArc(c,path,ink,width,dash,offset) {
  c.save();
  c.setLineDash(dash); c.lineDashOffset=offset;
  c.beginPath();
  for(const p of path) c.lineTo(p.x,p.y);
  c.strokeStyle=ink; c.lineWidth=width; c.stroke();
  c.restore();
}

export function showAim(c,prediction,time,plan) {
  const { path, shooter, firstContact, deflections } = prediction;
  const short=shooter.x-R<HOG && !shooter.touched;
  if ((short || shooter.out) && !firstContact) {
    box(c,199,488,180,34,8,navy);
    label(c,short?'SHORT OF HOG':'OUT OF PLAY',289,506,14,gold,'center','bold',1);
  }
  dottedArc(c,path,'#f4ffffc7',8,[],0);
  dottedArc(c,path,'#163f64',4,[12,11],-time*20);
  for (const track of deflections) {
    if (track) dottedArc(c,track,'#e5501d',3,[6,7],-time*24);
  }
  if (firstContact) {
    dot(c,firstContact.x,firstContact.y,8,gold,navy,2);
  }
  if (!shooter.out) {
    c.save();
    c.translate(shooter.x,shooter.y);
    dot(c,0,0,R,'#ee3b4436','#ffffff',5);
    dot(c,0,0,R,null,'#c51f37',2);
    for (let i=0;i<4;i++) {
      c.rotate(tau/4);
      line(c,[16,0,33,0],navy,3);
    }
    dot(c,0,0,4,'#dc2443','#fff',1.5);
    c.restore();
  }
  c.save(); c.translate(HACK,MID); c.rotate(plan.angle);
  line(c,[36,-10,53,0,36,10],navy,3,gold);
  c.restore();
}
