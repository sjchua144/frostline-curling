export const navy = '#0b2138', cream = '#fff9e8', gold = '#ffca43';
export const colors = ['#ec3541','#ffbd1a'];
export const tau = Math.PI * 2;
export function peak(c,x,y,scale,light,dark) {
  c.save();
  c.translate(x,y); c.scale(scale,scale);
  line(c,[-59,20,-30,-17,-20,-8,0,-37,19,-11,28,-21,58,20],null,0,dark);
  line(c,[-47,14,-30,-12,-33,1,-26,-2,-22,0,-18,-5,0,-32,-3,-12,3,-17,
    15,2,6,-3,1,1,-3,-6,-25,17,-18,2,-25,7,-29,4],null,0,light);
  line(c,[12,10,28,-16,42,5,30,-2,25,3,25,-3],null,0,light);
  c.restore();
}
export function star(c,x,y,r,color) {
  line(c,[x,y-r,x+r*.2,y-r*.2,x+r*.8,y,x+r*.2,y+r*.2,x,y+r,x-r*.2,y+r*.2,x-r*.8,y,x-r*.2,y-r*.2],null,0,color);
}
export function paint(c,fill,stroke,width) {
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(); }
}
export function box(c,x,y,w,h,r,fill,stroke,width=1) {
  c.beginPath();
  c.roundRect(x,y,w,h,r);
  paint(c,fill,stroke,width);
}
export function dot(c,x,y,r,fill,stroke,width=1) {
  c.beginPath();
  c.arc(x,y,r,0,tau);
  paint(c,fill,stroke,width);
}
export function line(c,points,stroke,width=1,fill) {
  c.beginPath();
  for (let i=0;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
  if (fill) c.closePath();
  paint(c,fill,stroke,width);
}
export function grad(c,x,y,toX,toY,...colors) {
  const g = c.createLinearGradient(x,y,toX,toY);
  colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color));
  return g;
}
export function label(c,str,x,y,size,color=cream,align='left',style='bold',spacing=0) {
  c.save();
  c.translate(x,y);
  const sport = style === 'sport' || style === 'tall';
  c.font = sport ? size+'px Impact, "Arial Narrow", sans-serif' :
    'bold '+size+'px Arial, sans-serif';
  if (style === 'sport') c.transform(1,0,-0.16,1,0,0);
  c.textAlign=align;
  c.textBaseline='middle';
  c.letterSpacing=spacing+'px';
  c.fillStyle=color;
  c.fillText(str,0,0);
  c.restore();
}
export function dice(seed) {
  return () => {
    seed = (Math.imul(1664525,seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export function layer(w,h,draw,scale=2) {
  const canvas = document.createElement('canvas');
  canvas.width = w*scale;
  canvas.height = h*scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale,scale);
  ctx.lineJoin = ctx.lineCap = 'round';
  draw(ctx);
  return canvas;
}
