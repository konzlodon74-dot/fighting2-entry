// Canvas rendering for Ember Clash: the ember-lit arena, both fighters,
// health bars with round pips, hit sparks, wave bolts and round banners.
// All art is drawn from shapes at runtime — no image files, fully original.

import { STAGE } from './fighters.js';

export function drawStage(ctx, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, STAGE.height);
  grad.addColorStop(0, '#2b1d47');
  grad.addColorStop(0.6, '#4a2545');
  grad.addColorStop(1, '#7a3b2e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  // distant peaks
  ctx.fillStyle = '#241539';
  ctx.beginPath();
  ctx.moveTo(0, STAGE.floorY);
  for (let x = 0; x <= STAGE.width; x += 80) ctx.lineTo(x, STAGE.floorY - 90 - ((x * 37) % 70));
  ctx.lineTo(STAGE.width, STAGE.floorY);
  ctx.closePath();
  ctx.fill();
  // moon
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath(); ctx.arc(820, 80, 34, 0, Math.PI * 2); ctx.fill();
  // floor
  ctx.fillStyle = '#3a2a20';
  ctx.fillRect(0, STAGE.floorY, STAGE.width, STAGE.height - STAGE.floorY);
  ctx.fillStyle = '#ff9a3d';
  ctx.fillRect(0, STAGE.floorY, STAGE.width, 3);
  // drifting embers
  ctx.fillStyle = 'rgba(255,170,60,0.7)';
  for (let i = 0; i < 26; i++) {
    const ex = (i * 173 + t * (0.4 + (i % 5) * 0.13)) % STAGE.width;
    const ey = STAGE.floorY - ((i * 61 + t * 0.7) % 320);
    ctx.fillRect(ex, ey, 3, 3);
  }
}

function drawFighter(ctx, f, t) {
  const feetY = STAGE.floorY - f.y;
  const topY = feetY - f.height;
  const dir = f.facing;
  const bob = f.state === 'idle' ? Math.sin(t * 0.12 + f.x) * 2 : 0;
  ctx.save();
  ctx.translate(f.x, topY + bob);
  ctx.scale(dir, 1);
  // legs
  ctx.strokeStyle = f.dark; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, 78); ctx.lineTo(-12, 116); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, 78); ctx.lineTo(14, 116); ctx.stroke();
  // torso
  ctx.fillStyle = f.color;
  ctx.fillRect(-14, 26, 30, 54);
  // belt
  ctx.fillStyle = f.accent;
  ctx.fillRect(-14, 70, 30, 7);
  // head
  ctx.fillStyle = '#f4c99b';
  ctx.beginPath(); ctx.arc(2, 14, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = f.dark;
  ctx.fillRect(-10, 0, 24, 8); // headband
  // arms: pose by state
  ctx.strokeStyle = f.color; ctx.lineWidth = 8;
  let armX = 22, armY = 44;
  if (f.state === 'attack' && f.move) {
    const reach = f.move === 'kick' ? 8 : 34;
    armX = reach; armY = f.move === 'heavy' ? 38 : 46;
  } else if (f.blocking) { armX = 12; armY = 34; }
  else if (f.hitstun > 0) { armX = -16; armY = 30; }
  ctx.beginPath(); ctx.moveTo(6, 34); ctx.lineTo(armX, armY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, 40); ctx.lineTo(armX - 8, armY + 12); ctx.stroke();
  // glove
  ctx.fillStyle = f.accent;
  ctx.beginPath(); ctx.arc(armX, armY, 7, 0, Math.PI * 2); ctx.fill();
  // sweep leg extension
  if (f.state === 'attack' && f.move === 'kick') {
    ctx.strokeStyle = f.dark; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(6, 78); ctx.lineTo(44, 108); ctx.stroke();
  }
  ctx.restore();
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(f.x, STAGE.floorY + 8, 30 - f.y * 0.08, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // block shield arc
  if (f.blocking && f.hitstun <= 0) {
    ctx.strokeStyle = f.accent; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(f.x + dir * 22, feetY - 60, 30, -1.1, 1.1, dir < 0);
    ctx.stroke();
  }
}

export function drawHealthBars(ctx, p1, p2, timer, round) {
  const barW = 380, barH = 20;
  const drawBar = (f, x, flip) => {
    ctx.fillStyle = '#120a1e';
    ctx.fillRect(x - 2, 16, barW + 4, barH + 4);
    ctx.fillStyle = '#5a1620';
    ctx.fillRect(x, 18, barW, barH);
    const w = Math.max(0, f.hp / f.maxHp) * barW;
    ctx.fillStyle = f.color;
    ctx.fillRect(flip ? x + barW - w : x, 18, w, barH);
    ctx.fillStyle = '#f2e9d8';
    ctx.font = 'bold 15px Georgia';
    ctx.textAlign = flip ? 'right' : 'left';
    ctx.fillText(`${f.name} · ${f.title}`, flip ? x + barW : x, 56);
    // round-win pips
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.arc(flip ? x + barW - 10 - i * 20 : x + 10 + i * 20, 68, 6, 0, Math.PI * 2);
      ctx.fillStyle = f.wins > i ? '#ffd23f' : '#4a3a5e';
      ctx.fill();
    }
  };
  drawBar(p1, 24, false);
  drawBar(p2, STAGE.width - 24 - barW, true);
  // timer
  ctx.fillStyle = '#120a1e';
  ctx.fillRect(STAGE.width / 2 - 30, 14, 60, 34);
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 26px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(timer))), STAGE.width / 2, 40);
  ctx.fillStyle = '#b9a888';
  ctx.font = '12px Georgia';
  ctx.fillText(`ROUND ${round}`, STAGE.width / 2, 62);
}

export function drawSparks(ctx, sparks) {
  for (const s of sparks) {
    ctx.fillStyle = s.color;
    ctx.globalAlpha = Math.max(0, s.life / 14);
    ctx.fillRect(s.x - 3, s.y - 3, 6, 6);
  }
  ctx.globalAlpha = 1;
}

export function drawBolts(ctx, bolts) {
  for (const b of bolts) {
    ctx.fillStyle = b.color;
    ctx.beginPath(); ctx.arc(b.x, b.y, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(b.x, b.y, 5, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawBanner(ctx, text, sub) {
  ctx.fillStyle = 'rgba(10,5,20,0.55)';
  ctx.fillRect(0, 190, STAGE.width, 110);
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 52px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText(text, STAGE.width / 2, 245);
  if (sub) {
    ctx.fillStyle = '#f2e9d8';
    ctx.font = '19px Georgia';
    ctx.fillText(sub, STAGE.width / 2, 280);
  }
}

export function render(ctx, game) {
  const shake = game.shake > 0 ? (Math.random() - 0.5) * game.shake : 0;
  ctx.save();
  ctx.translate(shake, shake * 0.5);
  drawStage(ctx, game.t);
  drawBolts(ctx, game.bolts);
  for (const f of game.fighters) drawFighter(ctx, f, game.t);
  drawSparks(ctx, game.sparks);
  ctx.restore();
  drawHealthBars(ctx, game.fighters[0], game.fighters[1], game.timer, game.round);
  if (game.banner) drawBanner(ctx, game.banner, game.bannerSub);
}
