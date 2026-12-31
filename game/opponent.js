import { TEE, MID, R, drawTo, takeOut, predict } from './ice-physics.js';
import { STONES, fromPin, measureHouse, settleShot, bitesHouse } from './scoring.js';

// Find both rotations for each lane. Early guards can hide a later draw.
function shotChoices(rocks, turn) {
  const shots = [];
  for (const spin of [-1,1]) {
    for (const [dx,dy] of [[0,0],[-28,54],[-28,-54],[-66,0],[24,-22],[24,22],[-54,-98],[-54,98]]) {
      shots.push({ ...drawTo({x:TEE+dx,y:MID+dy},spin), kind:'Draw' });
    }
    for (const y of [-84,0,84]) {
      shots.push({ ...drawTo({x:670,y:MID+y},spin), kind:'Guard' });
    }
    for (const rock of rocks) {
      if (rock.team === 0 && (bitesHouse(rock) || turn >= 4)) {
        for (const edge of [-13,0,13]) {
          shots.push({ ...takeOut({x:rock.x, y:rock.y + edge},spin), kind:'Takeout' });
        }
      }
      if (rock.x < TEE - 35) {
        shots.push({ ...takeOut(rock,spin,rock.x - 5), kind:'Raise' });
      }
    }
  }
  return shots;
}

function positionValue(rocks, turn) {
  const {score} = measureHouse(rocks);
  const net = score[1] - score[0];
  if (turn === STONES * 2 - 1) return net * 12;
  let worth = net * 2.2;
  for (const rock of rocks) {
    const side = rock.team === 1 ? 1 : -1;
    if (bitesHouse(rock)) {
      worth += side * (2.7 - fromPin(rock) / 100);
      const covered = rocks.some(g => g.x < rock.x - 2 * R && Math.abs(g.y - rock.y) < 42);
      if (covered) worth += side * 1.45;
    } else if (rock.x < TEE && Math.abs(rock.y - MID) < 110) {
      worth += side * (turn < 6 ? 0.9 : 0.2);
    }
  }
  return worth;
}

export function planOpponent(rocks, turn, level, hammer) {
  const candidates = shotChoices(rocks,turn);
  const last = turn === 2 * STONES - 1;
  let best, high = -Infinity;
  const openWithGuard = turn < 2 && Math.random() < (hammer === 1 ? 0.32 : 0.65);
  for (const shot of candidates) {
    const {field,shooter} = predict(rocks,shot,1,false);
    const outcome = settleShot(rocks,field,turn,1);
    if (outcome.foul) continue;
    let value = positionValue(outcome.rocks,turn);
    if (openWithGuard && shot.kind === 'Guard' && !shooter.touched) value += 12;
    if (last && !shooter.out) value -= fromPin(shooter) / 170;
    if (shot.kind === 'Draw' && !shooter.touched) value += 0.28;
    value += Math.random() * [5.8,2.1,0.65][level];
    if (value > high) { best = shot; high = value; }
  }
  const plan = best || candidates[0];
  // Delivery error is applied AFTER planning. A narrow gap remains a risk.
  const intended = plan.range;
  const error = [84,41,14][level];
  plan.angle += (Math.random() + Math.random() - 1) * error / 880;
  plan.range += (Math.random() + Math.random() - 1) * error * 1.6;
  if(level>0 && plan.kind==='Draw' && intended-plan.range>6) {
    plan.brushFor=Math.min(.66,(intended-plan.range)/78);
  }
  return plan;
}
