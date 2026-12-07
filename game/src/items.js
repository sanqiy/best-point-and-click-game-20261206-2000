// items.js — everything Mara can carry, and the one combination that matters.
// Items are drawn by render.js from their icon + colour; no image files.
export const ITEMS = {
  key: {
    id: 'key',
    name: 'Brass Key',
    icon: '🗝',
    blurb: 'A small brass key, warm from the hook by the door.',
  },
  letter: {
    id: 'letter',
    name: "Keeper's Letter",
    icon: '✉',
    blurb: 'The letter her father never sent. It names the turning of the lens.',
  },
  oilcan: {
    id: 'oilcan',
    name: 'Oil Can',
    icon: '🛢',
    blurb: 'Half full of lamp oil. It sloshes when you walk.',
  },
  wick: {
    id: 'wick',
    name: 'Dry Wick',
    icon: '🧵',
    blurb: 'A length of cotton wick, dry as old rope. It will not burn long.',
  },
  oiledwick: {
    id: 'oiledwick',
    name: 'Oiled Wick',
    icon: '🕯',
    blurb: 'Wick soaked in lamp oil. Now it will catch, and hold.',
  },
};

// The only recipe: soak the wick in the oil can.
export const RECIPES = [
  { a: 'oilcan', b: 'wick', result: 'oiledwick' },
];

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function takeItem(state, id) {
  state.inventory = state.inventory.filter((x) => x !== id);
  if (state.selectedItem === id) state.selectedItem = null;
}

/** Try to combine two carried items. Returns the new item id, or null. */
export function tryCombine(state, first, second) {
  for (const r of RECIPES) {
    const match =
      (r.a === first && r.b === second) || (r.a === second && r.b === first);
    if (!match) continue;
    if (!hasItem(state, first) || !hasItem(state, second)) return null;
    takeItem(state, first);
    takeItem(state, second);
    giveItem(state, r.result);
    state.flags.oiledWick = true;
    return r.result;
  }
  return null;
}
