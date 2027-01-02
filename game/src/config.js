// Lantern Market Curling: rink geometry, teams, match shape and shot presets.
export const VIEW = { width: 1280, height: 480 };
export const SHEET = { left: 86, right: 1194, top: 104, bottom: 424, hackX: 176, houseX: 1028, houseY: 264 };
export const HOUSE_RINGS = [92, 66, 42, 18];
export const STONE_RADIUS = 17;
export const MATCH = { ends: 4, stonesPerEnd: 4 };
export const TEAMS = {
  you: { id: 'you', name: 'YOU · LANTERN', short: 'YOU', stone: '#e63b2e', rim: '#ffd166', deep: '#8f1d12' },
  ai: { id: 'ai', name: 'AI SKIP · JADE', short: 'AI', stone: '#0e9bb5', rim: '#b8f3ff', deep: '#075a6b' },
};
export const SHOT_TYPES = {
  draw: { id: 'draw', label: 'DRAW', key: '1', power: 0.62, blurb: 'slide into the house' },
  guard: { id: 'guard', label: 'GUARD', key: '2', power: 0.48, blurb: 'stop in front, protect' },
  takeout: { id: 'takeout', label: 'TAKEOUT', key: '3', power: 0.92, blurb: 'smash their stone out' },
};
export const DIFFICULTIES = {
  casual: { id: 'casual', label: 'CASUAL', key: '1', aiError: 2.6, blurb: 'AI wobbles, learn the ice' },
  club: { id: 'club', label: 'CLUB', key: '2', aiError: 1.4, blurb: 'a fair night-market match' },
  master: { id: 'master', label: 'MASTER', key: '3', aiError: 0.45, blurb: 'the Skip rarely misses' },
};
export const PHYSICS = { friction: 235, sweepFriction: 145, curl: 30, restitution: 0.92, stopSpeed: 9 };
export function otherTeam(team) { return team === 'you' ? 'ai' : 'you'; }
export function clamp(value, low, high) { return Math.max(low, Math.min(high, value)); }
export function distance(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }
