import { button, distance, R, HOUSE, TEE, HOG, inPlay } from './ice-physics.js';

export const ENDS = 4, STONES = 6;
export const teams = ['Foxes', 'Bears'];
export const fromPin = rock => distance(rock,button);
export const bitesHouse = rock => fromPin(rock) <= HOUSE + R;

export function finishEnd(history, rocks, hammer) {
  const result = measureHouse(rocks);
  const rows = [...history, result.score];
  const totals = rows.reduce((sum,row) => [sum[0]+row[0],sum[1]+row[1]], [0,0]);
  const nextHammer = result.team === undefined ? hammer : 1 - result.team;
  const final = rows.length >= ENDS && totals[0] !== totals[1];
  return { ...result, totals, rows, nextHammer, final };
}

export function measureHouse(rocks) {
  const sorted = rocks.filter(s => !s.out && bitesHouse(s)).sort((a,b) => fromPin(a)-fromPin(b));
  const team = sorted[0]?.team;
  const rival = sorted.find(s => s.team !== team);
  const cutoff = rival ? fromPin(rival) : Infinity;
  const counting = sorted.filter(s => fromPin(s) < cutoff - 0.001);
  const score = [0,0];
  if (counting.length) score[team] = counting.length;
  return { team: counting[0]?.team, counting, score };
}

export function settleShot(before, field, turn, side) {
  const after = inPlay(field);
  // Four-stone free guard zone. A displaced but still live guard is legal.
  const foul = turn < 4 && before.some((rock,i) =>
    rock.team !== side && rock.x > HOG && rock.x < TEE && !bitesHouse(rock) && !after.includes(field[i]));
  return { rocks: foul ? before : after, foul };
}
