// Input for Ember Clash: two keyboard layouts on one keyboard, plus the
// on-screen mouse buttons that drive Player 1 (and toggle the CPU foe).

export const keys = {};
export const mouseHeld = {};

const P1_KEYS = {
  left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
  jab: 'KeyF', heavy: 'KeyG', kick: 'KeyH', special: 'KeyT',
};
const P2_KEYS = {
  left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
  jab: 'Comma', heavy: 'Period', kick: 'Slash', special: 'Quote',
};

export function installInput(onAction) {
  addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
    onAction('keydown', e.code);
  });
  addEventListener('keyup', (e) => { keys[e.code] = false; });

  const bar = document.getElementById('mousebar');
  if (bar) {
    bar.addEventListener('mousedown', (e) => {
      const act = e.target.dataset && e.target.dataset.act;
      if (act) { mouseHeld[act] = true; onAction('mouse', act); }
    });
    bar.addEventListener('mouseup', (e) => {
      const act = e.target.dataset && e.target.dataset.act;
      if (act) mouseHeld[act] = false;
    });
    bar.addEventListener('mouseleave', () => { for (const k in mouseHeld) mouseHeld[k] = false; });
  }
}

export function readPad(playerIndex) {
  const map = playerIndex === 0 ? P1_KEYS : P2_KEYS;
  const pad = {};
  for (const action in map) pad[action] = !!keys[map[action]];
  if (playerIndex === 0) for (const action in mouseHeld) if (mouseHeld[action]) pad[action] = true;
  return pad;
}
