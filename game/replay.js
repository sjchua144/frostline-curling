// Store one starting layout and a brush bit per fixed step. Replaying uses
// the same collisions and friction without invoking the opponent again.
export function captureDelivery(g) {
  return {
    plan:{...g.plan}, side:g.side, turn:g.turn, left:[...g.left],
    rows:g.rows, totals:g.totals, rocks:g.rocks.map(s=>({...s})), brush:[]
  };
}

export function reviewDelivery(g,index) {
  if(!g.result || !g.book[index]) return false;
  const saved={...g};
  const {brush,...shot}=g.book[index];
  Object.assign(g,shot,{
    result:null, rocks:shot.rocks.map(s=>({...s})), left:[...shot.left],
    review:{saved,step:0,brush}, hits:[], trail:[], energy:1
  });
  return true;
}

export function backToScore(g) {
  const {muted,level,time,fast}=g;
  Object.assign(g,g.review.saved,{review:null,muted,level,time,held:false,fast,hover:''});
}
