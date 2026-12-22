// Puzzle state for The Night Archivist: three locks, one chain of clues.
//   1. The torn note points at the stained-glass window; shelving the books
//      in the window's colour order springs a compartment with a silver key.
//   2. The silver key opens the desk drawer, which holds a magnifying glass.
//   3. Through the glass, digits hidden in the painting give the safe's
//      keypad code; the safe holds the iron key to the door.
export const WINDOW_COLOURS = ["crimson", "gold", "teal", "violet"];
export const SAFE_CODE = "4172";

export const ITEMS = {
  note: { name: "Torn note", blurb: "“Shelve by the window's colours, first light to last.”" },
  silverKey: { name: "Silver key", blurb: "Small, cold, cut for a desk drawer." },
  magnifier: { name: "Magnifying glass", blurb: "The archivist read fine print — and fainter things — with this." },
  ironKey: { name: "Iron key", blurb: "Heavy. It smells of the safe and of rain." },
  coin: { name: "Brass moth coin", blurb: "A keepsake stamped with a moth. Someone hid it under the rug." },
};

export function freshState(now) {
  return {
    startedAt: now,
    lastProgressAt: now,
    moves: 0,
    hintsUsed: 0,
    inventory: [],
    selected: null,
    panel: null, // 'note' | 'books' | 'painting' | 'safe' | 'drawer' | null
    bookSequence: [],
    shelfOpen: false,
    drawerOpen: false,
    safeOpen: false,
    safeEntry: "",
    safeShakeUntil: 0,
    doorOpen: false,
    escapedAt: 0,
    noteTaken: false,
    coinTaken: false,
    message: "Locked in the archive. Three locks between you and the night air — search the room.",
    messageAt: now,
    toast: null,
  };
}

export function has(state, item) {
  return state.inventory.includes(item);
}

export function give(state, item, now) {
  if (!has(state, item)) state.inventory.push(item);
  state.toast = { item, at: now };
  state.lastProgressAt = now;
}

export function say(state, text, now) {
  state.message = text;
  state.messageAt = now;
}

export function locksOpened(state) {
  return [state.drawerOpen, state.safeOpen, state.doorOpen].filter(Boolean).length;
}

// The next useful nudge, in chain order. Offered only once the room has
// stalled (see hintReady), never as a walkthrough on tap.
export function nextHint(state) {
  if (!state.noteTaken) return "Something pale sits on the desk blotter, under the lamp.";
  if (!state.shelfOpen) return "The window's panes run crimson, gold, teal, violet. The bookshelf keeps the same colours.";
  if (!state.drawerOpen) return "The silver key is small — made for the desk drawer.";
  if (!has(state, "magnifier")) return "Look inside the open drawer again.";
  if (!state.safeOpen) return "Hold the magnifying glass to the painting. What is written under the varnish?";
  if (!state.doorOpen) return "The iron key fits the great door. Turn it.";
  return "You are already out. Breathe.";
}

export function hintReady(state, now) {
  return now - state.lastProgressAt > 40000 && !state.doorOpen;
}
