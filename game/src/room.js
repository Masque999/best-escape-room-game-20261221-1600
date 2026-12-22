// The room itself, drawn fresh every frame: a moonlit archive in one frame.
// Bookshelf, stained-glass window, painting, desk, safe and the great door —
// every lock and clue visible at once, as an escape room should be.
import { has } from "./state.js";

export const HOTSPOTS = [
  { id: "shelf", x: 36, y: 96, w: 250, h: 464, label: "Bookshelf" },
  { id: "window", x: 322, y: 84, w: 210, h: 300, label: "Stained-glass window" },
  { id: "painting", x: 566, y: 100, w: 230, h: 180, label: "Painting of moons" },
  { id: "clock", x: 828, y: 96, w: 92, h: 92, label: "Stopped clock" },
  { id: "note", x: 588, y: 378, w: 92, h: 34, label: "Desk blotter" },
  { id: "drawer", x: 560, y: 448, w: 168, h: 72, label: "Desk drawer" },
  { id: "lamp", x: 752, y: 322, w: 84, h: 92, label: "Oil lamp" },
  { id: "safe", x: 852, y: 416, w: 156, h: 144, label: "Iron safe" },
  { id: "door", x: 1046, y: 92, w: 196, h: 468, label: "The great door" },
  { id: "plant", x: 322, y: 452, w: 96, h: 112, label: "Fern" },
  { id: "rug", x: 452, y: 566, w: 376, h: 58, label: "Worn rug" },
];

const BOOK_COLOURS = {
  crimson: "#9e2b35", gold: "#c9972f", teal: "#1f7a72", violet: "#6b4a9e",
  moss: "#5a6e3c", umber: "#7a5230", slate: "#46586a", bone: "#cbbfa3",
};
// Shelf rows, top to bottom. The second row carries the window's colours.
export const SHELF_ROWS = [
  ["slate", "umber", "moss", "bone", "slate", "violet", "umber", "moss"],
  ["teal", "crimson", "bone", "gold", "slate", "violet", "moss", "umber"],
  ["umber", "moss", "gold", "slate", "crimson", "bone", "teal", "violet"],
];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function fill(ctx, colour, x, y, w, h, r = 0) {
  ctx.fillStyle = colour;
  if (r) { rr(ctx, x, y, w, h, r); ctx.fill(); } else ctx.fillRect(x, y, w, h);
}
function text(ctx, s, x, y, font, colour, align = "left") {
  ctx.font = font; ctx.fillStyle = colour; ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillText(s, x, y);
}

function drawWalls(ctx, t) {
  const wall = ctx.createLinearGradient(0, 54, 0, 560);
  wall.addColorStop(0, "#1d2f3a"); wall.addColorStop(0.7, "#16242f"); wall.addColorStop(1, "#101b24");
  fill(ctx, wall, 0, 54, 1280, 506);
  // Damask dots, barely there.
  ctx.fillStyle = "rgba(232,221,196,0.045)";
  for (let x = 24; x < 1280; x += 48)
    for (let y = 84; y < 470; y += 48) {
      ctx.beginPath(); ctx.arc(x + ((y / 48) % 2) * 24, y, 3, 0, 7); ctx.fill();
    }
  fill(ctx, "#0d151d", 0, 470, 1280, 90); // wainscot shadow band
  ctx.strokeStyle = "rgba(201,151,47,0.25)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 470); ctx.lineTo(1280, 470); ctx.stroke();
  // Floorboards running away from the viewer.
  const floor = ctx.createLinearGradient(0, 560, 0, 632);
  floor.addColorStop(0, "#3a2a1c"); floor.addColorStop(1, "#241809");
  fill(ctx, floor, 0, 560, 1280, 72);
  ctx.strokeStyle = "rgba(0,0,0,0.45)"; ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    ctx.beginPath(); ctx.moveTo(i * 128, 632); ctx.lineTo(640 + (i * 128 - 640) * 0.82, 560); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 596); ctx.lineTo(1280, 596); ctx.stroke();
  // Rug: burgundy field, gold border, moth at its heart.
  ctx.save();
  ctx.translate(640, 598); ctx.scale(1, 0.24);
  ctx.fillStyle = "#5e1f2a"; ctx.beginPath(); ctx.arc(0, 0, 220, 0, 7); ctx.fill();
  ctx.strokeStyle = "#c9972f"; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 202, 0, 7); ctx.stroke();
  ctx.strokeStyle = "rgba(232,221,196,0.5)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 150, 0, 7); ctx.stroke();
  ctx.restore();
  drawMoth(ctx, 640, 598, 15, "#c9972f", t);
}

export function drawMoth(ctx, x, y, s, colour, t) {
  const flap = 0.55 + 0.45 * Math.sin(t / 90 + x);
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = colour;
  for (const side of [-1, 1]) {
    ctx.save(); ctx.scale(side * flap, 1);
    ctx.beginPath(); ctx.ellipse(s * 0.75, -s * 0.25, s * 0.8, s * 0.42, -0.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(s * 0.6, s * 0.35, s * 0.58, s * 0.32, 0.6, 0, 7); ctx.fill();
    ctx.restore();
  }
  ctx.beginPath(); ctx.ellipse(0, 0, s * 0.22, s * 0.72, 0, 0, 7); ctx.fill();
  ctx.restore();
}

function drawBookshelf(ctx, state) {
  fill(ctx, "#2c1d11", 36, 96, 250, 464, 4);
  fill(ctx, "#3d2817", 46, 106, 230, 444, 3);
  SHELF_ROWS.forEach((row, r) => {
    const shelfY = 106 + r * 118;
    row.forEach((colour, i) => {
      const bw = 23, x = 56 + i * 27, bh = 92 - ((i * 7 + r * 3) % 14);
      const pulled = state.bookSequence.length && r === 1 && colour === state.bookSequence[state.bookSequence.length - 1];
      fill(ctx, BOOK_COLOURS[colour], x, shelfY + 100 - bh + (pulled ? -6 : 0), bw, bh, 2);
      fill(ctx, "rgba(255,240,200,0.55)", x + 3, shelfY + 112 - bh + (pulled ? -6 : 0), bw - 6, 3);
      fill(ctx, "rgba(0,0,0,0.35)", x + 3, shelfY + 92 + (pulled ? -6 : 0), bw - 6, 3);
    });
    fill(ctx, "#241608", 46, shelfY + 100, 230, 10);
  });
  // Bottom cupboard: shut, or sprung open with the silver key's glint gone.
  const cy = 460;
  fill(ctx, state.shelfOpen ? "#120b05" : "#33200f", 56, cy, 210, 80, 3);
  ctx.strokeStyle = "#c9972f"; ctx.lineWidth = 2; rr(ctx, 56, cy, 210, 80, 3); ctx.stroke();
  if (state.shelfOpen) {
    text(ctx, "secret compartment", 161, cy + 40, "italic 15px Georgia", "rgba(232,221,196,0.65)", "center");
  } else {
    ctx.fillStyle = "#c9972f"; ctx.beginPath(); ctx.arc(161, cy + 40, 7, 0, 7); ctx.fill();
    fill(ctx, "#241608", 158, cy + 40, 6, 14, 3);
  }
}

function drawWindow(ctx, t) {
  // Arched frame.
  ctx.fillStyle = "#0a141f";
  ctx.beginPath();
  ctx.moveTo(322, 384); ctx.lineTo(322, 180); ctx.quadraticCurveTo(322, 84, 427, 84);
  ctx.quadraticCurveTo(532, 84, 532, 180); ctx.lineTo(532, 384); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip();
  const sky = ctx.createLinearGradient(0, 84, 0, 384);
  sky.addColorStop(0, "#0b1c33"); sky.addColorStop(1, "#27435f");
  fill(ctx, sky, 322, 84, 210, 300);
  // Stars, deterministic.
  ctx.fillStyle = "rgba(255,248,220,0.85)";
  for (let i = 0; i < 46; i++) {
    const sx = 330 + ((i * 67) % 194), sy = 96 + ((i * 41) % 210);
    ctx.fillRect(sx, sy, i % 5 === 0 ? 2.4 : 1.4, i % 5 === 0 ? 2.4 : 1.4);
  }
  // Moon with a halo.
  const halo = ctx.createRadialGradient(468, 238, 8, 468, 238, 74);
  halo.addColorStop(0, "rgba(250,240,200,0.5)"); halo.addColorStop(1, "rgba(250,240,200,0)");
  fill(ctx, halo, 394, 164, 148, 148);
  ctx.fillStyle = "#f4ead0"; ctx.beginPath(); ctx.arc(468, 238, 27, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(180,168,140,0.6)";
  ctx.beginPath(); ctx.arc(458, 230, 6, 0, 7); ctx.arc(478, 248, 4, 0, 7); ctx.arc(466, 252, 3, 0, 7); ctx.fill();
  // Rooftops below.
  ctx.fillStyle = "#081120";
  ctx.beginPath(); ctx.moveTo(322, 384); ctx.lineTo(322, 338); ctx.lineTo(372, 314); ctx.lineTo(420, 338);
  ctx.lineTo(462, 320); ctx.lineTo(532, 350); ctx.lineTo(532, 384); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e8b64c";
  [[352, 352], [398, 356], [486, 356], [508, 340]].forEach(([x, y]) => ctx.fillRect(x, y, 7, 10));
  // The clue in plain sight: four stained panes, first light to last.
  const panes = ["crimson", "gold", "teal", "violet"];
  panes.forEach((colour, i) => {
    const x = 330 + i * 50;
    ctx.globalAlpha = 0.88;
    fill(ctx, BOOK_COLOURS[colour], x, 96, 44, 58, 6);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#0a0f16"; ctx.lineWidth = 3; rr(ctx, x, 96, 44, 58, 6); ctx.stroke();
    drawMoth(ctx, x + 22, 125, 9, "rgba(10,15,22,0.75)", t + i * 300);
  });
  ctx.restore();
  ctx.strokeStyle = "#4a3420"; ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(322, 384); ctx.lineTo(322, 180); ctx.quadraticCurveTo(322, 84, 427, 84);
  ctx.quadraticCurveTo(532, 84, 532, 180); ctx.lineTo(532, 384); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(427, 160); ctx.lineTo(427, 384); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(322, 268); ctx.lineTo(532, 268); ctx.stroke();
  // Moonlight shaft across the floor.
  const shaft = ctx.createLinearGradient(340, 380, 620, 620);
  shaft.addColorStop(0, "rgba(190,214,240,0.16)"); shaft.addColorStop(1, "rgba(190,214,240,0)");
  ctx.fillStyle = shaft;
  ctx.beginPath(); ctx.moveTo(340, 384); ctx.lineTo(520, 384); ctx.lineTo(700, 628); ctx.lineTo(430, 628); ctx.closePath(); ctx.fill();
}

function drawPainting(ctx, state) {
  fill(ctx, "#6e5222", 566, 100, 230, 180, 4);
  fill(ctx, "#c9972f", 574, 108, 214, 164, 3);
  const sea = ctx.createLinearGradient(0, 116, 0, 264);
  sea.addColorStop(0, "#1b3350"); sea.addColorStop(0.55, "#274b66"); sea.addColorStop(1, "#0f2438");
  fill(ctx, sea, 582, 116, 198, 148);
  // Five moons in an arc: new to full and back.
  for (let i = 0; i < 5; i++) {
    const x = 612 + i * 36, y = 146 - Math.sin((i / 4) * Math.PI) * 16;
    ctx.fillStyle = "#f4ead0"; ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.fill();
    ctx.fillStyle = "#1b3350";
    const bite = [9, 5, 0, -5, -9][i];
    if (bite) { ctx.beginPath(); ctx.arc(x + bite, y, 10, 0, 7); ctx.fill(); }
  }
  ctx.strokeStyle = "rgba(190,220,245,0.55)"; ctx.lineWidth = 2;
  for (let r = 0; r < 4; r++) {
    ctx.beginPath();
    for (let x = 590; x <= 772; x += 8) ctx.lineTo(x, 206 + r * 15 + Math.sin(x / 22 + r) * 3);
    ctx.stroke();
  }
  text(ctx, "“Moons over the harbour”", 681, 256, "italic 13px Georgia", "rgba(244,234,208,0.8)", "center");
  if (has(state, "magnifier"))
    text(ctx, "something glints in the varnish…", 681, 292, "italic 14px Georgia", "#e8b64c", "center");
}

function drawClock(ctx) {
  ctx.fillStyle = "#3d2817"; ctx.beginPath(); ctx.arc(874, 142, 46, 0, 7); ctx.fill();
  ctx.fillStyle = "#e8ddc4"; ctx.beginPath(); ctx.arc(874, 142, 38, 0, 7); ctx.fill();
  ctx.fillStyle = "#2c1d11";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(874 + Math.sin(a) * 31, 142 - Math.cos(a) * 31, i % 3 ? 1.8 : 3, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = "#2c1d11"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(874, 142); ctx.lineTo(874 + 17, 142 + 13); ctx.stroke(); // hour near 4
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(874, 142); ctx.lineTo(874 + 9, 142 - 28); ctx.stroke(); // minute 17
  text(ctx, "stopped at 4:17", 874, 204, "italic 14px Georgia", "rgba(232,221,196,0.7)", "center");
}

function drawDesk(ctx, state, t) {
  // Lamp glow first, behind everything on the desk.
  const flicker = 0.9 + 0.1 * Math.sin(t / 130) * Math.sin(t / 47);
  const glow = ctx.createRadialGradient(794, 352, 10, 794, 352, 230 * flicker);
  glow.addColorStop(0, "rgba(255,190,90,0.34)"); glow.addColorStop(1, "rgba(255,190,90,0)");
  fill(ctx, glow, 540, 120, 520, 460);
  fill(ctx, "#4a2f1a", 540, 404, 300, 18, 3); // desktop
  fill(ctx, "#38220f", 552, 422, 276, 138, 3); // body
  // Drawer, shut or slid open.
  const slide = state.drawerOpen ? 26 : 0;
  fill(ctx, state.drawerOpen ? "#1d1207" : "#452b14", 560, 448, 168, 72, 3);
  if (state.drawerOpen) {
    fill(ctx, "#5a3a1e", 560 - slide, 462, 168, 58, 3);
    fill(ctx, "#2c1a0a", 568 - slide, 470, 152, 42, 3);
    text(ctx, "empty but for dust", 644 - slide, 491, "italic 14px Georgia", "rgba(232,221,196,0.6)", "center");
  } else {
    ctx.strokeStyle = "#c9972f"; ctx.lineWidth = 2; rr(ctx, 568, 456, 152, 56, 3); ctx.stroke();
    ctx.fillStyle = "#c9972f"; ctx.beginPath(); ctx.arc(644, 484, 8, 0, 7); ctx.fill();
    fill(ctx, "#241608", 641, 484, 6, 13, 3);
    text(ctx, "LOCK 1 · drawer", 644, 536, "bold 13px Georgia", "rgba(232,221,196,0.75)", "center");
  }
  // Papers, an inkwell, and the torn note on the blotter.
  fill(ctx, "#274b3a", 584, 382, 120, 24, 2);
  if (!state.noteTaken) {
    ctx.save(); ctx.translate(634, 394); ctx.rotate(-0.08);
    fill(ctx, "#efe3c2", -34, -11, 68, 22, 2);
    ctx.strokeStyle = "rgba(60,44,24,0.8)"; ctx.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-27, -5 + i * 6); ctx.lineTo(24 - i * 9, -5 + i * 6); ctx.stroke(); }
    ctx.restore();
  }
  fill(ctx, "#10161f", 716, 386, 20, 18, 3);
  ctx.strokeStyle = "#e8ddc4"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(726, 388); ctx.quadraticCurveTo(748, 362, 760, 368); ctx.stroke();
  // Oil lamp.
  fill(ctx, "#6e5222", 776, 396, 36, 8, 3);
  fill(ctx, "#8a6a2f", 786, 368, 16, 30, 4);
  const flame = ctx.createRadialGradient(794, 352, 2, 794, 352, 26);
  flame.addColorStop(0, "rgba(255,236,180,0.95)"); flame.addColorStop(0.4, "rgba(255,180,80,0.75)"); flame.addColorStop(1, "rgba(255,140,40,0)");
  fill(ctx, flame, 768, 326, 52, 52);
  ctx.fillStyle = "#ffe9b0";
  ctx.beginPath(); ctx.ellipse(794, 352 + Math.sin(t / 90) * 1.5, 5, 11, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(232,221,196,0.35)"; ctx.lineWidth = 2;
  rr(ctx, 782, 330, 24, 40, 9); ctx.stroke();
}

function drawSafe(ctx, state) {
  fill(ctx, "#232a31", 852, 416, 156, 144, 8);
  fill(ctx, state.safeOpen ? "#0b0e11" : "#2e3740", 864, 428, 132, 120, 6);
  ctx.strokeStyle = "#11161b"; ctx.lineWidth = 3; rr(ctx, 864, 428, 132, 120, 6); ctx.stroke();
  ctx.fillStyle = "#49545e";
  [[872, 436], [988, 436], [872, 540], [988, 540]].forEach(([x, y]) => {
    ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill();
  });
  if (state.safeOpen) {
    fill(ctx, "#39434c", 852, 416, 26, 144, 8); // swung door edge
    text(ctx, "papers,", 936, 478, "italic 15px Georgia", "rgba(232,221,196,0.65)", "center");
    text(ctx, "and moths", 936, 500, "italic 15px Georgia", "rgba(232,221,196,0.65)", "center");
  } else {
    // Dial on the left, keypad on the right: lock two, plain to see.
    ctx.strokeStyle = "#c9972f"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(900, 478, 24, 0, 7); ctx.stroke();
    ctx.fillStyle = "#c9972f";
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(900 + Math.cos(a) * 24, 478 + Math.sin(a) * 24, 2.6, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = "#e8ddc4"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(900, 478); ctx.lineTo(900 + 15, 478 - 12); ctx.stroke();
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 3; c++)
        fill(ctx, "#151b21", 940 + c * 17, 446 + r * 17, 13, 13, 3);
    fill(ctx, "#0d2b1d", 940, 428 + 4, 47, 12, 2);
    text(ctx, "LOCK 2 · safe keypad", 930, 576, "bold 13px Georgia", "rgba(232,221,196,0.75)", "center");
  }
}

function drawDoor(ctx, state, t) {
  fill(ctx, "#241608", 1038, 84, 212, 476, 4); // frame
  if (state.doorOpen) {
    const dawn = ctx.createLinearGradient(0, 92, 0, 560);
    dawn.addColorStop(0, "#f2c879"); dawn.addColorStop(0.6, "#e8975a"); dawn.addColorStop(1, "#8a4a3a");
    fill(ctx, dawn, 1046, 92, 196, 468);
    ctx.fillStyle = "#fff3d0"; ctx.beginPath(); ctx.arc(1144, 430, 42, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(60,30,30,0.85)";
    ctx.beginPath(); ctx.moveTo(1046, 560); ctx.lineTo(1046, 500); ctx.lineTo(1100, 470); ctx.lineTo(1160, 505); ctx.lineTo(1242, 480); ctx.lineTo(1242, 560); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 5; i++) drawMoth(ctx, 1080 + i * 34, 200 + Math.sin(t / 400 + i * 2) * 18, 11, "rgba(60,30,30,0.8)", t + i * 200);
    // The door itself, swung toward the viewer.
    ctx.fillStyle = "#3a2412";
    ctx.beginPath(); ctx.moveTo(1046, 92); ctx.lineTo(986, 130); ctx.lineTo(986, 596); ctx.lineTo(1046, 560); ctx.closePath(); ctx.fill();
    text(ctx, "dawn", 1144, 150, "italic 20px Georgia", "rgba(90,40,30,0.85)", "center");
    return;
  }
  fill(ctx, "#3a2412", 1046, 92, 196, 468);
  for (const [px, py, pw, ph] of [[1066, 116, 156, 150], [1066, 292, 156, 110], [1066, 428, 156, 104]]) {
    fill(ctx, "#2e1c0d", px, py, pw, ph, 4);
    ctx.strokeStyle = "rgba(201,151,47,0.4)"; ctx.lineWidth = 2; rr(ctx, px, py, pw, ph, 4); ctx.stroke();
  }
  // Light under the door, and the great padlock: lock three.
  fill(ctx, "rgba(255,205,120,0.75)", 1046, 554, 196, 5);
  ctx.strokeStyle = "#8a939c"; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(1144, 330, 30, Math.PI, 0); ctx.stroke();
  fill(ctx, "#49545e", 1108, 330, 72, 62, 8);
  ctx.strokeStyle = "#c9972f"; ctx.lineWidth = 3; rr(ctx, 1108, 330, 72, 62, 8); ctx.stroke();
  ctx.fillStyle = "#0d1116"; ctx.beginPath(); ctx.arc(1144, 356, 10, 0, 7); ctx.fill();
  fill(ctx, "#0d1116", 1140, 356, 8, 20, 4);
  text(ctx, "LOCK 3 · the door", 1144, 576, "bold 13px Georgia", "rgba(232,221,196,0.75)", "center");
}

function drawPlantAndGlobe(ctx) {
  // Fern in a brass pot.
  fill(ctx, "#6e5222", 344, 520, 52, 44, 4);
  ctx.strokeStyle = "#2e6e4e"; ctx.lineWidth = 4; ctx.lineCap = "round";
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.32;
    ctx.beginPath(); ctx.moveTo(370, 522);
    ctx.quadraticCurveTo(370 + Math.cos(a) * 44, 522 + Math.sin(a) * 52, 370 + Math.cos(a) * 66, 522 + Math.sin(a) * 78 + 16);
    ctx.stroke();
  }
  // A little globe on a stand, between window and desk.
  fill(ctx, "#38220f", 452, 512, 10, 52);
  fill(ctx, "#38220f", 430, 560, 54, 8, 3);
  const globe = ctx.createRadialGradient(442, 462, 6, 457, 478, 40);
  globe.addColorStop(0, "#3f7a8a"); globe.addColorStop(1, "#17384a");
  ctx.fillStyle = globe; ctx.beginPath(); ctx.arc(457, 478, 36, 0, 7); ctx.fill();
  ctx.fillStyle = "#7a9e5a";
  ctx.beginPath(); ctx.ellipse(442, 464, 13, 8, 0.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(472, 492, 10, 7, -0.4, 0, 7); ctx.fill();
  ctx.strokeStyle = "#c9972f"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(457, 478, 40, 14, -0.42, 0, 7); ctx.stroke();
}

export function drawRoom(ctx, state, t, hoverId) {
  drawWalls(ctx, t);
  drawWindow(ctx, t);
  drawBookshelf(ctx, state);
  drawPainting(ctx, state);
  drawClock(ctx);
  drawPlantAndGlobe(ctx);
  drawDesk(ctx, state, t);
  drawSafe(ctx, state);
  drawDoor(ctx, state, t);
  // Dust motes drifting in the moonlight.
  ctx.fillStyle = "rgba(240,230,200,0.35)";
  for (let i = 0; i < 26; i++) {
    const x = 330 + ((i * 89 + t / 60) % 380);
    const y = 120 + ((i * 57 + Math.sin(t / 900 + i) * 14 + 420) % 420);
    ctx.fillRect(x, y, 1.8, 1.8);
  }
  // Two moths circling the lamp.
  for (let i = 0; i < 2; i++) {
    const a = t / (620 + i * 180) + i * 2.4;
    drawMoth(ctx, 794 + Math.cos(a) * (44 + i * 16), 348 + Math.sin(a) * 26, 8, "rgba(232,221,196,0.85)", t + i * 400);
  }
  // Hover highlight: what matters catches the eye.
  const spot = HOTSPOTS.find((h) => h.id === hoverId);
  if (spot && !state.panel && !state.doorOpen) {
    ctx.strokeStyle = "rgba(232,182,76,0.9)"; ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 5]); rr(ctx, spot.x - 3, spot.y - 3, spot.w + 6, spot.h + 6, 8); ctx.stroke();
    ctx.setLineDash([]);
    const labelW = ctx.measureText(spot.label).width + 90;
    fill(ctx, "rgba(8,12,18,0.88)", spot.x + spot.w / 2 - labelW / 2, spot.y - 34, labelW, 26, 6);
    text(ctx, spot.label, spot.x + spot.w / 2, spot.y - 20, "15px Georgia", "#f0e2bc", "center");
  }
  // Vignette for unease.
  const vig = ctx.createRadialGradient(640, 350, 380, 640, 350, 820);
  vig.addColorStop(0, "rgba(0,0,0,0)"); vig.addColorStop(1, "rgba(0,0,0,0.42)");
  fill(ctx, vig, 0, 54, 1280, 578);
}

// Inventory icons, drawn (never emoji): note, keys, magnifier, coin.
export function drawItemIcon(ctx, item, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  if (item === "note") {
    ctx.rotate(-0.1); fill(ctx, "#efe3c2", -s * 0.42, -s * 0.3, s * 0.84, s * 0.6, 3);
    ctx.strokeStyle = "rgba(60,44,24,0.85)"; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.14 + i * s * 0.15); ctx.lineTo(s * 0.28 - i * s * 0.1, -s * 0.14 + i * s * 0.15); ctx.stroke(); }
  } else if (item === "silverKey" || item === "ironKey") {
    const metal = item === "silverKey" ? "#cfd8e2" : "#7d8894";
    ctx.strokeStyle = metal; ctx.lineWidth = s * 0.13; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(-s * 0.26, 0, s * 0.24, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.04, 0); ctx.lineTo(s * 0.44, 0); ctx.stroke();
    ctx.lineWidth = s * 0.11;
    ctx.beginPath(); ctx.moveTo(s * 0.3, 0); ctx.lineTo(s * 0.3, s * 0.24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.44, 0); ctx.lineTo(s * 0.44, s * 0.32); ctx.stroke();
  } else if (item === "magnifier") {
    ctx.strokeStyle = "#c9972f"; ctx.lineWidth = s * 0.1;
    ctx.beginPath(); ctx.arc(-s * 0.1, -s * 0.1, s * 0.34, 0, 7); ctx.stroke();
    ctx.fillStyle = "rgba(190,220,245,0.28)";
    ctx.beginPath(); ctx.arc(-s * 0.1, -s * 0.1, s * 0.3, 0, 7); ctx.fill();
    ctx.strokeStyle = "#5a3a1e"; ctx.lineWidth = s * 0.14; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(s * 0.14, s * 0.14); ctx.lineTo(s * 0.44, s * 0.44); ctx.stroke();
  } else if (item === "coin") {
    ctx.fillStyle = "#c9972f"; ctx.beginPath(); ctx.arc(0, 0, s * 0.4, 0, 7); ctx.fill();
    ctx.strokeStyle = "#8a6a2f"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, 0, s * 0.32, 0, 7); ctx.stroke();
    drawMoth(ctx, 0, 0, s * 0.22, "#6e5222", 0);
  }
  ctx.restore();
}
