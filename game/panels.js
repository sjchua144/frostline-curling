import { box, grad, label, cream, navy, gold, line } from './art.js';
import { actionButton } from './hud.js';
import { teams, ENDS } from './scoring.js';
import { mascot } from './scoreboard.js';

export function endCard(c,g) {
  const {score,final,team,totals,nextHammer}=g.result;
  const winner=final ? Number(totals[1]>totals[0]) : team;
  const blank=winner===undefined;
  const name=blank?'BLANK END':teams[winner].toUpperCase();
  const headline=blank?name:final?name+' WIN':name+'  +'+score[winner];
  c.save(); c.shadowBlur=28; c.shadowColor='#08274a77'; c.shadowOffsetY=12;
  box(c,72,248,431,285,18,navy);
  c.restore();
  box(c,72,248,431,285,18,grad(c,0,248,0,533,'#203f61','#0a1c34'),cream,3);
  label(c,final?'FINAL SCORE':'END '+g.end+' COMPLETE',287,287,19,gold,'center','bold',2.5);
  line(c,[110,310,465,310],'#62829e',1.5);
  if (!blank) mascot(c,winner,145,366,94);
  label(c,headline,blank?287:327,369,51,cream,'center','sport');
  if (final) label(c,totals[0]+'   –   '+totals[1],287,449,49,gold,'center','tall');
  else {
    label(c,teams[nextHammer]+' have the hammer',287,437,22,cream,'center');
    label(c,g.end>=ENDS?'TIED GAME   /   EXTRA END':'NEXT UP   /   END '+(g.end+1),287,487,16,'#91d8ed','center','bold',1.5);
  }
}

export const popupButtons = { ok:[644,526,255,55], cancel:[383,526,235,55],
  easy:[390,474,145,38], club:[567,474,145,38], pro:[744,474,145,38] };

export function dialog(c,g) {
  box(c,0,0,1280,800,0,'#06182caa');
  const help=g.popup==='help';
  box(c,340,181,600,436,16,navy,'#8db6d2',2);
  label(c,help?'HOW TO PLAY':'RESTART MATCH?',640,231,38,gold,'center','sport',1.2);
  if (help) {
    const rules=[
      'Click the ice for a draw. Right-click a stone for a hit.',
      'Adjust line with ↑ ↓ and weight with ← →. Q / E sets curl.',
      'Space delivers. Hold again to sweep straighter and farther.',
      'Cross the hog line. Stay clear of the sides and back line.',
      'First four shots protect opposing guards from removal.',
      'Only stones touching the rings can score. Count each one',
      'closer than the nearest rival. The other team throws last.',
      'A blank keeps the hammer. Four ends, then extras if tied.'
    ];
    rules.forEach((s,i)=>label(c,s,381,278+i*24,17,cream));
    for (const [i,key] of ['easy','club','pro'].entries()) {
      const rect=popupButtons[key], on=g.level===i;
      box(c,...rect,7,on?gold:'#254662',g.hover===key?cream:'#466681');
      label(c,'AI   '+key.toUpperCase(),rect[0]+72,494,15,on?navy:cream,'center');
    }
  } else {
    mascot(c,0,550,342,100); mascot(c,1,730,342,100);
    label(c,'VS',640,345,32,cream,'center','sport');
    label(c,'The current match will be lost.',640,443,22,cream,'center');
  }
  if (!help) actionButton(c,'CANCEL',false,g.hover==='cancel',popupButtons.cancel);
  else label(c,'H   /   Close rules',390,555,16,'#bad5e8');
  actionButton(c,help?'BACK TO ICE':'RESTART',true,g.hover==='ok',popupButtons.ok);
}
