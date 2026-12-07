// state.js — The Keeper's Last Letter: one plain object holds the whole game.
// Everything the tests read comes from here through window.__game.
export const SCENES = ['cottage', 'cliff', 'lamp'];

export function createState() {
  return {
    // Where we are and who we are.
    scene: 'cottage',
    started: false,
    won: false,
    over: false,
    // Mara's walk: ground-line x in scene coordinates; target she walks to.
    playerX: 640,
    playerTargetX: 640,
    walking: false,
    facing: 1, // 1 right, -1 left
    // What she carries.
    inventory: [], // item ids, in pickup order
    selectedItem: null,
    // Story flags — the NPC reads these, the puzzles check them.
    flags: {
      metBram: false,
      hasKey: false,
      letterRead: false,
      wickTaken: false,
      oilTaken: false,
      oiledWick: false,
      doorUnlocked: false,
      wickInstalled: false,
      lensAligned: false,
      lampLit: false,
      gullSeen: false,
      windowSeen: false,
    },
    // The lens puzzle: the dial must be turned star -> gull -> home.
    lensOrder: ['star', 'gull', 'home'],
    lensProgress: 0, // how many of the sequence are done, in order
    lensLastTurn: null,
    // Dialogue queue: [{speaker, text}] shown one at a time.
    dialogueQueue: [],
    dialogueOpen: false,
    // Small counters for the HUD and the ending.
    actionsTaken: 0,
    startedAt: 0,
    wonAt: 0,
    // Hover state (set by input, read by render).
    hoverHotspot: null,
    mouseX: 0,
    mouseY: 0,
  };
}

/** Reset a state object in place so "play again" keeps the same reference. */
export function resetState(s) {
  const fresh = createState();
  for (const k of Object.keys(fresh)) s[k] = fresh[k];
}

/** How many of the three story clues Mara has found (letter, gull, window). */
export function clueCount(s) {
  let n = 0;
  if (s.flags.letterRead) n++;
  if (s.flags.gullSeen) n++;
  if (s.flags.windowSeen) n++;
  return n;
}

/** How many of the three chain puzzles are solved. */
export function puzzleCount(s) {
  let n = 0;
  if (s.flags.doorUnlocked) n++;
  if (s.flags.oiledWick) n++;
  if (s.flags.lensAligned) n++;
  return n;
}

/** A plain snapshot for window.__game and the playtest. */
export function snapshot(s) {
  return {
    scene: s.scene,
    started: s.started,
    won: s.won,
    playerX: Math.round(s.playerX),
    walking: s.walking,
    inventory: [...s.inventory],
    selectedItem: s.selectedItem,
    flags: { ...s.flags },
    lensProgress: s.lensProgress,
    lensLastTurn: s.lensLastTurn,
    clues: clueCount(s),
    puzzles: puzzleCount(s),
    dialogueOpen: s.dialogueOpen,
    dialogueQueued: s.dialogueQueue.length,
    actionsTaken: s.actionsTaken,
  };
}
