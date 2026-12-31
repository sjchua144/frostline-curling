import { drawTo, takeOut, clamp, TOP, BOTTOM } from './ice-physics.js';
import { controls } from './hud.js';
import { popupButtons } from './panels.js';
import { enableSound, tap } from './sound.js';

function buttonAt(pos,rects) {
  return Object.keys(rects).find(key=>{
    const [x,y,w,h]=rects[key];
    return pos.x>=x && pos.x<=x+w && pos.y>=y && pos.y<=y+h;
  });
}

function position(canvas,e) {
  const b=canvas.getBoundingClientRect();
  return {x:(e.clientX-b.left)*1280/b.width, y:(e.clientY-b.top)*800/b.height};
}

export function attachControls(canvas,g,{newMatch,setPlan,act,replay}) {
  let drag='';
  const clear=()=>{ drag=''; g.held=g.fast=false; };
  const orient=(spin)=>{
    if(g.target) setPlan((g.hit?takeOut:drawTo)(g.target,spin),g.target,g.hit);
    else setPlan({...g.plan,spin});
  };
  const adjust=(power,aim=0)=>setPlan({...g.plan,range:g.plan.range+power,angle:g.plan.angle+aim});
  const place=p=>{
    if(drag==='weight') setPlan({...g.plan,range:360+(p.x-345)*1000/384});
    else {
      const target={x:clamp(p.x,448,1182),y:clamp(p.y,TOP+24,BOTTOM-24)};
      const hit=drag==='hit';
      setPlan((hit?takeOut:drawTo)(target,g.plan.spin),target,hit);
    }
  };
  function choose(key) {
    if(key==='ok' && g.popup==='reset') newMatch();
    else if(key==='ok'||key==='cancel') g.popup=null;
    else if(['easy','club','pro'].includes(key)) g.level=['easy','club','pro'].indexOf(key);
  }
  function open(name) {
    clear(); g.popup=g.popup===name?null:name;
  }
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary) return;
    canvas.setPointerCapture(e.pointerId);
    enableSound(g.muted);
    const p=position(canvas,e);
    if(g.popup) return choose(buttonAt(p,popupButtons));
    const key=buttonAt(p,controls);
    if(key==='audio') { g.muted=!g.muted; enableSound(g.muted); tap(); }
    else if(key==='help'||key==='reset') open(key);
    else if(g.result && p.y>686 && p.y<749 && p.x>=332 && p.x<944) replay(Math.floor((p.x-332)/51));
    else if(key==='action'||(g.phase==='travel' && !g.review)) act();
    else if(g.phase==='aim') {
      if (key==='left'||key==='right') orient(key==='left'?-1:1);
      else if(key==='weight' || (p.y>=TOP && p.y<=BOTTOM)) {
        drag=key==='weight'?'weight':(e.button===2?'hit':'draw');
        place(p);
      }
    }
  });
  canvas.addEventListener('pointermove',e=>{
    const p=position(canvas,e);
    g.hover=buttonAt(p,g.popup?popupButtons:controls);
    if (g.result && p.y>686 && p.y<749 && p.x>=332 && p.x<944) {
      g.hover='replay'; g.overShot=Math.floor((p.x-332)/51);
    }
    canvas.style.cursor=g.hover?'pointer':g.phase==='aim' && !g.popup?'crosshair':'default';
    if (e.isPrimary && drag && g.phase==='aim' && !g.popup) place(p);
  });
  function release() { drag=''; g.held=false; }
  canvas.addEventListener('pointerup',release);
  canvas.addEventListener('pointercancel',release);
  window.addEventListener('blur',clear);
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey || e.altKey || e.metaKey) return;
    const key=e.code;
    if (key==='Space' || key.startsWith('Arrow')) e.preventDefault();
    if (e.repeat && !key.startsWith('Arrow') && key!=='KeyF') return;
    enableSound(g.muted);
    if(key==='Escape') {
      clear();
      if(!g.popup && g.review) act();
      g.popup=null;
    }
    else if(key==='KeyH') open('help');
    else if(g.popup) { if(key==='Enter') choose('ok'); }
    else if(key==='KeyF') g.fast=true;
    else if(key==='KeyR' && g.result) replay(g.book.length-1);
    else if(key==='Space'||key==='Enter') act();
    else if(g.phase==='aim') {
      const step=e.shiftKey?5:1;
      if(key==='KeyQ'||key==='KeyE') orient(key==='KeyQ'?-1:1);
      else if(key==='ArrowLeft') adjust(-step*3);
      else if(key==='ArrowRight') adjust(step*3);
      else if(key==='ArrowUp') adjust(0,-step*.003);
      else if(key==='ArrowDown') adjust(0,step*.003);
    }
  });
  window.addEventListener('keyup',e=>{
    if(e.code==='KeyF') g.fast=false;
    if(e.code==='Space'||e.code==='Enter') g.held=false;
  });
  canvas.addEventListener('wheel',e=>{
    if(g.phase==='aim' && !g.popup) {
      e.preventDefault();
      adjust(-Math.sign(e.deltaY)*8);
    }
  },{passive:false});
}
