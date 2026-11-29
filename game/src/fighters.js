// Fighter definitions and the move table for Ember Clash.
// Every move has a reach (range in px), damage, startup, active and recovery
// frames, so short jabs trade speed for reach while heavies hit hard but
// leave the attacker open — the core read-the-opponent loop of the game.

export const MOVES = {
  jab:     { name: 'Jab',        range: 62,  damage: 5,  startup: 4,  active: 3, recovery: 8,  push: 6,  height: 'mid' },
  heavy:   { name: 'Heavy Blow', range: 78,  damage: 13, startup: 11, active: 4, recovery: 20, push: 14, height: 'mid' },
  kick:    { name: 'Sweep Kick', range: 96,  damage: 8,  startup: 8,  active: 4, recovery: 16, push: 10, height: 'low' },
  special: { name: 'Wave Bolt',  range: 0,   damage: 9,  startup: 13, active: 1, recovery: 22, push: 8,  height: 'mid', projectile: true },
};

export function makeFighter(cfg, x, facing) {
  return {
    name: cfg.name, title: cfg.title,
    color: cfg.color, dark: cfg.dark, accent: cfg.accent,
    x, y: 0, vx: 0, vy: 0, facing,
    hp: 100, maxHp: 100,
    state: 'idle', stateT: 0, move: null, hasHit: false,
    blocking: false, crouching: false,
    hitstun: 0, wins: 0, walkSpeed: cfg.walkSpeed,
    width: 46, height: 118,
  };
}

export const FIGHTER_DEFS = [
  { name: 'PYRO',  title: 'the Ember Fist',  color: '#ff7a33', dark: '#a83c12', accent: '#ffd23f', walkSpeed: 3.4 },
  { name: 'TERRA', title: 'the Stone Wall',  color: '#2fbfa5', dark: '#14665a', accent: '#b8f1e4', walkSpeed: 2.7 },
];

export const STAGE = { floorY: 470, left: 40, right: 920, width: 960, height: 540 };
