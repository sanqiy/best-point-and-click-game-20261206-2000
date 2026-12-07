// ui.js — the DOM around the canvas: HUD numbers, the dialogue box, the
// inventory strip, the tooltip, and the start / victory screens.
// The canvas paints the scene; this module speaks to the player in text.

import { ITEMS } from './items.js';
import { clueCount, puzzleCount } from './state.js';
import { SCENE_INFO } from './scenes.js';

const INV_SLOTS = 6;

export function bindUi() {
  return {
    hudScene: document.getElementById('hud-scene'),
    hudClues: document.getElementById('hud-clues'),
    hudPuzzles: document.getElementById('hud-puzzles'),
    btnMute: document.getElementById('btn-mute'),
    dialogue: document.getElementById('dialogue'),
    dlgSpeaker: document.getElementById('dlg-speaker'),
    dlgText: document.getElementById('dlg-text'),
    inventory: document.getElementById('inv-slots'),
    invHint: document.getElementById('inv-hint'),
    hintBar: document.getElementById('hint-bar'),
    tooltip: document.getElementById('tooltip'),
    screenStart: document.getElementById('screen-start'),
    screenEnd: document.getElementById('screen-end'),
    endStats: document.getElementById('end-stats'),
    btnBegin: document.getElementById('btn-begin'),
    btnRestart: document.getElementById('btn-restart'),
  };
}

export function updateHud(ui, state) {
  ui.hudScene.textContent = SCENE_INFO[state.scene].name;
  ui.hudClues.textContent = `${clueCount(state)} / 3`;
  ui.hudPuzzles.textContent = `${puzzleCount(state)} / 3`;
}

export function setHint(ui, text) {
  ui.hintBar.textContent = text;
}

export function showDialogue(ui, speaker, text) {
  ui.dlgSpeaker.textContent = speaker;
  ui.dlgText.textContent = text;
  ui.dialogue.classList.remove('hidden');
}

export function hideDialogue(ui) {
  ui.dialogue.classList.add('hidden');
}

/** Rebuild the inventory strip from state.inventory. */
export function renderInventory(ui, state, onSelect) {
  ui.inventory.innerHTML = '';
  for (let i = 0; i < INV_SLOTS; i++) {
    const slot = document.createElement('div');
    slot.className = 'inv-slot';
    const id = state.inventory[i];
    if (id) {
      const item = ITEMS[id];
      slot.innerHTML = `<span class="inv-icon">${item.icon}</span><span class="inv-name">${item.name}</span>`;
      slot.title = item.blurb;
      if (state.selectedItem === id) slot.classList.add('selected');
      slot.addEventListener('click', () => onSelect(id));
    } else {
      slot.classList.add('empty');
      slot.innerHTML = '<span class="inv-icon">·</span>';
    }
    ui.inventory.appendChild(slot);
  }
  if (state.selectedItem) {
    ui.invHint.textContent = `${ITEMS[state.selectedItem].name} selected — click a hotspot to use it, or another item to combine. Click it again to put it away.`;
  } else {
    ui.invHint.textContent = 'Click an item, then click where to use it. Click two items to combine them.';
  }
}

export function showTooltip(ui, text, x, y) {
  ui.tooltip.textContent = text;
  ui.tooltip.style.left = `${x}px`;
  ui.tooltip.style.top = `${y}px`;
  ui.tooltip.classList.remove('hidden');
}

export function hideTooltip(ui) {
  ui.tooltip.classList.add('hidden');
}

export function showStart(ui) {
  ui.screenStart.classList.remove('hidden');
  ui.screenEnd.classList.add('hidden');
}

export function showEnd(ui, state) {
  const minutes = Math.max(1, Math.round((state.wonAt - state.startedAt) / 60000));
  ui.endStats.textContent = `The lamp is lit · ${puzzleCount(state)} of 3 puzzles solved · ${state.actionsTaken} actions · about ${minutes} minute${minutes === 1 ? '' : 's'} of night`;
  ui.screenEnd.classList.remove('hidden');
  ui.screenStart.classList.add('hidden');
}

export function hideScreens(ui) {
  ui.screenStart.classList.add('hidden');
  ui.screenEnd.classList.add('hidden');
}

export function setMuteLabel(ui, muted) {
  ui.btnMute.textContent = muted ? 'SOUND OFF' : 'SOUND ON';
}
