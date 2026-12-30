// Self-test: extracts the pure logic block from game/index.html and checks
// scoring, stone collisions and power maths. Run: node tests/selftest.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const html = readFileSync(new URL('../game/index.html', import.meta.url), 'utf8');
const block = html.split('// ==PURE-BEGIN==')[1].split('// ==PURE-END==')[0];
const { scoreStones, elasticCollide, speedForPower, drawPower,
        isOutOfPlay, isHogged, integrateStone } =
  new Function(block + '; return { scoreStones, elasticCollide, speedForPower, drawPower,' +
               ' isOutOfPlay, isHogged, integrateStone };')();

const HOUSE = { x: 1030, y: 300 };
const stone = (x, y, team, dead = false) => ({ x, y, team, dead });

// scoring: two reds closer than best blue -> red scores 2
let r = scoreStones([stone(1030, 290, 'red'), stone(1050, 300, 'red'),
                     stone(1090, 300, 'blue'), stone(700, 300, 'blue')], HOUSE, 122, 17);
assert.deepEqual(r, { team: 'red', points: 2 });
// blank end: nothing in the house
r = scoreStones([stone(700, 300, 'red'), stone(800, 200, 'blue')], HOUSE, 122, 17);
assert.deepEqual(r, { team: null, points: 0 });
// dead stones do not count; blue steals 1
r = scoreStones([stone(1030, 300, 'red', true), stone(1045, 300, 'blue')], HOUSE, 122, 17);
assert.deepEqual(r, { team: 'blue', points: 1 });
// edge of house counts (centre within ring + stone radius)
r = scoreStones([stone(1030 + 139, 300, 'red')], HOUSE, 122, 17);
assert.deepEqual(r, { team: 'red', points: 1 });

// head-on collision: shooter stops, target takes the speed (restitution .92)
const a = { x: 0, y: 0, vx: 200, vy: 0, r: 17 };
const b = { x: 30, y: 0, vx: 0, vy: 0, r: 17 };
assert.equal(elasticCollide(a, b, 0.92), true);
assert.ok(Math.abs(a.vx - 8) < 0.001, 'shooter keeps 4% : ' + a.vx);
assert.ok(Math.abs(b.vx - 192) < 0.001, 'target takes 96%: ' + b.vx);
assert.ok(b.x - a.x >= 34 - 0.001, 'stones separated');
// glancing blow deflects both stones sideways
const c = { x: 0, y: 0, vx: 200, vy: 0, r: 17 };
const d = { x: 26, y: 20, vx: 0, vy: 0, r: 17 };
assert.equal(elasticCollide(c, d, 0.92), true);
assert.ok(d.vy > 0 && c.vy < 0, 'glancing deflection');
// no overlap -> no collision
assert.equal(elasticCollide({ x: 0, y: 0, vx: 1, vy: 0, r: 17 },
                            { x: 100, y: 0, vx: 0, vy: 0, r: 17 }, 0.92), false);

// power maths: draw weight to the button lands in a playable band,
// and speed grows monotonically with power
const dp = drawPower(880);
assert.ok(dp > 20 && dp < 45, 'draw power sane: ' + dp);
assert.ok(speedForPower(100) > speedForPower(50) && speedForPower(50) > speedForPower(0));

// out of play: whole stone past sideline/back line (SIDE_TOP 64, SIDE_BOT 536,
// BACK_X 1172, r 17); a resting stone shoved there counts too
assert.equal(isOutOfPlay({ x: 1030, y: 300 }, 64, 536, 1172, 17), false);
assert.equal(isOutOfPlay({ x: 1030, y: 46 }, 64, 536, 1172, 17), true);   // y < 64-17
assert.equal(isOutOfPlay({ x: 1030, y: 47 }, 64, 536, 1172, 17), false);  // edge still in
assert.equal(isOutOfPlay({ x: 1030, y: 554 }, 64, 536, 1172, 17), true);
assert.equal(isOutOfPlay({ x: 1190, y: 300 }, 64, 536, 1172, 17), true);  // past back line
assert.equal(isOutOfPlay({ x: 1189, y: 300 }, 64, 536, 1172, 17), false);

// hog rule by trailing edge (HOG_X 795, r 17): centre past the line is not
// enough — the whole stone must cross; any contact saves it
assert.equal(isHogged({ x: 800 }, 795, 17, false), true);    // centre over, edge short
assert.equal(isHogged({ x: 812 }, 795, 17, false), false);   // trailing edge on the line
assert.equal(isHogged({ x: 700 }, 795, 17, false), true);
assert.equal(isHogged({ x: 700 }, 795, 17, true), false);    // touched a stone: safe

// integrator: shared by physics + preview. Straight stone (spin 0) stops after
// ~v^2/(2*friction); curl bends toward spin; sweeping travels farther
function simulate(spin, swept) {
  const s = { x: 150, y: 300, vx: speedForPower(32), vy: 0, spin };
  for (let i = 0; i < 240 * 8; i++)
    if (integrateStone(s, 1 / 240, swept ? 58 : 92, swept) <= 0) break;
  return s;
}
const straight = simulate(0, false);
const expectDist = speedForPower(32) ** 2 / (2 * 92);
assert.ok(Math.abs((straight.x - 150) - expectDist) < 3,
  'stopping distance: ' + (straight.x - 150) + ' vs ' + expectDist);
assert.equal(straight.y, 300);
assert.ok(simulate(-1, false).y < 300, 'in-turn curls up-screen');
assert.ok(simulate(1, false).y > 300, 'out-turn curls down-screen');
assert.ok(simulate(0, true).x > straight.x, 'sweeping carries farther');
// determinism: same inputs, same endpoint (preview == physics)
assert.deepEqual(simulate(-1, false), simulate(-1, false));

console.log('selftest OK: scoring, collisions, power, out-of-play, hog, integrator all pass');
