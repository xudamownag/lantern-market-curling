// The AI skip: reads the house, picks draw / guard / takeout, and simulates its line.
import { SHEET, clamp } from './config.js';
import { closestStone, stoneDistanceToButton, stonesInHouse } from './scoring.js';

export function planAiShot(state) {
  const mine = state.stones.filter((s) => s.team === 'ai');
  const theirs = state.stones.filter((s) => s.team === 'you');
  const shot = closestStone(state.stones);
  const lastStone = state.shotIndex === state.order.length - 1;
  if (shot && shot.team === 'you' && stoneDistanceToButton(shot) < 58) {
    return aimAt(shot.x, shot.y, 0.94, 'takeout', 'AI SKIP calls TAKEOUT', state);
  }
  if (shot && shot.team === 'ai' && !lastStone && stonesInHouse(state.stones).length >= 2) {
    return aimAt(SHEET.houseX - 150, SHEET.houseY + (mine.length % 2 ? 34 : -34), 0.5, 'guard', 'AI SKIP calls GUARD', state);
  }
  if (theirs.length && !shot) return aimAt(SHEET.houseX - 8, SHEET.houseY, 0.64, 'draw', 'AI SKIP calls DRAW', state);
  return aimAt(SHEET.houseX + (lastStone ? 0 : 16), SHEET.houseY + (lastStone ? 0 : -14), lastStone ? 0.66 : 0.62, 'draw',
    lastStone ? 'AI SKIP · HAMMER DRAW' : 'AI SKIP calls DRAW', state);
}

function aimAt(tx, ty, power, type, call, state) {
  const angle = Math.atan2(ty - SHEET.houseY, tx - SHEET.hackX);
  // Small deterministic wobble so the AI is strong but beatable; no runtime randomness.
  const wobble = Math.sin(tx * 0.013 + ty * 0.017 + (state ? state.shotIndex * 1.37 + state.end : 0)) * 0.006 * (state && state.aiError ? state.aiError : 1);
  return { angle: angle + wobble, power: clamp(power, 0.3, 1), spin: tx > SHEET.houseX ? -0.7 : 0.7, type, call };
}

export function simulateAiLine(plan) {
  const points = [];
  let x = SHEET.hackX, y = SHEET.houseY;
  const speed = 260 + plan.power * 620;
  let vx = Math.cos(plan.angle) * speed, vy = Math.sin(plan.angle) * speed;
  for (let i = 0; i < 90; i++) {
    const dt = 1 / 30, sp = Math.hypot(vx, vy);
    if (sp < 8) break;
    vx += (-vy / sp) * plan.spin * 22 * dt;
    vy += (vx / sp) * plan.spin * 22 * dt;
    const scale = Math.max(0, sp - 235 * dt) / sp;
    vx *= scale; vy *= scale; x += vx * dt; y += vy * dt;
    if (i % 3 === 0) points.push({ x, y });
  }
  return points;
}
