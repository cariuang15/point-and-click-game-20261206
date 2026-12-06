// The two rooms and the ending, painted in code: every wall, flame, face and wave is drawn
// with canvas shapes and gradients, so the game ships no image files at all. Hotspots are
// defined here too — each one knows its label, its verb, where Mara stands to use it, and
// whether it is still there to be used.

import { PALETTE, FIELD } from './config.js';
import { createRandom, scatter } from './random.js';

const FLOOR_Y = 470;

/** A hotspot the player can click: label and verb for the hover line, and the floor spot. */
function hotspot(id, label, verb, rect, anchorX, visible) {
  return { id, label, verb, rect, anchorX, visible: visible ?? (() => true) };
}

export const HOTSPOTS = {
  cottage: [
    hotspot('oilcan', 'the oil can', 'Take', { x: 860, y: 130, w: 110, h: 80 }, 900, (s) => !s.flags.hasOil),
    hotspot('matches', 'the matches', 'Take', { x: 1010, y: 380, w: 120, h: 70 }, 1060, (s) => !s.flags.hasMatches),
    hotspot('note', "father's note", 'Read', { x: 590, y: 400, w: 120, h: 60 }, 640),
    hotspot('tomas', 'old Tomas', 'Talk to', { x: 250, y: 300, w: 150, h: 175 }, 420),
    hotspot('window', 'the window', 'Look at', { x: 380, y: 80, w: 140, h: 190 }, 450),
    hotspot('fireplace', 'the fireplace', 'Look at', { x: 40, y: 290, w: 170, h: 185 }, 200),
    hotspot('door', 'the stair door', 'Go through', { x: 1130, y: 130, w: 130, h: 345 }, 1130),
  ],
  lamp: [
    hotspot('lamp', 'the great lamp', 'Look at', { x: 560, y: 280, w: 180, h: 195 }, 640),
    hotspot('lens', 'the great lens', 'Look at', { x: 520, y: 90, w: 260, h: 190 }, 640),
    hotspot('crank', 'the crank', 'Turn', { x: 900, y: 300, w: 140, h: 175 }, 930),
    hotspot('sea', 'the stormy sea', 'Look at', { x: 60, y: 60, w: 380, h: 260 }, 250),
    hotspot('stairs', 'the stairs down', 'Go down', { x: 1100, y: 200, w: 150, h: 275 }, 1130),
  ],
};

/** The hotspots a player can click right now, in the current scene. */
export function visibleHotspots(state) {
  return HOTSPOTS[state.scene].filter((h) => h.visible(state));
}

/** The hotspot under a point in the scene, or null. */
export function hotspotAt(state, x, y) {
  if (y > FIELD.sceneHeight) return null;
  for (const h of visibleHotspots(state)) {
    const r = h.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return h;
  }
  return null;
}

// ---- shared painting helpers ----

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function glow(ctx, x, y, radius, colour, alpha) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, colour);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

/** A window on a stormy night: rain streaks, a low moon, and the dark sea beyond. */
function paintStormWindow(ctx, x, y, w, h, time) {
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.6, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.sea);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(x + w * 0.72, y + h * 0.26, 16, 0, Math.PI * 2);
  ctx.fill();
  const random = createRandom(77);
  for (const star of scatter(random, 24, x, y, w, h * 0.5)) {
    ctx.fillStyle = 'rgba(244,233,200,0.8)';
    ctx.fillRect(star.x, star.y, star.r, star.r);
  }
  ctx.strokeStyle = 'rgba(180,210,230,0.5)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 14; i += 1) {
    const rx = x + ((i * 53 + time * 260) % (w + 40)) - 20;
    const ry = y + ((i * 97 + time * 420) % (h + 40)) - 20;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 6, ry + 18);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(x, y + h * 0.72, w, h * 0.28);
  ctx.fillStyle = PALETTE.seaLight;
  for (let i = 0; i < 5; i += 1) {
    const wy = y + h * 0.76 + i * 9;
    ctx.beginPath();
    ctx.moveTo(x + 8, wy);
    ctx.quadraticCurveTo(x + w * 0.3, wy - 5 - Math.sin(time * 2 + i) * 2, x + w * 0.55, wy);
    ctx.quadraticCurveTo(x + w * 0.8, wy + 4, x + w - 8, wy);
    ctx.strokeStyle = 'rgba(120,180,200,0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 8;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
}

// ---- characters ----

/** Mara, the keeper's daughter: red shawl, dark bun, a silhouette that reads at a glance. */
export function drawMara(ctx, x, y, facing, bob, time) {
  const lift = Math.abs(Math.sin(bob)) * 4;
  ctx.save();
  ctx.translate(x, y - lift);
  ctx.scale(facing, 1);
  // Dress.
  ctx.fillStyle = PALETTE.maraDress;
  ctx.beginPath();
  ctx.moveTo(-16, -78);
  ctx.quadraticCurveTo(-20, -30, -30, 0);
  ctx.lineTo(30, 0);
  ctx.quadraticCurveTo(20, -30, 16, -78);
  ctx.closePath();
  ctx.fill();
  // Shawl over the shoulders.
  ctx.fillStyle = PALETTE.maraShawl;
  ctx.beginPath();
  ctx.moveTo(-22, -82);
  ctx.quadraticCurveTo(0, -96, 22, -82);
  ctx.quadraticCurveTo(26, -58, 14, -52);
  ctx.quadraticCurveTo(0, -60, -14, -52);
  ctx.quadraticCurveTo(-26, -58, -22, -82);
  ctx.closePath();
  ctx.fill();
  // Arm, reaching a little forward.
  ctx.strokeStyle = PALETTE.maraSkin;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(12, -72);
  ctx.quadraticCurveTo(26, -58, 24 + Math.sin(time * 1.4) * 2, -44);
  ctx.stroke();
  // Head and hair.
  ctx.fillStyle = PALETTE.maraSkin;
  ctx.beginPath();
  ctx.arc(0, -102, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.maraHair;
  ctx.beginPath();
  ctx.arc(0, -106, 15, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-4, -120, 7, 0, Math.PI * 2);
  ctx.fill();
  // Eyes.
  ctx.fillStyle = '#1a1210';
  ctx.fillRect(4, -105, 2, 3);
  ctx.fillRect(10, -105, 2, 3);
  ctx.restore();
}

/** Old Tomas, seated by the fire in his blue coat, grey beard, flat cap. */
export function drawTomas(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  // Armchair.
  ctx.fillStyle = '#5a2e1e';
  roundRect(ctx, -52, -96, 104, 100, 14);
  ctx.fill();
  ctx.fillStyle = '#6e3a24';
  roundRect(ctx, -52, -96, 104, 46, 14);
  ctx.fill();
  // Body in a blue coat.
  ctx.fillStyle = PALETTE.tomasCoat;
  ctx.beginPath();
  ctx.moveTo(-30, -88);
  ctx.quadraticCurveTo(-34, -30, -38, -6);
  ctx.lineTo(38, -6);
  ctx.quadraticCurveTo(34, -30, 30, -88);
  ctx.closePath();
  ctx.fill();
  // Beard.
  ctx.fillStyle = PALETTE.tomasBeard;
  ctx.beginPath();
  ctx.moveTo(-13, -108);
  ctx.quadraticCurveTo(0, -78, 13, -108);
  ctx.quadraticCurveTo(10, -92, 0, -90);
  ctx.quadraticCurveTo(-10, -92, -13, -108);
  ctx.closePath();
  ctx.fill();
  // Head.
  ctx.fillStyle = PALETTE.tomasSkin;
  ctx.beginPath();
  ctx.arc(0, -112, 14, 0, Math.PI * 2);
  ctx.fill();
  // Flat cap.
  ctx.fillStyle = '#3a2e22';
  ctx.beginPath();
  ctx.arc(0, -118, 14, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-16, -120, 32, 4);
  // Eyes, half-closed in the firelight.
  ctx.fillStyle = '#1a1210';
  ctx.fillRect(-7, -114, 3, 2);
  ctx.fillRect(4, -114, 3, 2);
  // Pipe, with a curl of smoke.
  ctx.strokeStyle = '#6e4a26';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(10, -100);
  ctx.lineTo(24, -94);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(220,220,220,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(24, -96);
  ctx.quadraticCurveTo(30, -112 + Math.sin(time) * 3, 24, -124);
  ctx.stroke();
  ctx.restore();
}

// ---- the cottage ----

export function paintCottage(ctx, state, time) {
  // Walls and floor.
  const wall = ctx.createLinearGradient(0, 0, 0, FIELD.sceneHeight);
  wall.addColorStop(0, PALETTE.wall);
  wall.addColorStop(1, PALETTE.wallDark);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, FIELD.width, FIELD.sceneHeight);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let y = 40; y < 460; y += 46) ctx.fillRect(0, y, FIELD.width, 2);
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, FLOOR_Y, FIELD.width, FIELD.sceneHeight - FLOOR_Y);
  ctx.fillStyle = PALETTE.floorDark;
  for (let x = 0; x < FIELD.width; x += 90) ctx.fillRect(x, FLOOR_Y, 2, FIELD.sceneHeight - FLOOR_Y);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, FLOOR_Y, FIELD.width, 4);

  // Fireplace, far left, with a living fire.
  ctx.fillStyle = '#3c3a38';
  roundRect(ctx, 40, 290, 170, 180, 8);
  ctx.fill();
  ctx.fillStyle = '#241a12';
  roundRect(ctx, 70, 350, 110, 120, 8);
  ctx.fill();
  const flicker = 0.75 + Math.sin(time * 7) * 0.1 + Math.sin(time * 13) * 0.05;
  glow(ctx, 125, 420, 130 * flicker, 'rgba(255,154,60,0.55)', 0.8);
  ctx.fillStyle = PALETTE.fireCore;
  ctx.beginPath();
  ctx.moveTo(105, 460);
  ctx.quadraticCurveTo(100, 420, 118, 398);
  ctx.quadraticCurveTo(126, 420, 138, 408);
  ctx.quadraticCurveTo(150, 430, 145, 460);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.fireGlow;
  ctx.beginPath();
  ctx.moveTo(112, 460);
  ctx.quadraticCurveTo(116, 436, 125, 424);
  ctx.quadraticCurveTo(134, 440, 138, 460);
  ctx.closePath();
  ctx.fill();

  // Tomas in his chair by the fire.
  drawTomas(ctx, 305, FLOOR_Y, time);

  // Storm window on the back wall.
  paintStormWindow(ctx, 380, 80, 140, 190, time);

  // Table with the note.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(520, 430, 300, 14);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(540, 444, 12, 26);
  ctx.fillRect(788, 444, 12, 26);
  ctx.fillStyle = PALETTE.paper;
  ctx.save();
  ctx.translate(650, 420);
  ctx.rotate(-0.06);
  ctx.fillRect(-42, -16, 84, 32);
  ctx.strokeStyle = '#7a6a4a';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-34, -8 + i * 9);
    ctx.lineTo(30, -8 + i * 9);
    ctx.stroke();
  }
  ctx.restore();
  // A candle on the table.
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(742, 396, 10, 26);
  glow(ctx, 747, 392, 34, 'rgba(255,196,107,0.6)', 0.7);

  // Shelf with the oil can.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(830, 200, 190, 10);
  if (!state.flags.hasOil) {
    ctx.fillStyle = PALETTE.brassDark;
    roundRect(ctx, 880, 138, 64, 62, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    roundRect(ctx, 886, 144, 52, 50, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(930, 150, 26, 8);
    ctx.beginPath();
    ctx.moveTo(944, 128);
    ctx.lineTo(944, 146);
    ctx.lineWidth = 7;
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.stroke();
  }

  // Drawer with the matches.
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, 1010, 380, 120, 70, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(1024, 396, 92, 38);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(1070, 415, 6, 0, Math.PI * 2);
  ctx.fill();
  if (!state.flags.hasMatches) {
    ctx.fillStyle = '#c23b2e';
    ctx.save();
    ctx.translate(1070, 368);
    ctx.rotate(0.12);
    ctx.fillRect(-26, -10, 52, 20);
    ctx.fillStyle = PALETTE.paper;
    ctx.fillRect(-22, -6, 44, 12);
    ctx.restore();
  }

  // The stair door, right edge.
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, 1130, 130, 130, 340, 10);
  ctx.fill();
  ctx.fillStyle = '#2c1e10';
  roundRect(ctx, 1146, 150, 98, 300, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,196,107,0.25)';
  ctx.lineWidth = 3;
  ctx.strokeRect(1158, 162, 74, 120);
  ctx.strokeRect(1158, 300, 74, 120);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(1228, 310, 7, 0, Math.PI * 2);
  ctx.fill();
}

// ---- the lamp room ----

export function paintLampRoom(ctx, state, time) {
  const f = state.flags;
  // Iron walls and floor.
  const wall = ctx.createLinearGradient(0, 0, 0, FIELD.sceneHeight);
  wall.addColorStop(0, '#26313d');
  wall.addColorStop(1, '#1a222b');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, FIELD.width, FIELD.sceneHeight);
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let x = 0; x < FIELD.width; x += 160) ctx.fillRect(x, 0, 3, FIELD.sceneHeight);
  ctx.fillStyle = '#12181f';
  ctx.fillRect(0, FLOOR_Y, FIELD.width, FIELD.sceneHeight - FLOOR_Y);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let x = 0; x < FIELD.width; x += 110) ctx.fillRect(x, FLOOR_Y, 2, FIELD.sceneHeight - FLOOR_Y);

  // The great round window on the stormy sea.
  paintStormWindow(ctx, 60, 60, 380, 260, time);
  // The ship, low on the water.
  const shipX = 150 + Math.sin(time * 0.5) * 6;
  ctx.fillStyle = '#0a0f14';
  ctx.beginPath();
  ctx.moveTo(shipX - 42, 288);
  ctx.lineTo(shipX + 42, 288);
  ctx.lineTo(shipX + 30, 302);
  ctx.lineTo(shipX - 30, 302);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(shipX - 4, 248, 4, 42);
  ctx.fillStyle = f.lampLit ? '#ffd27a' : '#8a94a0';
  ctx.beginPath();
  ctx.arc(shipX, 244, 4, 0, Math.PI * 2);
  ctx.fill();

  // The great lens: glass panels in a brass frame.
  ctx.fillStyle = '#8a6a25';
  ctx.beginPath();
  ctx.arc(650, 190, 108, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = f.lampLit ? '#ffe9a8' : PALETTE.glass;
  ctx.globalAlpha = f.lampLit ? 0.95 : 0.55;
  ctx.beginPath();
  ctx.arc(650, 190, 92, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#8a6a25';
  ctx.lineWidth = 5;
  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(650, 190);
    ctx.lineTo(650 + Math.cos(angle) * 92, 190 + Math.sin(angle) * 92);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(650, 190, 46, 0, Math.PI * 2);
  ctx.stroke();
  if (f.lampLit) glow(ctx, 650, 190, 260, 'rgba(255,210,122,0.5)', 0.9);

  // The lamp pedestal and burner.
  ctx.fillStyle = '#3a3f45';
  ctx.fillRect(600, 300, 100, 40);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(616, 340, 68, 130);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(616, 340);
  ctx.lineTo(684, 340);
  ctx.lineTo(668, 300);
  ctx.lineTo(632, 300);
  ctx.closePath();
  ctx.fill();
  if (f.lampFilled) {
    ctx.fillStyle = '#2e1f0e';
    ctx.fillRect(632, 306, 36, 18);
  }
  if (f.wickUp) {
    ctx.strokeStyle = '#efe3c2';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(650, 300);
    ctx.lineTo(650, 282);
    ctx.stroke();
  }
  if (f.lampLit) {
    glow(ctx, 650, 272, 120, 'rgba(255,210,122,0.8)', 0.95);
    ctx.fillStyle = PALETTE.fireCore;
    ctx.beginPath();
    ctx.moveTo(638, 282);
    ctx.quadraticCurveTo(642, 258, 650, 248);
    ctx.quadraticCurveTo(658, 258, 662, 282);
    ctx.closePath();
    ctx.fill();
  }

  // The crank, right side.
  ctx.fillStyle = '#3a3f45';
  ctx.fillRect(930, 330, 60, 140);
  ctx.fillStyle = f.crankOiled ? PALETTE.brass : '#5a4a30';
  ctx.beginPath();
  ctx.arc(960, 330, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2f33';
  ctx.beginPath();
  ctx.arc(960, 330, 16, 0, Math.PI * 2);
  ctx.fill();
  const crankAngle = f.wickUp ? 1.2 : 0.3;
  ctx.strokeStyle = '#2c2f33';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(960, 330);
  ctx.lineTo(960 + Math.cos(crankAngle) * 42, 330 + Math.sin(crankAngle) * 42);
  ctx.stroke();
  if (!f.crankOiled) {
    ctx.strokeStyle = 'rgba(180,90,40,0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(930, 300);
    ctx.lineTo(990, 360);
    ctx.moveTo(990, 300);
    ctx.lineTo(930, 360);
    ctx.stroke();
  }

  // The stairs down, far right.
  ctx.fillStyle = '#0d1116';
  roundRect(ctx, 1100, 200, 150, 270, 8);
  ctx.fill();
  ctx.fillStyle = '#2a3138';
  for (let i = 0; i < 6; i += 1) ctx.fillRect(1112, 220 + i * 40, 126, 10);
}

// ---- the ending ----

export function paintEnding(ctx, state, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 380);
  sky.addColorStop(0, '#0b1e3a');
  sky.addColorStop(1, '#274b63');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, FIELD.width, 380);
  const random = createRandom(99);
  for (const star of scatter(random, 60, 0, 0, FIELD.width, 240)) {
    ctx.fillStyle = 'rgba(244,233,200,0.85)';
    ctx.fillRect(star.x, star.y, star.r, star.r);
  }
  // The lighthouse on the rocks, left.
  ctx.fillStyle = '#1a1210';
  ctx.beginPath();
  ctx.moveTo(60, 470);
  ctx.lineTo(84, 190);
  ctx.lineTo(136, 190);
  ctx.lineTo(160, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c221c';
  ctx.fillRect(78, 160, 64, 34);
  // The beam sweeps the sea.
  const sweep = Math.sin(time * 0.6) * 0.22;
  ctx.save();
  ctx.translate(110, 178);
  ctx.rotate(0.12 + sweep);
  const beam = ctx.createLinearGradient(0, 0, 1150, 0);
  beam.addColorStop(0, 'rgba(255,220,140,0.85)');
  beam.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(1150, -90);
  ctx.lineTo(1150, 90);
  ctx.lineTo(0, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  glow(ctx, 110, 178, 90, 'rgba(255,210,122,0.9)', 0.9);
  // The sea.
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(0, 380, FIELD.width, 220);
  ctx.strokeStyle = 'rgba(120,180,200,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i += 1) {
    const wy = 400 + i * 26;
    ctx.beginPath();
    ctx.moveTo(0, wy);
    ctx.quadraticCurveTo(320, wy - 6 - Math.sin(time + i) * 3, 640, wy);
    ctx.quadraticCurveTo(960, wy + 6, 1280, wy);
    ctx.stroke();
  }
  // The ship, turning for open water.
  const shipX = 880 + Math.sin(time * 0.4) * 8;
  ctx.fillStyle = '#0a0f14';
  ctx.beginPath();
  ctx.moveTo(shipX - 64, 448);
  ctx.lineTo(shipX + 64, 448);
  ctx.lineTo(shipX + 46, 470);
  ctx.lineTo(shipX - 46, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(shipX - 5, 392, 5, 58);
  ctx.fillRect(shipX + 18, 408, 4, 42);
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath();
  ctx.arc(shipX, 388, 5, 0, Math.PI * 2);
  ctx.fill();
}

// ---- hotspot glow ----

/** The pulsing golden ring that says "this can be used". */
export function drawHotspotGlow(ctx, hotspot, time) {
  const r = hotspot.rect;
  const pulse = 0.55 + Math.sin(time * 3 + r.x) * 0.2;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.strokeStyle = PALETTE.hotspot;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  roundRect(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 12);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = PALETTE.hotspot;
  const cx = r.x + r.w / 2;
  const cy = r.y - 14;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 8);
  ctx.lineTo(cx + 6, cy);
  ctx.lineTo(cx, cy + 8);
  ctx.lineTo(cx - 6, cy);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
