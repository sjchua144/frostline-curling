// Distances are in rink pixels. Physics never depends on the display frame rate.
export const R = 24, TEE = 952, MID = 390, HOUSE = 184;
export const HOG = 508, HACK = 94, TOP = 166, BOTTOM = 614;
export const STEP = 1 / 120;
const drag = 103, turnRate = 0.13;
export const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
export const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
export const button = { x: TEE, y: MID };

export function deliver(plan, team) {
  const speed = Math.sqrt(2 * drag * plan.range);
  return {
    x: HACK, y: MID, vx: speed * Math.cos(plan.angle), vy: speed * Math.sin(plan.angle),
    team, spin: plan.spin, rotation: -0.65, touched: false, out: false
  };
}

function slide(stone, sweeping, dt) {
  const speed = Math.hypot(stone.vx, stone.vy);
  if (speed < 0.001) return;
  const deceleration = drag * (sweeping ? 0.73 : 1);
  const time = Math.min(dt, speed / deceleration);
  const arc = stone.spin * turnRate * (sweeping ? 0.23 : 1) * time;
  const heading = Math.atan2(stone.vy, stone.vx);
  const after = Math.max(0, speed - deceleration * time);
  const travel = (after + speed) * time / 2;
  stone.x += travel * Math.cos(heading + arc / 2);
  stone.y += travel * Math.sin(heading + arc / 2);
  stone.vx = after * Math.cos(heading + arc);
  stone.vy = after * Math.sin(heading + arc);
  stone.rotation += stone.spin * time * Math.min(speed / 80, 2.9);
}

function impact(a, b, onHit) {
  const d = distance(a,b);
  if (d >= 2 * R || d < 1e-8) return;
  const x = (b.x - a.x) / d, y = (b.y - a.y) / d;
  const overlap = R - d / 2;
  a.x -= x * overlap;
  a.y -= y * overlap;
  b.x += x * overlap;
  b.y += y * overlap;
  const closing = (a.vx - b.vx) * x + (a.vy - b.vy) * y;
  if (closing <= 0) return;
  const impulse = (1 + 0.94) * closing / 2;
  a.vx -= impulse * x;
  a.vy -= impulse * y;
  b.vx += impulse * x;
  b.vy += impulse * y;
  a.touched = b.touched = true;
  onHit?.((a.x + b.x) / 2, (a.y + b.y) / 2, closing);
}

export function advance(rocks, sweep, onHit, dt = STEP) {
  for (const rock of rocks) {
    if (!rock.out) slide(rock, rock === sweep, dt);
  }
  for (let i = 0; i < rocks.length; i++) {
    const a = rocks[i];
    if (a.out) continue;
    for (let j = i + 1; j < rocks.length; j++) {
      if (!rocks[j].out) impact(a, rocks[j], onHit);
    }
  }
  for (const rock of rocks) {
    if (rock.y - R <= TOP || rock.y + R >= BOTTOM || rock.x - R > TEE + HOUSE || rock.x < R) {
      rock.out = true;
    }
  }
  return rocks.some(s => !s.out && Math.hypot(s.vx,s.vy) > 0.001);
}

export function inPlay(rocks) {
  const thrown = rocks.at(-1);
  return rocks.filter(s => !s.out && (s.x - R >= HOG || (s===thrown && s.touched)));
}

// Integrate an unimpeded shot along +x, then rotate its chord onto the target.
export function drawTo(point, spin) {
  const dx = point.x - HACK, dy = point.y - MID;
  const length = Math.hypot(dx,dy);
  let range = length, angle = 0;
  for (let n = 0; n < 2; n++) {
    const test = deliver({ range, angle: 0, spin }, 0);
    while (Math.hypot(test.vx,test.vy) > 0.001) slide(test,false,1/60);
    angle = Math.atan2(dy,dx) - Math.atan2(test.y - MID,test.x - HACK);
    range += length - Math.hypot(test.y - MID,test.x - HACK);
  }
  return { range, angle, spin };
}

// A hit carries extra weight through the contact point. Refine the launch
// angle against the crossing of the target's x coordinate, before collision.
export function takeOut(point, spin, range = 1280) {
  const shot = { spin, range, angle: Math.atan2(point.y - MID,point.x - HACK) };
  for (let n = 0; n < 3; ++n) {
    const rock = deliver(shot,0);
    while (rock.x < point.x && rock.vx > 0.01) slide(rock,false,STEP);
    shot.angle += (point.y - rock.y) / Math.max(300,point.x - HACK);
  }
  return shot;
}

export function predict(rocks, plan, team, trace = true) {
  const field = rocks.map(rock => ({ ...rock }));
  const shooter = deliver(plan,team);
  const path = [{ x: HACK, y: MID }], deflections = [];
  field.push(shooter);
  let firstContact = null;
  const hit = (x,y) => { firstContact ??= { x,y }; };
  for (let i = 0; i < 1000; i++) {
    const moving = advance(field,null,hit);
    if (trace && (i % 4 === 0 || !moving)) {
      if (!shooter.out) path.push({ x: shooter.x, y: shooter.y });
      for (let j = 0; j < rocks.length; j++) {
        const s = field[j];
        if (!s.touched || s.out || distance(s,rocks[j]) < 0.1) continue;
        (deflections[j] ??= [rocks[j]]).push({x:s.x, y:s.y});
      }
    }
    if (!moving) break;
  }
  return { field, shooter, path, firstContact, deflections };
}
