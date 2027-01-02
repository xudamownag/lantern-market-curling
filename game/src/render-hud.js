// HUD and screens: big readable scoreboard, shot call, power/spin meters, title and victory.
import { DIFFICULTIES, MATCH, SHOT_TYPES, TEAMS, VIEW } from './config.js';
import { roundRect } from './render-sheet.js';

export function drawScoreboardHud(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(12,6,32,0.88)'; roundRect(ctx, 86, 8, 1108, 62, 16); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd166'; ctx.font = '900 27px system-ui';
  ctx.fillText(`END ${state.end}/${MATCH.ends}`, 108, 50);
  ctx.fillStyle = '#ff6b5e'; ctx.fillText(`YOU ${state.score.you}`, 292, 50);
  ctx.fillStyle = '#ffffff'; ctx.fillText('—', 452, 50);
  ctx.fillStyle = '#4fe3ff'; ctx.fillText(`${state.score.ai} AI SKIP`, 492, 50);
  ctx.fillStyle = '#ffd166'; ctx.font = '900 24px system-ui';
  ctx.fillText(`HAMMER: ${state.hammer === 'you' ? 'YOU' : 'AI'}`, 730, 50);
  if (state.difficulty) { ctx.font = '900 19px system-ui'; ctx.fillStyle = '#b8f3ff';
    ctx.fillText(DIFFICULTIES[state.difficulty].label, 918, 50); }
  drawStonePips(ctx, state);
  ctx.restore();
}

function drawStonePips(ctx, state) {
  const thrown = { you: 0, ai: 0 };
  state.order.slice(0, state.shotIndex).forEach((team) => thrown[team]++);
  for (const [row, team] of [[0, 'you'], [1, 'ai']]) {
    for (let i = 0; i < MATCH.stonesPerEnd; i++) {
      const x = 1010 + i * 38, y = 26 + row * 26;
      ctx.beginPath(); ctx.arc(x, y, 11, 0, 7);
      ctx.fillStyle = i < thrown[team] ? 'rgba(255,255,255,0.18)' : TEAMS[team].stone; ctx.fill();
      ctx.strokeStyle = TEAMS[team].rim; ctx.lineWidth = 2.5; ctx.stroke();
    }
  }
}

export function drawShotCallBanner(ctx, state) {
  if (!state.banner || state.phase === 'victory') return;
  const aiming = state.phase === 'aim';
  ctx.save(); ctx.textAlign = 'center';
  ctx.font = `900 ${aiming ? 27 : 34}px system-ui`;
  ctx.strokeStyle = '#160b2e'; ctx.lineWidth = 8;
  const x = aiming ? 880 : VIEW.width / 2;
  ctx.strokeText(state.banner, x, 452);
  ctx.fillStyle = '#ffdf6b'; ctx.fillText(state.banner, x, 452);
  ctx.restore();
}

export function drawAimMeters(ctx, state) {
  ctx.save();
  const x = 110, y = 438;
  ctx.fillStyle = 'rgba(12,6,32,0.88)'; roundRect(ctx, x - 14, y - 34, 470, 66, 14); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.textAlign = 'left'; ctx.font = '900 21px system-ui';
  Object.values(SHOT_TYPES).forEach((shot, i) => {
    ctx.fillStyle = state.shotType === shot.id ? '#ffdf6b' : 'rgba(255,255,255,0.55)';
    ctx.fillText(`${shot.key} ${shot.label}`, x + i * 128, y - 8);
  });
  ctx.fillStyle = '#ffffff'; ctx.font = '800 17px system-ui'; ctx.fillText('POWER', x, y + 22);
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; roundRect(ctx, x + 78, y + 8, 210, 16, 8); ctx.fill();
  const grad = ctx.createLinearGradient(x + 78, 0, x + 288, 0);
  grad.addColorStop(0, '#37d67a'); grad.addColorStop(0.65, '#ffd166'); grad.addColorStop(1, '#e63b2e');
  ctx.fillStyle = grad; roundRect(ctx, x + 78, y + 8, 210 * state.power, 16, 8); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.fillText(`SPIN ${state.spin < 0 ? '◀ LEFT' : state.spin > 0 ? 'RIGHT ▶' : 'STRAIGHT'}`, x + 306, y + 22);
  ctx.restore();
}

export function drawTutorialHint(ctx, state) {
  if (!state.tutorial || state.phase !== 'aim') return;
  ctx.save(); ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(12,6,32,0.9)'; roundRect(ctx, 215, 80, 850, 40, 20); ctx.fill();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = '800 20px system-ui';
  ctx.fillText('NEW? AIM · HOLD TO CHARGE · RELEASE TO THROW · HOLD AGAIN TO SWEEP', 640, 107);
  ctx.restore();
}

function drawBigStone(ctx, x, y, r, team) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(6, r * 0.55, r, r * 0.32, 0, 0, 7); ctx.fill();
  const body = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.15, 0, 0, r * 1.05);
  body.addColorStop(0, '#ffffff'); body.addColorStop(0.45, '#c9d6e2'); body.addColorStop(1, '#5d7286');
  ctx.fillStyle = body; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
  ctx.strokeStyle = '#43586c'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = TEAMS[team].stone; ctx.beginPath(); ctx.arc(0, 0, r * 0.66, 0, 7); ctx.fill();
  ctx.strokeStyle = TEAMS[team].rim; ctx.lineWidth = 5; ctx.stroke();
  ctx.rotate(-0.5); ctx.strokeStyle = TEAMS[team].deep; ctx.lineWidth = r * 0.16; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-r * 0.42, 0); ctx.lineTo(r * 0.42, 0); ctx.stroke();
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(r * 0.42, 0, r * 0.13, 0, 7); ctx.fill();
  ctx.restore();
}

export function drawTitleScreen(ctx, state) {
  ctx.save(); ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(10,4,28,0.55)'; ctx.fillRect(0, 70, VIEW.width, 290);
  ctx.font = '900 72px system-ui'; ctx.strokeStyle = '#8f1d12'; ctx.lineWidth = 12;
  ctx.strokeText('LANTERN MARKET', VIEW.width / 2, 148);
  ctx.fillStyle = '#ffd166'; ctx.fillText('LANTERN MARKET', VIEW.width / 2, 148);
  ctx.font = '900 64px system-ui'; ctx.strokeText('CURLING', VIEW.width / 2, 216);
  ctx.fillStyle = '#ffffff'; ctx.fillText('CURLING', VIEW.width / 2, 216);
  ctx.font = '800 25px system-ui'; ctx.fillStyle = '#b8f3ff';
  ctx.fillText('CALL THE SHOT · BEND IT WITH THE BROOM · OUT-SKIP THE AI IN 4 ENDS', VIEW.width / 2, 252);
  drawBigStone(ctx, 118, 392, 74, 'you');
  drawBigStone(ctx, VIEW.width - 118, 392, 74, 'ai');
  ctx.font = '900 24px system-ui'; ctx.textAlign = 'center';
  Object.values(DIFFICULTIES).forEach((d, i) => {
    ctx.fillStyle = state.difficulty === d.id ? '#ffdf6b' : 'rgba(255,255,255,0.6)';
    ctx.fillText(`${d.key} ${d.label}${state.difficulty === d.id ? ' ●' : ''}`, VIEW.width / 2 + (i - 1) * 230, 306);
  });
  ctx.font = '800 19px system-ui'; ctx.fillStyle = '#b8f3ff';
  ctx.fillText('PICK A DIFFICULTY, THEN CLICK OR PRESS ENTER — TOUCH WORKS TOO', VIEW.width / 2, 336);
  if (state.phase === 'title') {
    ctx.font = '900 30px system-ui'; ctx.fillStyle = '#ffdf6b';
    ctx.fillText('CLICK OR PRESS ENTER TO PLAY', VIEW.width / 2, 452);
  }
  ctx.restore();
}

export function drawVictoryScreen(ctx, state) {
  ctx.save(); ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(10,4,28,0.55)'; ctx.fillRect(0, 70, VIEW.width, 300);
  const won = state.score.you > state.score.ai, tied = state.score.you === state.score.ai;
  ctx.font = '900 76px system-ui'; ctx.strokeStyle = '#8f1d12'; ctx.lineWidth = 12;
  const headline = tied ? 'DEAD HEAT!' : won ? 'YOU WIN THE MARKET!' : 'AI SKIP WINS';
  ctx.strokeText(headline, VIEW.width / 2, 190);
  ctx.fillStyle = '#ffd166'; ctx.fillText(headline, VIEW.width / 2, 190);
  ctx.font = '900 44px system-ui'; ctx.fillStyle = '#ffffff';
  ctx.fillText(`FINAL  YOU ${state.score.you} — ${state.score.ai} AI SKIP`, VIEW.width / 2, 256);
  ctx.font = '800 26px system-ui'; ctx.fillStyle = '#b8f3ff';
  ctx.fillText(state.endLog.join('   ·   '), VIEW.width / 2, 306);
  if (state.stats) {
    ctx.font = '800 24px system-ui'; ctx.fillStyle = '#ffffff';
    ctx.fillText(`YOUR MATCH: ${state.stats.shots} SHOTS · ${state.stats.takeouts} TAKEOUTS · ${state.stats.endsWon} ENDS WON · BEST END +${state.stats.bestEnd}`, VIEW.width / 2, 348);
  }
  ctx.font = '900 28px system-ui'; ctx.fillStyle = '#ffdf6b';
  ctx.fillText('PRESS R FOR A REMATCH · 1/2/3 CHANGES DIFFICULTY', VIEW.width / 2, 452);
  ctx.restore();
}
