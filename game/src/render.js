// render.js — every picture in the game is drawn here, in canvas, by hand.
// No image files, no assets: wooden walls, the cliff sea, the great lens,
// Mara herself and old Bram are all shapes, gradients and strokes.
// drawScene(ctx, state, dt) paints one frame; anim time accumulates inside.

import { SCENE_INFO, visibleHotspots } from './scenes.js';

let animT = 0;

function sky(ctx, top, bottom, stars) {
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 560);
  if (stars) {
    ctx.fillStyle = '#e8eefc';
    for (let i = 0; i < 90; i++) {
      const x = (i * 137.5) % 1280;
      const y = (i * 89.3) % 300;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(animT * 0.7 + i));
      ctx.globalAlpha = tw * 0.9;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
}

function moon(ctx, x, y) {
  const g = ctx.createRadialGradient(x, y, 8, x, y, 60);
  g.addColorStop(0, 'rgba(255, 240, 200, 0.95)');
  g.addColorStop(0.35, 'rgba(255, 240, 200, 0.35)');
  g.addColorStop(1, 'rgba(255, 240, 200, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fdf3d0';
  ctx.beginPath();
  ctx.arc(x, y, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8d9a8';
  ctx.beginPath();
  ctx.arc(x - 8, y - 6, 5, 0, Math.PI * 2);
  ctx.arc(x + 9, y + 8, 4, 0, Math.PI * 2);
  ctx.fill();
}

function sea(ctx, y, lit) {
  const g = ctx.createLinearGradient(0, y, 0, 720);
  g.addColorStop(0, lit ? '#274b6d' : '#142c46');
  g.addColorStop(1, '#0a1626');
  ctx.fillStyle = g;
  ctx.fillRect(0, y, 1280, 720 - y);
  // moon path on the water
  ctx.fillStyle = lit ? 'rgba(255, 220, 140, 0.35)' : 'rgba(220, 230, 250, 0.16)';
  for (let i = 0; i < 7; i++) {
    const w = 60 + i * 26;
    const yy = y + 14 + i * 16;
    const wob = Math.sin(animT * 1.4 + i * 2) * 8;
    ctx.fillRect(640 - w / 2 + wob, yy, w, 3);
  }
  // wave lines
  ctx.strokeStyle = 'rgba(180, 210, 240, 0.18)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const yy = y + 30 + i * 26;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 32) {
      const yo = Math.sin(x * 0.02 + animT * 1.2 + i * 1.7) * 4;
      if (x === 0) ctx.moveTo(x, yy + yo);
      else ctx.lineTo(x, yy + yo);
    }
    ctx.stroke();
  }
}

function plankWall(ctx, x, y, w, h, base, dark) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  for (let yy = y + 34; yy < y + h; yy += 34) {
    ctx.beginPath();
    ctx.moveTo(x, yy);
    ctx.lineTo(x + w, yy);
    ctx.stroke();
  }
  // knots
  ctx.fillStyle = dark;
  for (let i = 0; i < 6; i++) {
    const kx = x + 90 + i * 190;
    const ky = y + 60 + (i % 3) * 120;
    ctx.beginPath();
    ctx.ellipse(kx, ky, 9, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMara(ctx, x, groundY, facing, walking) {
  const bob = walking ? Math.abs(Math.sin(animT * 9)) * 4 : Math.sin(animT * 1.5) * 1.5;
  const y = groundY - bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  // cloak — the silhouette that reads at a glance
  const cloak = ctx.createLinearGradient(0, -96, 0, 0);
  cloak.addColorStop(0, '#5d2f35');
  cloak.addColorStop(1, '#3a1c22');
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.quadraticCurveTo(16, -92, 18, -60);
  ctx.quadraticCurveTo(24, -24, 26, 0);
  ctx.lineTo(-26, 0);
  ctx.quadraticCurveTo(-24, -24, -18, -60);
  ctx.quadraticCurveTo(-16, -92, 0, -96);
  ctx.fill();
  // amber trim
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-24, -4);
  ctx.lineTo(24, -4);
  ctx.stroke();
  // head + hood
  ctx.fillStyle = '#2c181d';
  ctx.beginPath();
  ctx.arc(0, -104, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(4, -102, 10, 0, Math.PI * 2);
  ctx.fill();
  // red scarf
  ctx.fillStyle = '#a33327';
  ctx.fillRect(-12, -92, 24, 7);
  ctx.beginPath();
  ctx.moveTo(10, -86);
  ctx.lineTo(22, -70 + Math.sin(animT * 3) * 3);
  ctx.lineTo(16, -68);
  ctx.lineTo(6, -84);
  ctx.fill();
  // lantern in her hand, warm glow
  const lg = ctx.createRadialGradient(24, -58, 2, 24, -58, 34);
  lg.addColorStop(0, 'rgba(255, 205, 110, 0.85)');
  lg.addColorStop(1, 'rgba(255, 205, 110, 0)');
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(24, -58, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1c1214';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, -66, 12, 16);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(20, -63, 8, 10);
  // feet
  const step = walking ? Math.sin(animT * 9) * 8 : 0;
  ctx.fillStyle = '#241014';
  ctx.beginPath();
  ctx.ellipse(-8 + step, -2, 7, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(8 - step, -2, 7, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBram(ctx, x, groundY) {
  const bob = Math.sin(animT * 1.1) * 1.5;
  ctx.save();
  ctx.translate(x, groundY - bob);
  // long coat
  ctx.fillStyle = '#3d4a3a';
  ctx.beginPath();
  ctx.moveTo(0, -118);
  ctx.quadraticCurveTo(22, -112, 24, -70);
  ctx.quadraticCurveTo(28, -30, 30, 0);
  ctx.lineTo(-30, 0);
  ctx.quadraticCurveTo(-28, -30, -24, -70);
  ctx.quadraticCurveTo(-22, -112, 0, -118);
  ctx.fill();
  // beard
  ctx.fillStyle = '#d8d2c2';
  ctx.beginPath();
  ctx.moveTo(-12, -128);
  ctx.quadraticCurveTo(0, -96, 12, -128);
  ctx.quadraticCurveTo(8, -112, 0, -110);
  ctx.quadraticCurveTo(-8, -112, -12, -128);
  ctx.fill();
  // face + cap
  ctx.fillStyle = '#d9a986';
  ctx.beginPath();
  ctx.arc(0, -132, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#31402e';
  ctx.beginPath();
  ctx.arc(0, -140, 14, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-16, -142, 32, 5);
  // fishing rod leaning on his shoulder
  ctx.strokeStyle = '#6b543a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(24, -10);
  ctx.lineTo(52, -150);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(220, 230, 240, 0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(52, -150);
  ctx.quadraticCurveTo(70, -90, 58, -30);
  ctx.stroke();
  ctx.restore();
}

function drawHotspotMarks(ctx, state) {
  const hotspots = visibleHotspots(state, state.scene);
  for (const h of hotspots) {
    const isHover = state.hoverHotspot === h.id;
    const pulse = 0.55 + 0.45 * Math.sin(animT * 2.4 + h.x);
    if (isHover) {
      ctx.strokeStyle = `rgba(255, 217, 138, ${0.7 + 0.3 * pulse})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.r * 0.82, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `rgba(255, 217, 138, ${0.25 + 0.2 * pulse})`;
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.r * 0.82, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // a quiet glint so the spot reads as usable even unhovered
      ctx.fillStyle = `rgba(255, 217, 138, ${0.35 + 0.25 * pulse})`;
      ctx.beginPath();
      ctx.arc(h.x, h.y - h.r * 0.55, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ---------------- the cottage ----------------
function drawCottage(ctx, state) {
  plankWall(ctx, 0, 0, 1280, 560, '#6b4a2f', '#4a2f1c');
  // rug
  ctx.fillStyle = '#7a2e2a';
  ctx.beginPath();
  ctx.ellipse(640, 640, 300, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 640, 260, 32, 0, 0, Math.PI * 2);
  ctx.stroke();
  // window with the sea beyond
  ctx.fillStyle = '#2c1c10';
  ctx.fillRect(560, 210, 180, 180);
  const wg = ctx.createLinearGradient(0, 220, 0, 380);
  wg.addColorStop(0, '#1c3350');
  wg.addColorStop(1, '#0e1e30');
  ctx.fillStyle = wg;
  ctx.fillRect(572, 222, 156, 156);
  ctx.fillStyle = '#f2e8d5';
  ctx.beginPath();
  ctx.arc(690, 252, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#274b6d';
  ctx.fillRect(572, 330, 156, 48);
  ctx.strokeStyle = '#2c1c10';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(650, 222);
  ctx.lineTo(650, 378);
  ctx.moveTo(572, 300);
  ctx.lineTo(728, 300);
  ctx.stroke();
  // fireplace
  ctx.fillStyle = '#5a5148';
  ctx.fillRect(60, 380, 180, 180);
  ctx.fillStyle = '#241a12';
  ctx.fillRect(90, 440, 120, 120);
  ctx.fillStyle = '#3a3a3a';
  ctx.beginPath();
  ctx.arc(150, 520, 34, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#8a7a68';
  ctx.fillRect(50, 360, 200, 24);
  // desk with the letter
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(260, 440, 220, 16);
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(272, 456, 14, 110);
  ctx.fillRect(454, 456, 14, 110);
  ctx.fillStyle = '#f2e8d5';
  ctx.save();
  ctx.translate(336, 428);
  ctx.rotate(-0.12);
  ctx.fillRect(-34, -22, 68, 44);
  ctx.strokeStyle = '#8a7a68';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-26, -12 + i * 9);
    ctx.lineTo(26, -12 + i * 9);
    ctx.stroke();
  }
  ctx.restore();
  // inkwell + candle on the desk
  ctx.fillStyle = '#1c1214';
  ctx.beginPath();
  ctx.arc(428, 432, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2e8d5';
  ctx.fillRect(392, 404, 10, 30);
  const cg = ctx.createRadialGradient(397, 400, 2, 397, 400, 30);
  cg.addColorStop(0, 'rgba(255, 200, 100, 0.7)');
  cg.addColorStop(1, 'rgba(255, 200, 100, 0)');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(397, 400, 30, 0, Math.PI * 2);
  ctx.fill();
  // oil can on the side table
  if (!state.flags.oilTaken) {
    ctx.fillStyle = '#7a6a4a';
    ctx.beginPath();
    ctx.ellipse(528, 470, 26, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(516, 436, 24, 22);
    ctx.strokeStyle = '#5a4a2a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(540, 442);
    ctx.quadraticCurveTo(566, 430, 570, 452);
    ctx.stroke();
  }
  // drawer chest
  ctx.fillStyle = '#5d3d24';
  ctx.fillRect(800, 400, 170, 166);
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 2;
  ctx.strokeRect(812, 412, 146, 60);
  ctx.strokeRect(812, 484, 146, 60);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(885, 442, 6, 0, Math.PI * 2);
  ctx.arc(885, 514, 6, 0, Math.PI * 2);
  ctx.fill();
  if (state.flags.wickTaken) {
    ctx.fillStyle = '#2c1c10';
    ctx.fillRect(812, 412, 146, 60);
  } else {
    ctx.fillStyle = '#e8dcc2';
    ctx.beginPath();
    ctx.arc(872, 440, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // key on its hook by the door
  if (!state.flags.hasKey) {
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(1124, 318, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1124, 328);
    ctx.lineTo(1124, 344);
    ctx.moveTo(1118, 340);
    ctx.lineTo(1130, 340);
    ctx.stroke();
  }
  // door
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(1140, 330, 110, 236);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.strokeRect(1148, 338, 94, 220);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(1158, 452, 6, 0, Math.PI * 2);
  ctx.fill();
  // hanging lamp
  ctx.strokeStyle = '#1c1214';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 0);
  ctx.lineTo(640, 130);
  ctx.stroke();
  const hg = ctx.createRadialGradient(640, 150, 4, 640, 150, 90);
  hg.addColorStop(0, 'rgba(255, 205, 110, 0.5)');
  hg.addColorStop(1, 'rgba(255, 205, 110, 0)');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(640, 150, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(640, 150, 12, 0, Math.PI * 2);
  ctx.fill();
  // floor
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(0, 560, 1280, 160);
  ctx.strokeStyle = '#33200f';
  ctx.lineWidth = 2;
  for (let x = 0; x < 1280; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x - 30, 720);
    ctx.stroke();
  }
}

// ---------------- the cliff path ----------------
function drawCliff(ctx, state) {
  sky(ctx, '#0e1e33', '#274b6d', true);
  moon(ctx, 1010, 110);
  sea(ctx, 430, state.flags.lampLit);
  // the lighthouse, tall on the right
  const lg = ctx.createLinearGradient(1000, 120, 1120, 560);
  lg.addColorStop(0, '#8a7a68');
  lg.addColorStop(1, '#4a3a2c');
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.moveTo(1020, 560);
  ctx.lineTo(1040, 180);
  ctx.lineTo(1100, 180);
  ctx.lineTo(1120, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c1c10';
  ctx.fillRect(1032, 150, 76, 34);
  // lamp room glass
  if (state.flags.lampLit) {
    const bg = ctx.createRadialGradient(1070, 167, 4, 1070, 167, 120);
    bg.addColorStop(0, 'rgba(255, 220, 130, 0.95)');
    bg.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(1070, 167, 120, 0, Math.PI * 2);
    ctx.fill();
    // the beam across the sea
    ctx.fillStyle = 'rgba(255, 225, 150, 0.22)';
    ctx.beginPath();
    ctx.moveTo(1070, 167);
    ctx.lineTo(300, 120 + Math.sin(animT * 0.5) * 30);
    ctx.lineTo(300, 210 + Math.sin(animT * 0.5) * 30);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = state.flags.lampLit ? '#ffe9a8' : '#3a2c1c';
  ctx.fillRect(1040, 156, 60, 22);
  ctx.fillStyle = '#1c1214';
  ctx.fillRect(1028, 142, 84, 8);
  // the door at the tower base
  ctx.fillStyle = state.flags.doorUnlocked ? '#1c1214' : '#2c1c10';
  ctx.fillRect(1044, 470, 52, 90);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  ctx.strokeRect(1044, 470, 52, 90);
  // cliff ground
  ctx.fillStyle = '#3d3a33';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.quadraticCurveTo(320, 520, 640, 560);
  ctx.quadraticCurveTo(960, 600, 1280, 560);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#55504a';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.quadraticCurveTo(320, 520, 640, 560);
  ctx.quadraticCurveTo(960, 600, 1280, 560);
  ctx.lineTo(1280, 600);
  ctx.lineTo(0, 600);
  ctx.closePath();
  ctx.fill();
  // cottage, small, on the left
  ctx.fillStyle = '#5d3d24';
  ctx.fillRect(20, 470, 120, 90);
  ctx.fillStyle = '#7a2e2a';
  ctx.beginPath();
  ctx.moveTo(10, 472);
  ctx.lineTo(80, 420);
  ctx.lineTo(150, 472);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(66, 500, 28, 30);
  // lantern post
  ctx.strokeStyle = '#1c1214';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(762, 560);
  ctx.lineTo(762, 420);
  ctx.stroke();
  ctx.fillStyle = '#2c1c10';
  ctx.fillRect(748, 400, 28, 26);
  ctx.fillStyle = 'rgba(255, 220, 140, 0.12)';
  ctx.fillRect(751, 403, 22, 20);
  // gull nest in the rocks
  ctx.fillStyle = '#4a443c';
  ctx.beginPath();
  ctx.ellipse(178, 530, 52, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(178, 522, 34, 10, 0, 0, Math.PI * 2);
  ctx.stroke();
  // the gull
  const gx = 178 + Math.sin(animT * 0.8) * 4;
  ctx.fillStyle = '#e8e8e2';
  ctx.beginPath();
  ctx.ellipse(gx, 506, 16, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(gx + 14, 500, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(gx + 19, 500);
  ctx.lineTo(gx + 26, 502);
  ctx.lineTo(gx + 19, 504);
  ctx.fill();
  // tide pool
  ctx.fillStyle = '#1c3a52';
  ctx.beginPath();
  ctx.ellipse(606, 600, 64, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(180, 210, 240, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(606, 600, 52, 10, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Bram stands by the path
  drawBram(ctx, 424, 560);
  // a couple of distant gulls
  ctx.strokeStyle = 'rgba(230, 235, 245, 0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const bx = 300 + i * 130 + Math.sin(animT * 0.4 + i) * 20;
    const by = 120 + i * 36 + Math.cos(animT * 0.6 + i) * 8;
    ctx.beginPath();
    ctx.moveTo(bx - 10, by);
    ctx.quadraticCurveTo(bx - 4, by - 7, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 7, bx + 10, by);
    ctx.stroke();
  }
}

// ---------------- the lamp room ----------------
function drawLampRoom(ctx, state) {
  // round tower walls
  const wg = ctx.createLinearGradient(0, 0, 1280, 0);
  wg.addColorStop(0, '#3a2c1c');
  wg.addColorStop(0.5, '#5d4630');
  wg.addColorStop(1, '#3a2c1c');
  ctx.fillStyle = wg;
  ctx.fillRect(0, 0, 1280, 606);
  // great arched windows
  for (const wx of [120, 1080]) {
    ctx.fillStyle = '#0e1e33';
    ctx.beginPath();
    ctx.moveTo(wx, 420);
    ctx.lineTo(wx, 260);
    ctx.quadraticCurveTo(wx + 60, 190, wx + 120, 260);
    ctx.lineTo(wx + 120, 420);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#274b6d';
    ctx.beginPath();
    ctx.moveTo(wx + 10, 420);
    ctx.lineTo(wx + 10, 268);
    ctx.quadraticCurveTo(wx + 60, 206, wx + 110, 268);
    ctx.lineTo(wx + 110, 420);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8eefc';
    ctx.beginPath();
    ctx.arc(wx + 60, 260, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3a2c1c';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(wx + 60, 210);
    ctx.lineTo(wx + 60, 420);
    ctx.moveTo(wx + 10, 320);
    ctx.lineTo(wx + 110, 320);
    ctx.stroke();
  }
  // floor
  ctx.fillStyle = '#2c2014';
  ctx.fillRect(0, 606, 1280, 114);
  ctx.strokeStyle = '#1c1214';
  ctx.lineWidth = 2;
  for (let x = 0; x < 1280; x += 110) {
    ctx.beginPath();
    ctx.moveTo(x, 606);
    ctx.lineTo(x - 40, 720);
    ctx.stroke();
  }
  // the great lens housing
  ctx.fillStyle = '#4a3a2c';
  ctx.fillRect(500, 420, 280, 60);
  ctx.fillStyle = '#6b543a';
  ctx.fillRect(480, 400, 320, 24);
  // the lens itself — a great glass eye
  const lensG = ctx.createRadialGradient(640, 296, 20, 640, 296, 130);
  if (state.flags.lampLit) {
    lensG.addColorStop(0, 'rgba(255, 240, 180, 0.98)');
    lensG.addColorStop(0.6, 'rgba(255, 210, 110, 0.75)');
    lensG.addColorStop(1, 'rgba(255, 200, 90, 0.15)');
  } else {
    lensG.addColorStop(0, 'rgba(200, 225, 245, 0.5)');
    lensG.addColorStop(0.7, 'rgba(160, 195, 225, 0.3)');
    lensG.addColorStop(1, 'rgba(140, 170, 205, 0.08)');
  }
  ctx.fillStyle = lensG;
  ctx.beginPath();
  ctx.arc(640, 296, 128, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c1c10';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(640, 296, 128, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(640, 296, 96, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(640, 296, 60, 0, Math.PI * 2);
  ctx.stroke();
  // rotating prisms inside the lens once it is aligned
  if (state.flags.lensAligned || state.flags.lampLit) {
    ctx.save();
    ctx.translate(640, 296);
    ctx.rotate(animT * 0.25);
    ctx.strokeStyle = 'rgba(255, 240, 190, 0.8)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -118);
      ctx.stroke();
    }
    ctx.restore();
  }
  // the three crank marks on the lens ring
  const marks = [
    { id: 'star', x: 534, y: 190, glyph: '★' },
    { id: 'gull', x: 746, y: 190, glyph: '≋' },
    { id: 'home', x: 640, y: 146, glyph: '⌂' },
  ];
  for (const m of marks) {
    const done = state.lensOrder.indexOf(m.id) < state.lensProgress;
    ctx.fillStyle = done ? '#ffd98a' : '#8a7a5a';
    ctx.beginPath();
    ctx.arc(m.x, m.y, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2c1c10';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#1c1214';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(m.glyph, m.x, m.y + 1);
  }
  // the lamp wick housing under the lens
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(600, 424, 80, 40);
  if (state.flags.wickInstalled) {
    ctx.fillStyle = '#e8dcc2';
    ctx.fillRect(632, 408, 16, 18);
  }
  if (state.flags.lampLit) {
    const fg = ctx.createRadialGradient(640, 400, 4, 640, 400, 200);
    fg.addColorStop(0, 'rgba(255, 220, 130, 0.9)');
    fg.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(640, 400, 200, 0, Math.PI * 2);
    ctx.fill();
    // flame
    ctx.fillStyle = '#ffdf8a';
    ctx.beginPath();
    ctx.ellipse(640, 396, 9, 16 + Math.sin(animT * 7) * 3, 0, 0, Math.PI * 2);
    ctx.fill();
    // beams out of the windows
    ctx.fillStyle = 'rgba(255, 225, 150, 0.18)';
    ctx.beginPath();
    ctx.moveTo(180, 300);
    ctx.lineTo(0, 220);
    ctx.lineTo(0, 380);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(1100, 300);
    ctx.lineTo(1280, 220);
    ctx.lineTo(1280, 380);
    ctx.closePath();
    ctx.fill();
  }
  // the crank wheel
  ctx.strokeStyle = '#2c1c10';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(880, 500, 52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(880, 448);
  ctx.lineTo(880, 552);
  ctx.moveTo(828, 500);
  ctx.lineTo(932, 500);
  ctx.stroke();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(880, 500, 10, 0, Math.PI * 2);
  ctx.fill();
  // stairs down
  ctx.fillStyle = '#3a2c1c';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(1100 + i * 14, 560 + i * 10, 130 - i * 14, 10);
  }
}

export function drawScene(ctx, state, dt) {
  animT += dt / 1000;
  ctx.clearRect(0, 0, 1280, 720);
  if (state.scene === 'cottage') drawCottage(ctx, state);
  else if (state.scene === 'cliff') drawCliff(ctx, state);
  else drawLampRoom(ctx, state);
  // Mara walks the ground line of the current scene.
  drawMara(ctx, state.playerX, SCENE_INFO[state.scene].groundY, state.facing, state.walking);
  drawHotspotMarks(ctx, state);
}
