// The Night Archivist — input, HUD and the chain of three locks.
// Click the room, read what you find, and be out before the moths settle.
import { freshState, has, give, say, locksOpened, nextHint, hintReady, ITEMS, WINDOW_COLOURS, SAFE_CODE } from "./state.js";
import { drawRoom, drawItemIcon, HOTSPOTS } from "./room.js";
import { drawPanel, closeRect, bookRect, keypadRects, BOOKS } from "./panels.js";
import { sfx, toggleMute, isMuted } from "./audio.js";

const canvas = document.getElementById("room");
const ctx = canvas.getContext("2d");
let state = freshState(performance.now());
let hoverId = null;
let mouse = { x: 0, y: 0 };

const HINT_BTN = { x: 1046, y: 9, w: 118, h: 36 };
const MUTE_BTN = { x: 1174, y: 9, w: 92, h: 36 };
const AGAIN_BTN = { x: 520, y: 500, w: 240, h: 54 };
const SLOT = { x: 22, y: 644, w: 96, h: 64, gap: 8 };

function inside(p, r) { return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; }
function slotRect(i) { return { x: SLOT.x + i * (SLOT.w + SLOT.gap), y: SLOT.y, w: SLOT.w, h: SLOT.h }; }
function fmtTime(ms) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function progress(text, now) {
  say(state, text, now);
  state.lastProgressAt = now;
}

// ---- the chain -----------------------------------------------------------
function clickHotspot(id, now) {
  state.moves++;
  if (id === "note") {
    if (!state.noteTaken) {
      state.noteTaken = true;
      give(state, "note", now);
      sfx.paper();
      progress("A torn note, in a careful hand. Click it in your inventory to read it again.", now);
    } else say(state, "The blotter holds only an ink ring now.", now);
    state.panel = "note";
  } else if (id === "window") {
    sfx.wood();
    say(state, "Four stained panes over the moon: crimson, gold, teal, violet — first light to last.", now);
  } else if (id === "shelf") {
    sfx.book();
    state.panel = "books";
    say(state, state.shelfOpen
      ? "The secret compartment stands open and empty. The shelf has given what it had."
      : "Eight spines on the middle shelf. Four wear the window's colours.", now);
  } else if (id === "painting") {
    sfx.wood();
    state.panel = "painting";
    say(state, has(state, "magnifier")
      ? "Through the glass: four digits scratched along the waterline."
      : "“Moons over the harbour.” Something pale is scratched under the varnish.", now);
  } else if (id === "clock") {
    sfx.wood();
    say(state, "Stopped at 4:17, years ago by the dust. The archivist never wound it; the moths keep her hours now.", now);
  } else if (id === "lamp") {
    sfx.clink();
    say(state, "The lamp burns low and steady. Two moths are doing slow arithmetic around it.", now);
  } else if (id === "plant") {
    sfx.paper();
    say(state, "A fern, thriving on neglect. Nothing hidden but a watering can's worth of dust.", now);
  } else if (id === "rug") {
    if (!state.coinTaken) {
      state.coinTaken = true;
      give(state, "coin", now);
      sfx.clink();
      progress("Under the rug's corner: a brass coin stamped with a moth. A keepsake, if you get out.", now);
    } else say(state, "The rug's moth stares up, worn thin. Nothing more beneath it.", now);
  } else if (id === "drawer") {
    if (state.drawerOpen) {
      say(state, "The drawer is open and empty but for dust and a smell of cedar.", now);
    } else if (has(state, "silverKey")) {
      state.drawerOpen = true;
      give(state, "magnifier", now);
      sfx.unlock(); setTimeout(() => sfx.thunk(), 160);
      progress("Lock one turns. Inside the drawer: the archivist's magnifying glass, wrapped in cloth.", now);
    } else {
      sfx.denied();
      say(state, "Locked — lock one of three. The keyhole is small and silver-bright. A desk key, somewhere.", now);
    }
  } else if (id === "safe") {
    if (state.safeOpen) say(state, "The safe stands open: deeds, letters, and a moth asleep on both.", now);
    else {
      sfx.beep();
      state.panel = "safe";
      say(state, "Lock two: a four-digit keypad. The code is in this room, written where only close looking finds it.", now);
    }
  } else if (id === "door") {
    if (has(state, "ironKey")) {
      state.doorOpen = true;
      state.escapedAt = now;
      sfx.creak(); setTimeout(() => sfx.chime(), 500);
      progress("Lock three. The iron key turns like it remembers you — and the archive lets you go.", now);
    } else {
      sfx.thunk();
      const left = 3 - locksOpened(state);
      say(state, `The great door, padlocked — lock three. ${left} lock${left === 1 ? "" : "s"} still between you and the dawn.`, now);
    }
  }
}

function clickBook(colour, now) {
  state.moves++;
  if (state.shelfOpen) { say(state, "The compartment is already open.", now); return; }
  sfx.book();
  const want = WINDOW_COLOURS[state.bookSequence.length];
  if (colour === want) {
    state.bookSequence.push(colour);
    if (state.bookSequence.length === WINDOW_COLOURS.length) {
      state.shelfOpen = true;
      give(state, "silverKey", now);
      sfx.unlock(); setTimeout(() => sfx.clink(), 180);
      progress("Crimson, gold, teal, violet — a compartment springs open below the shelf. A silver key!", now);
      state.panel = null;
    } else {
      say(state, `The ${colour} spine clicks and stays pulled. ${WINDOW_COLOURS.length - state.bookSequence.length} to go.`, now);
    }
  } else {
    state.bookSequence = [];
    sfx.denied();
    say(state, `The ${colour} book slides back and the others settle. Wrong order — the window knows it.`, now);
  }
}

function pressKey(key, now) {
  if (key === "C") { state.safeEntry = ""; sfx.beep(); return; }
  if (key === "⌫") { state.safeEntry = state.safeEntry.slice(0, -1); sfx.beep(); return; }
  if (state.safeEntry.length >= 4) return;
  state.safeEntry += key;
  sfx.beep();
  if (state.safeEntry.length === 4) {
    if (state.safeEntry === SAFE_CODE) {
      state.safeOpen = true;
      give(state, "ironKey", now);
      sfx.unlock(); setTimeout(() => sfx.thunk(), 200);
      progress("4-1-7-2. Lock two sighs open. Inside, on a bed of deeds: the heavy iron key.", now);
      state.panel = null;
    } else {
      state.safeShakeUntil = now + 450;
      state.safeEntry = "";
      sfx.denied();
      say(state, "The safe buzzes, offended. Those are not the painting's digits.", now);
    }
  }
}

// ---- input ---------------------------------------------------------------
function toLogical(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * (1280 / r.width), y: (ev.clientY - r.top) * (720 / r.height) };
}

canvas.addEventListener("pointermove", (ev) => {
  mouse = toLogical(ev);
  hoverId = null;
  if (!state.panel && !state.doorOpen) {
    const spot = [...HOTSPOTS].reverse().find((h) => inside(mouse, h));
    hoverId = spot ? spot.id : null;
  }
  canvas.style.cursor = hoverId || inside(mouse, HINT_BTN) || inside(mouse, MUTE_BTN) ? "pointer" : "default";
});

canvas.addEventListener("pointerdown", (ev) => {
  const p = toLogical(ev);
  const now = performance.now();
  if (inside(p, MUTE_BTN)) { toggleMute(); say(state, isMuted() ? "Silence, then. The moths approve." : "Sound returns: paper, wood, brass.", now); return; }
  if (state.doorOpen) {
    if (inside(p, AGAIN_BTN)) { state = freshState(now); sfx.paper(); }
    return;
  }
  if (inside(p, HINT_BTN)) {
    if (hintReady(state, now)) {
      state.hintsUsed++;
      state.lastProgressAt = now;
      sfx.paper();
      say(state, `Hint: ${nextHint(state)}`, now);
    } else {
      const wait = Math.ceil((40000 - (now - state.lastProgressAt)) / 1000);
      say(state, `The room gives hints only once it has stalled. Keep looking — ${wait}s.`, now);
    }
    return;
  }
  // Inventory: click an item to examine it; the note reopens.
  for (let i = 0; i < state.inventory.length; i++) {
    if (inside(p, slotRect(i))) {
      const item = state.inventory[i];
      state.selected = item;
      sfx.paper();
      if (item === "note") state.panel = "note";
      say(state, `${ITEMS[item].name} — ${ITEMS[item].blurb}`, now);
      return;
    }
  }
  if (state.panel) {
    if (inside(p, closeRect())) { state.panel = null; sfx.wood(); return; }
    if (state.panel === "books") {
      const i = BOOKS.findIndex((_, j) => inside(p, bookRect(j)));
      if (i >= 0) clickBook(BOOKS[i], now);
    } else if (state.panel === "safe") {
      const k = keypadRects().find((r) => inside(p, r));
      if (k) pressKey(k.key, now);
    }
    return;
  }
  const spot = [...HOTSPOTS].reverse().find((h) => inside(p, h));
  if (spot) clickHotspot(spot.id, now);
});

window.addEventListener("keydown", (ev) => {
  const now = performance.now();
  if (ev.key === "Escape") state.panel = null;
  else if (state.panel === "safe" && /^[0-9]$/.test(ev.key)) pressKey(ev.key, now);
  else if (state.panel === "safe" && ev.key === "Backspace") pressKey("⌫", now);
  else if (ev.key === "m" || ev.key === "M") toggleMute();
});

// ---- HUD -----------------------------------------------------------------
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function fill(colour, x, y, w, h, r = 0) {
  ctx.fillStyle = colour;
  if (r) { rr(x, y, w, h, r); ctx.fill(); } else ctx.fillRect(x, y, w, h);
}
function text(s, x, y, font, colour, align = "left") {
  ctx.font = font; ctx.fillStyle = colour; ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillText(s, x, y);
}
function wrap(s, x, y, maxW, lineH, font, colour) {
  ctx.font = font; ctx.fillStyle = colour; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  const words = s.split(" ");
  let line = "", lines = 0;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxW && line) {
      ctx.fillText(line, x, y + lines * lineH); lines++; line = word;
      if (lines >= 2) return;
    } else line = trial;
  }
  if (line && lines < 3) ctx.fillText(line, x, y + lines * lineH);
}

function drawHud(now) {
  fill("#0a121c", 0, 0, 1280, 54);
  ctx.strokeStyle = "rgba(201,151,47,0.5)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 54); ctx.lineTo(1280, 54); ctx.stroke();
  text("THE NIGHT ARCHIVIST", 24, 28, "bold 24px Georgia", "#f0e2bc");
  text("one room · three locks · out before dawn", 318, 29, "italic 15px Georgia", "rgba(232,221,196,0.7)");
  // Lock checklist.
  const locks = [["Drawer", state.drawerOpen], ["Safe", state.safeOpen], ["Door", state.doorOpen]];
  locks.forEach(([name, open], i) => {
    const x = 636 + i * 108;
    fill(open ? "#1d4034" : "#2a1a12", x, 10, 102, 34, 7);
    ctx.strokeStyle = open ? "#3fae8a" : "#c9972f"; ctx.lineWidth = 1.8; rr(x, 10, 102, 34, 7); ctx.stroke();
    text(`${open ? "✓" : "✦"} ${name}`, x + 51, 28, "bold 15px Georgia", open ? "#9fe8cc" : "#e8c98a", "center");
  });
  const elapsed = (state.doorOpen ? state.escapedAt : now) - state.startedAt;
  text(fmtTime(elapsed), 1028, 28, "bold 17px Georgia", "#e8ddc4", "right");
  // Hint + mute buttons.
  const ready = hintReady(state, now);
  fill(ready ? "#5a4318" : "#18222e", HINT_BTN.x, HINT_BTN.y, HINT_BTN.w, HINT_BTN.h, 7);
  ctx.strokeStyle = ready ? "#e8b64c" : "rgba(201,151,47,0.4)"; ctx.lineWidth = 1.8;
  rr(HINT_BTN.x, HINT_BTN.y, HINT_BTN.w, HINT_BTN.h, 7); ctx.stroke();
  text(ready ? "✦ Hint" : "Hint …", HINT_BTN.x + HINT_BTN.w / 2, 28, "bold 15px Georgia", ready ? "#ffe9b0" : "rgba(232,221,196,0.55)", "center");
  fill("#18222e", MUTE_BTN.x, MUTE_BTN.y, MUTE_BTN.w, MUTE_BTN.h, 7);
  ctx.strokeStyle = "rgba(201,151,47,0.4)"; rr(MUTE_BTN.x, MUTE_BTN.y, MUTE_BTN.w, MUTE_BTN.h, 7); ctx.stroke();
  text(isMuted() ? "Muted" : "Sound on", MUTE_BTN.x + MUTE_BTN.w / 2, 28, "bold 15px Georgia", "#e8ddc4", "center");
}

function drawInventoryBar(now) {
  fill("#0a121c", 0, 632, 1280, 88);
  ctx.strokeStyle = "rgba(201,151,47,0.5)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 632); ctx.lineTo(1280, 632); ctx.stroke();
  text("INVENTORY", 24, 640 + 2, "bold 11px Georgia", "rgba(232,221,196,0.55)");
  for (let i = 0; i < 5; i++) {
    const r = slotRect(i);
    const item = state.inventory[i];
    fill(item ? "#1b2a38" : "#101922", r.x, r.y + 8, r.w, r.h - 8, 8);
    ctx.strokeStyle = state.selected === item && item ? "#ffe9b0" : "rgba(201,151,47,0.45)";
    ctx.lineWidth = state.selected === item && item ? 2.6 : 1.6;
    rr(r.x, r.y + 8, r.w, r.h - 8, 8); ctx.stroke();
    if (item) {
      const pop = state.toast && state.toast.item === item
        ? Math.max(0, 1 - (now - state.toast.at) / 500) : 0;
      drawItemIcon(ctx, item, r.x + r.w / 2, r.y + 30, 40 + pop * 10);
      text(ITEMS[item].name, r.x + r.w / 2, r.y + 58, "12px Georgia", "#e8ddc4", "center");
    }
  }
  wrap(state.message, 556, 662, 700, 24, "18px Georgia", "#f0e2bc");
}

function drawEnding(now) {
  fill("rgba(20,10,8,0.45)", 0, 54, 1280, 578);
  fill("rgba(10,16,24,0.92)", 340, 150, 600, 430, 16);
  ctx.strokeStyle = "#e8b64c"; ctx.lineWidth = 3; rr(340, 150, 600, 430, 16); ctx.stroke();
  text("YOU ESCAPED", 640, 216, "bold 52px Georgia", "#ffe9b0", "center");
  text("The archive keeps its secrets. The moths keep the lamp.", 640, 268, "italic 19px Georgia", "#e8ddc4", "center");
  const secs = fmtTime(state.escapedAt - state.startedAt);
  const lines = [
    `Time in the room:  ${secs}`,
    `Objects examined:  ${state.moves}`,
    `Hints taken:  ${state.hintsUsed}`,
    has(state, "coin") ? "Keepsake found:  the brass moth coin ✓" : "Keepsake missed:  something glints under the rug…",
  ];
  lines.forEach((line, i) => text(line, 640, 330 + i * 36, "20px Georgia", "#f0e2bc", "center"));
  fill("#5a4318", AGAIN_BTN.x, AGAIN_BTN.y, AGAIN_BTN.w, AGAIN_BTN.h, 10);
  ctx.strokeStyle = "#e8b64c"; ctx.lineWidth = 2.4; rr(AGAIN_BTN.x, AGAIN_BTN.y, AGAIN_BTN.w, AGAIN_BTN.h, 10); ctx.stroke();
  text("Play again", 640, AGAIN_BTN.y + 28, "bold 21px Georgia", "#ffe9b0", "center");
}

function frame(now) {
  drawRoom(ctx, state, now, hoverId);
  drawPanel(ctx, state, now);
  drawHud(now);
  drawInventoryBar(now);
  if (state.doorOpen) drawEnding(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
