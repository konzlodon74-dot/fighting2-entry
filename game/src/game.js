// Ember Clash — game loop, combat resolution and round flow.
// Two local players share one keyboard (Player 1 can also use the mouse
// buttons); Player 2 can be handed to a simple CPU that approaches, blocks
// on reaction and mixes jab / heavy / sweep by distance.

import { FIGHTER_DEFS, MOVES, STAGE, makeFighter } from './fighters.js';
import { installInput, readPad } from './input.js';
import { render } from './render.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

const game = {
  t: 0, round: 1, timer: 99, phase: 'intro', phaseT: 0,
  banner: 'ROUND 1', bannerSub: 'FIGHT!',
  fighters: [makeFighter(FIGHTER_DEFS[0], 300, 1), makeFighter(FIGHTER_DEFS[1], 660, -1)],
  bolts: [], sparks: [], shake: 0, hitstop: 0,
  cpuOn: true, winner: null,
};

function resetPositions() {
  const [a, b] = game.fighters;
  Object.assign(a, makeFighter(FIGHTER_DEFS[0], 300, 1), { wins: a.wins });
  Object.assign(b, makeFighter(FIGHTER_DEFS[1], 660, -1), { wins: b.wins });
  game.bolts = []; game.sparks = []; game.timer = 99;
}

function startRound(n) {
  game.round = n;
  resetPositions();
  game.phase = 'intro'; game.phaseT = 0;
  game.banner = `ROUND ${n}`; game.bannerSub = 'FIGHT!';
}

function endRound(winnerIdx, byKo) {
  const w = game.fighters[winnerIdx];
  w.wins++;
  game.phase = 'roundEnd'; game.phaseT = 0;
  game.banner = byKo ? 'K.O.!' : 'TIME UP';
  game.bannerSub = `${w.name} takes round ${game.round}`;
  game.winner = w.wins >= 2 ? winnerIdx : null;
}

function spawnSparks(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    game.sparks.push({
      x, y, color,
      vx: (Math.random() - 0.5) * 7, vy: (Math.random() - 0.7) * 6,
      life: 10 + Math.random() * 8,
    });
  }
}

function tryAttack(f, foe, moveKey) {
  if (f.state !== 'idle' || f.hitstun > 0 || f.y > 0) return;
  f.state = 'attack'; f.stateT = 0; f.move = moveKey; f.hasHit = false;
}

function applyHit(att, def, mv) {
  const blocked = def.blocking && def.y === 0 && def.hitstun <= 0;
  const dmg = blocked ? Math.ceil(mv.damage / 5) : mv.damage;
  def.hp = Math.max(0, def.hp - dmg);
  const hitX = def.x - att.facing * 20;
  const hitY = STAGE.floorY - def.y - (mv.height === 'low' ? 20 : 80);
  spawnSparks(hitX, hitY, blocked ? '#9ad1ff' : '#ffd23f', blocked ? 6 : 14);
  def.x += att.facing * mv.push * (blocked ? 0.5 : 1);
  if (!blocked) {
    def.hitstun = mv.damage >= 10 ? 18 : 11;
    game.hitstop = mv.damage >= 10 ? 5 : 3; // hitstop: freeze a few frames on impact
    game.shake = mv.damage >= 10 ? 7 : 3;
  }
  if (def.hp <= 0) endRound(game.fighters.indexOf(att), true);
}

function updateFighter(f, foe, pad) {
  f.facing = foe.x >= f.x ? 1 : -1;
  if (f.hitstun > 0) { f.hitstun--; f.blocking = false; return; }

  if (f.state === 'attack') {
    f.stateT++;
    const mv = MOVES[f.move];
    if (f.stateT === mv.startup && mv.projectile) {
      game.bolts.push({
        x: f.x + f.facing * 34, y: STAGE.floorY - 84,
        vx: f.facing * 7, owner: f, color: f.color, damage: mv.damage,
      });
    }
    if (!mv.projectile && !f.hasHit && f.stateT >= mv.startup && f.stateT < mv.startup + mv.active) {
      const dist = Math.abs(foe.x - f.x);
      const sameHeight = mv.height === 'low' ? foe.y < 30 : foe.y < 90;
      if (dist <= mv.range + foe.width / 2 && sameHeight && foe.hp > 0) {
        f.hasHit = true;
        applyHit(f, foe, mv);
      }
    }
    if (f.stateT >= mv.startup + mv.active + mv.recovery) { f.state = 'idle'; f.move = null; }
    return;
  }

  f.blocking = !!pad.block && f.y === 0;
  if (pad.jab) return tryAttack(f, foe, 'jab');
  if (pad.heavy) return tryAttack(f, foe, 'heavy');
  if (pad.kick) return tryAttack(f, foe, 'kick');
  if (pad.special) return tryAttack(f, foe, 'special');
  if (!f.blocking) {
    if (pad.left) f.x -= f.walkSpeed;
    if (pad.right) f.x += f.walkSpeed;
  }
  if (pad.jump && f.y === 0) f.vy = 13;
  if (f.y > 0 || f.vy > 0) { f.y += f.vy; f.vy -= 0.7; if (f.y < 0) { f.y = 0; f.vy = 0; } }
  f.x = Math.max(STAGE.left, Math.min(STAGE.right, f.x));
}

function cpuPad(f, foe) {
  const pad = {};
  const dist = Math.abs(foe.x - f.x);
  const foeAttacking = foe.state === 'attack';
  if (foeAttacking && dist < 140 && Math.random() < 0.55) { pad.block = true; return pad; }
  if (dist > 110) {
    if (foe.x > f.x) pad.right = true; else pad.left = true;
    if (Math.random() < 0.008) pad.special = true;
    if (Math.random() < 0.01) pad.jump = true;
  } else {
    const r = Math.random();
    if (r < 0.03) pad.jab = true;
    else if (r < 0.045) pad.heavy = true;
    else if (r < 0.06) pad.kick = true;
    else if (r < 0.1) pad.block = true;
  }
  return pad;
}

function updateBolts() {
  for (const b of game.bolts) {
    b.x += b.vx;
    const target = game.fighters.find((f) => f !== b.owner);
    if (Math.abs(b.x - target.x) < 26 && target.y < 100 && target.hp > 0) {
      b.dead = true;
      applyHit(b.owner, target, MOVES.special);
    }
    if (b.x < 0 || b.x > STAGE.width) b.dead = true;
  }
  game.bolts = game.bolts.filter((b) => !b.dead);
}

function step() {
  game.t++;
  if (game.shake > 0) game.shake *= 0.85;
  for (const s of game.sparks) { s.x += s.vx; s.y += s.vy; s.vy += 0.3; s.life--; }
  game.sparks = game.sparks.filter((s) => s.life > 0);

  if (game.phase === 'intro') {
    game.phaseT++;
    if (game.phaseT > 70) { game.phase = 'fight'; game.banner = null; }
    return;
  }
  if (game.phase === 'roundEnd') {
    game.phaseT++;
    if (game.phaseT > 130) {
      if (game.winner !== null) {
        game.phase = 'matchEnd';
        game.banner = `${game.fighters[game.winner].name} WINS!`;
        game.bannerSub = 'Press R or Restart match to play again';
      } else startRound(game.round + 1);
    }
    return;
  }
  if (game.phase !== 'fight') return;

  if (game.hitstop > 0) { game.hitstop--; return; }

  game.timer -= 1 / 60;
  if (game.timer <= 0) {
    const [a, b] = game.fighters;
    endRound(a.hp >= b.hp ? 0 : 1, false);
    return;
  }
  const [p1, p2] = game.fighters;
  updateFighter(p1, p2, readPad(0));
  updateFighter(p2, p1, game.cpuOn ? cpuPad(p2, p1) : readPad(1));
  // keep fighters from overlapping
  const gap = Math.abs(p2.x - p1.x);
  if (gap < 44) { const push = (44 - gap) / 2; p1.x -= push; p2.x += push; }
  updateBolts();
}

installInput((kind, code) => {
  if (kind === 'keydown' && code === 'KeyR') {
    game.fighters.forEach((f) => { f.wins = 0; });
    game.winner = null;
    startRound(1);
  }
  if (kind === 'mouse' && code === 'cpu') {
    game.cpuOn = !game.cpuOn;
    const btn = document.querySelector('[data-act="cpu"]');
    if (btn) btn.textContent = `CPU foe: ${game.cpuOn ? 'on' : 'off'}`;
  }
  if (kind === 'mouse' && code === 'reset') {
    game.fighters.forEach((f) => { f.wins = 0; });
    game.winner = null;
    startRound(1);
  }
});

// Debug hook used by the screenshot script: jump straight to a named scene
// so each screenshot is a real render of a chosen moment of the game.
function setScene(name) {
  const [a, b] = game.fighters;
  game.banner = null; game.phase = 'fight'; game.timer = 73;
  if (name === 'midfight') {
    a.x = 430; b.x = 545; a.hp = 68; b.hp = 81;
    a.state = 'attack'; a.move = 'heavy'; a.stateT = 12; a.hasHit = true;
    b.hitstun = 8;
    spawnSparks(520, STAGE.floorY - 82, '#ffd23f', 16);
    game.bolts = [{ x: 700, y: STAGE.floorY - 84, vx: -7, owner: b, color: b.color, damage: 9 }];
  } else if (name === 'block') {
    a.x = 470; b.x = 560; a.hp = 92; b.hp = 44;
    b.blocking = true;
    a.state = 'attack'; a.move = 'kick'; a.stateT = 9; a.hasHit = true;
    spawnSparks(535, STAGE.floorY - 30, '#9ad1ff', 8);
    a.wins = 1; b.wins = 1; game.round = 3;
  } else if (name === 'winner') {
    a.x = 420; b.x = 580; a.hp = 55; b.hp = 0; a.wins = 2; b.wins = 1; game.round = 3;
    game.phase = 'matchEnd'; game.winner = 0;
    game.banner = 'PYRO WINS!';
    game.bannerSub = 'Press R or Restart match to play again';
  }
}

window.__emberClash = { game, startRound, endRound, setScene, MOVES };

(function loop() {
  step();
  render(ctx, game);
  requestAnimationFrame(loop);
})();
