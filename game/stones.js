import { R } from './ice-physics.js';
import { label, cream, navy, layer, dice, grad, dot, box, line, colors, tau } from './art.js';

// Cache the heavy granite texture separately so the handle can turn under a fixed light.
function granite(c) {
  c.translate(40,40);
  dot(c,1,4,R,'#07234052');
  c.shadowColor='#08244690'; c.shadowOffsetY=8; c.shadowBlur=13;
  dot(c,0,1,R,'#182431');
  c.shadowColor='transparent';
  dot(c,0,-1,R,grad(c,-9,-24,8,21,'#ffffff','#8494a3','#384a5e','#132435'),'#162637',1.2);
  dot(c,0,-1,R-2,grad(c,-4,-21,3,23,'#c5ccd1','#6a7481','#46546a','#8997a6'));
  const rand = dice(92);
  for (let i=0;i<700;i++) {
    const theta=rand()*tau, r=15+rand()*7.2;
    dot(c,r*Math.cos(theta),r*Math.sin(theta)-1,rand()*.68,i%2?'#06112e73':'#fffffca6');
  }
  dot(c,0,-1,18,'#253342');
}

function cap(c,team) {
  c.translate(40,40);
  const shade = team ? '#b75200':'#8c0a27';
  const bright = team ? '#fff272':'#ff7861';
  dot(c,0,-2,17.5,shade);
  dot(c,0,-3,16.7,grad(c,-5,-19,6,12,bright,colors[team],team?'#ffa800':'#e00928'));
  dot(c,0,-3,13.9,null,'#fff5d479',.8);
  c.beginPath(); c.arc(0,-3,15,3.52,4.96);
  c.strokeStyle='#ffffeab0'; c.lineWidth=1.25; c.stroke();
}

const rockArt = layer(80,80,granite,3);
const caps = [0,1].map(t => layer(80,80,c => cap(c,t),3));

export function stone(c,s,scale=1) {
  c.save(); c.translate(s.x,s.y); c.scale(scale,scale);
  c.drawImage(rockArt,-40,-40,80,80);
  c.drawImage(caps[s.team],-40,-40,80,80);
  c.translate(0,-3);
  c.rotate(s.rotation);
  const base=s.team?'#a44904':'#930c24';
  box(c,-12,-2,25,9,4,'#33091e83');
  dot(c,-7,0,6,base);
  box(c,-12,-5,25,9,4,base);
  box(c,-12,-6,25,7,4,grad(c,0,-6,0,1,
    '#fff7d8',s.team?'#fff34a':'#ff6955',s.team?'#ffbd03':'#ff122c'));
  line(c,[-8,-5,9,-5],'#ffffebbc',1.2);
  c.restore();
}

export function markScorers(c,counting,ranked) {
  counting.forEach((rock,i) => {
    dot(c,rock.x,rock.y,29,null,'#122639b5',5);
    dot(c,rock.x,rock.y,29,null,cream,3);
    if (ranked) {
      dot(c,rock.x+20,rock.y-22,12,navy,cream,2);
      label(c,i+1,rock.x+20,rock.y-21,14,cream,'center');
    }
  });
}
