// End scoring: closest stone wins the end, hammer passes to the team that did not score.
import { HOUSE_RINGS, SHEET, distance, otherTeam } from './config.js';

export function stoneDistanceToButton(stone) { return distance(stone.x, stone.y, SHEET.houseX, SHEET.houseY); }
export function stonesInHouse(stones) { return stones.filter((s) => stoneDistanceToButton(s) <= HOUSE_RINGS[0] + 14); }
export function closestStone(stones) {
  const inHouse = stonesInHouse(stones).sort((a, b) => stoneDistanceToButton(a) - stoneDistanceToButton(b));
  return inHouse[0] || null;
}
export function scoreEnd(stones) {
  const ranked = stonesInHouse(stones).sort((a, b) => stoneDistanceToButton(a) - stoneDistanceToButton(b));
  if (!ranked.length) return { team: null, points: 0, label: 'BLANK END' };
  const winner = ranked[0].team;
  let points = 0;
  for (const stone of ranked) { if (stone.team !== winner) break; points++; }
  return { team: winner, points, label: `${winner === 'you' ? 'YOU' : 'AI SKIP'} +${points}` };
}
export function nextHammerTeam(currentHammer, endResult) {
  if (!endResult.team) return currentHammer; // blank end: hammer stays
  return otherTeam(endResult.team); // scored team throws first next end
}
export function shotOrderForEnd(hammerTeam, stonesPerEnd) {
  const first = otherTeam(hammerTeam), order = [];
  for (let i = 0; i < stonesPerEnd; i++) { order.push(first, hammerTeam); }
  return order; // hammer team always throws the last stone
}
