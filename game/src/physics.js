// Stone physics: sliding friction, spin curl, sweeping that bends the line, and stone collisions.
import { PHYSICS, SHEET, STONE_RADIUS } from './config.js';

export function launchStone(stone, angle, power, spin) {
  const speed = 260 + power * 620;
  stone.vx = Math.cos(angle) * speed;
  stone.vy = Math.sin(angle) * speed;
  stone.spin = spin;
  stone.moving = true;
  stone.trail = [{ x: stone.x, y: stone.y }];
}

export function stepStonePhysics(stone, dt, sweeping) {
  if (!stone.moving) return;
  const speed = Math.hypot(stone.vx, stone.vy);
  if (speed <= PHYSICS.stopSpeed) { stopStone(stone); return; }
  const ux = stone.vx / speed, uy = stone.vy / speed;
  // Curl grows as the stone slows: spin bends the line sideways late in the slide.
  const curlAccel = stone.spin * PHYSICS.curl * (1.6 - Math.min(1, speed / 700));
  stone.vx += -uy * curlAccel * dt;
  stone.vy += ux * curlAccel * dt;
  // Sweeping polishes a lane: less friction, and the swept lane steers the stone.
  const friction = sweeping ? PHYSICS.sweepFriction : PHYSICS.friction;
  const next = Math.max(0, speed - friction * dt);
  const scale = speed > 0 ? next / speed : 0;
  stone.vx *= scale; stone.vy *= scale;
  if (sweeping) { stone.vy += stone.spin * 14 * dt; stone.swept = Math.min(1, (stone.swept || 0) + dt * 1.4); }
  stone.x += stone.vx * dt;
  stone.y += stone.vy * dt;
  stone.angle += stone.spin * dt * 1.8;
  if (stone.trail && (stone.trail.length === 0 || Math.hypot(stone.x - stone.trail[stone.trail.length - 1].x, stone.y - stone.trail[stone.trail.length - 1].y) > 9)) {
    stone.trail.push({ x: stone.x, y: stone.y });
    if (stone.trail.length > 90) stone.trail.shift();
  }
  if (stone.y < SHEET.top + STONE_RADIUS) { stone.y = SHEET.top + STONE_RADIUS; stone.vy = Math.abs(stone.vy) * 0.55; }
  if (stone.y > SHEET.bottom - STONE_RADIUS) { stone.y = SHEET.bottom - STONE_RADIUS; stone.vy = -Math.abs(stone.vy) * 0.55; }
  if (stone.x > SHEET.right - STONE_RADIUS) { stone.x = SHEET.right - STONE_RADIUS; stone.vx = -Math.abs(stone.vx) * 0.4; }
}

export function stopStone(stone) { stone.vx = 0; stone.vy = 0; stone.moving = false; }

export function collideStones(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const dist = Math.hypot(dx, dy), min = STONE_RADIUS * 2;
  if (dist === 0 || dist >= min) return false;
  const nx = dx / dist, ny = dy / dist, overlap = (min - dist) / 2;
  a.x -= nx * overlap; a.y -= ny * overlap;
  b.x += nx * overlap; b.y += ny * overlap;
  const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
  if (rel <= 0) return true;
  const impulse = rel * PHYSICS.restitution;
  a.vx -= impulse * nx; a.vy -= impulse * ny;
  b.vx += impulse * nx; b.vy += impulse * ny;
  a.moving = Math.hypot(a.vx, a.vy) > PHYSICS.stopSpeed;
  b.moving = true;
  b.trail = b.trail && b.trail.length ? b.trail : [{ x: b.x, y: b.y }];
  return true;
}

export function anyStoneMoving(stones) { return stones.some((s) => s.moving); }
