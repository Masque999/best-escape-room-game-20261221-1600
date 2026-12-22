// Close-up panels: the torn note, the bookshelf, the painting and the safe's
// keypad. The room stays dimmed behind each one, so you never lose the frame.
import { has, WINDOW_COLOURS } from "./state.js";
import { drawMoth } from "./room.js";

export const BOOKS = ["teal", "crimson", "bone", "gold", "slate", "violet", "moss", "umber"];
const COLOUR_HEX = {
  crimson: "#9e2b35", gold: "#c9972f", teal: "#1f7a72", violet: "#6b4a9e",
  moss: "#5a6e3c", umber: "#7a5230", slate: "#46586a", bone: "#cbbfa3",
};

export function closeRect() { return { x: 1036, y: 96, w: 44, h: 44 }; }
export function bookRect(i) { return { x: 300 + i * 86, y: 250, w: 72, h: 240 }; }
export function keypadRects() {
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"];
  return keys.map((key, i) => ({
    key, x: 660 + (i % 3) * 92, y: 286 + Math.floor(i / 3) * 76, w: 80, h: 64,
  }));
}

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function fill(ctx, colour, x, y, w, h, r = 0) {
  ctx.fillStyle = colour;
  if (r) { rr(ctx, x, y, w, h, r); ctx.fill(); } else ctx.fillRect(x, y, w, h);
}
function text(ctx, s, x, y, font, colour, align = "center") {
  ctx.font = font; ctx.fillStyle = colour; ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillText(s, x, y);
}

function card(ctx, title, subtitle) {
  fill(ctx, "rgba(4,8,13,0.72)", 0, 54, 1280, 578);
  fill(ctx, "#14222e", 190, 84, 900, 528, 14);
  ctx.strokeStyle = "#c9972f"; ctx.lineWidth = 2.5; rr(ctx, 190, 84, 900, 528, 14); ctx.stroke();
  text(ctx, title, 640, 128, "bold 30px Georgia", "#f0e2bc");
  if (subtitle) text(ctx, subtitle, 640, 162, "italic 17px Georgia", "rgba(232,221,196,0.8)");
  const c = closeRect();
  fill(ctx, "#2c1d11", c.x, c.y, c.w, c.h, 8);
  ctx.strokeStyle = "#c9972f"; ctx.lineWidth = 2; rr(ctx, c.x, c.y, c.w, c.h, 8); ctx.stroke();
  text(ctx, "✕", c.x + 22, c.y + 23, "bold 20px Georgia", "#f0e2bc");
  text(ctx, "Esc or ✕ to step back", 640, 588, "14px Georgia", "rgba(232,221,196,0.55)");
}

function drawNotePanel(ctx) {
  card(ctx, "The torn note", "Left on the blotter, weighted by the inkwell");
  ctx.save(); ctx.translate(640, 372); ctx.rotate(-0.015);
  fill(ctx, "#efe3c2", -300, -150, 600, 300, 6);
  ctx.strokeStyle = "rgba(122,82,48,0.5)"; ctx.lineWidth = 2; rr(ctx, -300, -150, 600, 300, 6); ctx.stroke();
  drawMoth(ctx, 0, -104, 17, "#9e2b35", 0);
  text(ctx, "Shelve by the window's colours,", 0, -44, "italic 31px Georgia", "#3a2a18");
  text(ctx, "first light to last.", 0, -2, "italic 31px Georgia", "#3a2a18");
  text(ctx, "The shelf keeps what the desk cannot.", 0, 52, "italic 24px Georgia", "#5a4630");
  text(ctx, "— E. Vane, night archivist", 150, 112, "italic 20px Georgia", "#7a6248");
  ctx.restore();
}

function drawBooksPanel(ctx, state) {
  card(ctx, "The bookshelf", "Eight spines on the middle shelf. Four of them answer to the window.");
  BOOKS.forEach((colour, i) => {
    const b = bookRect(i);
    const pressed = state.bookSequence.includes(colour) && WINDOW_COLOURS.includes(colour);
    const lift = pressed ? -14 : 0;
    fill(ctx, COLOUR_HEX[colour], b.x, b.y + lift, b.w, b.h, 5);
    fill(ctx, "rgba(255,240,200,0.6)", b.x + 8, b.y + 22 + lift, b.w - 16, 4);
    fill(ctx, "rgba(255,240,200,0.6)", b.x + 8, b.y + b.h - 30 + lift, b.w - 16, 4);
    ctx.save();
    ctx.translate(b.x + b.w / 2, b.y + b.h / 2 + lift); ctx.rotate(-Math.PI / 2);
    text(ctx, colour.toUpperCase(), 0, 0, "bold 17px Georgia", "rgba(255,248,230,0.92)");
    ctx.restore();
    if (pressed) {
      ctx.strokeStyle = "#ffe9b0"; ctx.lineWidth = 3; rr(ctx, b.x - 3, b.y + lift - 3, b.w + 6, b.h + 6, 7); ctx.stroke();
    }
  });
  fill(ctx, "#241608", 282, 492, 716, 14, 3);
  // Progress pips: the order so far, in colour.
  WINDOW_COLOURS.forEach((_, i) => {
    const got = state.bookSequence[i];
    ctx.fillStyle = got ? COLOUR_HEX[got] : "rgba(232,221,196,0.18)";
    ctx.beginPath(); ctx.arc(580 + i * 40, 540, 13, 0, 7); ctx.fill();
    ctx.strokeStyle = "#c9972f"; ctx.lineWidth = 2; ctx.stroke();
  });
  text(ctx, state.shelfOpen ? "A compartment has sprung open below." : "Click the spines in the window's order.",
    640, 214, "17px Georgia", "#e8b64c");
}

function drawPaintingPanel(ctx, state, t) {
  const glass = has(state, "magnifier");
  card(ctx, "“Moons over the harbour”",
    glass ? "Through the magnifying glass, the varnish gives up its secret." : "Five moons, dark water — and something faint under the varnish.");
  fill(ctx, "#6e5222", 330, 196, 620, 330, 6);
  const sea = ctx.createLinearGradient(0, 210, 0, 512);
  sea.addColorStop(0, "#1b3350"); sea.addColorStop(0.55, "#274b66"); sea.addColorStop(1, "#0f2438");
  fill(ctx, sea, 344, 210, 592, 302);
  for (let i = 0; i < 5; i++) {
    const x = 420 + i * 110, y = 292 - Math.sin((i / 4) * Math.PI) * 42;
    ctx.fillStyle = "#f4ead0"; ctx.beginPath(); ctx.arc(x, y, 34, 0, 7); ctx.fill();
    ctx.fillStyle = "#1b3350";
    const bite = [28, 15, 0, -15, -28][i];
    if (bite) { ctx.beginPath(); ctx.arc(x + bite, y, 31, 0, 7); ctx.fill(); }
  }
  ctx.strokeStyle = "rgba(190,220,245,0.55)"; ctx.lineWidth = 2.5;
  for (let r = 0; r < 4; r++) {
    ctx.beginPath();
    for (let x = 360; x <= 920; x += 10) ctx.lineTo(x, 392 + r * 28 + Math.sin(x / 30 + r) * 4);
    ctx.stroke();
  }
  if (glass) {
    // The hidden digits, scratched along the waterline, circled by the lens.
    const digits = ["4", "1", "7", "2"];
    digits.forEach((d, i) => {
      const x = 475 + i * 110;
      text(ctx, d, x, 452, "bold 54px Georgia", "#ffe9b0");
      ctx.strokeStyle = "rgba(255,233,176,0.85)"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(x, 452, 40, 40, 0, 0, 7); ctx.stroke();
    });
    text(ctx, "scratched into the paint, left to right", 640, 548, "italic 17px Georgia", "#e8b64c");
    // Lens rim sweeping slowly, as if your hand holds it.
    const lx = 640 + Math.sin(t / 1400) * 150;
    ctx.strokeStyle = "#c9972f"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(lx, 452, 86, 0, 7); ctx.stroke();
    ctx.strokeStyle = "#5a3a1e"; ctx.lineWidth = 13; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(lx + 62, 514); ctx.lineTo(lx + 116, 572); ctx.stroke();
  } else {
    text(ctx, "Four pale marks along the waterline — too faint to read bare-eyed.", 640, 452,
      "italic 19px Georgia", "rgba(244,234,208,0.75)");
    text(ctx, "You need something to see closer with.", 640, 548, "italic 17px Georgia", "#e8b64c");
  }
}

function drawSafePanel(ctx, state, t) {
  const shake = t < state.safeShakeUntil ? Math.sin(t / 22) * 7 : 0;
  card(ctx, "The iron safe", "Lock two. Four digits on the keypad — the dial is only for show, and for moths.");
  ctx.save(); ctx.translate(shake, 0);
  fill(ctx, "#232a31", 330, 196, 620, 372, 12);
  fill(ctx, "#2e3740", 348, 214, 584, 336, 10);
  ctx.strokeStyle = "#11161b"; ctx.lineWidth = 3; rr(ctx, 348, 214, 584, 336, 10); ctx.stroke();
  // Dial.
  ctx.strokeStyle = "#c9972f"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(478, 372, 78, 0, 7); ctx.stroke();
  ctx.fillStyle = "#c9972f";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(478 + Math.cos(a) * 78, 372 + Math.sin(a) * 78, 4, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = "#e8ddc4"; ctx.lineWidth = 5; ctx.lineCap = "round";
  const hand = -0.7 + state.safeEntry.length * 0.5;
  ctx.beginPath(); ctx.moveTo(478, 372); ctx.lineTo(478 + Math.cos(hand) * 58, 372 + Math.sin(hand) * 58); ctx.stroke();
  drawMoth(ctx, 478, 268, 13, "rgba(232,221,196,0.8)", t);
  // Display.
  fill(ctx, "#0d2b1d", 660, 222, 256, 52, 6);
  ctx.strokeStyle = "#1f7a72"; ctx.lineWidth = 2; rr(ctx, 660, 222, 256, 52, 6); ctx.stroke();
  const shown = state.safeEntry.padEnd(4, "·").split("").join(" ");
  text(ctx, state.safeOpen ? "O P E N" : shown, 788, 249, "bold 34px Georgia", "#7be0a8");
  // Keypad.
  for (const k of keypadRects()) {
    fill(ctx, "#151b21", k.x, k.y, k.w, k.h, 8);
    ctx.strokeStyle = "rgba(201,151,47,0.55)"; ctx.lineWidth = 2; rr(ctx, k.x, k.y, k.w, k.h, 8); ctx.stroke();
    text(ctx, k.key, k.x + k.w / 2, k.y + k.h / 2 + 1, "bold 28px Georgia", "#f0e2bc");
  }
  ctx.restore();
}

export function drawPanel(ctx, state, t) {
  if (!state.panel) return;
  if (state.panel === "note") drawNotePanel(ctx);
  else if (state.panel === "books") drawBooksPanel(ctx, state);
  else if (state.panel === "painting") drawPaintingPanel(ctx, state, t);
  else if (state.panel === "safe") drawSafePanel(ctx, state, t);
}
