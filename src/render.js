import {
  W, H, CENTER, PLANET_R, SHIELD_R, SHIELD_SEGMENTS, COMBO_AT, WAVE_SIZE, SHOT_SECONDS,
} from './config.js';
import { tierOf, onStage } from './game.js';

const FONT = 'Fredoka, ui-rounded, system-ui, sans-serif';
const TAU = Math.PI * 2;

const STAR_COLORS = ['#ffffff', '#fde68a', '#a5f3fc', '#fbcfe8'];

function makeStars(rng) {
  const stars = [];
  for (let i = 0; i < 150; i++) {
    stars.push({ x: rng() * W, y: rng() * H, z: rng() < 0.25 ? 2 : 1, p: rng() * 6.28, c: STAR_COLORS[i % 4] });
  }
  return stars;
}

function roundRect(ctx, x, y, w, h, rad) {
  rad = Math.min(rad, h / 2, w / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

// Canvas shadowBlur is slow in software rendering, so glows are layered wide strokes instead.
function glowStroke(ctx, color, width) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha *= 0.14;
  ctx.lineWidth = width + 8;
  ctx.stroke();
  ctx.globalAlpha *= 1.6;
  ctx.lineWidth = width + 4;
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

export class Renderer {
  constructor(canvas, rng = Math.random) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.rng = rng;
    this.stars = makeStars(rng);
    this.bg = null;
    this.bgLook = null;
    this.scale = 1;
  }

  /** Match the pixel buffer to the CSS size so lines stay sharp on dense screens. */
  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(320, Math.round(this.canvas.clientWidth * dpr));
    const h = Math.round((w * H) / W);
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.scale = w / W;
  }

  buildBg(look) {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const b = c.getContext('2d');
    if (look === 'toy') {
      const g = b.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#1a1250');
      g.addColorStop(1, '#33186b');
      b.fillStyle = g;
      b.fillRect(0, 0, W, H);
      for (const n of [[170, 120, 260, 'rgba(244,114,182,0.22)'], [820, 420, 300, 'rgba(45,212,191,0.18)'], [760, 90, 200, 'rgba(96,165,250,0.18)'], [120, 470, 220, 'rgba(167,139,250,0.2)']]) {
        const rg = b.createRadialGradient(n[0], n[1], 0, n[0], n[1], n[2]);
        rg.addColorStop(0, n[3]);
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        b.fillStyle = rg;
        b.fillRect(0, 0, W, H);
      }
    } else {
      b.fillStyle = '#04050d';
      b.fillRect(0, 0, W, H);
      b.strokeStyle = 'rgba(34,211,238,0.07)';
      b.lineWidth = 1;
      for (let x = 0; x <= W; x += 48) { b.beginPath(); b.moveTo(x, 0); b.lineTo(x, H); b.stroke(); }
      for (let y = 0; y <= H; y += 48) { b.beginPath(); b.moveTo(0, y); b.lineTo(W, y); b.stroke(); }
      const vg = b.createRadialGradient(CENTER.x, CENTER.y, 40, CENTER.x, CENTER.y, 560);
      vg.addColorStop(0, 'rgba(240,171,252,0.10)');
      vg.addColorStop(1, 'rgba(0,0,0,0.6)');
      b.fillStyle = vg;
      b.fillRect(0, 0, W, H);
    }
    this.bg = c;
    this.bgLook = look;
  }

  /**
   * One frame. `game` may be null on the title screen, where `decor` rocks drift around the planet.
   */
  draw({ game, fx, settings, decor }) {
    const ctx = this.ctx;
    this.resize();
    ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    if (this.bgLook !== settings.look) this.buildBg(settings.look);
    ctx.drawImage(this.bg, 0, 0, W, H);
    for (const st of this.stars) {
      ctx.globalAlpha = 0.45 + 0.4 * Math.sin(st.p + fx.clock * 2);
      ctx.fillStyle = settings.look === 'toy' ? st.c : '#a5f3fc';
      ctx.fillRect((((st.x - fx.clock * (st.z === 2 ? 9 : 3.5)) % W) + W) % W, st.y, st.z, st.z);
    }
    ctx.globalAlpha = 1;

    ctx.save();
    if (fx.shake > 0) ctx.translate((this.rng() - 0.5) * 2 * fx.shake, (this.rng() - 0.5) * 2 * fx.shake);
    const shield = game ? game.shield : SHIELD_SEGMENTS;
    this.drawPlanet(settings.look, shield, fx);
    const rocks = game ? game.rocks : decor;
    for (const r of rocks) this.drawRock(r, settings.look, game && game.target === r, fx.clock);
    this.drawShots(fx, settings.look);
    this.drawParts(fx, settings.look);
    if (game) for (const r of game.rocks) if (r.state === 'live' && (onStage(r) || game.target === r)) this.drawLabel(r, settings, game.target, game.target === r);
    ctx.restore();
    if (game) this.drawHud(game, fx, settings);
  }

  drawRock(r, look, locked, clock) {
    const ctx = this.ctx;
    const wob = r.missT > 0 ? Math.sin(r.missT * 70) * 5 : 0;
    const sc = 1 + (r.kick > 0 ? r.kick * 0.06 : 0) + (locked ? 0.04 : 0);
    ctx.save();
    ctx.translate(r.x + wob, r.y);
    if (look === 'toy') {
      if (r.crystal) this.toyCrystal(r, locked, clock);
      else this.toyRock(r, locked, sc);
    } else {
      this.neonRock(r, locked, sc);
    }
    ctx.restore();
  }

  rockPath(r, s) {
    const ctx = this.ctx;
    const n = r.pts.length;
    const P = [];
    for (let i = 0; i < n; i++) {
      const a = r.rot + (i / n) * TAU;
      P.push([Math.cos(a) * r.r * r.pts[i] * s, Math.sin(a) * r.r * r.pts[i] * s]);
    }
    ctx.beginPath();
    ctx.moveTo((P[n - 1][0] + P[0][0]) / 2, (P[n - 1][1] + P[0][1]) / 2);
    for (let j = 0; j < n; j++) {
      const c = P[j];
      const nx = P[(j + 1) % n];
      ctx.quadraticCurveTo(c[0], c[1], (c[0] + nx[0]) / 2, (c[1] + nx[1]) / 2);
    }
    ctx.closePath();
  }

  toyCrystal(r, locked, clock) {
    const ctx = this.ctx;
    ctx.rotate(Math.sin(clock * 2) * 0.15);
    const g = ctx.createLinearGradient(0, -r.r, 0, r.r);
    g.addColorStop(0, '#e0f2fe');
    g.addColorStop(1, '#38bdf8');
    ctx.beginPath();
    ctx.moveTo(0, -r.r * 1.1);
    ctx.lineTo(r.r * 0.8, -r.r * 0.2);
    ctx.lineTo(0, r.r * 1.05);
    ctx.lineTo(-r.r * 0.8, -r.r * 0.2);
    ctx.closePath();
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = locked ? 5 : 3;
    ctx.strokeStyle = locked ? '#fbbf24' : '#0c4a6e';
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath();
    ctx.moveTo(-r.r * 0.3, -r.r * 0.55);
    ctx.lineTo(-r.r * 0.05, -r.r * 0.75);
    ctx.lineTo(-r.r * 0.12, -r.r * 0.2);
    ctx.closePath();
    ctx.fill();
  }

  toyRock(r, locked, sc) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(0, 6);
    this.rockPath(r, sc);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fill();
    ctx.restore();
    this.rockPath(r, sc);
    const g = ctx.createRadialGradient(-r.r * 0.35, -r.r * 0.4, r.r * 0.1, 0, 0, r.r * 1.15);
    g.addColorStop(0, `hsl(${r.hue},85%,74%)`);
    g.addColorStop(0.55, `hsl(${r.hue},70%,55%)`);
    g.addColorStop(1, `hsl(${r.hue},60%,32%)`);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = locked ? 5 : 3;
    ctx.strokeStyle = locked ? '#fbbf24' : 'rgba(30,20,70,0.85)';
    ctx.stroke();
    for (const c of r.craters) {
      ctx.beginPath();
      ctx.ellipse(Math.cos(r.rot) * c[0] * r.r - Math.sin(r.rot) * c[1] * r.r, Math.sin(r.rot) * c[0] * r.r + Math.cos(r.rot) * c[1] * r.r, c[2] * r.r, c[2] * r.r * 0.8, 0, 0, TAU);
      ctx.fillStyle = `hsla(${r.hue},60%,30%,0.45)`;
      ctx.fill();
    }
    // Googly eyes always look at the planet.
    const dx = CENTER.x - r.x;
    const dy = CENTER.y - r.y;
    const dl = Math.hypot(dx, dy) || 1;
    const ex = dx / dl;
    const ey = dy / dl;
    const er = r.r * (locked ? 0.24 : 0.2);
    const pr = r.r * (locked ? 0.07 : 0.1);
    for (const side of [-1, 1]) {
      const cx = side * r.r * 0.3;
      const cy = -r.r * 0.12;
      ctx.beginPath();
      ctx.arc(cx, cy, er, 0, TAU);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(30,20,70,0.8)';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + ex * er * 0.45, cy + ey * er * 0.45, pr, 0, TAU);
      ctx.fillStyle = '#1e1b4b';
      ctx.fill();
    }
    ctx.beginPath();
    if (locked) {
      ctx.ellipse(0, r.r * 0.3, r.r * 0.1, r.r * 0.13, 0, 0, TAU);
      ctx.fillStyle = '#1e1b4b';
      ctx.fill();
    } else {
      ctx.arc(0, r.r * 0.18, r.r * 0.18, 0.25, Math.PI - 0.25);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(30,20,70,0.8)';
      ctx.stroke();
    }
  }

  neonRock(r, locked, sc) {
    const ctx = this.ctx;
    const col = r.crystal ? '#7dd3fc' : locked ? '#f0abfc' : '#22d3ee';
    ctx.scale(sc, sc);
    ctx.beginPath();
    if (r.crystal) {
      ctx.moveTo(0, -r.r);
      ctx.lineTo(r.r * 0.75, 0);
      ctx.lineTo(0, r.r);
      ctx.lineTo(-r.r * 0.75, 0);
    } else {
      const n = r.pts.length;
      for (let i = 0; i < n; i++) {
        const a = r.rot + (i / n) * TAU;
        const x = Math.cos(a) * r.r * r.pts[i];
        const y = Math.sin(a) * r.r * r.pts[i];
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
    }
    ctx.closePath();
    ctx.fillStyle = r.crystal ? 'rgba(125,211,252,0.12)' : 'rgba(34,211,238,0.06)';
    ctx.fill();
    glowStroke(ctx, col, locked ? 3.5 : 2);
  }

  drawLabel(r, settings, target, locked) {
    const ctx = this.ctx;
    const px = settings.wordPx;
    const toy = settings.look === 'toy';
    ctx.font = `600 ${px}px ${FONT}`;
    const w = ctx.measureText(r.word).width;
    const h = px * 1.3;
    const bw = w + px * 0.84;
    let x = r.x;
    let y = r.y + r.r + 8 + h / 2;
    if (y + h / 2 > H - 6) y = r.y - r.r - 8 - h / 2;
    x = Math.max(bw / 2 + 6, Math.min(W - bw / 2 - 6, x));
    y = Math.max(h / 2 + 4, y);
    if (r.missT > 0) x += Math.sin(r.missT * 80) * 5;
    ctx.save();
    ctx.translate(x, y);
    const s = locked ? 1.08 : 1;
    ctx.scale(s, s);
    if (toy) {
      roundRect(ctx, -bw / 2, -h / 2 + 4, bw, h, h / 2);
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fill();
      roundRect(ctx, -bw / 2, -h / 2, bw, h, h / 2);
      ctx.fillStyle = r.crystal ? '#e0f2fe' : '#ffffff';
      ctx.fill();
      if (locked) { ctx.lineWidth = 4; ctx.strokeStyle = '#fbbf24'; ctx.stroke(); }
    } else {
      roundRect(ctx, -bw / 2, -h / 2, bw, h, 8);
      ctx.fillStyle = 'rgba(4,5,13,0.78)';
      ctx.fill();
      ctx.lineWidth = locked ? 2.5 : 1.5;
      ctx.strokeStyle = locked ? '#f0abfc' : 'rgba(34,211,238,0.5)';
      ctx.stroke();
    }
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    let cx = -w / 2;
    for (let i = 0; i < r.word.length; i++) {
      const ch = r.word[i];
      const cw = ctx.measureText(ch).width;
      const done = i < r.typed;
      const next = i === r.typed && (locked || !target);
      let col = toy ? (done ? '#d97706' : '#1e1b4b') : (done ? '#f0abfc' : '#e0f2fe');
      if (next && r.missT > 0 && locked) col = toy ? '#dc2626' : '#fb7185';
      ctx.fillStyle = col;
      ctx.fillText(ch, cx, px * 0.04);
      // The next letter is underlined as well as colored, so it never depends on color alone.
      if (locked && i === r.typed) {
        ctx.fillStyle = toy ? '#f59e0b' : '#f0abfc';
        ctx.fillRect(cx + 1, px * 0.5, cw - 2, Math.max(3, px * 0.1));
      }
      cx += cw;
    }
    ctx.restore();
  }

  drawPlanet(look, shield, fx) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(CENTER.x, CENTER.y);
    const gap = 0.22;
    for (let i = 0; i < SHIELD_SEGMENTS; i++) {
      const a0 = -Math.PI / 2 + i * (TAU / SHIELD_SEGMENTS) + gap / 2;
      const a1 = a0 + TAU / SHIELD_SEGMENTS - gap;
      const on = i < shield;
      ctx.beginPath();
      ctx.arc(0, 0, SHIELD_R, a0, a1);
      if (look === 'toy') {
        ctx.lineWidth = on ? 8 : 3;
        ctx.strokeStyle = on ? 'rgba(125,211,252,0.9)' : 'rgba(125,211,252,0.18)';
        ctx.lineCap = 'round';
        ctx.stroke();
      } else {
        if (on) glowStroke(ctx, '#f0abfc', 4);
        else {
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = 'rgba(240,171,252,0.2)';
          ctx.stroke();
        }
      }
    }
    if (look === 'toy') this.toyPlanet(fx); else this.neonPlanet();
    ctx.rotate(fx.shipA);
    ctx.translate(52, 0);
    if (look === 'toy') this.toyRocket(); else this.neonRocket();
    ctx.restore();
  }

  toyPlanet(fx) {
    const ctx = this.ctx;
    const g = ctx.createRadialGradient(-14, -16, 6, 0, 0, PLANET_R);
    g.addColorStop(0, '#6ee7b7');
    g.addColorStop(0.7, '#10b981');
    g.addColorStop(1, '#047857');
    ctx.beginPath();
    ctx.arc(0, 0, PLANET_R, 0, TAU);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#064e3b';
    ctx.stroke();
    ctx.fillStyle = 'rgba(6,95,70,0.45)';
    ctx.beginPath();
    ctx.ellipse(16, 18, 12, 7, 0.5, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-20, 14, 7, 5, -0.3, 0, TAU);
    ctx.fill();
    const ouch = fx.faceKind === 'ouch' && fx.faceT > 0;
    const happy = fx.faceKind === 'happy' && fx.faceT > 0;
    ctx.fillStyle = '#064e3b';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      if (happy) {
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#064e3b';
        ctx.arc(s * 13, -6, 6, Math.PI + 0.3, -0.3);
        ctx.stroke();
      } else {
        ctx.ellipse(s * 13, -6, ouch ? 6 : 4.5, ouch ? 6 : 6.5, 0, 0, TAU);
        ctx.fill();
      }
    }
    ctx.beginPath();
    if (ouch) {
      ctx.ellipse(0, 14, 7, 8, 0, 0, TAU);
      ctx.fill();
    } else {
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#064e3b';
      ctx.arc(0, 6, happy ? 14 : 11, 0.3, Math.PI - 0.3);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(244,114,182,0.55)';
    ctx.beginPath();
    ctx.ellipse(-24, 6, 5, 3, 0, 0, TAU);
    ctx.ellipse(24, 6, 5, 3, 0, 0, TAU);
    ctx.fill();
  }

  neonPlanet() {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.arc(0, 0, PLANET_R, 0, TAU);
    ctx.fillStyle = 'rgba(34,211,238,0.08)';
    ctx.fill();
    glowStroke(ctx, '#22d3ee', 2.5);
    ctx.beginPath();
    ctx.arc(0, 0, PLANET_R * 0.6, 0, TAU);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, PLANET_R * 1.25, PLANET_R * 0.35, -0.35, 0, TAU);
    ctx.strokeStyle = 'rgba(34,211,238,0.6)';
    ctx.stroke();
  }

  toyRocket() {
    const ctx = this.ctx;
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(-6, -4); ctx.lineTo(-12, -11); ctx.lineTo(-2, -6);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-6, 4); ctx.lineTo(-12, 11); ctx.lineTo(-2, 6);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(2, 0, 13, 7.5, 0, 0, TAU);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#1e1b4b';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(5, 0, 3.4, 0, TAU);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(12, -4); ctx.quadraticCurveTo(19, 0, 12, 4);
    ctx.closePath();
    ctx.fill();
  }

  neonRocket() {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(14, 0); ctx.lineTo(-9, -8); ctx.lineTo(-4, 0); ctx.lineTo(-9, 8);
    ctx.closePath();
    glowStroke(ctx, '#f0abfc', 2);
  }

  drawShots(fx, look) {
    const ctx = this.ctx;
    for (const sh of fx.shots) {
      const k = Math.min(1, sh.t / SHOT_SECONDS);
      const tx = sh.rock.x;
      const ty = sh.rock.y;
      const hx = sh.x0 + (tx - sh.x0) * k;
      const hy = sh.y0 + (ty - sh.y0) * k;
      const k0 = Math.max(0, k - 0.35);
      const bx = sh.x0 + (tx - sh.x0) * k0;
      const by = sh.y0 + (ty - sh.y0) * k0;
      const col = look === 'toy' ? '#fde68a' : '#f0abfc';
      ctx.save();
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(hx, hy);
      glowStroke(ctx, col, sh.final ? 7 : 4);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = sh.final ? 3 : 1.6;
      ctx.stroke();
      ctx.restore();
    }
  }

  drawParts(fx, look) {
    const ctx = this.ctx;
    for (const q of fx.parts) {
      ctx.save();
      ctx.globalAlpha = 1 - q.t / q.life;
      ctx.translate(q.x, q.y);
      ctx.rotate(q.rot);
      if (look === 'neon') {
        ctx.strokeStyle = q.color === '#7dd3fc' ? '#7dd3fc' : '#22d3ee';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-q.size, 0);
        ctx.lineTo(q.size, 0);
        ctx.stroke();
      } else if (q.kind === 'conf') {
        ctx.fillStyle = q.color;
        ctx.fillRect(-q.size / 2, -q.size / 4, q.size, q.size / 2);
      } else {
        ctx.fillStyle = q.color;
        ctx.beginPath();
        ctx.moveTo(-q.size, -q.size * 0.6);
        ctx.lineTo(q.size, -q.size * 0.3);
        ctx.lineTo(q.size * 0.4, q.size);
        ctx.lineTo(-q.size * 0.7, q.size * 0.5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    for (const g of fx.rings) {
      const k = g.t / g.life;
      ctx.save();
      ctx.globalAlpha = 1 - k;
      ctx.lineWidth = 4 * (1 - k) + 1;
      ctx.strokeStyle = look === 'toy' ? '#fde68a' : '#f0abfc';
      ctx.beginPath();
      ctx.arc(g.x, g.y, g.r0 + (g.r1 - g.r0) * (1 - Math.pow(1 - k, 3)), 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
  }

  text(str, x, y, size, color, align = 'left', weight = 600, shadow = true) {
    const ctx = this.ctx;
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    if (shadow) {
      ctx.fillStyle = 'rgba(10,6,40,0.55)';
      ctx.fillText(str, x + 2, y + 3);
    }
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
  }

  drawStar(x, y, r, col) {
    const ctx = this.ctx;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? r * 0.45 : r;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
  }

  drawHud(game, fx, settings) {
    const ctx = this.ctx;
    const accent = settings.look === 'toy' ? '#fbbf24' : '#f0abfc';
    const tier = tierOf(game.streak);
    const lo = COMBO_AT[tier - 1];
    const hi = tier < 4 ? COMBO_AT[tier] : COMBO_AT[3] + 16;
    const prog = Math.min(1, (game.streak - lo) / (hi - lo));
    const band = ctx.createLinearGradient(0, 0, 0, 84);
    band.addColorStop(0, 'rgba(10,6,35,0.6)');
    band.addColorStop(1, 'rgba(10,6,35,0)');
    ctx.fillStyle = band;
    ctx.fillRect(0, 0, W, 84);
    this.text(`x${tier}`, 24, 38, 40, accent, 'left', 700);
    this.text('combo', 84, 30, 14, '#c4b5fd', 'left', 500, false);
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    roundRect(ctx, 84, 42, 110, 9, 4.5);
    ctx.fill();
    ctx.fillStyle = accent;
    roundRect(ctx, 84, 42, Math.max(9, 110 * prog), 9, 4.5);
    ctx.fill();
    this.text(game.score.toLocaleString('en-US'), W - 24, 38, 32, '#ffffff', 'right', 700);
    this.text(game.mode === 'endless' ? 'endless' : 'score', W - 24, 64, 13, '#c4b5fd', 'right', 500, false);
    this.text(`Wave ${game.wave}`, W / 2, 26, 18, '#ffffff', 'center', 600);
    const dw = 14;
    const sx = W / 2 - ((WAVE_SIZE - 1) * dw) / 2;
    const gone = Math.max(0, game.spawned - game.rocks.length);
    for (let i = 0; i < WAVE_SIZE; i++) {
      ctx.beginPath();
      ctx.arc(sx + i * dw, 50, 4.5, 0, TAU);
      ctx.fillStyle = i < gone ? accent : 'rgba(255,255,255,0.22)';
      ctx.fill();
    }
    if (game.frozen) {
      // A steady border instead of a full-screen tint when flashes are reduced.
      if (settings.fewerFlashes) {
        ctx.lineWidth = 6;
        ctx.strokeStyle = 'rgba(125,211,252,0.6)';
        ctx.strokeRect(3, 3, W - 6, H - 6);
      } else {
        ctx.fillStyle = `rgba(125,211,252,${0.1 * Math.min(1, game.freezeT)})`;
        ctx.fillRect(0, 0, W, H);
      }
    }
    if (fx.hintT > 0) {
      ctx.globalAlpha = Math.min(1, fx.hintT);
      this.text('Type the word on any rock. Backspace lets go of a rock.', W / 2, H - 22, 17, '#e9d5ff', 'center', 500);
      ctx.globalAlpha = 1;
    }
    if (fx.noRock) {
      ctx.globalAlpha = Math.min(1, fx.noRock.t * 2);
      const lead = game.provider.track === 'letters' ? 'No rock shows' : 'No rock starts with';
      this.text(`${lead} “${fx.noRock.key}”`, W / 2, H - 50, 20, '#fca5a5', 'center', 600);
      ctx.globalAlpha = 1;
    }
    for (const f of fx.floats) {
      const k = f.t / f.life;
      const sc = f.pop ? (k < 0.15 ? 0.6 + (k / 0.15) * 0.6 : 1.2 - Math.min(0.2, k - 0.15)) : 1;
      ctx.save();
      ctx.globalAlpha = 1 - Math.max(0, (k - 0.6) / 0.4);
      ctx.translate(f.x, f.y - (f.pop ? 0 : k * 40));
      ctx.scale(sc, sc);
      this.text(f.text, 0, 0, f.size, f.color, 'center', 700);
      ctx.restore();
    }
    if (game.phase === 'clear') this.drawClear(game, accent);
    else if (game.phase === 'down') {
      roundRect(ctx, W / 2 - 250, 372, 500, 104, 22);
      ctx.fillStyle = 'rgba(15,10,45,0.78)';
      ctx.fill();
      this.text('Shield down!', W / 2, 408, 36, '#ffffff', 'center', 700);
      this.text(`No worries. Let's try wave ${game.wave} again.`, W / 2, 448, 17, '#e9d5ff', 'center', 500, false);
    }
  }

  drawClear(game, accent) {
    const ctx = this.ctx;
    const p = game.panel;
    const by = 372;
    roundRect(ctx, W / 2 - 250, by, 500, 160, 22);
    ctx.fillStyle = 'rgba(15,10,45,0.78)';
    ctx.fill();
    this.text(`Wave ${p.wave} clear!`, W / 2, by + 36, 36, '#ffffff', 'center', 700);
    for (let s = 0; s < 3; s++) this.drawStar(W / 2 - 44 + s * 44, by + 80, 16, s < p.stars ? accent : 'rgba(255,255,255,0.2)');
    this.text(`${Math.round(p.accuracy * 100)}% accuracy  ·  ${p.wpm} words a minute`, W / 2, by + 114, 17, '#e9d5ff', 'center', 500, false);
    this.text(`Next wave in ${Math.max(1, Math.ceil(game.phaseT))}  ·  Enter to go now`, W / 2, by + 140, 14, '#c4b5fd', 'center', 500, false);
  }
}
