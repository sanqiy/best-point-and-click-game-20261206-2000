// main.js — The Keeper's Last Letter: the game loop, the rules and the presets.
//
// Mara walks where you click, then uses what she finds there. Hotspots answer
// at once; the puzzles chain through the story — key, letter, oiled wick, the
// lens in its order — and old Bram remembers everything she has done.
// `?shot=` presets stage the game for screenshots; window.__game exposes the
// state the playtest reads.

import { createState, resetState, snapshot } from './state.js';
import { ITEMS, giveItem, takeItem, hasItem, tryCombine } from './items.js';
import { say, bramLines, letterLines, EXAMINE, SPEAKERS } from './dialogue.js';
import { turnLens, lampReadiness, lightLamp } from './puzzles.js';
import { SCENES, SCENE_INFO, visibleHotspots, hotspotAt, hotspotLabel } from './scenes.js';
import { drawScene } from './render.js';
import {
  createAudio, unlockAudio, playClick, playPickup, playCombine, playUnlock,
  playCrank, playTalk, playStep, playWin, toggleMute,
} from './audio.js';
import { createInput, attachInput, drainClicks, drainKeys } from './input.js';
import {
  bindUi, updateHud, setHint, showDialogue, hideDialogue, renderInventory,
  showTooltip, hideTooltip, showStart, showEnd, hideScreens, setMuteLabel,
} from './ui.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const ui = bindUi();
const audio = createAudio();
const input = createInput();
const state = createState();

const WALK_SPEED = 430; // scene pixels per second — brisk, never a wait
let pendingAction = null; // { hotspot } to run when Mara arrives
let winTimer = 0; // counts down to the victory screen after the lamp lights
let lastStepAt = 0;

attachInput(input, canvas);

// ---------------- dialogue ----------------

function advanceDialogue() {
  if (state.dialogueQueue.length === 0) {
    state.dialogueOpen = false;
    hideDialogue(ui);
    return;
  }
  const line = state.dialogueQueue.shift();
  state.dialogueOpen = true;
  showDialogue(ui, SPEAKERS[line.speaker] ?? line.speaker, line.text);
  playTalk(audio);
}

function speak(speaker, text) {
  say(state, speaker, text);
  if (!state.dialogueOpen) advanceDialogue();
}

// ---------------- walking ----------------

function walkTo(x, action) {
  state.playerTargetX = Math.max(60, Math.min(1220, x));
  pendingAction = action ?? null;
  if (Math.abs(state.playerTargetX - state.playerX) < 6) {
    state.walking = false;
    runPendingAction();
  } else {
    state.walking = true;
  }
}

function stepWalk(dt) {
  if (!state.walking) return;
  const dx = state.playerTargetX - state.playerX;
  const step = WALK_SPEED * (dt / 1000);
  if (Math.abs(dx) <= step) {
    state.playerX = state.playerTargetX;
    state.walking = false;
    if (animT - lastStepAt > 0.2) { playStep(audio); lastStepAt = animT; }
    runPendingAction();
    return;
  }
  state.facing = dx > 0 ? 1 : -1;
  state.playerX += Math.sign(dx) * step;
  if (animT - lastStepAt > 0.28) {
    playStep(audio);
    lastStepAt = animT;
  }
}

function runPendingAction() {
  const action = pendingAction;
  pendingAction = null;
  if (!action) return;
  useHotspot(action.hotspot);
}

// ---------------- using hotspots ----------------

function changeScene(to, entryXOverride) {
  state.scene = to;
  state.hoverHotspot = null;
  hideTooltip(ui);
  // Mara steps in at the matching side of the new scene.
  const entryX = entryXOverride ?? { cottage: 1080, cliff: 130, lamp: 1080 }[to] ?? 640;
  state.playerX = entryX;
  state.playerTargetX = entryX;
  state.walking = false;
  updateHud(ui, state);
  renderInventory(ui, state, onInventorySelect);
}

function useHotspot(h) {
  state.actionsTaken++;
  const f = state.flags;
  switch (h.kind) {
    case 'take': {
      if (h.id === 'oilcan') {
        f.oilTaken = true;
        giveItem(state, 'oilcan');
        playPickup(audio);
        speak('mara', 'The oil can. Half full — enough, if I am careful. Father always said a lamp drinks less than a sailor.');
      } else if (h.id === 'key') {
        f.hasKey = true;
        giveItem(state, 'key');
        playPickup(audio);
        speak('mara', 'The brass key, still on its hook after ten years. It fits my hand like it never left.');
      } else if (h.id === 'drawer') {
        f.wickTaken = true;
        giveItem(state, 'wick');
        playPickup(audio);
        speak('mara', 'The drawer gives at last. Inside, a coil of dry wick — and underneath it, one of Father\'s old pipe cleaners. He kept everything.');
      }
      renderInventory(ui, state, onInventorySelect);
      updateHud(ui, state);
      return;
    }
    case 'read': {
      if (!f.letterRead) {
        f.letterRead = true;
        giveItem(state, 'letter');
        renderInventory(ui, state, onInventorySelect);
        updateHud(ui, state);
      }
      for (const [sp, text] of letterLines()) say(state, sp, text);
      if (!state.dialogueOpen) advanceDialogue();
      return;
    }
    case 'talk': {
      const firstMeeting = !f.metBram;
      f.metBram = true;
      for (const [sp, text] of bramLines(state, firstMeeting)) say(state, sp, text);
      if (!state.dialogueOpen) advanceDialogue();
      return;
    }
    case 'examine': {
      if (h.id === 'gullNest') f.gullSeen = true;
      if (h.id === 'window' || h.id === 'lampWindow') f.windowSeen = true;
      speak('narrator', EXAMINE[h.id] ?? 'Mara looks, and looks again. Nothing new — but the night is young.');
      updateHud(ui, state);
      return;
    }
    case 'door': {
      if (h.id === 'door') {
        playClick(audio);
        changeScene('cliff');
        setHint(ui, 'The cliff path. Bram is waiting by the lighthouse, and the sea is coming in.');
      } else if (h.id === 'cottageDoor') {
        playClick(audio);
        changeScene('cottage');
        setHint(ui, 'The cottage. The letter is still on the desk.');
      } else if (h.id === 'lighthouseDoor') {
        if (!f.doorUnlocked) {
          speak('narrator', 'Locked. The lamp-room door has not opened in ten years, and the keyhole is crusted with salt. The key hangs by the cottage door.');
        } else {
          playClick(audio);
          changeScene('lamp');
          setHint(ui, 'The lamp room. The great lens waits, and the crank has three marks.');
        }
      } else if (h.id === 'stairsDown') {
        playClick(audio);
        changeScene('cliff', 990);
        setHint(ui, 'Back on the cliff path.');
      }
      return;
    }
    case 'mark': {
      const markId = { markStar: 'star', markGull: 'gull', markHome: 'home' }[h.id];
      const result = turnLens(state, markId);
      playCrank(audio, result.ok);
      speak('narrator', result.message);
      updateHud(ui, state);
      return;
    }
    case 'lamp': {
      const ready = lampReadiness(state);
      if (ready === null) {
        lightLamp(state);
        playWin(audio);
        speak('narrator', 'The wick catches. The flame steadies, climbs — and the great lens wakes, throwing its beam out over the black water. The light is lit.');
        winTimer = 1.6;
      } else {
        speak('narrator', ready);
      }
      return;
    }
    default:
      return;
  }
}

/** Use the selected inventory item on a hotspot. */
function useItemOnHotspot(itemId, h) {
  state.actionsTaken++;
  const f = state.flags;
  // The key belongs to the lamp-room door.
  if (itemId === 'key' && h.id === 'lighthouseDoor') {
    if (!f.doorUnlocked) {
      f.doorUnlocked = true;
      playUnlock(audio);
      speak('narrator', 'The key turns — stiff, then smooth, as if the lock remembers it. The lamp-room door stands open.');
      updateHud(ui, state);
    } else {
      speak('narrator', 'The door is already open.');
    }
    return;
  }
  // The oiled wick belongs in the lamp.
  if (itemId === 'oiledwick' && h.id === 'lamp') {
    if (!f.wickInstalled) {
      f.wickInstalled = true;
      takeItem(state, 'oiledwick');
      playPickup(audio);
      speak('mara', 'The oiled wick settles into the lamp. Now the lens — star, gull, home — and then the flame.');
      renderInventory(ui, state, onInventorySelect);
      updateHud(ui, state);
    } else {
      speak('narrator', 'The wick is already in the lamp.');
    }
    return;
  }
  if (itemId === 'oilcan' && h.id === 'lamp') {
    speak('narrator', 'Oil alone will not burn — the lamp needs a wick to carry the flame. Soak a wick in the oil first.');
    return;
  }
  if (itemId === 'wick' && h.id === 'lamp') {
    speak('narrator', 'A dry wick would burn out before the ships are in sight. Soak it in oil first — the can is in the cottage.');
    return;
  }
  if (itemId === 'letter' && h.id === 'bram') {
    speak('bram', 'That letter… he wrote it the winter his hands got too stiff for the crank. Read it again, Mara. Star, gull, home. He made me memorize it, and I have, every night since.');
    return;
  }
  const item = ITEMS[itemId];
  speak('narrator', `Mara tries the ${item.name.toLowerCase()} on the ${h.id === 'bram' ? 'old fisherman' : 'spot'}. Nothing comes of it — that is not where it belongs.`);
}

// ---------------- inventory ----------------

function onInventorySelect(id) {
  if (state.selectedItem === id) {
    state.selectedItem = null;
    playClick(audio);
  } else if (state.selectedItem) {
    // Two items: try to combine them.
    const made = tryCombine(state, state.selectedItem, id);
    if (made) {
      playCombine(audio);
      speak('mara', 'She dips the wick into the oil can, slow, until the cotton drinks its fill. An oiled wick — now it will catch, and hold.');
      state.selectedItem = null;
      updateHud(ui, state);
    } else {
      speak('narrator', `Those two do not belong together. The ${ITEMS[state.selectedItem].name.toLowerCase()} and the ${ITEMS[id].name.toLowerCase()} just look at each other.`);
      state.selectedItem = null;
    }
  } else {
    state.selectedItem = id;
    playClick(audio);
  }
  renderInventory(ui, state, onInventorySelect);
}

// ---------------- input handling ----------------

function handleClick(x, y) {
  unlockAudio(audio);
  if (state.dialogueOpen) {
    advanceDialogue();
    return;
  }
  const h = hotspotAt(state, state.scene, x, y);
  if (h) {
    if (state.selectedItem) {
      const item = state.selectedItem;
      state.selectedItem = null;
      renderInventory(ui, state, onInventorySelect);
      useItemOnHotspot(item, h);
      return;
    }
    walkTo(h.walkX, { hotspot: h });
    return;
  }
  // Empty ground: just walk there.
  walkTo(x, null);
}

function handleKey(key) {
  if (key === 'm') {
    const muted = toggleMute(audio);
    setMuteLabel(ui, muted);
    return;
  }
  if (key === 'r' && (state.won || state.over)) {
    restart();
    return;
  }
  if (key === 'enter' || key === ' ') {
    if (state.dialogueOpen) advanceDialogue();
  }
}

// ---------------- flow ----------------

function begin() {
  unlockAudio(audio);
  state.started = true;
  state.startedAt = Date.now();
  hideScreens(ui);
  updateHud(ui, state);
  renderInventory(ui, state, onInventorySelect);
  setHint(ui, 'The cottage. The letter is on the desk — and the night is waiting.');
  speak('narrator', 'Ten years away, and the cottage smells exactly the same: woodsmoke, salt, and lamp oil. The letter is still on the desk.');
  playClick(audio);
}

function restart() {
  resetState(state);
  pendingAction = null;
  winTimer = 0;
  hideDialogue(ui);
  showStart(ui);
  updateHud(ui, state);
  renderInventory(ui, state, onInventorySelect);
  setHint(ui, 'Click a glowing spot to walk there and use it · Hover to see what it is');
}

// ---------------- screenshots: ?shot= presets ----------------

function applyShotPreset(shot) {
  // Every preset starts the game for real, then stages a moment of it.
  state.started = true;
  state.startedAt = Date.now();
  hideScreens(ui);
  if (shot === 'start') {
    // The cover: cottage, Mara mid-room, two items carried, a dialogue line
    // open, and half a dozen hotspots glowing.
    state.flags.oilTaken = true;
    state.flags.wickTaken = true;
    giveItem(state, 'oilcan');
    giveItem(state, 'wick');
    state.playerX = 640;
    state.playerTargetX = 640;
    speak('mara', 'The letter is still on the desk — and the oil can is still where Father left it. First the letter, then the light.');
  } else if (shot === 'play') {
    // The cliff path: Bram mid-conversation, key and letter carried.
    state.scene = 'cliff';
    state.flags.hasKey = true;
    state.flags.letterRead = true;
    state.flags.metBram = true;
    giveItem(state, 'key');
    giveItem(state, 'letter');
    state.playerX = 560;
    state.playerTargetX = 560;
    state.facing = -1;
    for (const [sp, text] of bramLines(state)) say(state, sp, text);
    if (!state.dialogueOpen) advanceDialogue();
  } else if (shot === 'puzzle') {
    // The lamp room mid-puzzle: wick in, first lens mark turned, the crank
    // waiting for the gull.
    state.scene = 'lamp';
    state.flags.doorUnlocked = true;
    state.flags.wickInstalled = true;
    state.flags.oiledWick = true;
    state.lensProgress = 1;
    state.lensLastTurn = 'star';
    giveItem(state, 'letter');
    state.playerX = 560;
    state.playerTargetX = 560;
    speak('narrator', 'The crank turns to the North Star. It holds. Then: the gull.');
  } else if (shot === 'end') {
    // The victory: the lamp burning, the beam turning, the ending card up.
    state.scene = 'lamp';
    state.flags.doorUnlocked = true;
    state.flags.wickInstalled = true;
    state.flags.oiledWick = true;
    state.flags.lensAligned = true;
    state.flags.lampLit = true;
    state.flags.letterRead = true;
    state.flags.hasKey = true;
    state.won = true;
    state.wonAt = Date.now();
    state.startedAt = state.wonAt - 9 * 60000; // a staged night, about nine minutes
    state.actionsTaken = 26;
    giveItem(state, 'letter');
    giveItem(state, 'key');
    state.playerX = 640;
    state.playerTargetX = 640;
    showEnd(ui, state);
  }
  updateHud(ui, state);
  renderInventory(ui, state, onInventorySelect);
}

// ---------------- the loop ----------------

let animT = 0;
let lastFrame = performance.now();

function frame(now) {
  const dt = Math.min(100, now - lastFrame);
  lastFrame = now;
  animT += dt / 1000;

  // Hover: which hotspot is the mouse over?
  if (state.started && !state.won) {
    const h = hotspotAt(state, state.scene, input.mouseX, input.mouseY);
    state.hoverHotspot = h ? h.id : null;
    if (h) {
      showTooltip(ui, hotspotLabel(state, h), input.mouseX, input.mouseY);
      canvas.style.cursor = 'pointer';
    } else {
      hideTooltip(ui);
      canvas.style.cursor = state.dialogueOpen ? 'pointer' : 'default';
    }
  } else {
    state.hoverHotspot = null;
    hideTooltip(ui);
  }

  for (const key of drainKeys(input)) handleKey(key);
  for (const click of drainClicks(input)) {
    if (state.started && !state.won) handleClick(click.x, click.y);
  }

  stepWalk(dt);

  if (winTimer > 0) {
    winTimer -= dt / 1000;
    if (winTimer <= 0) showEnd(ui, state);
  }

  drawScene(ctx, state, dt);
  requestAnimationFrame(frame);
}

// ---------------- wire up ----------------

ui.btnBegin.addEventListener('click', begin);
ui.btnRestart.addEventListener('click', restart);
ui.btnMute.addEventListener('click', () => {
  const muted = toggleMute(audio);
  setMuteLabel(ui, muted);
});
ui.dialogue.addEventListener('click', () => {
  unlockAudio(audio);
  advanceDialogue();
});

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  applyShotPreset(shot);
} else {
  showStart(ui);
}
updateHud(ui, state);
renderInventory(ui, state, onInventorySelect);

window.__game = {
  state,
  snapshot: () => snapshot(state),
  version: 'keeper-letter-1',
};

requestAnimationFrame(frame);
