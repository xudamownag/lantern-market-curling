// Rink rendering: ice-blue sheet, red-gold night-market lanterns, house rings, stones, brush trails.
import { HOUSE_RINGS, SHEET, STONE_RADIUS, TEAMS, VIEW } from './config.js';

export function drawNightMarketRink(ctx, state) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, '#160b2e'); sky.addColorStop(0.55, '#2a1052'); sky.addColorStop(1, '#120826');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawLanternStrings(ctx, state.time);
  drawMarketStalls(ctx);
  drawIceSheet(ctx);
  drawHouseRings(ctx);
  drawBrushTrails(ctx, state.stones);
  if (state.aimLine) drawAimLine(ctx, state.aimLine);
  for (const stone of state.stones) drawCurlingStone(ctx, stone);
  if (state.particles) drawSweepParticles(ctx, state.particles);
  if (state.sweepingStone) drawSweepers(ctx, state.sweepingStone, state.time);
}

function drawLanternStrings(ctx, time) {
  for (let row = 0; row < 2; row++) {
    ctx.strokeStyle = 'rgba(255,209,102,0.5)'; ctx.lineWidth = 2; ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 32) {
      const y = 26 + row * 34 + Math.sin(x / 150 + row) * 10;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    for (let i = 0; i < 13; i++) {
      const x = 52 + i * 98 + row * 44, y = 34 + row * 34 + Math.sin(x / 150 + row) * 10;
      const glow = 0.75 + Math.sin(time * 2 + i * 1.7) * 0.25;
      const grad = ctx.createRadialGradient(x, y, 2, x, y, 30);
      grad.addColorStop(0, `rgba(255,214,120,${0.85 * glow})`); grad.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fill();
      ctx.fillStyle = i % 2 ? '#e63b2e' : '#ff9f1c';
      ctx.beginPath(); ctx.ellipse(x, y, 13, 16, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd166'; ctx.fillRect(x - 5, y - 19, 10, 5); ctx.fillRect(x - 5, y + 14, 10, 5);
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y + 19); ctx.lineTo(x, y + 30); ctx.stroke();
    }
  }
}

function drawMarketStalls(ctx) {
  for (const side of [0, 1]) {
    const x = side ? VIEW.width - 74 : 0;
    ctx.fillStyle = '#3d1454'; ctx.fillRect(x, 300, 74, 180);
    ctx.fillStyle = side ? '#0e9bb5' : '#e63b2e';
    ctx.beginPath(); ctx.moveTo(x - 4, 306); ctx.lineTo(x + 37, 262); ctx.lineTo(x + 78, 306); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd166';
    for (let i = 0; i < 4; i++) ctx.fillRect(x + 10 + i * 16, 330 + (i % 2) * 34, 10, 22);
  }
}

function drawIceSheet(ctx) {
  const ice = ctx.createLinearGradient(0, SHEET.top, 0, SHEET.bottom);
  ice.addColorStop(0, '#dff6ff'); ice.addColorStop(0.5, '#a8dcf5'); ice.addColorStop(1, '#7fc4ea');
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  ctx.fillStyle = ice;
  roundRect(ctx, SHEET.left, SHEET.top, SHEET.right - SHEET.left, SHEET.bottom - SHEET.top, 26); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
  roundRect(ctx, SHEET.left, SHEET.top, SHEET.right - SHEET.left, SHEET.bottom - SHEET.top, 26); ctx.stroke();
  // pebbled ice + centre line + hog lines + hack
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 260; i++) {
    const x = SHEET.left + ((i * 173) % (SHEET.right - SHEET.left));
    const y = SHEET.top + ((i * 97) % (SHEET.bottom - SHEET.top));
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.strokeStyle = 'rgba(20,90,140,0.55)'; ctx.lineWidth = 3; ctx.setLineDash([14, 10]);
  ctx.beginPath(); ctx.moveTo(SHEET.left + 16, SHEET.houseY); ctx.lineTo(SHEET.right - 16, SHEET.houseY); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = '#e63b2e'; ctx.lineWidth = 6;
  for (const x of [SHEET.hackX + 210, SHEET.houseX - 150]) {
    ctx.beginPath(); ctx.moveTo(x, SHEET.top + 8); ctx.lineTo(x, SHEET.bottom - 8); ctx.stroke();
  }
  ctx.fillStyle = '#26324a'; roundRect(ctx, SHEET.hackX - 26, SHEET.houseY - 9, 34, 18, 5); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 15px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('HACK', SHEET.hackX - 9, SHEET.houseY - 18);
}

function drawHouseRings(ctx) {
  const colours = ['#2456c8', '#ffffff', '#e63b2e', '#ffffff'];
  HOUSE_RINGS.forEach((radius, i) => {
    ctx.fillStyle = colours[i]; ctx.beginPath(); ctx.arc(SHEET.houseX, SHEET.houseY, radius, 0, 7); ctx.fill();
  });
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(SHEET.houseX, SHEET.houseY, 7, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(20,50,90,0.7)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(SHEET.houseX, SHEET.top + 10); ctx.lineTo(SHEET.houseX, SHEET.bottom - 10); ctx.stroke();
}

function drawBrushTrails(ctx, stones) {
  for (const stone of stones) {
    if (!stone.trail || stone.trail.length < 2) continue;
    ctx.save();
    ctx.strokeStyle = stone.team === 'you' ? 'rgba(255,159,28,0.85)' : 'rgba(20,200,230,0.8)';
    ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(255,209,102,0.9)'; ctx.shadowBlur = stone.swept ? 16 : 4;
    ctx.beginPath();
    stone.trail.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
  }
}

function drawAimLine(ctx, points) {
  ctx.save();
  points.forEach((p, i) => {
    ctx.fillStyle = '#e63b2e'; ctx.beginPath(); ctx.arc(p.x, p.y, i % 3 === 0 ? 8 : 5.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(p.x, p.y, i % 3 === 0 ? 4 : 2.6, 0, 7); ctx.fill();
  });
  const last = points[points.length - 1];
  if (last) {
    // Ghost stone: where the preview says this throw comes to rest.
    ctx.globalAlpha = 0.45; drawCurlingStone(ctx, { team: 'you', x: last.x, y: last.y, angle: 0.6 });
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#8f1d12'; ctx.font = '900 17px system-ui'; ctx.textAlign = 'center';
    ctx.fillText('PREVIEW', last.x, last.y - 34);
    ctx.strokeStyle = '#e63b2e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(last.x, last.y, 24, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(last.x - 32, last.y); ctx.lineTo(last.x + 32, last.y);
    ctx.moveTo(last.x, last.y - 32); ctx.lineTo(last.x, last.y + 32); ctx.stroke();
  }
  ctx.restore();
}

export function drawCurlingStone(ctx, stone) {
  const team = TEAMS[stone.team];
  ctx.save(); ctx.translate(stone.x, stone.y);
  ctx.fillStyle = 'rgba(10,40,70,0.35)'; ctx.beginPath(); ctx.ellipse(4, 8, STONE_RADIUS, 9, 0, 0, 7); ctx.fill();
  const body = ctx.createRadialGradient(-6, -7, 3, 0, 0, STONE_RADIUS + 3);
  body.addColorStop(0, '#ffffff'); body.addColorStop(0.45, '#c9d6e2'); body.addColorStop(1, '#6d8296');
  ctx.fillStyle = body; ctx.beginPath(); ctx.arc(0, 0, STONE_RADIUS, 0, 7); ctx.fill();
  ctx.strokeStyle = '#43586c'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = team.stone; ctx.beginPath(); ctx.arc(0, 0, 11.5, 0, 7); ctx.fill();
  ctx.strokeStyle = team.rim; ctx.lineWidth = 3; ctx.stroke();
  ctx.rotate(stone.angle || 0);
  ctx.strokeStyle = team.deep; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.stroke();
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(8, 0, 3.6, 0, 7); ctx.fill();
  ctx.restore();
}

function drawSweepers(ctx, stone, time) {
  for (const side of [-1, 1]) {
    const x = stone.x + 40, y = stone.y + side * 40, bob = Math.sin(time * 14 + side) * 4;
    ctx.save(); ctx.translate(x, y + bob); ctx.scale(1.45, 1.45);
    ctx.fillStyle = '#26324a'; ctx.beginPath(); ctx.arc(0, -12, 8, 0, 7); ctx.fill(); // head
    ctx.fillStyle = side < 0 ? '#e63b2e' : '#ff9f1c'; roundRect(ctx, -8, -5, 16, 22, 6); ctx.fill(); // jacket
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(4, 8); ctx.lineTo(-22, 24 + side * 4); ctx.stroke(); // broom handle
    ctx.fillStyle = '#ffd166'; ctx.fillRect(-32, 20 + side * 4, 18, 8); // brush head on the ice
    ctx.restore();
  }
  ctx.fillStyle = '#ffffff'; ctx.font = '900 22px system-ui'; ctx.textAlign = 'center';
  ctx.strokeStyle = '#8f1d12'; ctx.lineWidth = 5;
  ctx.strokeText('SWEEP! SWEEP!', stone.x + 40, stone.y - 58);
  ctx.fillText('SWEEP! SWEEP!', stone.x + 40, stone.y - 58);
}

function drawSweepParticles(ctx, particles) {
  for (const p of particles) {
    ctx.save(); ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.gold ? '#ffd166' : '#ffffff';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.restore();
  }
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
