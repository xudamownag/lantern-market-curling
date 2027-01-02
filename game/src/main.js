// Lantern Market Curling: match state machine, keyboard+mouse play, AI turns, screenshot scenes.
import { DIFFICULTIES, MATCH, SHEET, SHOT_TYPES, VIEW, clamp } from './config.js';
import { anyStoneMoving, collideStones, launchStone, stepStonePhysics } from './physics.js';
import { nextHammerTeam, scoreEnd, shotOrderForEnd } from './scoring.js';
import { planAiShot, simulateAiLine } from './ai-skip.js';
import { drawNightMarketRink } from './render-sheet.js';
import { drawAimMeters, drawScoreboardHud, drawShotCallBanner, drawTitleScreen, drawTutorialHint, drawVictoryScreen } from './render-hud.js';
import { playCollisionClack, playEndBell, playLaunchSound, playSweepSwish, playVictoryFanfare } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);

const state = {
  phase: 'title', time: 0, end: 1, hammer: 'you', order: shotOrderForEnd('you', MATCH.stonesPerEnd),
  shotIndex: 0, stones: [], score: { you: 0, ai: 0 }, endLog: [],
  aimAngle: -0.02, power: 0.62, spin: 0.8, shotType: 'draw', charging: false, chargeDir: 1,
  sweeping: false, sweepingStone: null, aimLine: null, banner: '', bannerUntil: 0, aiTimer: 0, settleTimer: 0,
  difficulty: 'club', aiError: DIFFICULTIES.club.aiError, tutorial: true, particles: [],
  stats: { shots: 0, takeouts: 0, endsWon: 0, bestEnd: 0 },
};
let mouse = { x: SHEET.houseX, y: SHEET.houseY, down: false };

function currentTeam() { return state.order[state.shotIndex]; }
function setBanner(text, seconds = 2.4) { state.banner = text; state.bannerUntil = state.time + seconds; status.textContent = text; }
function freshStone(team) {
  return { team, x: SHEET.hackX, y: SHEET.houseY, vx: 0, vy: 0, spin: 0, angle: 0, moving: false, trail: [], swept: 0 };
}
function startMatch() {
  state.end = 1; state.hammer = 'you'; state.score = { you: 0, ai: 0 }; state.endLog = [];
  state.stats = { shots: 0, takeouts: 0, endsWon: 0, bestEnd: 0 }; state.particles = [];
  startEnd();
}
function startEnd() {
  state.stones = []; state.shotIndex = 0;
  state.order = shotOrderForEnd(state.hammer, MATCH.stonesPerEnd);
  beginTurn();
}
function beginTurn() {
  state.phase = 'aim'; state.charging = false; state.sweeping = false; state.sweepingStone = null;
  const team = currentTeam();
  const stone = freshStone(team); state.stones.push(stone); state.liveStone = stone;
  if (team === 'ai') {
    const plan = planAiShot(state);
    state.aiPlan = plan; state.aimAngle = plan.angle; state.power = plan.power; state.spin = plan.spin;
    state.shotType = plan.type; state.aimLine = simulateAiLine(plan); state.aiTimer = 1.15;
    setBanner(plan.call, 2.2);
  } else {
    state.shotType = 'draw'; state.power = SHOT_TYPES.draw.power; state.spin = 0.8; state.aimAngle = -0.02;
    updateAimLine();
    setBanner(state.shotIndex === state.order.length - 1 ? 'YOUR HAMMER — LAST STONE!' : 'YOUR SHOT — AIM WITH MOUSE', 2.2);
  }
}
function updateAimLine() {
  state.aimLine = simulateAiLine({ angle: state.aimAngle, power: state.power, spin: state.spin })
    .filter((p) => p.x < SHEET.houseX + 90);
}
function throwLiveStone() {
  const stone = state.liveStone; if (!stone || state.phase !== 'aim') return;
  launchStone(stone, state.aimAngle, state.power, state.spin);
  if (currentTeam() === 'you') { state.stats.shots++; state.tutorial = false; }
  state.phase = 'sliding'; state.aimLine = null; state.charging = false;
  setBanner(`${SHOT_TYPES[state.shotType].label}! ${currentTeam() === 'you' ? 'HOLD SPACE / MOUSE TO SWEEP' : 'AI STONE AWAY'}`, 2.6);
  playLaunchSound();
}
function finishShot() {
  state.sweeping = false; state.sweepingStone = null;
  state.shotIndex++;
  if (state.shotIndex < state.order.length) { beginTurn(); return; }
  const result = scoreEnd(state.stones);
  if (result.team) state.score[result.team] += result.points;
  if (result.team === 'you') { state.stats.endsWon++; state.stats.bestEnd = Math.max(state.stats.bestEnd, result.points); }
  state.endLog.push(`END ${state.end}: ${result.label}`);
  state.hammer = nextHammerTeam(state.hammer, result);
  playEndBell();
  if (state.end >= MATCH.ends) {
    state.phase = 'victory'; setBanner('MATCH COMPLETE', 4); playVictoryFanfare(); return;
  }
  state.phase = 'endbreak'; state.settleTimer = 2.6;
  setBanner(`END ${state.end} — ${result.label} · HAMMER ${state.hammer === 'you' ? 'YOU' : 'AI'}`, 2.6);
}
function stepGame(dt) {
  state.time += dt;
  for (const pt of state.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt * 1.6; }
  state.particles = state.particles.filter((pt) => pt.life > 0);
  if (state.banner && state.time > state.bannerUntil && state.phase !== 'victory') state.banner = '';
  if (state.phase === 'aim' && currentTeam() === 'ai') {
    state.aiTimer -= dt; if (state.aiTimer <= 0) throwLiveStone();
  }
  if (state.phase === 'aim' && state.charging) {
    state.power += state.chargeDir * dt * 0.85;
    if (state.power >= 1) { state.power = 1; state.chargeDir = -1; }
    if (state.power <= 0.25) { state.power = 0.25; state.chargeDir = 1; }
    updateAimLine();
  }
  if (state.phase === 'sliding') {
    const live = state.liveStone;
    state.sweepingStone = state.sweeping && live.moving ? live : null;
    if (state.sweepingStone && Math.floor(state.time * 6) !== Math.floor((state.time - dt) * 6)) playSweepSwish();
    if (state.sweepingStone) for (let i = 0; i < 3; i++) {
      const a = state.time * 37 + i * 2.1;
      state.particles.push({ x: live.x + 34 + Math.sin(a) * 26, y: live.y + Math.cos(a * 1.3) * 34,
        vx: -60 - (i * 23 % 50), vy: Math.sin(a) * 40, r: 2.5 + (i % 3), life: 0.9, gold: i === 0 });
    }
    for (const stone of state.stones) stepStonePhysics(stone, dt, state.sweeping && stone === live);
    for (let i = 0; i < state.stones.length; i++) for (let j = i + 1; j < state.stones.length; j++) {
      const before = Math.hypot(state.stones[i].vx, state.stones[i].vy);
      if (collideStones(state.stones[i], state.stones[j]) && before > 120) {
        playCollisionClack(clamp(before / 800, 0, 1));
        if (before > 420) { setBanner('TAKEOUT! STONE SMASHED AWAY', 1.8);
          if (currentTeam() === 'you') state.stats.takeouts++; }
      }
    }
    // Stones knocked out of the sheet are removed, as in real curling.
    state.stones = state.stones.filter((s) => s === live || (s.x > SHEET.left + 30 && s.x < SHEET.right - 6));
    if (!anyStoneMoving(state.stones)) { state.settleTimer += dt; if (state.settleTimer > 0.55) { state.settleTimer = 0; finishShot(); } }
    else state.settleTimer = 0;
  }
  if (state.phase === 'endbreak') {
    state.settleTimer -= dt;
    if (state.settleTimer <= 0) { state.end++; startEnd(); }
  }
}
function drawGame() {
  ctx.setTransform(canvas.width / VIEW.width, 0, 0, canvas.height / VIEW.height, 0, 0);
  drawNightMarketRink(ctx, state);
  drawScoreboardHud(ctx, state);
  drawTutorialHint(ctx, state);
  if (state.phase === 'title') drawTitleScreen(ctx, state);
  if (state.phase === 'victory') drawVictoryScreen(ctx, state);
  if (state.phase === 'aim' && currentTeam() === 'you') drawAimMeters(ctx, state);
  drawShotCallBanner(ctx, state);
}
function resizeCanvas() {
  const scale = Math.min(innerWidth / VIEW.width, innerHeight / VIEW.height);
  canvas.width = Math.round(VIEW.width * scale); canvas.height = Math.round(VIEW.height * scale);
}
addEventListener('resize', resizeCanvas); resizeCanvas();

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return { x: (event.clientX - rect.left) / rect.width * VIEW.width, y: (event.clientY - rect.top) / rect.height * VIEW.height };
}
canvas.addEventListener('pointermove', (event) => {
  mouse = { ...canvasPoint(event), down: mouse.down };
  if (state.phase === 'aim' && currentTeam() === 'you' && !state.charging) {
    state.aimAngle = clamp(Math.atan2(mouse.y - SHEET.houseY, mouse.x - SHEET.hackX), -0.24, 0.24);
    updateAimLine();
  }
});
canvas.addEventListener('pointerdown', (event) => {
  mouse = { ...canvasPoint(event), down: true };
  if (state.phase === 'aim' && currentTeam() === 'you' && !state.charging)
    state.aimAngle = clamp(Math.atan2(mouse.y - SHEET.houseY, mouse.x - SHEET.hackX), -0.24, 0.24);
  if (state.phase === 'title') { startMatch(); return; }
  if (state.phase === 'aim' && currentTeam() === 'you') { state.charging = true; state.chargeDir = 1; }
  if (state.phase === 'sliding') state.sweeping = true;
});
addEventListener('pointerup', () => {
  mouse.down = false;
  if (state.phase === 'aim' && state.charging && currentTeam() === 'you') throwLiveStone();
  state.sweeping = false;
});
addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if ((state.phase === 'title' || state.phase === 'victory') && DIFFICULTIES[key === '1' ? 'casual' : key === '2' ? 'club' : key === '3' ? 'master' : '']) {
    const d = Object.values(DIFFICULTIES).find((x) => x.key === key);
    state.difficulty = d.id; state.aiError = d.aiError; setBanner(`${d.label} — ${d.blurb.toUpperCase()}`, 2); return;
  }
  if (state.phase === 'title' && (key === 'enter' || key === ' ')) { startMatch(); return; }
  if (key === 'r' && state.phase === 'victory') { startMatch(); return; }
  if (state.phase === 'aim' && currentTeam() === 'you') {
    if (key === '1' || key === '2' || key === '3') {
      const shot = Object.values(SHOT_TYPES).find((s) => s.key === key);
      state.shotType = shot.id; state.power = shot.power; setBanner(`${shot.label} — ${shot.blurb.toUpperCase()}`, 1.6); updateAimLine();
    }
    if (key === 'arrowup' || key === 'w') { state.aimAngle = clamp(state.aimAngle - 0.008, -0.24, 0.24); updateAimLine(); }
    if (key === 'arrowdown' || key === 's') { state.aimAngle = clamp(state.aimAngle + 0.008, -0.24, 0.24); updateAimLine(); }
    if (key === 'q' || key === 'a') { state.spin = -0.9; updateAimLine(); }
    if (key === 'e' || key === 'd') { state.spin = 0.9; updateAimLine(); }
    if (key === ' ' && !event.repeat) { state.charging = true; state.chargeDir = 1; event.preventDefault(); }
  }
  if (state.phase === 'sliding' && key === ' ') { state.sweeping = true; event.preventDefault(); }
});
addEventListener('keyup', (event) => {
  if (event.key === ' ') {
    if (state.phase === 'aim' && state.charging && currentTeam() === 'you') throwLiveStone();
    state.sweeping = false;
  }
});

// Deterministic screenshot scenes (?shot=title|aim|sweep|final): real game state, frozen for the camera.
function placeStone(team, x, y, trailFrom) {
  const stone = { team, x, y, vx: 0, vy: 0, spin: 0.8, angle: x * 0.01, moving: false, trail: [], swept: 0.8 };
  if (trailFrom) for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    stone.trail.push({ x: trailFrom.x + (x - trailFrom.x) * t, y: trailFrom.y + (y - trailFrom.y) * t + Math.sin(t * 3.1) * 16 });
  }
  state.stones.push(stone); return stone;
}
function setupScreenshotScene(name) {
  state.time = 3.2; state.end = 3; state.hammer = 'you'; state.score = { you: 3, ai: 2 };
  state.difficulty = 'club'; state.tutorial = name === 'aim';
  state.stats = { shots: 14, takeouts: 3, endsWon: 3, bestEnd: 3 }; state.particles = [];
  state.order = shotOrderForEnd('you', MATCH.stonesPerEnd); state.shotIndex = 5;
  state.stones = [];
  placeStone('ai', SHEET.houseX + 34, SHEET.houseY - 40, { x: SHEET.hackX, y: SHEET.houseY });
  placeStone('you', SHEET.houseX - 20, SHEET.houseY + 26, { x: SHEET.hackX, y: SHEET.houseY });
  placeStone('ai', SHEET.houseX - 148, SHEET.houseY - 64, null); // guard stone
  placeStone('you', SHEET.houseX + 58, SHEET.houseY + 52, null);
  if (name === 'title') {
    state.phase = 'title'; state.shotIndex = 0;
    placeStone('you', SHEET.hackX, SHEET.houseY, null);
    setBanner('', 99); state.banner = '';
  } else if (name === 'aim') {
    state.phase = 'aim'; state.shotType = 'takeout'; state.power = 0.88; state.spin = 0.9;
    state.liveStone = placeStone('you', SHEET.hackX, SHEET.houseY, null);
    state.aimAngle = Math.atan2(-40, SHEET.houseX + 34 - SHEET.hackX);
    updateAimLine(); setBanner('TAKEOUT — RELEASE!', 99);
  } else if (name === 'sweep') {
    state.phase = 'sliding'; state.shotIndex = 6;
    const live = placeStone('you', SHEET.houseX - 210, SHEET.houseY - 18, { x: SHEET.hackX, y: SHEET.houseY });
    live.moving = true; state.liveStone = live; state.sweeping = true; state.sweepingStone = live;
    for (let i = 0; i < 42; i++) state.particles.push({ x: live.x + 10 + (i * 37 % 90), y: live.y - 44 + (i * 53 % 88),
      vx: 0, vy: 0, r: 2.5 + (i % 3), life: 0.45 + (i % 5) * 0.12, gold: i % 4 === 0 });
    setBanner('SWEEPING BENDS THE LINE — BRUSH TRAIL GLOWS', 99);
  } else if (name === 'final') {
    state.phase = 'victory'; state.end = 4; state.score = { you: 6, ai: 4 }; state.shotIndex = 8;
    state.endLog = ['END 1: YOU +2', 'END 2: AI SKIP +2', 'END 3: YOU +1', 'END 4: YOU +3'];
    placeStone('you', SHEET.houseX - 6, SHEET.houseY + 4, { x: SHEET.hackX, y: SHEET.houseY });
    setBanner('HAMMER DRAW WINS THE END', 99);
  }
  drawGame();
}

const shotScene = params.get('shot');
if (shotScene) setupScreenshotScene(shotScene);
else {
  let last = performance.now();
  const frame = (now) => {
    stepGame(Math.min(0.033, (now - last) / 1000)); last = now; drawGame();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
